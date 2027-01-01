'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MANAPRI_COLUMNS } from '@/lib/data/manapriColumns';
import type { ManapriColumnItem } from '@/app/api/manapri-columns/route';

// サイト全体のフッター。コピーライト表記と、利用規約・プライバシーポリシー・
// 特定商取引法に基づく表記への導線をまとめて置く（2026-10-19追加）。
// それまでフッター自体が存在せず、特商法表記ページへの導線がどこにも無かった
// （「サイトの下にコピーライトとかないけど大丈夫？」との指摘を受けて対応）。
// 主要な静的ページ・ホーム画面にのみ設置する（全ページへの設置はBottomNav
// （固定の下部タブバー）と干渉するため見送り、2026-10-19）。
//
// コピーライトの年は、コンポーネント本体（レンダー関数）の中でnew Date()を呼ぶと、
// Next.js 16のCache Components機能が「レンダー中に変わりうる値」として静的プリレンダー時に
// エラーにする（/privacy等のビルドが失敗した。2026-10-19発覚）。モジュール読み込み時
// （ビルド時）に1回だけ評価される場所に移すことで回避している。
const currentYear = new Date().getFullYear();

// 初期表示用のフォールバック（APIから取得できるまでの間・取得失敗時）。
// lib/data/manapriColumns.tsの手動データを使う（画像は無いのでnull）。
const FALLBACK_COLUMNS: ManapriColumnItem[] = MANAPRI_COLUMNS.map((c) => ({
  title: c.title,
  url: c.url,
  date: c.date,
  imageUrl: null,
}));

// 2027-01-01、ここまでの変遷：
// (1) 「manapriを見る」だけの固定バナー → 「こんな感じではなくて」
// (2) 個別コラムへの地味なテキストリンク → 「バナーはでないの？」
// (3) 白背景のバナーカードを縦に並べる → 「バナーイメージは載せないの？」
//     「縦に並べるより、スライドとかで横に流せるといいな」「更新されたら自動で」
// という指摘を経て、最終的に以下の形にした：
// - manapri.netのWordPress標準REST API（/wp-json/wp/v2/posts）から最新5件を
//   自動取得するAPIルート（app/api/manapri-columns/route.ts）を新設し、
//   アイキャッチ画像つきで表示する（lib/data/manapriColumns.tsの手動更新は
//   不要になった。取得に失敗した場合のみ、そのファイルの手動データに
//   フォールバックする）。
// - 縦リストではなく横スクロールのスライド（カードを横に並べ、
//   overflow-x:auto + scroll-snapで流せるようにする）にした。
export default function Footer() {
  const [columns, setColumns] = useState<ManapriColumnItem[]>(FALLBACK_COLUMNS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/manapri-columns')
      .then((res) => res.json())
      .then((data: { columns?: ManapriColumnItem[] }) => {
        if (!cancelled && Array.isArray(data.columns) && data.columns.length > 0) {
          setColumns(data.columns);
        }
      })
      .catch(() => {
        // 取得に失敗してもフォールバック（初期state）のまま表示を続ける。
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <footer className="site-footer">
      <div className="site-footer-columns">
        <div className="muted" style={{ fontSize: 12, padding: '0 16px' }}>manapriの新着コラム</div>
        <div className="site-footer-columns-slider">
          {columns.map((c) => (
            <a
              key={c.url}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer-column-card"
            >
              {c.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.imageUrl} alt="" className="site-footer-column-image" />
              ) : (
                <div className="site-footer-column-image site-footer-column-image--placeholder" aria-hidden="true" />
              )}
              <div className="site-footer-column-title">{c.title}</div>
              <span className="site-footer-column-cta">コラムを読む ›</span>
            </a>
          ))}
        </div>
      </div>
      <nav className="site-footer-links">
        <Link href="/terms">利用規約・免責事項</Link>
        <Link href="/privacy">プライバシーポリシー</Link>
        <Link href="/tokushoho">特定商取引法に基づく表記</Link>
        {/* 編集方針ページ（2026-12-08追加）。運営者情報・情報の確認方法への導線を
            フッターからも張っておく。 */}
        <Link href="/editorial-policy">編集方針・情報の正確性について</Link>
      </nav>
      {/* 専門家・経験者としてすでに登録した人が、自分のダッシュボード・
          プロフィール編集にたどり着く入り口がURLを知っている人しか使えない状態
          だったため追加（2026-10-31、「わかりやすいような導線にして」との
          依頼を受けて）。ログイン後は自動的にダッシュボードへ進む。
          2026-12-06、田村さんから「一般ユーザーという言葉が出て来なかった」
          「一般ユーザーと専門家のログインページが分かりやすいように、トップページの
          ところにあるとよい」との指摘を受けて、一般ユーザー側へのリンクも並べて
          どちらかすぐ分かるようにした。 */}
      <nav className="site-footer-links">
        <Link href="/account/login">一般ユーザー（保護者）の方はこちら（ログイン）</Link>
        <Link href="/expert/login">専門家・経験者の方はこちら（ログイン）</Link>
      </nav>
      <div className="site-footer-copyright">© {currentYear} manapri</div>
    </footer>
  );
}
