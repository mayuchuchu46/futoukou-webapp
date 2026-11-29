import { getShareAffiliateLink } from './rakutenAffiliate';

// Xシェア文・OGP画像クエリの組み立てを一箇所にまとめたもの（2026-11-30追加）。
// GohoubiClient.tsx（本体の結果）・VoicesClient.tsx（みんなのご褒美一覧）・
// app/gohoubi/voices/[id]/page.tsx（個別投稿ページ）の3箇所で同じロジックが
// 必要になったため切り出した。

export type ShareableSuggestion = {
  title: string;
  is_product?: boolean;
  shop_keyword?: string;
};

// シェア対象の提案を選ぶ。preferredTitleに一致する提案があればそれ（「やってみる」を
// 選んだ提案を優先したい場合）、無ければ先頭の提案。
export function pickShareSuggestion(
  suggestions: ShareableSuggestion[],
  preferredTitle?: string | null
): ShareableSuggestion | undefined {
  if (preferredTitle) {
    const found = suggestions.find((s) => s.title === preferredTitle);
    if (found) return found;
  }
  return suggestions[0];
}

// Xシェア文。商品提案（is_product）の場合は、楽天アフィリエイトリンクを
// 景品表示法のステマ規制対応として「（PR）」表示付きで添える。
export function buildGohoubiShareText(suggestion: ShareableSuggestion | undefined): string {
  if (!suggestion) return '';
  if (suggestion.is_product && suggestion.shop_keyword) {
    const link = getShareAffiliateLink(suggestion.shop_keyword);
    return `今日のご褒美は「${suggestion.title}」にしました。\n気になった方はこちら（PR）→ ${link}`;
  }
  return `今日のご褒美は「${suggestion.title}」にしました。`;
}

// app/api/gohoubi-og/route.tsxに渡すクエリ（シェア内容を反映したOGP画像用）。
export function buildGohoubiOgParams(suggestion: ShareableSuggestion | undefined): URLSearchParams {
  const params = new URLSearchParams({ st: suggestion?.title || '' });
  if (suggestion?.is_product && suggestion.shop_keyword) {
    params.set('si', suggestion.shop_keyword);
  }
  return params;
}
