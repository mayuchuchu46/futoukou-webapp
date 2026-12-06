import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';

// 2026-12-06追加：会員・専門家アカウント連携の不具合調査用の一時的な診断エンドポイント。
// 未確認（verified=false）の専門家・経験者アカウント一覧（メール・審査状況）を返す。
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('experts')
    .select('id, email, name, display_name, review_status, verified, created_at')
    .eq('verified', false)
    .order('created_at', { ascending: false });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ experts: data });
}
