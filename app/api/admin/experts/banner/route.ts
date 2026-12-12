import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { MAX_PHOTO_BYTES, isAllowedPhotoType, uploadExpertBanner } from '@/lib/expertPhoto';

// 管理者が、専門家本人に代わって個別ページ（/experts/[id]）の案内バナー画像を
// アップロードするためのエンドポイント（2026-12-13追加）。
// app/api/admin/experts/photo/route.ts（プロフィール写真の運営代行アップロード）と
// 同じ考え方で、本人がログインしなくても運営側からバナー画像を設定できるようにした。
// リンク先URL（promo_link_url）はapp/api/admin/experts/promo-link/route.tsで別途設定する。
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }

  const form = await req.formData();
  const expertId = form.get('expert_id');
  const banner = form.get('banner');

  if (typeof expertId !== 'string' || !expertId) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }
  if (!(banner instanceof File) || banner.size === 0) {
    return NextResponse.json({ error: '画像を選択してください' }, { status: 400 });
  }
  if (!isAllowedPhotoType(banner.type)) {
    return NextResponse.json({ error: '画像はjpg・png・webpのいずれかで添付してください' }, { status: 400 });
  }
  if (banner.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ error: `画像のファイルサイズは${MAX_PHOTO_BYTES / 1024 / 1024}MB以内にしてください` }, { status: 400 });
  }

  try {
    const bannerUrl = await uploadExpertBanner(expertId, banner);
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('experts').update({ promo_banner_url: bannerUrl }).eq('id', expertId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, promo_banner_url: bannerUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'アップロードに失敗しました';
    return NextResponse.json({ error: 'アップロードに失敗しました: ' + message }, { status: 500 });
  }
}
