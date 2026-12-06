import { NextResponse } from 'next/server';
import { MEMBER_COOKIE_NAME } from '@/lib/memberAuth';
import { EXPERT_COOKIE_NAME } from '@/lib/expertAuth';

// 2026-12-06、会員・専門家アカウントの自動連携（ログイン時に同じメール・パスワードの
// もう片方のアカウントにも自動ログインする機能）を追加したのに伴い修正。
// 連携により両方のCookieがセットされている状態で会員側だけログアウトすると、
// 専門家・経験者側のセッションが残ったままになり（本人確認中・審査落ち等の
// ステータス表示も含め）、「ログアウトしたのに消えない」状態になってしまうため、
// 会員ログアウト時も専門家Cookieを一緒に消す。
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(MEMBER_COOKIE_NAME, '', { path: '/', maxAge: 0 });
  res.cookies.set(EXPERT_COOKIE_NAME, '', { path: '/', maxAge: 0 });
  return res;
}
