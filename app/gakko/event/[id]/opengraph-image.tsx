import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EVENTS, eventTargetLabel } from '@/lib/data/events';
import { getApprovedEventSubmissionById } from '@/lib/eventSubmissions';

// イベント個別詳細ページ（/gakko/event/[id]）ごとに、イベント名・開催日を載せた
// OGP画像を動的生成する（2026-12-08、「各イベントページもシェアできるといいなぁ、
// 画像もそれ用にしたい」との要望を受けて追加）。/gakko/school/[no]/opengraph-image.tsx
// と同じ仕組み（next/og + Google Fontsのサブセット取得）を踏襲している。
//
// 絵文字は使わない。next/og（Satori）は絵文字を自前のグリフで描けず、外部CDN
// （cdn.jsdelivr.net）へ都度フェッチして画像化するため、そこへの到達性が無い環境
// （開発時のサンドボックス等）では生成自体が失敗することを確認済み
// （app/api/event-og/route.tsx参照）。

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

export const alt = 'どうする先生（不登校編）';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // 静的データ（EVENTS）に無ければ、会員投稿（承認済み分）を見る
  // （lib/eventSubmissions.ts参照、2026-12-13追加）。
  const event = EVENTS.find((e) => e.id === id) || (await getApprovedEventSubmissionById(id));

  const title = event?.title ?? 'イベント・セミナー情報';
  const badgeText = event ? eventTargetLabel(event.target) : 'イベント・セミナー情報';
  const dateLabel = event?.eventDateLabel ?? '';
  const organizer = event?.organizer ?? '';

  // 会員投稿イベントにチラシ画像が添付されている場合は、それをそのままシェア画像に
  // 使う（2026-12-13追加、「シェア画像は、登録した画像がよいかも」との指摘を受けて）。
  // チラシ画像のほうが内容が一目で伝わりやすいため、文字情報だけの自動生成カードより
  // こちらを優先する。取得に失敗した場合は、従来どおり自動生成カードにフォールバック。
  if (event?.photoUrl) {
    try {
      const photoRes = await fetch(event.photoUrl);
      if (photoRes.ok) {
        const photoBuffer = await photoRes.arrayBuffer();
        const photoContentType = photoRes.headers.get('content-type') || 'image/jpeg';
        const photoSrc = `data:${photoContentType};base64,${Buffer.from(photoBuffer).toString('base64')}`;
        return new ImageResponse(
          (
            <div style={{ width: '100%', height: '100%', display: 'flex', background: '#FAF8F3' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoSrc}
                width={size.width}
                height={size.height}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ),
          size
        );
      }
    } catch {
      // フォールバックして下の自動生成カードを使う
    }
  }

  const logoData = await readFile(join(process.cwd(), 'public/assets/sensei_logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  // フォントは実際に描画する文字だけに絞って取得する（ブランド名＋バッジ文言＋
  // イベント名＋開催日ラベル＋主催者名）。
  const fontData = await loadGoogleFont(`どうする先生不登校編${badgeText}${title}${dateLabel}${organizer}`);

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
          padding: '64px',
          // fontFamily: undefined を明示的にstyleへ渡すと、next/og（@vercel/og）が
          // 内部でfontFamily.split(',')を呼んで例外になりフォント取得失敗時に画像生成
          // 自体が落ちる不具合があるため（school/opengraph-image.tsxの注記参照）、
          // 未取得時はキー自体を付けないようにする。
          ...(fontData ? { fontFamily: 'M PLUS Rounded 1c' } : {}),
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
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
            {badgeText}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: title.length > 24 ? 50 : 60,
              fontWeight: 800,
              lineHeight: 1.4,
              color: '#2B2B28',
              maxWidth: 1040,
            }}
          >
            {title}
          </div>
          {dateLabel && (
            <div style={{ display: 'flex', fontSize: 32, fontWeight: 700, color: '#3D7E65' }}>{dateLabel}</div>
          )}
          {organizer && (
            <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#6B6B63' }}>{organizer}</div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={76} height={76} style={{ borderRadius: '50%' }} />
          <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, color: '#3D7E65' }}>どうする先生</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fontData ? [{ name: 'M PLUS Rounded 1c', data: fontData, style: 'normal', weight: 800 }] : undefined,
    }
  );
}
