import Link from 'next/link';
import Image from 'next/image';

// 「子どもの本音翻訳」（/kotoba）への誘導バナー。もとはapp/HomeClient.tsx内に
// 直書きしていたJSXを、PC（960px以上）ではPcSidebar側にも同じものを出したい
// （「PCはこの２つはサイドにおくのでいいかも」との指摘を受けて、FutoukouDataTeaserと
// 合わせてサイドへ移動）ため、FutoukouDataTeaserと同じ形でコンポーネント化した
// （2026-11-09）。
//
// [2026-11-29] 「子どもの本音翻訳・親のご褒美クラブもデザイン改善して」との指摘を
// 受けて、塗りつぶしバッジ型から見直し。この2つは「入力すると提案が返ってくる
// ミニツール」という役割は変えず、CTAバナーのままにしつつ、アイコンを円形バッジに
// 収めて見出しをテキストのみに整理し、細い枠線に変更して圧迫感を減らした
// （GohoubiTeaser.tsxと共通デザイン）。語録（GorokuTeaser.tsx）は「読んで良さを
// 感じる」コンテンツなので、こちらとは別に引用カード風デザインのまま据え置き。
//
// [2026-11-29 追記] 「アイコンのイラストもっとかわいくして」との指摘を受けて、
// 絵文字💬からサイト既存の手描き風イラストアイコン（/assets/icon_comment.png、
// app/result等のicon_bulbと同じシリーズ）に変更。ブランドカラーの線画で統一感が出る。
export default function KotobaTeaser() {
  return (
    <Link
      href="/kotoba"
      className="card home-kotoba-link"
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
        <Image src="/assets/icon_comment.png" alt="" width={22} height={22} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontWeight: 800, fontSize: 14.5, color: 'var(--main)' }}>子どもの本音翻訳</span>
        <span style={{ display: 'block', fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>子供が言った一言を、気持ちと返し方に変換します</span>
      </span>
      <span style={{ flex: '0 0 auto', color: 'var(--main)', fontWeight: 700 }}>›</span>
    </Link>
  );
}
