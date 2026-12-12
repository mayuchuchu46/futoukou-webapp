import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getCurrentExpert } from '@/lib/expertAuth';
import { MAX_PHOTO_BYTES, isAllowedPhotoType, uploadExpertBanner } from '@/lib/expertPhoto';

// ログイン中の専門家が、自分の個別ページ（/experts/[id]）に出す案内バナー画像を
// アップロード・差し替えするためのエンドポイント（2026-12-13追加）。
// 「専門家が自分でリンク貼ったり、バナー貼ったりもできるようにしたい」との
// 依頼を受けて追加。リンク先URL自体はこのエンドポイントでは扱わず、
// promo_link_urlとして別途（プロフィール編集フォーム経由で）保存する。
export async function POST(req: NextRequest) {
  const expert = await getCurrentExpert();
  if (!expert) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
  }

  const form = await req.formData();
  const banner = form.get('banner');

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
    const bannerUrl = await uploadExpertBanner(expert.id, banner);
    const supabase = getSupabaseAdmin();
    await supabase.from('experts').update({ promo_banner_url: bannerUrl }).eq('id', expert.id);
    return NextResponse.json({ ok: true, promo_banner_url: bannerUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'アップロードに失敗しました';
    return NextResponse.json({ error: 'アップロードに失敗しました: ' + message }, { status: 500 });
  }
}
