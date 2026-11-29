import { buildRakutenSearchAffiliateLink, findCuratedRakutenProduct } from '@/lib/rakutenAffiliate';
import { buildAmazonAffiliateLink, hasCuratedAmazonProduct } from '@/lib/amazonAffiliate';

// 親のご褒美クラブのis_product提案に添える、楽天・Amazonのアフィリエイトリンク部分
// （2026-11-30切り出し）。/gohoubi本体（GohoubiClient.tsx）と「みんなのご褒美」
// 一覧（voices/VoicesClient.tsx）の両方で同じ見た目を出すために共通化した。
export default function GohoubiProductLinks({ shopKeyword }: { shopKeyword: string }) {
  const rakutenProduct = findCuratedRakutenProduct(shopKeyword);
  return (
    <div style={{ width: '100%' }}>
      {rakutenProduct && (
        <a
          href={rakutenProduct.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          style={{
            display: 'flex',
            gap: 10,
            alignItems: 'center',
            border: '1px solid rgba(0,0,0,0.1)',
            borderRadius: 8,
            padding: 8,
            marginBottom: 8,
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={rakutenProduct.imageUrl}
            alt={rakutenProduct.name}
            style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {rakutenProduct.name}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#BF0000', marginTop: 2 }}>
              {rakutenProduct.price}（参考価格）
            </div>
          </div>
          <span className="share-btn" style={{ flexShrink: 0 }}>楽天で見る</span>
        </a>
      )}
      <div style={{ display: 'flex', gap: 8, width: '100%' }}>
        {!rakutenProduct && (
          <a
            className="share-btn"
            style={{ flex: 1, justifyContent: 'center' }}
            href={buildRakutenSearchAffiliateLink(shopKeyword)}
            target="_blank"
            rel="noopener noreferrer sponsored"
          >
            楽天市場で探す
          </a>
        )}
        <a
          className="share-btn"
          style={{ flex: 1, justifyContent: 'center' }}
          href={buildAmazonAffiliateLink(shopKeyword)}
          target="_blank"
          rel="noopener noreferrer sponsored"
        >
          {hasCuratedAmazonProduct(shopKeyword) ? 'Amazonで見る' : 'Amazonで探す'}
        </a>
      </div>
    </div>
  );
}
