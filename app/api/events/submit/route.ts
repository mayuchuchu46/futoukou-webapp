import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import type { SubmitterRole } from '@/lib/eventSubmissions';
import { notifyAdmin } from '@/lib/adminNotify';
import { SITE_URL } from '@/lib/site';
import { MAX_EVENT_PHOTO_BYTES, isAllowedEventPhotoType, uploadEventPhoto } from '@/lib/eventPhoto';

// イベント投稿フォーム（/gakko/event/submit）の送信先。ログイン済みの専門家・経験者
// （experts）または一般会員（members）のみ投稿できる（未ログインは拒否）。送信しても
// 即時には公開されず、運営が/adminで内容（不登校との関連・開催日等）を確認してから
// 公開する（event_submissions.status='pending'、承認はapp/api/admin/events/review）。
const TARGETS = ['parent', 'professional', 'both'] as const;
const FORMATS = ['online', 'venue', 'ondemand'] as const;
const ROLES: SubmitterRole[] = ['professional', 'experienced', 'general'];

function str(body: Record<string, unknown>, key: string): string | null {
  const v = body[key];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

export async function POST(req: NextRequest) {
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);
  if (!expert && !member) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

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
    return NextResponse.json({ error: '必須項目が入力されていません' }, { status: 400 });
  }
  if (typeof target !== 'string' || !(TARGETS as readonly string[]).includes(target)) {
    return NextResponse.json({ error: 'invalid target' }, { status: 400 });
  }
  if (typeof format !== 'string' || !(FORMATS as readonly string[]).includes(format)) {
    return NextResponse.json({ error: 'invalid format' }, { status: 400 });
  }
  if (typeof submitterRole !== 'string' || !ROLES.includes(submitterRole as SubmitterRole)) {
    return NextResponse.json({ error: 'invalid submitter_role' }, { status: 400 });
  }
  const fee = Number(feeRaw);
  if (!Number.isFinite(fee) || fee < 0) {
    return NextResponse.json({ error: 'invalid fee' }, { status: 400 });
  }
  try {
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('invalid');
  } catch {
    return NextResponse.json({ error: '申込・詳細URLの形式が正しくありません' }, { status: 400 });
  }

  // チラシ画像（任意、2026-12-13追加）。lib/facilityPhoto.tsと同じ考え方で
  // submissionIdごとにパスを固定するため、先にidを発行してからアップロードする。
  const photoBase64 = body.photo_base64;
  const photoMediaType = body.photo_media_type;
  let photoUrl: string | null = null;
  const id = crypto.randomUUID();
  if (typeof photoBase64 === 'string' && photoBase64.trim()) {
    if (typeof photoMediaType !== 'string' || !isAllowedEventPhotoType(photoMediaType)) {
      return NextResponse.json({ error: '対応していない画像形式です（jpeg/png/webpのみ）' }, { status: 400 });
    }
    if (photoBase64.length > (MAX_EVENT_PHOTO_BYTES * 4) / 3) {
      return NextResponse.json({ error: '画像サイズが大きすぎます（5MB以内にしてください）' }, { status: 400 });
    }
    try {
      photoUrl = await uploadEventPhoto(id, photoBase64, photoMediaType);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'アップロードに失敗しました';
      return NextResponse.json({ error: '画像のアップロードに失敗しました: ' + message }, { status: 500 });
    }
  }

  const submitterName = expert
    ? expert.display_name || expert.name
    : member?.name || member?.email || '';

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('event_submissions').insert({
    id,
    title,
    organizer,
    target,
    format,
    prefecture,
    event_date: eventDate,
    event_date_label: eventDateLabel,
    application_deadline: applicationDeadline,
    fee,
    fee_label: feeLabel,
    description,
    url,
    photo_url: photoUrl,
    submitter_expert_id: expert?.id || null,
    submitter_member_id: !expert ? member?.id || null : null,
    submitter_role: submitterRole,
    submitter_name: submitterName,
    submitter_contact: submitterContact || (expert?.email ?? member?.email ?? null),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 「ユーザーからのアクションがあったら管理者に通知メールを送ってほしい」
  // （2026-12-13追加）。失敗しても投稿自体は既に受理済みのため、レスポンスには影響しない。
  await notifyAdmin(
    '新しいイベント投稿があります',
    `新しいイベント・セミナーの投稿がありました。内容を確認してください。

タイトル：${title}
主催者：${organizer}
投稿者：${submitterName}（${submitterRole}）

管理画面で確認・承認する：
${SITE_URL}/admin`
  );

  return NextResponse.json({ ok: true });
}
