import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getSupabaseAdmin } from '@/lib/supabase';
import { CATS } from '@/lib/categories';

// 相談詳細ページ（/result/[id]）ごとに、カテゴリ・質問文を載せたOGP画像を動的生成する。
// Xでのシェア時に表示される灰色のプレースホルダー枠をなくすために追加（2026-10-13）。
// 日本語フォントはビルド時にバンドルすると容量が大きくなりすぎるため、
// Google Fontsの「text」パラメータでそのページに実際に使う文字だけに絞った
// サブセットフォントを、リクエスト時に取得する（Satori/ImageResponseのツールチェーンで
// よく使われる方法）。woff2を返されるとSatoriが読めないため、
// woff2非対応として扱われる古いUser-Agentでリクエストし、ttf/otf形式を取得する。
async function loadGoogleFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const familyParam = encodeURIComponent('M PLUS Rounded 1c');
    const cssUrl = `https://fonts.googleapis.com/css2?family=${familyParam}:wght@800&text=${encodeURIComponent(text)}`;
    const cssRes = await fetch(cssUrl, {
      headers: {
        // woff2非対応の古いUAを装うことで、Satoriが読めるttf/otf形式のURLを引き出す。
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
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('consultations')
    .select('category, question, answer, crisis_detected')
    .eq('id', id)
    .eq('hidden', false)
    .single();

  const catLabel = data ? CATS[data.category]?.label || CATS.other.label : '';
  const questionSource = data ? data.question.replace(/\s+/g, ' ').trim() : '';
  const isCrisis = !!(data && data.crisis_detected);

  // 2026-12-13追記：以前はここに一言要約（one_liner）を使った格言カードを出していたが、
  // 「普通にシェアしたときは一言カードではなく、どうする先生の回答テキストが出る画像に
  // したい」との指摘を受けて、回答本文の抜粋を表示する方式に戻した。一言カード自体は
  // 専用の/result/[id]/hitokotoページ（2026-11-13追加）に切り出し済みなので、ここで
  // one_linerを扱う必要はなくなっている。
  // 希死念慮・自傷等の安全上書きが発動した相談（crisis_detected）は、回答本文を
  // 画像にも出さない（結果ページ側のrobots: noindexと同じ安全上の配慮）。その場合は
  // 従来どおり質問文だけを引用符で見せる。
  const question = questionSource.length > (isCrisis ? 60 : 40) ? `${questionSource.slice(0, isCrisis ? 60 : 40)}…` : questionSource;
  const answerSource = data && !isCrisis ? data.answer.replace(/\s+/g, ' ').trim() : '';
  const answer = answerSource.length > 70 ? `${answerSource.slice(0, 70)}…` : answerSource;

  const logoData = await readFile(join(process.cwd(), 'public/assets/sensei_logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  // フォントは実際に描画する文字だけに絞って取得する（ブランド名＋カテゴリ＋質問文＋回答抜粋）。
  const fontData = await loadGoogleFont(`どうする先生不登校編${catLabel}${question}${answer}`);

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
          // 自体が落ちる不具合があったため（2026-11-13、Xシェア時にOGP画像が出ない
          // 不具合の原因として判明）、未取得時はキー自体を付けないようにする。
          ...(fontData ? { fontFamily: 'M PLUS Rounded 1c' } : {}),
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {catLabel && (
            <div
              style={{
                display: 'flex',
                alignSelf: 'flex-start',
                background: '#DDEEE8',
                color: '#3D7E65',
                fontSize: 30,
                fontWeight: 700,
                padding: '10px 28px',
                borderRadius: 999,
              }}
            >
              {`${catLabel}の相談から`}
            </div>
          )}
          {!isCrisis && question && (
            <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#6B6B63' }}>
              {`「${question}」`}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              fontSize: isCrisis ? 54 : 46,
              fontWeight: isCrisis ? 700 : 800,
              lineHeight: 1.5,
              color: '#2B2B28',
            }}
          >
            {isCrisis
              ? (question ? `「${question}」` : '不登校のご家庭に、次の一手を。')
              : (answer || '不登校のご家庭に、次の一手を。')}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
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
