import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getCurrentMember, MEMBER_COOKIE_NAME, MEMBER_COOKIE_MAX_AGE } from '@/lib/memberAuth';
import { getCurrentExpert, EXPERT_COOKIE_NAME } from '@/lib/expertAuth';

// 会員アカウントと専門家・経験者アカウントを、あとから手動で連携するためのAPI
// （2026-12-06追加）。ログイン時の自動連携（app/api/account/login・expert/login）は
// 「同じパスワードを入力した場合」にしか効かないため、既に別々のパスワードで
// 2つのアカウントを使い分けてきた人（例：先に専門家登録していた人）向けに、
// 片方にログイン中の状態でもう片方のパスワードを入力してもらい、連携する。
// 連携時に、今ログイン中のアカウント側のパスワードを入力されたパスワードへ
// 揃えるため、次回以降はどちらのログイン画面からでも1つのパスワードで両方に
// ログインできるようになる。
export async function POST(req: NextRequest) {
  const { password } = await req.json();
  if (!password) {
    return NextResponse.json({ error: 'パスワードを入力してください' }, { status: 400 });
  }

  const [member, expert] = await Promise.all([getCurrentMember(), getCurrentExpert()]);
  if (!member && !expert) {
    return NextResponse.json({ error: 'ログインしていません' }, { status: 401 });
  }
  if (member && expert) {
    return NextResponse.json({ ok: true, alreadyLinked: true });
  }

  const supabase = getSupabaseAdmin();

  if (member) {
    const { data: candidate } = await supabase
      .from('experts')
      .select('id, password_hash, verified')
      .ilike('email', member.email)
      .maybeSingle();
    // 2026-12-06追加：審査中・審査落ちの専門家・経験者アカウントは連携の対象外にする
    // （「みせないようにしたい」との指摘を受けて、ログイン時の自動連携と同様の制限）。
    // 本人には見つからなかった場合と同じ案内にする（審査状況自体を会員側に出さないため）。
    if (!candidate || !candidate.verified) {
      return NextResponse.json({ error: '同じメールアドレスの専門家・経験者アカウントが見つかりませんでした' }, { status: 404 });
    }
    if (!(await bcrypt.compare(password, candidate.password_hash))) {
      return NextResponse.json({ error: 'パスワードが違います' }, { status: 401 });
    }
    const newHash = await bcrypt.hash(password, 10);
    await supabase.from('members').update({ password_hash: newHash }).eq('id', member.id);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(EXPERT_COOKIE_NAME, candidate.id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 90,
    });
    return res;
  }

  // expert のみログイン中
  const { data: candidate } = await supabase
    .from('members')
    .select('id, password_hash')
    .ilike('email', expert!.email)
    .maybeSingle();
  if (!candidate) {
    return NextResponse.json({ error: '同じメールアドレスの会員アカウントが見つかりませんでした' }, { status: 404 });
  }
  if (!(await bcrypt.compare(password, candidate.password_hash))) {
    return NextResponse.json({ error: 'パスワードが違います' }, { status: 401 });
  }
  const newHash = await bcrypt.hash(password, 10);
  await supabase.from('experts').update({ password_hash: newHash }).eq('id', expert!.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(MEMBER_COOKIE_NAME, candidate.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MEMBER_COOKIE_MAX_AGE,
  });
  return res;
}
