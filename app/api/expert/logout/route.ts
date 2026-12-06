import { NextResponse } from 'next/server';
import { EXPERT_COOKIE_NAME } from '@/lib/expertAuth';
import { MEMBER_COOKIE_NAME } from '@/lib/memberAuth';

// 2026-12-06、会員・専門家アカウントの自動連携（ログイン時に同じメール・パスワードの
// もう片方のアカウントにも自動ログインする機能）を追加したのに伴い、
// app/api/account/logout/route.tsと対になる形で同様に修正。
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(EXPERT_COOKIE_NAME, '', { path: '/', maxAge: 0 });
  res.cookies.set(MEMBER_COOKIE_NAME, '', { path: '/', maxAge: 0 });
  return res;
}
