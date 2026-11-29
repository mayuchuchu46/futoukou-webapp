import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { findCuratedRakutenProduct } from '@/lib/rakutenAffiliate';

// 親のご褒美クラブ（/gohoubi）のXシェア用OGP画像（2026-11-30追加）。
// これまで/gohoubiは全ページ共通の「どうする先生」バナー（/og-image.png）が
// そのままシェアカードに出ていたが、「シェアした提案の内容がわかる画像にしたい」
// との要望を受けて、シェアごとに内容を反映した画像をここで動的生成するようにした。
// 仕組みはapp/result/[id]/quote-image/route.tsxと同じ
// （next/og + Google Fontsのサブセット取得）。
//
// GohoubiClient.tsx側のシェアボタンが、シェアするURLに
// ?st=<提案タイトル>&si=<shop_keyword（商品提案の場合のみ）> を付けて
// 共有するので、app/gohoubi/page.tsxのgenerateMetadataがこのURLを
// openGraph.images / twitter.imagesとして指定する。
// siに厳選商品（lib/rakutenAffiliate.tsのCURATED_RAKUTEN_PRODUCTS）が
// 見つかった場合は商品画像・商品名・参考価格も表示し、見つからない場合や
// 行動・体験提案（siなし）の場合はタイトルのみのテキストカードにする。

async function loadGoogleFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const familyParam = encodeURIComponent('M PLUS Rounded 1c');
    const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@800&text=${encodeURIComponent(text)}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 6.1; Trident/7.0; rv:11.0) like Gecko',
      },
    });
    const css = await cssRes.text();
    const match = css.match(/src: url\(([^)]+)\)/);
    if (!match) return null;
    const fontRes = await fetch(match[1]);
    if (fontRes.status !== 200) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

const FALLBACK_TITLE = '今日もがんばった自分に、ご褒美を';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const title = (searchParams.get('st') || FALLBACK_TITLE).slice(0, 60);
  const shopKeyword = searchParams.get('si') || '';
  const product = shopKeyword ? findCuratedRakutenProduct(shopKeyword) : null;

  const logoData = await readFile(join(process.cwd(), 'public/assets/sensei_logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  const fontData = await loadGoogleFont(
    `どうする先生親のご褒美クラブfutoko-dosuru.com今日のご褒美は「」にしました参考価格${title}${product?.name || ''}${product?.price || ''}`
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#FAF8F3',
          padding: '72px',
          position: 'relative',
          ...(fontData ? { fontFamily: 'M PLUS Rounded 1c' } : {}),
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -180,
            right: -180,
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: '#DDEEE8',
            opacity: 0.6,
            display: 'flex',
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              background: '#DDEEE8',
              color: '#3D7E65',
              fontSize: 28,
              fontWeight: 700,
              padding: '8px 26px',
              borderRadius: 999,
            }}
          >
            今日のご褒美
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: title.length > 20 ? 56 : 68,
              fontWeight: 800,
              lineHeight: 1.4,
              color: '#2B2B28',
              maxWidth: 1020,
            }}
          >
            「{title}」にしました
          </div>

          {product && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                background: '#ffffff',
                border: '2px solid #DDEEE8',
                borderRadius: 20,
                padding: 24,
                marginTop: 8,
                width: 720,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                width={140}
                height={140}
                style={{ borderRadius: 14, objectFit: 'cover' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#2B2B28', lineHeight: 1.3, maxWidth: 480 }}>
                  {product.name}
                </div>
                <div style={{ display: 'flex', fontSize: 30, fontWeight: 800, color: '#BF0000' }}>
                  {product.price}（参考価格）
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', height: 2, background: '#E4DECF' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoSrc} width={64} height={64} style={{ borderRadius: '50%' }} />
              <div style={{ display: 'flex', fontSize: 32, fontWeight: 800, color: '#3D7E65' }}>親のご褒美クラブ</div>
            </div>
            <div style={{ display: 'flex', fontSize: 26, fontWeight: 700, color: '#3D7E65' }}>futoko-dosuru.com</div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: fontData ? [{ name: 'M PLUS Rounded 1c', data: fontData, style: 'normal', weight: 800 }] : undefined,
    }
  );
}
