// Amazonアソシエイト連携（2026-11-29追加）。lib/rakutenAffiliate.tsと同じ考え方で、
// 親のご褒美クラブ（/gohoubi）の提案のうち「購入可能なモノ」について、Amazonの検索結果
// へのアソシエイトリンクを添える。もしもアフィリエイト経由の楽天とは異なり、Amazon本体の
// アソシエイト・セントラルで直接発行したトラッキングID（futoko-dosuru.com用、2026-11-29作成）
// をtagパラメータとして検索URLに付与するだけの最小構成。
//
// 参照: lib/rakutenAffiliate.ts（同じgohoubi向けの実装パターン）

const AMAZON_ASSOCIATE_TAG = 'dosuru0a-22';

export function buildAmazonSearchAffiliateLink(keyword: string): string {
  const params = new URLSearchParams({
    k: keyword,
    tag: AMAZON_ASSOCIATE_TAG,
  });
  return `https://www.amazon.co.jp/s?${params.toString()}`;
}
