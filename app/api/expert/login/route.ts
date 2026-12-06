import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '@/lib/supabase';
import { EXPERT_COOKIE_NAME } from '@/lib/expertAuth';
import { MEMBER_COOKIE_NAME, MEMBER_COOKIE_MAX_AGE } from '@/lib/memberAuth';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ error: 'メールアドレスとパスワードを入力してください' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: expert } = await supabase
    .from('experts')
    .select('id, password_hash')
    .eq('email', email)
    .maybeSingle();

  if (!expert || !(await bcrypt.compare(password, expert.password_hash))) {
    return NextResponse.json({ error: 'メールアドレスまたはパスワードが違います' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(EXPERT_COOKIE_NAME, expert.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });

  // 会員アカウントとの連携（2026-12-06追加、詳しい経緯はapp/api/account/login/route.ts
  // 参照）。同じメールアドレスの会員アカウントがあり、かつ今回のパスワードがそちらとも
  // 一致する場合は、ついでにそちらにもログインさせる。
  const { data: linkedMember } = await supabase
    .from('members')
    .select('id, password_hash')
    .ilike('email', email)
    .maybeSingle();
  if (linkedMember && (await bcrypt.compare(password, linkedMember.password_hash))) {
    res.cookies.set(MEMBER_COOKIE_NAME, linkedMember.id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: MEMBER_COOKIE_MAX_AGE,
    });
  }

  return res;
}
