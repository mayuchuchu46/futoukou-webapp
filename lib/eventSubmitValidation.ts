import type { SubmitterRole } from './eventSubmissions';

// イベント投稿（新規／編集）で共通のバリデーションロジック。
// app/api/events/submit/route.ts（新規投稿）とapp/api/events/submit/[id]/route.ts
// （投稿者本人による編集、2026-12-13追加）の両方で使うため、ロジックが二重化して
// ずれないようここに切り出した。
const TARGETS = ['parent', 'professional', 'both'] as const;
const FORMATS = ['online', 'venue', 'ondemand'] as const;
const ROLES: SubmitterRole[] = ['professional', 'experienced', 'general'];

export type ValidatedEventFields = {
  title: string;
  organizer: string;
  target: 'parent' | 'professional' | 'both';
  format: 'online' | 'venue' | 'ondemand';
  prefecture: string | null;
  eventDate: string | null;
  eventDateLabel: string;
  applicationDeadline: string | null;
  fee: number;
  feeLabel: string;
  description: string;
  url: string;
  submitterRole: SubmitterRole;
  submitterContact: string | null;
};

function str(body: Record<string, unknown>, key: string): string | null {
  const v = body[key];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

export function validateEventSubmissionFields(
  body: Record<string, unknown>
): { error: string } | { fields: ValidatedEventFields } {
  const title = str(body, 'title');
  const organizer = str(body, 'organizer');
  const target = body.target;
  const format = body.format;
  const prefecture = str(body, 'prefecture');
  const eventDate = str(body, 'event_date');
  const eventDateLabel = str(body, 'event_date_label');
  const applicationDeadline = str(body, 'application_deadline');
  const feeRaw = body.fee;
  const feeLabel = str(body, 'fee_label');
  const description = str(body, 'description');
  const url = str(body, 'url');
  const submitterRole = body.submitter_role;
  const submitterContact = str(body, 'submitter_contact');

  if (!title || !organizer || !eventDateLabel || !feeLabel || !description || !url) {
    return { error: '必須項目が入力されていません' };
  }
  if (typeof target !== 'string' || !(TARGETS as readonly string[]).includes(target)) {
    return { error: 'invalid target' };
  }
  if (typeof format !== 'string' || !(FORMATS as readonly string[]).includes(format)) {
    return { error: 'invalid format' };
  }
  if (typeof submitterRole !== 'string' || !ROLES.includes(submitterRole as SubmitterRole)) {
    return { error: 'invalid submitter_role' };
  }
  const fee = Number(feeRaw);
  if (!Number.isFinite(fee) || fee < 0) {
    return { error: 'invalid fee' };
  }
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('invalid');
  } catch {
    return { error: '申込・詳細URLの形式が正しくありません' };
  }

  return {
    fields: {
      title,
      organizer,
      target: target as 'parent' | 'professional' | 'both',
      format: format as 'online' | 'venue' | 'ondemand',
      prefecture,
      eventDate,
      eventDateLabel,
      applicationDeadline,
      fee,
      feeLabel,
      description,
      url,
      submitterRole: submitterRole as SubmitterRole,
      submitterContact,
    },
  };
}
