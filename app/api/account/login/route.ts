import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '@/lib/supabase';
import { MEMBER_COOKIE_NAME, MEMBER_COOKIE_MAX_AGE } from '@/lib/memberAuth';
import { EXPERT_COOKIE_NAME } from '@/lib/expertAuth';

export async function POST(req: NextRequest) {
  const { email, password, uid } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'メールアドレスとパスワードを入力してください' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: member } = await supabase
    .from('members')
    .select('id, password_hash')
    .eq('email', email)
    .maybeSingle();

  if (!member || !(await bcrypt.compare(password, member.password_hash))) {
    return NextResponse.json({ error: 'メールアドレスまたはパスワードが違います' }, { status: 401 });
  }

  // ログイン前に匿名（dsk_uid）で投稿した相談を、この会員アカウントに紐付ける。
  // member_idがNULLのままだと伴走ノートに相談が表示されないため（lib/memberSummary.ts参照）。
  if (uid && typeof uid === 'string' && uid.startsWith('u_')) {
    await supabase
      .from('consultations')
      .update({ member_id: member.id })
      .eq('author_id', uid)
      .is('member_id', null);
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(MEMBER_COOKIE_NAME, member.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MEMBER_COOKIE_MAX_AGE,
  });

  // 会員アカウントと専門家・経験者アカウントは別テーブル・別ログインだったが
  // （2026-12-06、「どうする先生って2つアカウント作らないといけないんですね」との
  // 指摘を受けて）、同じメールアドレスで専門家・経験者アカウントも登録されていて、
  // かつ今回入力したパスワードがそちらとも一致する場合は、ついでにそちらにも
  // ログインさせる。これにより、パスワードを揃えてある（または専門家登録時に
  // 自動で会員アカウントが作られた）人は、1回のログインで両方使えるようになる。
  // メールアドレスの大文字・小文字表記ゆれを吸収するためilikeで検索する。
  // 2026-12-06追加：本人確認済み（verified）の場合のみ自動連携する。審査中・
  // 審査落ちの専門家・経験者アカウントまで自動連携すると、会員としてログインしただけで
  // アカウントページに「ご登録を見送らせていただくこととなりました」等の審査結果が
  // 本人の意図に関わらず表示されてしまう不具合（「みせないようにしたい」との指摘）が
  // あったため、未確認の間は本人が/expert/loginから明示的にログインした場合にしか
  // 見えないようにする。
  const { data: linkedExpert } = await supabase
    .from('experts')
    .select('id, password_hash, verified')
    .ilike('email', email)
    .maybeSingle();
  if (linkedExpert?.verified && (await bcrypt.compare(password, linkedExpert.password_hash))) {
    res.cookies.set(EXPERT_COOKIE_NAME, linkedExpert.id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 90,
    });
  }

  return res;
}
