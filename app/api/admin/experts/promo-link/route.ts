import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';

// 管理者が、専門家本人に代わって個別ページ（/experts/[id]）の案内バナーの
// リンク先URL（promo_link_url）を設定するためのエンドポイント（2026-12-13追加）。
// 画像自体はapp/api/admin/experts/banner/route.tsで設定する。
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const expertId = body?.expert_id;
  const promoLinkUrl = body?.promo_link_url;

  if (typeof expertId !== 'string' || !expertId || typeof promoLinkUrl !== 'string') {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('experts').update({ promo_link_url: promoLinkUrl.trim() }).eq('id', expertId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, promo_link_url: promoLinkUrl.trim() });
}
