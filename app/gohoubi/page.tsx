import type { Metadata } from 'next';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import GohoubiClient from './GohoubiClient';

// 「親のご褒美クラブ」機能（2026-11-10追加）。今日あったこと・頑張ったことを一言入れると、
// 今の自分に合ったご褒美（頑張りをねぎらう小さな行動）を提案するミニツール。/kotoba
// （子どもの本音翻訳）と同じ、ログイン不要・入口バナーから使う位置づけ。
const TITLE = '親のご褒美クラブ';
const SUBTITLE = '今日もがんばった自分に、ご褒美を';
const DESC = '今日あったこと・頑張ったことを一言書くと、今のあなたに合ったご褒美を提案します。';

// generateMetadataがsearchParamsを読むようになった（2026-11-30、シェア画像対応）ため、
// このルートはCache Componentsのinstant navigation validationの対象になる。
// 他の動的ルート（app/result/[id]/page.tsx等）と同じくinstant=falseで対象外にする。
export const instant = false;

// Xシェア時のOGP画像を、共通の「どうする先生」バナーではなく、シェアした提案内容を
// 反映した画像（app/api/gohoubi-og/route.tsx）にするための対応（2026-11-30追加）。
// GohoubiClient.tsxのシェアボタンが ?st=<提案タイトル>&si=<shop_keyword> 付きの
// URLを共有するので、このクエリがある場合だけ画像を差し替える。クエリが無い通常の
// アクセス（検索流入等）では従来通りサイト共通の画像のままにする（canonicalも
// クエリ無しのURLに固定し、重複コンテンツ扱いを避ける）。
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ st?: string; si?: string }>;
}): Promise<Metadata> {
  const { st, si } = await searchParams;
  const base: Metadata = {
    title: `${TITLE}（${SUBTITLE}） | ${SITE_NAME}`,
    description: DESC,
    alternates: { canonical: `${SITE_URL}/gohoubi` },
  };
  if (!st) return base;

  const ogImageUrl = `${SITE_URL}/api/gohoubi-og?${new URLSearchParams({
    st,
    ...(si ? { si } : {}),
  })}`;
  return {
    ...base,
    openGraph: {
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: `今日のご褒美は「${st}」にしました` }],
    },
    twitter: {
      card: 'summary_large_image',
      images: [ogImageUrl],
    },
  };
}

export default function GohoubiPage() {
  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="sr-only">{TITLE}（{SUBTITLE}）</h1>
          <GohoubiClient />
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
