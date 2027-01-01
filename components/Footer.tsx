import Link from 'next/link';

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

export default function Footer() {
  return (
    <footer className="site-footer">
      {/* manapri（manapri.net）のコラムへの導線（2027-01-01追加、「どうする先生の
          ページに、manapriのコラム乗っけたい」との依頼を受けて）。個別記事の
          関連コラムリンク（lib/data/news.tsのrelatedColumn、記事ごとに手動設定）
          とは別に、サイト全体向けの固定バナーとしてフッターに設置した。
          中身の更新はmanapri側で行うため、こちら側の保守は不要。 */}
      <a
        href="https://manapri.net/"
        target="_blank"
        rel="noopener noreferrer"
        className="card"
        style={{
          alignItems: 'flex-start',
          gap: 2,
          textDecoration: 'none',
          color: 'inherit',
          margin: '0 16px 16px',
        }}
      >
        <div className="muted" style={{ fontSize: 12 }}>運営：まゆみん（manapri）</div>
        <div className="answer-label" style={{ fontSize: 14 }}>不登校に関するコラムも発信しています</div>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>manapriを見る ›</span>
      </a>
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
