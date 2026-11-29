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

// 画像・価格付きの「商品カード」表示用（2026-11-29追加、同日中に本家リンクへ更新）。
// 楽天ウェブサービス商品検索API（openapi.rakuten.co.jp）は本来これを動的に取得できるが、
// アプリ登録ページ（webservice.rakuten.co.jp/app/create）が現在アクセス不可のため、
// 次善策として代表的なキーワードについて人手で選定した商品を静的に登録する。
//
// リンク・画像は、futoko-dosuru.com名義で新たに開設した楽天アフィリエイト本体
// （affiliate.rakuten.co.jp、もしもアフィリエイトとは別の直接提携）の「商品リンクを
// 作成」ツールで、2026-11-29に実際に生成したHTMLソースからそのまま抜き出したもの。
// affiliateUrlはhb.afl.rakuten.co.jp/ichiba/配下のクリックトラッキングリンク
// （?pc=商品URL＆link_type=picttext＆ut=表示設定）、imageUrlはhbb.afl.rakuten.co.jp/hgb/
// 配下の画像トラッキングリンク（元画像をme_id・item_id付きでプロキシしたもの、
// 240x240にリサイズ）。どちらも商品ごとに発行される固有のトラッキングIDを含むため、
// 検索結果からの量産はできず、1商品ずつこのツールで生成する必要がある
// （buildRakutenSearchAffiliateLink的な汎用関数は作れない）。
// 価格は変動するため、表示は「参考価格」として扱う。
export type CuratedRakutenProduct = {
  name: string;
  imageUrl: string;
  price: string;
  affiliateUrl: string;
};

const CURATED_RAKUTEN_PRODUCTS: { keywords: string[]; product: CuratedRakutenProduct }[] = [
  {
    keywords: ['入浴剤', 'バスソルト', 'お風呂グッズ', 'バスグッズ'],
    product: {
      name: '入浴剤 エプソムソルト(3kg)',
      imageUrl:
        'https://hbb.afl.rakuten.co.jp/hgb/5a211585.f5a224fe.5a211586.b39beabc/?me_id=1381763&item_id=10000488&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Flibertylife%2Fcabinet%2Fsale%2Fb_epsom_3kg_fr.jpg%3F_ex%3D240x240&s=240x240&t=picttext',
      price: '1,980円',
      affiliateUrl:
        'https://hb.afl.rakuten.co.jp/ichiba/5a211585.f5a224fe.5a211586.b39beabc/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Flibertylife%2F201019-2%2F&link_type=picttext&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0dGV4dCIsInNpemUiOiIyNDB4MjQwIiwibmFtIjoxLCJuYW1wIjoicmlnaHQiLCJjb20iOjEsImNvbXAiOiJkb3duIiwicHJpY2UiOjEsImJvciI6MSwiY29sIjoxLCJiYnRuIjoxLCJwcm9kIjowLCJhbXAiOmZhbHNlfQ%3D%3D',
    },
  },
  {
    keywords: ['コーヒー', 'ドリップコーヒー', 'ドリップパック'],
    product: {
      name: 'UCC 職人の珈琲 ワンドリップコーヒー リッチブレンド(7g×100袋)',
      imageUrl:
        'https://hbb.afl.rakuten.co.jp/hgb/5a212ae9.75faf6cb.5a212aea.b7fdcc83/?me_id=1306273&item_id=10011156&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fsoukaidrink%2Fcabinet%2F449%2F4901201147449.jpg%3F_ex%3D240x240&s=240x240&t=picttext',
      price: '3,996円',
      affiliateUrl:
        'https://hb.afl.rakuten.co.jp/ichiba/5a212ae9.75faf6cb.5a212aea.b7fdcc83/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fsoukaidrink%2F4901201147449%2F&link_type=picttext&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0dGV4dCIsInNpemUiOiIyNDB4MjQwIiwibmFtIjoxLCJuYW1wIjoicmlnaHQiLCJjb20iOjEsImNvbXAiOiJkb3duIiwicHJpY2UiOjEsImJvciI6MSwiY29sIjoxLCJiYnRuIjoxLCJwcm9kIjowLCJhbXAiOmZhbHNlfQ%3D%3D',
    },
  },
  {
    keywords: ['お菓子', 'スイーツ', '洋菓子', 'ケーキ', 'チョコ'],
    product: {
      name: 'リンツ チョコレート リンドール テイスティングセット(16個入)',
      imageUrl:
        'https://hbb.afl.rakuten.co.jp/hgb/5a212b23.f3ea10fe.5a212b25.9cef430a/?me_id=1331692&item_id=10001570&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Flindt-chocolate%2Fcabinet%2Fimgrc0124125393.jpg%3F_ex%3D240x240&s=240x240&t=picttext',
      price: '2,980円',
      affiliateUrl:
        'https://hb.afl.rakuten.co.jp/ichiba/5a212b23.f3ea10fe.5a212b25.9cef430a/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Flindt-chocolate%2F9800606%2F&link_type=picttext&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0dGV4dCIsInNpemUiOiIyNDB4MjQwIiwibmFtIjoxLCJuYW1wIjoicmlnaHQiLCJjb20iOjEsImNvbXAiOiJkb3duIiwicHJpY2UiOjEsImJvciI6MSwiY29sIjoxLCJiYnRuIjoxLCJwcm9kIjowLCJhbXAiOmZhbHNlfQ%3D%3D',
    },
  },
  {
    keywords: ['文房具', '文具', 'ステーショナリー'],
    product: {
      name: 'ねこ型 ダブルクリップ(12個入り)',
      imageUrl:
        'https://hbb.afl.rakuten.co.jp/hgb/5a2129a3.82b3403f.5a2129a4.5fd305ec/?me_id=1313202&item_id=10008122&pc=https%3A%2F%2Fthumbnail.image.rakuten.co.jp%2F%400_mall%2Fauc-prendre%2Fcabinet%2Fimg16%2Fpr-catclip-w.jpg%3F_ex%3D240x240&s=240x240&t=picttext',
      price: '698円',
      affiliateUrl:
        'https://hb.afl.rakuten.co.jp/ichiba/5a2129a3.82b3403f.5a2129a4.5fd305ec/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fauc-prendre%2Fpr-catclip%2F&link_type=picttext&ut=eyJwYWdlIjoiaXRlbSIsInR5cGUiOiJwaWN0dGV4dCIsInNpemUiOiIyNDB4MjQwIiwibmFtIjoxLCJuYW1wIjoicmlnaHQiLCJjb20iOjEsImNvbXAiOiJkb3duIiwicHJpY2UiOjEsImJvciI6MSwiY29sIjoxLCJiYnRuIjoxLCJwcm9kIjowLCJhbXAiOmZhbHNlfQ%3D%3D',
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

// Xシェア文に添える、1本に絞ったアフィリエイトリンク（2026-11-30追加）。
// 厳選商品があればその正式な楽天アフィリエイトリンク（画像カードと同じ本家リンク）、
// なければ楽天市場の検索結果へのリンクにフォールバックする。
// シェア文に載せる場合は、ステマ規制（景品表示法）対応として必ず「（PR）」等の
// 広告表示を添えること（呼び出し側のGohoubiClient.tsxで対応）。
export function getShareAffiliateLink(keyword: string): string {
  const curated = findCuratedRakutenProduct(keyword);
  return curated ? curated.affiliateUrl : buildRakutenSearchAffiliateLink(keyword);
}
