// もしもアフィリエイト「どこでもリンク」機能で、futoko-dosuru.comメディア
// （shop_site_id=697317）× 楽天市場の商品購入プロモーション（promotion_id=54）
// から発行されるリンク形式をそのまま再現したもの（2026-11-12追加）。
// 「どこでもリンク」で生成したHTMLソースを見ると、a_id・p_id・pc_id・pl_idは
// リンク先URLを変えても固定（このメディア×この楽天プロモーション固有の値）で、
// 変わるのは末尾のurlパラメータ（リンク先をURLエンコードしたもの）だけだった。
// そのため、楽天の検索結果URLを自分で組み立ててこの関数に通すだけで、
// 任意のキーワードのアフィリエイトリンクを量産できる。
//
// 親のご褒美クラブ（/gohoubi）で、AIの提案が購入可能な商品（is_product）の場合に、
// その商品カテゴリの楽天市場検索結果へのリンクとして使う。
// Amazonは提携審査中のため未実装（承認後、同じ考え方でlib/amazonAffiliate.ts等を追加予定）。

const MOSHIMO_A_ID = '5891385';
const RAKUTEN_PROMOTION_ID = '54';
const RAKUTEN_PL_ID = '616';

export function buildRakutenSearchUrl(keyword: string): string {
  return `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(keyword)}/`;
}

export function buildRakutenAffiliateLink(targetUrl: string): string {
  const params = new URLSearchParams({
    a_id: MOSHIMO_A_ID,
    p_id: RAKUTEN_PROMOTION_ID,
    pc_id: RAKUTEN_PROMOTION_ID,
    pl_id: RAKUTEN_PL_ID,
    url: targetUrl,
  });
  return `https://af.moshimo.com/af/c/click?${params.toString()}`;
}

// キーワードから楽天市場の検索結果ページへのアフィリエイトリンクを直接組み立てる、
// gohoubi向けのショートカット。
export function buildRakutenSearchAffiliateLink(keyword: string): string {
  return buildRakutenAffiliateLink(buildRakutenSearchUrl(keyword));
}

// 画像・価格付きの「商品カード」表示用（2026-11-29追加）。
// 楽天ウェブサービス商品検索API（openapi.rakuten.co.jp）は本来これを動的に取得できるが、
// アプリ登録ページ（webservice.rakuten.co.jp/app/create）が現在アクセス不可のため、
// 次善策としてlib/amazonAffiliate.tsと同じ考え方で、代表的なキーワードについて
// 人手で選定した商品の画像URL・価格・商品ページURLを静的に登録する。
// 画像URL・価格は楽天アフィリエイトの商品リンク作成画面（affiliate.rakuten.co.jp）で
// 2026-11-29に確認したもの。価格は変動するため、表示は「参考価格」として扱う。
export type CuratedRakutenProduct = {
  name: string;
  imageUrl: string;
  price: string;
  itemUrl: string;
};

const CURATED_RAKUTEN_PRODUCTS: { keywords: string[]; product: CuratedRakutenProduct }[] = [
  {
    keywords: ['入浴剤', 'バスソルト', 'お風呂グッズ', 'バスグッズ'],
    product: {
      name: '入浴剤 エプソムソルト(3kg)',
      imageUrl: 'https://thumbnail.image.rakuten.co.jp/@0_mall/libertylife/cabinet/sale/b_epsom_3kg_fr.jpg',
      price: '1,980円',
      itemUrl: 'https://item.rakuten.co.jp/libertylife/201019-2/',
    },
  },
  {
    keywords: ['コーヒー', 'ドリップコーヒー', 'ドリップパック'],
    product: {
      name: 'UCC 職人の珈琲 ワンドリップコーヒー リッチブレンド(7g×100袋)',
      imageUrl: 'https://thumbnail.image.rakuten.co.jp/@0_mall/soukaidrink/cabinet/449/4901201147449.jpg',
      price: '3,996円',
      itemUrl: 'https://item.rakuten.co.jp/soukaidrink/4901201147449/?variantId=4901201147449',
    },
  },
  {
    keywords: ['お菓子', 'スイーツ', '洋菓子', 'ケーキ', 'チョコ'],
    product: {
      name: 'リンツ チョコレート リンドール テイスティングセット(16個入)',
      imageUrl: 'https://thumbnail.image.rakuten.co.jp/@0_mall/lindt-chocolate/cabinet/imgrc0124125393.jpg',
      price: '2,980円',
      itemUrl: 'https://item.rakuten.co.jp/lindt-chocolate/9800606/',
    },
  },
  {
    keywords: ['文房具', '文具', 'ステーショナリー'],
    product: {
      name: 'ねこ型 ダブルクリップ(12個入り)',
      imageUrl: 'https://thumbnail.image.rakuten.co.jp/@0_mall/auc-prendre/cabinet/img16/pr-catclip-w.jpg',
      price: '698円',
      itemUrl: 'https://item.rakuten.co.jp/auc-prendre/pr-catclip/?variantId=pr-catclip',
    },
  },
];

export function findCuratedRakutenProduct(keyword: string): CuratedRakutenProduct | null {
  const normalized = keyword.toLowerCase();
  for (const entry of CURATED_RAKUTEN_PRODUCTS) {
    if (entry.keywords.some((k) => normalized.includes(k.toLowerCase()))) {
      return entry.product;
    }
  }
  return null;
}

export function buildRakutenProductAffiliateLink(itemUrl: string): string {
  return buildRakutenAffiliateLink(itemUrl);
}
