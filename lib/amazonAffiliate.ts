// Amazonアソシエイト連携（2026-11-29追加）。lib/rakutenAffiliate.tsと同じ考え方で、
// 親のご褒美クラブ（/gohoubi）の提案のうち「購入可能なモノ」について、Amazonの
// アソシエイトリンクを添える。もしもアフィリエイト経由の楽天とは異なり、Amazon本体の
// アソシエイト・セントラルで直接発行したトラッキングID（futoko-dosuru.com用、2026-11-29作成）
// をtagパラメータとして付与するだけの最小構成。
//
// Amazon Product Advertising API（画像・価格を動的取得できるAPI）は、紹介実績の
// あるアソシエイトしか申請できないため、現時点（実績ゼロ）では利用できない。また
// SiteStripeも画像/バナーウィジェットは提供しておらずテキストリンクのみのため、
// 「商品画像付きカード」を動的生成することは現状不可能。
//
// そのため、lib/gohoubi.tsのshop_keyword（AIが生成する自由文字列、例：「入浴剤」
// 「ドリップコーヒー」）のうち、代表的なキーワードについては人手で選定した具体的な
// 商品（ASIN）への直接リンクを返す。該当するキーワードが無い場合は、従来通りの
// Amazon検索結果ページへのリンクにフォールバックする。
//
// 商品は2026-11-29にAmazon.co.jp上で目視確認（レビュー件数・評価・内容の妥当性）の
// 上で選定。価格は変動するため、ここでは価格情報は保持せず、Amazonの商品ページに
// 直接飛ばす（価格はAmazon側の表示を参照してもらう）。
//
// 参照: lib/rakutenAffiliate.ts（同じgohoubi向けの実装パターン）

const AMAZON_ASSOCIATE_TAG = 'dosuru0a-22';

// キーワード（部分一致・小文字区別なし）→ 厳選したASINのマッピング。
// 複数のキーワードが同じ商品を指すよう、代表的な言い回しを並べている。
const CURATED_PRODUCTS: { keywords: string[]; asin: string }[] = [
  {
    // 入浴剤
    keywords: ['入浴剤', 'バスソルト', 'お風呂', 'バスグッズ'],
    asin: 'B077H1MXVV', // BARTH 中性 重炭酸 入浴剤 90錠(30回分)
  },
  {
    // ドリップコーヒー
    keywords: ['コーヒー', 'ドリップコーヒー', 'ドリップパック'],
    asin: 'B06W9K39Y8', // ドトールコーヒー ドリップパック 深煎りブレンド 100杯分
  },
  {
    // お菓子・スイーツ
    keywords: ['お菓子', 'スイーツ', '洋菓子', 'ケーキ', 'チョコ'],
    asin: 'B0D1XM3P1D', // ブールミッシュ BOULMICH ギフトセット(16個入り)
  },
  {
    // 文房具
    keywords: ['文房具', '文具', 'ステーショナリー'],
    asin: 'B0C7ZDBZDD', // サンスター文具 ダイカットクリップ(ウカンムリクリップ)
  },
];

function findCuratedAsin(keyword: string): string | null {
  const normalized = keyword.toLowerCase();
  for (const entry of CURATED_PRODUCTS) {
    if (entry.keywords.some((k) => normalized.includes(k.toLowerCase()))) {
      return entry.asin;
    }
  }
  return null;
}

export function buildAmazonSearchUrl(keyword: string): string {
  const params = new URLSearchParams({ k: keyword });
  return `https://www.amazon.co.jp/s?${params.toString()}`;
}

export function buildAmazonSearchAffiliateLink(keyword: string): string {
  const params = new URLSearchParams({
    k: keyword,
    tag: AMAZON_ASSOCIATE_TAG,
  });
  return `https://www.amazon.co.jp/s?${params.toString()}`;
}

export function buildAmazonProductAffiliateLink(asin: string): string {
  const params = new URLSearchParams({ tag: AMAZON_ASSOCIATE_TAG });
  return `https://www.amazon.co.jp/dp/${asin}?${params.toString()}`;
}

// gohoubiのshop_keywordから最適なAmazonアソシエイトリンクを組み立てる。
// 厳選商品に一致すればその商品ページへ、無ければ検索結果へフォールバックする。
export function buildAmazonAffiliateLink(keyword: string): string {
  const asin = findCuratedAsin(keyword);
  if (asin) {
    return buildAmazonProductAffiliateLink(asin);
  }
  return buildAmazonSearchAffiliateLink(keyword);
}

// UI側でボタン文言を「Amazonで見る（厳選商品）」/「Amazonで探す（検索）」のように
// 出し分けたい場合に使う判定関数。
export function hasCuratedAmazonProduct(keyword: string): boolean {
  return findCuratedAsin(keyword) !== null;
}
