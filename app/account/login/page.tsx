'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { getUid } from '@/lib/uid';
import { pushLocalFavoritesToServer } from '@/lib/favoritesSync';

// 2026-12-04、/account/register側に「？membership=1付きで来た場合は登録と同時に
// 読み放題会員も有効化し、next（例：/result/[id]）へ戻す」フローを追加したのに
// 合わせて、こちら（すでにアカウントをお持ちの方向け）にも同じ仕組みを用意した。
// /account/register側の「すでにアカウントをお持ちの方はこちら」リンクも
// next・membershipを引き継いで遷移してくる。
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const next = nextParam && nextParam.startsWith('/') ? nextParam : '/account';
  const membershipParam = searchParams.get('membership') === '1';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // パスワード欄の表示・非表示の切り替え（2026-12-04、「パスワードが見える選択も
  // 欲しい」との指摘を受けて追加。/account/register側に既にあったのと同じ仕組み）。
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/account/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, uid: getUid() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || 'エラーが発生しました');
      return;
    }
    // 未ログイン時代にこの端末で保存していたお気に入り（lib/favorites.ts）を
    // 会員アカウントへ引き継ぐ（2026-10-22追加）。失敗してもログイン自体は進める。
    pushLocalFavoritesToServer();
    // 既存アカウントだが読み放題会員ではまだ無い人が、?membership=1付きで来た場合も
    // 同様にログインと同時に有効化する（既に会員なら/api/membership-checkout側は
    // 単に上書きするだけなので無害）。
    if (membershipParam) {
      try {
        await fetch('/api/membership-checkout', { method: 'POST' });
      } catch {
        // 無視して続行
      }
    }
    setLoading(false);
    router.push(next);
    router.refresh();
  }

  const registerHref = `/account/register${nextParam ? `?next=${encodeURIComponent(nextParam)}${membershipParam ? '&membership=1' : ''}` : ''}`;

  return (
    <>
      <h1 className="pagetitle">ログイン</h1>
      <form onSubmit={submit} className="card" style={{ gap: 14 }}>
        <input
          className="input"
          type="email"
          placeholder="メールアドレス"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <div style={{ position: 'relative' }}>
          <input
            className="input"
            type={showPassword ? 'text' : 'password'}
            placeholder="パスワード"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            style={{ width: '100%', paddingRight: 56 }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              color: 'var(--muted)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              padding: 4,
            }}
            aria-label={showPassword ? 'パスワードを隠す' : 'パスワードを表示'}
          >
            {showPassword ? '隠す' : '表示'}
          </button>
        </div>
        {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'ログイン中…' : 'ログインする'}
        </button>
        {/* パスワード再設定フローが一切なかったため追加（2026-11-21、
            「パスワード忘れた場合どうするんだっけ？」との指摘を受けて）。 */}
        <a href="/account/forgot-password" className="muted" style={{ fontSize: 13, textAlign: 'center', textDecoration: 'underline' }}>
          パスワードを忘れた方はこちら
        </a>
        <a className="btn-ghost" href={registerHref} style={{ textAlign: 'center' }}>
          アカウントをお持ちでない方はこちら
        </a>
        {/* 田村さんから「一般ユーザーと専門家のログインページが分かりやすいように、
            ログイン画面でもなにかわかるようになっているといい」との指摘を受けて
            追加（2026-12-06）。ここは一般ユーザー（保護者）向けのログインなので、
            専門家・経験者側に来てしまった人のための案内リンクを置く。 */}
        <a href="/expert/login" className="muted" style={{ fontSize: 13, textAlign: 'center', textDecoration: 'underline' }}>
          専門家・経験者としてログインする方はこちら
        </a>
        {/* ログインでつまずいている人がマイページの問い合わせ導線に辿り着けない
            問題への対応（2026-11-28）。ログイン画面は未ログインでも必ず開けるため、
            ここに小さく問い合わせ先を置く。 */}
        <a
          href="mailto:mail.manapri@gmail.com?subject=%E3%81%A9%E3%81%86%E3%81%99%E3%82%8B%E5%85%88%E7%94%9F%EF%BC%9A%E4%B8%8D%E5%85%B7%E5%90%88%E3%83%BB%E3%81%8A%E5%95%8F%E3%81%84%E5%90%88%E3%82%8F%E3%81%9B"
          className="muted"
          style={{ fontSize: 12, textAlign: 'center', textDecoration: 'underline' }}
        >
          うまくいかない場合はこちら
        </a>
      </form>
    </>
  );
}

// 他のページ（/account/register・/account等）と同じく、useSearchParams()を使う
// 本文側だけをSuspenseで包み、Header・BottomNavは外側に出す
// （外枠までSuspense配下に入れると再サスペンド時に一瞬消えてしまうため）。
export default function AccountLoginPage() {
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
      <BottomNav />
    </div>
  );
}
