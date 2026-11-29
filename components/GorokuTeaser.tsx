'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// 「どうする先生語録」（/goroku）への誘導バナー。components/KotobaTeaser.tsx・
// GohoubiTeaser.tsxと同じ見た目・パターンで実装（2026-11-29追加）。
// GohoubiTeaserと同様、最新1件のプレビューを/api/goroku/latestから取得して表示する
// （取得できるまで・0件の間は静的な説明文のまま）。
export default function GorokuTeaser() {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/goroku/latest')
      .then((res) => res.json())
      .then((data) => {
        if (data?.latest?.text) setPreview(data.latest.text);
      })
      .catch(() => {});
  }, []);

  return (
    <Link
      href="/goroku"
      className="card home-goroku-link"
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        margin: '0 0 10px',
        padding: '10px 14px',
        border: '2px solid var(--main)',
        background: 'linear-gradient(135deg, #ffffff 0%, var(--sub) 160%)',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <span style={{ flex: '0 0 auto', fontSize: 22, lineHeight: 1 }}>📝</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: 'inline-block',
            fontWeight: 800,
            fontSize: 15,
            color: '#fff',
            background: 'var(--main)',
            padding: '2px 9px',
            borderRadius: 6,
            letterSpacing: '0.02em',
          }}
        >
          どうする先生語録
        </span>
        <span
          style={{
            display: 'block',
            fontSize: 11.5,
            color: 'var(--muted)',
            marginTop: 4,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {preview || '毎日朝と夜につぶやいている、ひとこと'}
        </span>
      </span>
      <span style={{ flex: '0 0 auto', color: 'var(--main)', fontWeight: 700 }}>›</span>
    </Link>
  );
}
