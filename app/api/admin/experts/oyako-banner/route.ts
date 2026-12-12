import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';

// 専門家の個別ページ（/experts/[id]）に「子どもとの関わり方3ヶ月実践プログラム」の
// 案内バナーを出すかどうかを、運営側で切り替えるためのエンドポイント（2026-12-13追加）。
//
// 【きっかけ】
// 「田村さんのところに3ヶ月プログラムのリンクとバナーを貼りたい」という依頼。田村さん
// 専用にコードへIDを決め打ちすることもできるが、将来ほかの専門家が別の企画を持った
// 場合にも使い回せるよう、experts.show_oyako_bannerという汎用のON/OFFカラムを用意し、
// 管理画面の「確認済みの専門家」カードから任意の専門家に対してON/OFFできるようにした。
//
// experts.show_oyako_banner（boolean, not null default false）は事前にSupabase側で
// 追加しておく必要がある：
//   alter table experts add column if not exists show_oyako_banner boolean not null default false;
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const expertId = body?.expert_id;
  const enabled = body?.enabled;

  if (typeof expertId !== 'string' || !expertId || typeof enabled !== 'boolean') {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('experts').update({ show_oyako_banner: enabled }).eq('id', expertId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, show_oyako_banner: enabled });
}
