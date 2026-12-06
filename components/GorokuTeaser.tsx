'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// 「どうする先生語録」（/goroku）への誘導バナー。
//
// [2026-11-29] 当初はcomponents/KotobaTeaser.tsx・GohoubiTeaser.tsxと全く同じ見た目
// （アイコン＋塗りつぶしバッジ＋1行説明文のCTA型）で実装していたが、「もうちょっと
// デザイン洗練させられないか」との指摘を受けて作り直した。kotoba/gohoubiは
// 「入力すると提案が返ってくるミニツール」なので一覧性より行動喚起（CTA）が主役だが、
// goroku語録は「読んで良さを感じてもらう」コンテンツなので、実際の語録本文を引用風に
// 大きく見せる、編集コンテンツ寄りのカードデザインに変更した。装飾の引用符
// （var(--main)の薄い色）、語録本文はイタリック体で2行までクランプ（.qtext-clamp-2）。
// kotoba/gohoubi側はCTA型のまま変更していない（それぞれの役割に合わせて差別化する
// 方針）。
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
        gap: 12,
        margin: '0 0 10px',
        padding: '14px 16px',
        border: '1px solid var(--border)',
        background: 'linear-gradient(135deg, #ffffff 0%, var(--bg) 100%)',
        textDecoration: 'none',
        color: 'inherit',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 背景に薄く大きな引用符を置き、「語録＝引用」であることを雰囲気で伝える
          装飾（クリックには関与しないdecorative要素）。 */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: -6,
          top: -22,
          fontSize: 86,
          lineHeight: 1,
          fontWeight: 800,
          color: 'var(--main)',
          opacity: 0.1,
          fontFamily: 'Georgia, serif',
        }}
      >
        “
      </span>
      <span style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <span
          style={{
            display: 'inline-block',
            fontWeight: 800,
            fontSize: 12,
            color: 'var(--main)',
            letterSpacing: '0.04em',
            marginBottom: 5,
          }}
        >
          どうする先生語録
        </span>
        <span
          className="qtext-clamp-2"
          style={{
            // 2026-12-07修正：インラインstyleのdisplay:'block'がCSSクラス側の
            // display:-webkit-box（.qtext-clamp-2、line-clamp用）を上書きしてしまい
            // 2行クランプが効いていなかった（GohoubiTeaser.tsxと同じ原因・同時修正）。
            fontSize: 14.5,
            fontStyle: 'italic',
            fontWeight: 600,
            lineHeight: 1.5,
            color: 'var(--text)',
          }}
        >
          {preview ? `「${preview}」` : '毎日朝と夜につぶやいている、ひとこと'}
        </span>
      </span>
      <span style={{ flex: '0 0 auto', color: 'var(--main)', fontWeight: 700 }}>›</span>
    </Link>
  );
}
