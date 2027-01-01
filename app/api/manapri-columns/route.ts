import { NextResponse } from 'next/server';
import { MANAPRI_COLUMNS } from '@/lib/data/manapriColumns';

// manapri（manapri.net、ユーザー自身が運営する姉妹サイト）の新着コラムを
// 自動取得するAPI（2027-01-01追加）。
//
// 「更新されたら自動で」との要望を受けて、lib/data/manapriColumns.tsの手動
// メンテナンスから、WordPress標準のREST API（/wp-json/wp/v2/posts）を使った
// 自動取得に切り替えた。manapri.netはWordPressで構築されており、このAPIは
// 特別な設定をしなければ既定で有効になっている（無効化・非公開化されている
// 場合はこのルート側で検知できないため、その場合はfetch失敗として扱う）。
//
// 本番環境（Vercel等）からは通常どおり外部サイトへfetchできるが、この開発
// 環境（サンドボックス）はネットワークがパッケージレジストリ等に制限されて
// おり、manapri.netへのfetchはここでは検証できない（手元のnpm run build時は
// 必ず失敗する）。そのため、fetchが失敗した場合は例外を投げず、
// lib/data/manapriColumns.tsの手動データにフォールバックする設計にしている
// （本番で万一WP REST APIが無効化・変更された場合も、サイトの表示自体は
// 壊れない）。
//
// このNext.jsのCache Components機能はRoute Handlerでのrevalidate指定と
// 互換性が無いため指定しない（付けるとビルドエラーになる）。fetch側もcache:
// 'no-store'にしており、呼ばれるたびに都度取得する（クライアント側
// （Footer.tsx）はマウント時に1回だけ呼ぶため、過度な呼び出しにはならない）。
type WpPost = {
  link: string;
  date: string;
  title: { rendered: string };
  _embedded?: {
    'wp:featuredmedia'?: { source_url: string }[];
  };
};

export type ManapriColumnItem = {
  title: string;
  url: string;
  date: string;
  imageUrl: string | null;
};

function stripHtml(html: string): string {
  // WP REST APIのtitle.renderedは &amp; 等のHTMLエンティティを含むことがあるため、
  // 主要なものだけ簡易に戻す（タグ自体はタイトルに含まれない想定）。
  return html
    .replace(/&amp;/g, '&')
    .replace(/&#8217;/g, '’')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–');
}

export async function GET() {
  try {
    const res = await fetch('https://manapri.net/wp-json/wp/v2/posts?per_page=5&_embed=1', {
      // Route Handlerのrevalidateと二重にならないよう、fetch自体は毎回取得する。
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`manapri.net REST API returned ${res.status}`);
    const posts = (await res.json()) as WpPost[];
    if (!Array.isArray(posts) || posts.length === 0) throw new Error('empty response');

    const columns: ManapriColumnItem[] = posts.map((p) => ({
      title: stripHtml(p.title.rendered),
      url: p.link,
      date: p.date.slice(0, 10),
      imageUrl: p._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
    }));

    return NextResponse.json({ columns, source: 'live' });
  } catch {
    // 取得失敗時は手動データにフォールバック（imageUrlは持っていないためnull）。
    const columns: ManapriColumnItem[] = MANAPRI_COLUMNS.map((c) => ({
      title: c.title,
      url: c.url,
      date: c.date,
      imageUrl: null,
    }));
    return NextResponse.json({ columns, source: 'fallback' });
  }
}
