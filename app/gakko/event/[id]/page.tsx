import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { EVENTS, eventFormatLabel, eventTargetLabel, isEventCurrent, type FutokoEvent } from '@/lib/data/events';
import { getApprovedEventSubmissionById } from '@/lib/eventSubmissions';
import { todayJstDateString } from '@/lib/dailyQuestions';
import { buildBreadcrumbJsonLd } from '@/lib/breadcrumbs';
import PrefectureRelatedCard from '@/components/PrefectureRelatedCard';

// イベント・セミナー個別詳細ページ（2026-12-08追加）。
//
// 「どんどんイベント情報追加できる？SEOにも有効？」との質問を受けて追加。それまでは
// 一覧（/gakko?type=event、EventExplorer.tsx）からイベントのカードを押すと、
// いきなり外部の申込ページ（event.url）に飛ぶ構造だった。これだと
// (1) イベントごとの個別URLがサイト内に存在しないため「◯◯ 不登校 セミナー
//     2027年1月」のようなロングテール検索で拾える入口が無い、(2) schema.org/Event
//     の構造化データを埋め込む場所も無い、という2点でSEO上もったいない状態だった。
// そのため、他の施設系ページ（/gakko/school/[no]等）と同じ構成（generateMetadata +
// JSON-LD + パンくず）でこのページを追加し、一覧側のカードリンクも外部URL直リンクから
// この内部ページへのリンクに変更した（EventExplorer.tsx参照）。外部の申込先URLは、
// このページ内の「申し込みはこちら」ボタンから引き続き開ける。
//
// 開催日・申込締切を過ぎたイベント（isEventCurrent=false）は、一覧には出さない方針
// （lib/data/events.ts）と合わせてこのページもnoindexにする。URL自体は直リンクなら
// 引き続き閲覧できる（過去の相談詳細ページ等と同じ考え方）。
export const instant = false;

// 静的データ（EVENTS）に無ければ、会員投稿（event_submissions、承認済み分）を見る。
// 投稿由来のidは `sub-<uuid>` の形（lib/eventSubmissions.ts参照）。
async function findEvent(id: string): Promise<FutokoEvent | null> {
  const staticEvent = EVENTS.find((e) => e.id === id);
  if (staticEvent) return staticEvent;
  return getApprovedEventSubmissionById(id);
}

function buildDescription(event: FutokoEvent): string {
  const intro = `「${event.title}」（${event.organizer}・${eventTargetLabel(event.target)}）`;
  const MAX_LENGTH = 160;
  const budget = MAX_LENGTH - intro.length - 1;
  const body = budget > 0 && event.description.length > budget
    ? `${event.description.slice(0, Math.max(budget - 1, 0))}…`
    : event.description;
  return `${intro}。${body}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await findEvent(id);
  if (!event) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const url = `${SITE_URL}/gakko/event/${event.id}`;
  const title = `${event.title}｜不登校関連のイベント・セミナー - ${SITE_NAME}`;
  const description = buildDescription(event);
  const todayJst = todayJstDateString();
  const current = isEventCurrent(event, todayJst);

  return {
    title,
    description,
    alternates: { canonical: url },
    // 開催日・申込締切を過ぎたイベントは、一覧（EventExplorer）にも出さない方針と
    // 合わせて検索結果にも出さない。ページ自体は直リンクなら引き続き閲覧できる。
    ...(current ? {} : { robots: { index: false, follow: true } }),
    // 2026-12-08、「各イベントページもシェアできるといいなぁ、画像もそれ用に
    // したい」との要望を受けて追加。他の施設系ページ（/gakko/school/[no]等）と
    // 同じく、画像はファイルベースの仕組み（同階層のopengraph-image.tsx）に任せ、
    // ここではimagesを指定しない。
    openGraph: {
      title: event.title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'ja_JP',
    },
    twitter: { card: 'summary_large_image', title: event.title, description },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await findEvent(id);
  if (!event) notFound();

  const url = `${SITE_URL}/gakko/event/${event.id}`;
  const todayJst = todayJstDateString();
  const current = isEventCurrent(event, todayJst);

  // 2027-01-01追加、「場所のマップ」との要望を受けて。会場開催（format==='venue'）
  // イベントのみ対象。FutokoEventには番地までの確認済み住所フィールドが無いため、
  // /gakko/school/[no]等の他の施設系ページと同じ考え方で、主催者名＋都道府県で
  // マップ検索する（架空の住所を作らない。ピンの精度は住所そのものより落ちる）。
  // APIキー不要のGoogleマップ埋め込み（maps.google.com/maps?...&output=embed）を利用。
  const mapQuery = event.format === 'venue' && event.prefecture
    ? `${event.organizer} ${event.prefecture}`
    : null;

  // schema.org/Event構造化データ。Googleのイベント構造化データガイドラインでは
  // startDateが必須のため、開催日が確定しているイベント（オンデマンド配信等、
  // eventDateがnullのものを除く）にのみ付与する（/gakko/school/[no]のJSON-LDと
  // 同じ「情報が十分な場合のみ出す」考え方）。
  const eventAttendanceMode =
    event.format === 'venue'
      ? 'https://schema.org/OfflineEventAttendanceMode'
      : 'https://schema.org/OnlineEventAttendanceMode';
  const jsonLd = event.eventDate
    ? {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: event.title,
        startDate: event.eventDate,
        eventAttendanceMode,
        eventStatus: 'https://schema.org/EventScheduled',
        description: event.description,
        organizer: { '@type': 'Organization', name: event.organizer },
        ...(event.format === 'venue' && event.prefecture
          ? { location: { '@type': 'Place', name: event.prefecture, address: { '@type': 'PostalAddress', addressRegion: event.prefecture, addressCountry: 'JP' } } }
          : { location: { '@type': 'VirtualLocation', url: event.url } }),
        // 2026-12-29追加：参加費が一次情報で未確認（fee: null）のイベントは、
        // schema.orgのOfferに不正確な価格を出さないよう、offers自体を省略する。
        ...(event.fee !== null
          ? {
              offers: {
                '@type': 'Offer',
                price: event.fee,
                priceCurrency: 'JPY',
                url: event.url,
                availability: 'https://schema.org/InStock',
              },
            }
          : {}),
        url,
      }
    : null;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'ホーム', url: SITE_URL },
    { name: '不登校関連のイベント・セミナー', url: `${SITE_URL}/gakko?type=event` },
    { name: event.title, url },
  ]);

  return (
    <div className="app-shell">
      {jsonLd && (
        // eslint-disable-next-line react/no-danger
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {/* eslint-disable-next-line react/no-danger */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <Link href="/gakko?type=event" className="backlink">← 不登校関連のイベント・セミナー一覧に戻る</Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: event.target === 'professional' ? 'var(--slate-bg)' : 'var(--teal-bg)',
                color: event.target === 'professional' ? 'var(--slate-text)' : 'var(--teal-text)',
                whiteSpace: 'nowrap',
              }}
            >
              {eventTargetLabel(event.target)}
            </span>
            <span
              /* 2027-01-01、一覧カード（EventExplorer.tsx）側は既に「この茶色は
                 やめたい」との指摘でclay→lilacに変更済みだったが、詳細ページ側の
                 同じバッジの変更が漏れていたため、ここでも揃えた。 */
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--lilac-bg)',
                color: 'var(--lilac-text)',
                whiteSpace: 'nowrap',
              }}
            >
              {eventFormatLabel(event.format)}
            </span>
            {event.fee === 0 && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--moss-bg)',
                  color: 'var(--moss-text)',
                  whiteSpace: 'nowrap',
                }}
              >
                無料
              </span>
            )}
            {event.fee === null && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--slate-bg)',
                  color: 'var(--slate-text)',
                  whiteSpace: 'nowrap',
                }}
              >
                参加費要確認
              </span>
            )}
          </div>

          <h1 className="pagetitle" style={{ marginBottom: 4 }}>{event.title}</h1>
          <div className="muted" style={{ fontSize: 12 }}>{event.organizer}</div>

          {event.photoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.photoUrl}
              alt={`${event.title}のチラシ画像`}
              style={{ width: '100%', borderRadius: 12, display: 'block' }}
            />
          )}

          {!current && (
            // 2027-01-01、「この使ってる茶色やめたいなあ」との指摘を受けてclayから
            // orangeに変更（開催形式バッジに使ったlilacは別の意味で既に使っているため、
            // 「注意・もう終了」のニュアンスが伝わるorangeを選んだ）。
            <div className="card" style={{ alignItems: 'flex-start', gap: 4, background: 'var(--orange-bg)', border: 'none' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--orange-text)' }}>
                このイベントは開催日または申込締切を過ぎています
              </div>
              <div style={{ fontSize: 12, color: 'var(--orange-text)' }}>
                参考情報として残していますが、現在は申し込めません。
              </div>
            </div>
          )}

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="qtext" style={{ fontWeight: 700 }}>{event.eventDateLabel}</div>
            {event.applicationDeadline && (
              <div className="muted" style={{ fontSize: 13 }}>申込締切：{event.applicationDeadline}</div>
            )}
            <div className="qtext">{event.description}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              参加費：{event.feeLabel}
              {event.prefecture ? `・会場：${event.prefecture}` : ''}
            </div>
            {event.note && <div className="muted" style={{ fontSize: 12 }}>{event.note}</div>}
            {mapQuery && (
              <div style={{ width: '100%' }}>
                <iframe
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=k&z=15&output=embed`}
                  width="100%"
                  height={200}
                  style={{ border: 0, borderRadius: 12, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${event.organizer}の地図`}
                />
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="muted"
                  style={{ fontSize: 12, textDecoration: 'underline', display: 'inline-block', marginTop: 4 }}
                >
                  Googleマップで開く ›
                </a>
              </div>
            )}
            {/* 2026-12-29、「申し込み詳細はこちら、が1番目立ってるけど、これ離脱増やし
                ちゃうから」との指摘を受けてbtn-primary（濃い緑の全幅ボタン）から
                btn-secondary（白背景＋緑枠の控えめなボタン）に変更。外部の申込ページへの
                導線自体は残しつつ、サイト離脱を誘うほど目立たせないようにする。 */}
            <a
              href={event.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}
            >
              {current ? '申し込み・詳細はこちら ›' : '主催者サイトで確認する ›'}
            </a>
            <div className="muted" style={{ fontSize: 11 }}>
              出典：
              {event.sourceUrl ? (
                <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {event.sourceLabel}
                </a>
              ) : (
                event.sourceLabel
              )}
            </div>
          </div>

          {/* シェアボタン（2026-12-08追加、「各イベントページもシェアできるといいなぁ」
              との要望を受けて）。他の施設系ページ（/gakko/school/[no]等）と同じ
              .facility-action-row + .share-btnクラスを使う。シェア時のカード画像は
              同じく追加した同階層のopengraph-image.tsx（イベント名入りの動的OGP画像）
              が使われる。 */}
          <div className="facility-action-row">
            <a
              className="share-btn"
              href={`https://twitter.com/intent/tweet?${new URLSearchParams({
                text: `【不登校関連のイベント】「${event.title}」（${event.organizer}・${eventTargetLabel(event.target)}）`,
                url,
                hashtags: 'どうする先生,不登校',
              })}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="share-btn-icon">𝕏</span>
              シェア
            </a>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>このイベント情報について</div>
            <div className="qtext">
              自治体・大学・NPO・民間団体等のWeb公開情報をもとに運営が収集しているほか、会員からの投稿も運営が内容を確認したうえで掲載しています。定員に達している場合や、主催者側の都合で内容が変更・中止になる場合があります。参加を検討される際は、必ず主催者の公式ページで最新情報をご確認ください。
            </div>
          </div>

          {/* 2026-12-08、「福岡のイベントだったら、福岡のスクールだったり、ニュース
              だったりを掲載したい」との要望を受けて追加。会場開催で都道府県が
              わかっているイベントにのみ表示する（オンライン・オンデマンドで
              prefectureが無いイベントでは出さない）。 */}
          {event.prefecture && <PrefectureRelatedCard prefecture={event.prefecture} />}

          {/* 2026-12-29、「各イベントページにも、イベント登録する誘導ボタンつけて」との
              指摘を受けて追加。一覧（EventExplorer.tsx）・トップ/サイドバー
              （EventsCalendarTeaser.tsx）には既にある投稿導線が、個別ページには
              無かった。自分のイベントを探してこのページに辿り着いた主催者が、
              「自分も載せたい」と思った時にその場で投稿できるようにする。 */}
          <Link href="/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center', width: '100%' }}>
            イベント・セミナーを投稿する
          </Link>

          <Link href="/gakko?type=event" className="btn-secondary">ほかのイベント・セミナーを見る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
