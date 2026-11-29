import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

// 「どうする先生語録」最新1件取得API（2026-11-29追加）。components/GorokuTeaser.tsxの
// プレビュー表示用。GohoubiTeaser・/api/gohoubi-voicesと同じパターン。
export async function GET() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('goroku_posts')
    .select('text, slot, jst_date')
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ latest: data?.[0] || null });
}
