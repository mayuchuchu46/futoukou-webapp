import { getSupabaseAdmin } from './supabase';
import { isEventCurrent, type FutokoEvent } from './data/events';

// 会員によるイベント投稿（event_submissions）の承認済み分を、既存の静的EVENTS配列
// （lib/data/events.ts）と同じFutokoEvent形式に変換して返す。書き込み（投稿・承認・
// 却下）はapp/api/events/submit・app/api/admin/events/review側で直接supabaseを
// 呼ぶ（lib/facilityInfo.tsが読み取り専用なのと同じ設計）。

export type SubmitterRole = 'professional' | 'experienced' | 'general';

const SUBMITTER_ROLE_LABEL: Record<SubmitterRole, string> = {
  professional: '専門家',
  experienced: '経験者（先輩保護者）',
  general: '一般会員',
};

export function submitterRoleLabel(role: SubmitterRole): string {
  return SUBMITTER_ROLE_LABEL[role] || '会員';
}

type EventSubmissionRow = {
  id: string;
  title: string;
  organizer: string;
  target: FutokoEvent['target'];
  format: FutokoEvent['format'];
  prefecture: string | null;
  event_date: string | null;
  event_date_label: string;
  application_deadline: string | null;
  fee: number;
  fee_label: string;
  description: string;
  url: string;
  submitter_role: SubmitterRole;
  photo_url: string | null;
};

function toFutokoEvent(row: EventSubmissionRow): FutokoEvent {
  return {
    // 静的データのid（スラッグ）と衝突しないよう、投稿由来であることが分かる
    // プレフィックスを付ける。
    id: `sub-${row.id}`,
    title: row.title,
    organizer: row.organizer,
    target: row.target,
    format: row.format,
    prefecture: row.prefecture,
    eventDate: row.event_date,
    eventDateLabel: row.event_date_label,
    applicationDeadline: row.application_deadline,
    fee: row.fee,
    feeLabel: row.fee_label,
    description: row.description,
    url: row.url,
    sourceLabel: `${submitterRoleLabel(row.submitter_role)}による投稿`,
    photoUrl: row.photo_url,
  };
}

// 承認済み（status='approved'）かつ、開催日・申込締切を過ぎていないものだけを返す
// （静的データと同じ鮮度ルール、lib/data/events.ts の isEventCurrent 参照）。
export async function getApprovedEventSubmissions(todayJst: string): Promise<FutokoEvent[]> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('event_submissions')
    .select(
      'id, title, organizer, target, format, prefecture, event_date, event_date_label, application_deadline, fee, fee_label, description, url, submitter_role, photo_url'
    )
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  const events = ((data || []) as EventSubmissionRow[]).map(toFutokoEvent);
  return events.filter((e) => isEventCurrent(e, todayJst));
}

// 個別ページ（/gakko/event/[id]）用。idは `sub-<uuid>` の形で渡ってくる想定。
export async function getApprovedEventSubmissionById(id: string): Promise<FutokoEvent | null> {
  if (!id.startsWith('sub-')) return null;
  const rawId = id.slice('sub-'.length);
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('event_submissions')
    .select(
      'id, title, organizer, target, format, prefecture, event_date, event_date_label, application_deadline, fee, fee_label, description, url, submitter_role, photo_url'
    )
    .eq('id', rawId)
    .eq('status', 'approved')
    .maybeSingle();
  if (!data) return null;
  return toFutokoEvent(data as EventSubmissionRow);
}
