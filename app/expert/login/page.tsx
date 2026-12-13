'use client';

import { useState, Suspense } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';

// 2026-12-13、「ログインした後に、このイベント登録ページの導線にいかないな」との
// 指摘を受けて、/account/loginと同じ?next=戻り先の仕組みをこちらにも追加した。
// それまでは常に/accountへ固定で戻していたため、/gakko/event/submit等、ログインを
// 要求する他ページ（expert/senpaiアカウントでの投稿）からログインしても、
// 元のページへは自動で戻らなかった。
function ExpertLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const next = nextParam && nextParam.startsWith('/') ? nextParam : '/account';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/expert/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'エラーが発生しました');
      return;
    }
    router.push(next);
  }

  const registerHref = `/expert/register${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ''}`;
  const accountLoginHref = `/account/login${nextParam ? `?next=${encodeURIComponent(nextParam)}` : ''}`;

  return (
    <div className="login-wrap">
      <form onSubmit={submit} className="card" style={{ width: '100%', maxWidth: 360, gap: 14 }}>
        {/* どのページか分かりづらいとの指摘を受けて、login-wrap系ページ共通で
            ワードマークロゴを追加（2026-11-28）。login-wrapはflex-direction:rowの
            ため、カードの外（兄弟要素）に置くと横並びになってしまう。カードの中の
            先頭に置くことで、カードの上部にロゴが来るようにする。 */}
        <Image
          src="/assets/wordmark_logo.png"
          alt="どうする先生"
          width={220}
          height={58}
          style={{ height: 32, width: 'auto', alignSelf: 'center' }}
        />
        {/* 専門家ログイン周りのページには戻る手段が無かったため追加
            （2026-10-12）。login-wrapはHeaderを使わない単体レイアウトなので、
            カード内に明示的なリンクを置く。 */}
        <a className="btn-ghost" href="/" style={{ alignSelf: 'flex-start' }}>← トップへ</a>
        <div style={{ fontWeight: 700, fontSize: 18 }}>専門家ログイン</div>
        <input className="input" type="email" placeholder="メールアドレス" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <div style={{ position: 'relative' }}>
          <input
            className="input"
            type={showPassword ? 'text' : 'password'}
            placeholder="パスワード"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="muted"
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              fontSize: 12,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            {showPassword ? '隠す' : '表示'}
          </button>
        </div>
        {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}
        <button className="btn-primary" type="submit" disabled={loading}>{loading ? '確認中…' : 'ログイン'}</button>
        {/* パスワード再設定フローが一切なかったため追加（2026-11-21、
            「パスワード忘れた場合どうするんだっけ？」との指摘を受けて）。 */}
        <a href="/expert/forgot-password" className="muted" style={{ fontSize: 13, textAlign: 'center', textDecoration: 'underline' }}>
          パスワードを忘れた方はこちら
        </a>
        <a className="btn-ghost" href={registerHref} style={{ textAlign: 'center' }}>新規登録はこちら</a>
        {/* 田村さんから「一般ユーザーと専門家のログインページが分かりやすいように、
            ログイン画面でもなにかわかるようになっているといい」との指摘を受けて
            追加（2026-12-06）。ここは専門家・経験者向けのログインなので、
            一般ユーザー（保護者）側に来てしまった人のための案内リンクを置く。 */}
        <a href={accountLoginHref} className="muted" style={{ fontSize: 13, textAlign: 'center', textDecoration: 'underline' }}>
          一般ユーザー（保護者）としてログインする方はこちら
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
    </div>
  );
}

export default function ExpertLoginPage() {
  return (
    <Suspense fallback={null}>
      <ExpertLoginForm />
    </Suspense>
  );
}
