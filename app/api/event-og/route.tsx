import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getCurrentEvents, EVENT_PAGE_TITLE } from '@/lib/data/events';
import { getApprovedEventSubmissions } from '@/lib/eventSubmissions';
import { todayJstDateString } from '@/lib/dailyQuestions';

// イベント・セミナー情報タブ（/gakko?type=event）専用のXシェア用OGP画像
// （2026-12-08、「Xでシェアした時このページ専用の画像にしたい」との要望を受けて追加）。
//
// app/gakko/page.tsxは単一ルートをtype=クエリでタブ切り替えしているため、Next.jsの
// 特殊ファイル（opengraph-image.tsx）は使えない（searchParamsを受け取れず、
// どのタブでシェアしても同じ画像になってしまう。2026-11-06に実際この不具合で
// canonical/OGPがtype=を無視していたことがあり、PAGE_CONTENT[type].ogImageで
// タブごとに画像を出し分ける現行方式に直した経緯がある）。そのため、学びの多様化学校
// タブ等の静的バナー（/og-image-gakko.jpg）とは別に、ここはapp/api/gohoubi-og/route.tsx
// と同じ仕組み（next/og + Google Fontsのサブセット取得）で動的生成し、
// PAGE_CONTENT.event.ogImageからこのルートのURLを参照する。
// 「今申し込める件数」は実データ（EVENTS）から出し、架空の数字は載せない
// （「適当な推測はなし、正確な情報だけを述べる」方針）。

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

export async function GET() {
  const todayJst = todayJstDateString();
  // 2026-12-13、会員投稿イベント（承認済み分）も件数に合算する（app/gakko/page.tsxの
  // <title>・EventExplorer.tsxの一覧件数表示と揃える）。
  const count = getCurrentEvents(todayJst).length + (await getApprovedEventSubmissions(todayJst)).length;
  // 2026-12-08、「心理職にとっては違和感？（保護者向け・専門職向けの件数を合算して
  // いる）」との指摘を受け、合算値であることを明記した（app/gakko/page.tsxの
  // <title>側も同様に修正済み）。
  const countText = `保護者向け・専門職向け計${count}件、参加を受け付けています`;

  const logoData = await readFile(join(process.cwd(), 'public/assets/sensei_logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  const fontData = await loadGoogleFont(
    `${EVENT_PAGE_TITLE}どうする先生不登校編futoko-dosuru.com保護者向けの座談会から専門職・支援者向けの研修まで${countText}`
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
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
            {/* 絵文字は使わない。next/og（Satori）は絵文字を自前のグリフで描けず、
                外部CDN（cdn.jsdelivr.net）へ都度フェッチして画像化するため、そこへの
                到達性が無い環境では生成自体が失敗する（実際に確認済み）。他のOGP画像
                （app/api/gohoubi-og/route.tsx等）も同じ理由で絵文字を使っていない。 */}
            イベント・セミナー情報
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: 56,
              fontWeight: 800,
              lineHeight: 1.4,
              color: '#2B2B28',
              maxWidth: 1020,
            }}
          >
            {EVENT_PAGE_TITLE}
          </div>

          <div style={{ display: 'flex', fontSize: 32, fontWeight: 700, color: '#6B6B63', lineHeight: 1.6, maxWidth: 980 }}>
            保護者向けの座談会・相談会から、専門職・支援者向けの研修まで
          </div>

          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              fontSize: 30,
              fontWeight: 800,
              color: '#3D7E65',
              marginTop: 8,
            }}
          >
            {countText}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', height: 2, background: '#E4DECF' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoSrc} width={64} height={64} style={{ borderRadius: '50%' }} />
              <div style={{ display: 'flex', fontSize: 32, fontWeight: 800, color: '#3D7E65' }}>どうする先生</div>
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
