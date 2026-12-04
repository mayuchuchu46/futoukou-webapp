import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';

// 2026-12-04追加：承認処理の不具合で黙って削除されてしまった専門家・経験者の
// 回答（ijdさんのケース）を、consultation_extra_answersへ手動で復元するための
// 管理者専用エンドポイント。承認フローを経ていない回答をadminから直接登録する
// 一回限りの復旧用途のため、expert_idではなくメールアドレスで本人を特定する
// （相談id・回答本文の指定ミスを避けるため）。
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }
  const { consultation_id, expert_email, answer } = await req.json();
  if (!consultation_id || !expert_email || !answer) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data: expert } = await supabase
    .from('experts')
    .select('id, name, display_name, credential')
    .eq('email', expert_email)
    .single();
  if (!expert) {
    return NextResponse.json({ error: '指定されたメールアドレスの専門家・経験者が見つかりません' }, { status: 404 });
  }

  const { data: consultation } = await supabase
    .from('consultations')
    .select('id, question')
    .eq('id', consultation_id)
    .single();
  if (!consultation) {
    return NextResponse.json({ error: '指定された相談が見つかりません' }, { status: 404 });
  }

  const { data: inserted, error } = await supabase
    .from('consultation_extra_answers')
    .insert({ consultation_id, expert_id: expert.id, answer })
    .select('id, created_at')
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    id: inserted.id,
    expert: { id: expert.id, name: expert.display_name || expert.name, credential: expert.credential },
    question: consultation.question,
  });
}
