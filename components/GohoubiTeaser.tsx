'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

// 「親のご褒美クラブ」（/gohoubi）への誘導バナー。components/KotobaTeaser.tsxと
// 同じ見た目・パターンで実装（2026-11-10追加）。
//
// [2026-11-14追加] サイト全体（ホーム本文・PCサイドの両方、PcSidebar経由で
// ほぼ全ページ）に出るバナーのため、「せっかくの投稿をTOPで流したい」という
// 要望を、ここに「みんなのご褒美」最新1件のプレビューを出す形で反映した。
// 取得できた場合はそのプレビュー文言に差し替え、リンク先も一覧ページ
// （/gohoubi/voices）に変える。未取得・0件の間は従来どおり静的な説明文と
// /gohoubiへのリンクのまま（壊れた見た目にしない）。
//
// [2026-11-29] KotobaTeaser.tsxと合わせてデザイン改善。塗りつぶしバッジ型を
// やめて、アイコンを円形バッジに収めた見出しテキストのみの形に整理。
// プレビュー文言も1行省略から2行クランプ（.qtext-clamp-2）に変更し、
// 読める情報量を増やした。
//
// [2026-11-29 追記] 「アイコンのイラストもっとかわいくして」との指摘を受けて、
// 絵文字🎁から、サイトの他アイコン（/assets/icon_*.png＝手描き風・太い線画・
// ブランドカラー）と同じテイストの、ご褒美箱SVGイラストに変更。ちょうど良い
// 「プレゼント箱」のpng素材が無かったため、同じ線画スタイル（var(--main)の
// 太めの輪郭線＋暖色の差し色リボン）でSVGとして描き起こした。
export default function GohoubiTeaser() {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/gohoubi-voices')
      .then((res) => res.json())
      .then((data) => {
        const latest = data?.posts?.[0];
        if (latest?.encouragement) setPreview(latest.encouragement);
      })
      .catch(() => {});
  }, []);

  return (
    <Link
      href={preview ? '/gohoubi/voices' : '/gohoubi'}
      className="card home-gohoubi-link"
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        margin: '0 0 10px',
        padding: '12px 14px',
        border: '1px solid var(--border)',
        background: 'var(--card)',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          flex: '0 0 auto',
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: 'var(--sub)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="10.5" width="17" height="9.5" rx="1.5" fill="#fff" stroke="var(--main)" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="2.5" y="7.5" width="19" height="4" rx="1.3" fill="#F2A33D" stroke="var(--main)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M12 7.5V20" stroke="var(--main)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 7.5c0-2.2-1.6-3.6-3.2-3.6-1.3 0-2.1 1-1.5 2 .5.9 2.1 1.6 4.7 1.6Z" fill="#F2A33D" stroke="var(--main)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 7.5c0-2.2 1.6-3.6 3.2-3.6 1.3 0 2.1 1 1.5 2-.5.9-2.1 1.6-4.7 1.6Z" fill="#fff" stroke="var(--main)" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontWeight: 800, fontSize: 14.5, color: 'var(--main)' }}>親のご褒美クラブ</span>
        <span
          className={preview ? 'qtext-clamp-2' : undefined}
          style={{
            // 2026-12-07修正：インラインstyleのdisplay:'block'がCSSクラス側の
            // display:-webkit-box（.qtext-clamp-2、line-clamp用）を上書きしてしまい、
            // 2行で省略されるはずのプレビュー文言が長文のまま全部表示され、
            // 隣（子どもの本音翻訳）の静的カードと高さが大きくズレて不格好になって
            // いた（「ここの見せ方へん」との指摘）。プレビュー表示時はdisplayを
            // 指定せず、クラス側のdisplay:-webkit-boxをそのまま効かせる。
            display: preview ? undefined : 'block',
            fontSize: 11.5,
            color: 'var(--muted)',
            marginTop: 3,
            lineHeight: 1.5,
          }}
        >
          {preview || '今日の頑張りを入れると、ご褒美を提案します'}
        </span>
      </span>
      <span style={{ flex: '0 0 auto', color: 'var(--main)', fontWeight: 700 }}>›</span>
    </Link>
  );
}
