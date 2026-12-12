import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { MAX_PHOTO_BYTES, isAllowedPhotoType, uploadExpertPhoto } from '@/lib/expertPhoto';

// 管理者が、専門家本人に代わってプロフィール写真をアップロードするための
// エンドポイント（2026-12-13追加）。
//
// 【きっかけ】
// 通常、プロフィール写真は専門家本人が/expert/profileからログインして
// アップロードする（app/api/expert/photo/route.ts）。しかし田村さんのように、
// サイト運営側（まゆみんさん）が代わりに写真を用意・設定したいケースがあり、
// 本人が専門家アカウントにログインしなくても運営側から設定できる手段が無かった
// （「田村さんのところに顔写真、私の方でアップできる？」との相談を受けて追加）。
//
// アップロード処理自体（Storageバケット・公開URL発行・キャッシュ回避のための
// タイムスタンプ付与）は本人用エンドポイントと完全に共通化し、lib/expertPhoto.ts
// のuploadExpertPhotoをそのまま再利用する。違いは認証方法（本人セッションでは
// なくisAdmin()）と、対象の専門家をexpert_idで指定できる点のみ。
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }

  const form = await req.formData();
  const expertId = form.get('expert_id');
  const photo = form.get('photo');

  if (typeof expertId !== 'string' || !expertId) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }
  if (!(photo instanceof File) || photo.size === 0) {
    return NextResponse.json({ error: '写真を選択してください' }, { status: 400 });
  }
  if (!isAllowedPhotoType(photo.type)) {
    return NextResponse.json({ error: '写真はjpg・png・webpのいずれかで添付してください' }, { status: 400 });
  }
  if (photo.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ error: `写真のファイルサイズは${MAX_PHOTO_BYTES / 1024 / 1024}MB以内にしてください` }, { status: 400 });
  }

  try {
    const photoUrl = await uploadExpertPhoto(expertId, photo);
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('experts').update({ photo_url: photoUrl }).eq('id', expertId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, photo_url: photoUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'アップロードに失敗しました';
    return NextResponse.json({ error: 'アップロードに失敗しました: ' + message }, { status: 500 });
  }
}
