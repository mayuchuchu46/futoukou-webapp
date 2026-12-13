import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import { validateEventSubmissionFields } from '@/lib/eventSubmitValidation';
import { notifyAdmin } from '@/lib/adminNotify';
import { SITE_URL } from '@/lib/site';
import { MAX_EVENT_PHOTO_BYTES, isAllowedEventPhotoType, uploadEventPhoto } from '@/lib/eventPhoto';

// 投稿者本人による、自分のイベント投稿の編集（2026-12-13追加。「投稿した後に
// 編集できるんだっけ？」との質問を受けて新設）。
//
// 編集すると、承認済み・却下済みだったものも含めてstatusを'pending'に戻し、
// 運営の再確認を必須にする（内容を勝手に書き換えて審査をすり抜けられないように
// するため。既存のevent_submissionsの「運営が確認してから公開」という方針と
// 一貫させる）。
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);
  if (!expert && !member) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from('event_submissions')
    .select('id, submitter_expert_id, submitter_member_id, photo_url')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: '投稿が見つかりません' }, { status: 404 });
  }
  const isOwner =
    (expert && existing.submitter_expert_id === expert.id) ||
    (member && existing.submitter_member_id === member.id);
  if (!isOwner) {
    return NextResponse.json({ error: 'この投稿を編集する権限がありません' }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  const validated = validateEventSubmissionFields(body);
  if ('error' in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const {
    title,
    organizer,
    target,
    format,
    prefecture,
    eventDate,
    eventDateLabel,
    applicationDeadline,
    fee,
    feeLabel,
    description,
    url,
    submitterRole,
    submitterContact,
  } = validated.fields;

  // チラシ画像：新しい画像が送られてきた場合は差し替え、remove_photoが立っている
  // 場合は削除、どちらでもなければ既存のphoto_urlをそのまま維持する。
  const photoBase64 = body.photo_base64;
  const photoMediaType = body.photo_media_type;
  const removePhoto = body.remove_photo === true;
  let photoUrl: string | null = existing.photo_url;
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
  } else if (removePhoto) {
    photoUrl = null;
  }

  const { error } = await supabase
    .from('event_submissions')
    .update({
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
      submitter_role: submitterRole,
      submitter_contact: submitterContact,
      status: 'pending',
      reviewed_at: null,
    })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await notifyAdmin(
    'イベント投稿が編集されました（再確認が必要です）',
    `会員による投稿の編集がありました。内容を再度確認してください。

タイトル：${title}
主催者：${organizer}

管理画面で確認・承認する：
${SITE_URL}/admin`
  );

  return NextResponse.json({ ok: true });
}

// 投稿者本人による削除（2026-12-13追加、「編集とか、削除とかボタンあるといいかも」
// との指摘を受けて新設）。承認済み（公開中）のものも含めて削除できる。チラシ画像
// 本体（Supabase Storage）は消さずに残すが、公開ページ・一覧からは消えるため
// 実害はない（施設情報submissionsの削除機能も現状存在しないので、同程度の
// 割り切った実装にしている）。
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);
  if (!expert && !member) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from('event_submissions')
    .select('id, submitter_expert_id, submitter_member_id')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: '投稿が見つかりません' }, { status: 404 });
  }
  const isOwner =
    (expert && existing.submitter_expert_id === expert.id) ||
    (member && existing.submitter_member_id === member.id);
  if (!isOwner) {
    return NextResponse.json({ error: 'この投稿を削除する権限がありません' }, { status: 403 });
  }

  const { error } = await supabase.from('event_submissions').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
