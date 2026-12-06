'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// アカウント連携フォーム（2026-12-06追加）。会員・専門家どちらか片方にだけログイン中で、
// 同じメールアドレスのもう片方のアカウントも存在する場合にアカウントページへ表示する
// （出し分けはapp/account/page.tsxのAccountLinkSection側で行う）。
export default function AccountLinkForm({ description, placeholder }: { description: string; placeholder: string }) {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/account/link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || '連携に失敗しました');
      return;
    }
    setLoading(false);
    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <div className="card" style={{ gap: 6 }}>
        <div style={{ fontWeight: 700 }}>連携しました</div>
        <div className="muted" style={{ fontSize: 13 }}>
          次回からは、いま入力したパスワードでどちらのログイン画面からでも両方にログインできます。
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card" style={{ gap: 10, alignItems: 'flex-start' }}>
      <div style={{ fontWeight: 700 }}>アカウントを連携する</div>
      <div className="muted" style={{ fontSize: 13 }}>{description}</div>
      <input
        className="input"
        type="password"
        placeholder={placeholder}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        style={{ width: '100%' }}
      />
      {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}
      <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
        {loading ? '連携中…' : '連携する'}
      </button>
    </form>
  );
}
