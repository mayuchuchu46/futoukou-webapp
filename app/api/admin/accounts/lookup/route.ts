import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';

// 2026-12-06追加：会員（members）・専門家/経験者（experts）どちらのアカウントが
// 同じメールアドレスで存在するかを管理者が確認するための読み取り専用エンドポイント。
// アカウント連携サポート（問い合わせ対応）用。パスワードハッシュ等は一切返さない。
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }
  const email = req.nextUrl.searchParams.get('email');
  if (!email) {
    return NextResponse.json({ error: 'email is required' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const [{ data: member }, { data: expert }] = await Promise.all([
    supabase.from('members').select('id, created_at').ilike('email', email).maybeSingle(),
    supabase.from('experts').select('id, created_at, name, display_name').ilike('email', email).maybeSingle(),
  ]);

  return NextResponse.json({
    email,
    member: member ? { id: member.id, created_at: member.created_at } : null,
    expert: expert ? { id: expert.id, created_at: expert.created_at, name: expert.display_name || expert.name } : null,
  });
}
