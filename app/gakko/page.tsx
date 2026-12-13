import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { MANABI_TAYOUKA_GAKKO, MEXT_SOURCE_URL } from '@/lib/data/manabiTayoukaGakko';
import { PLANNED_MANABI_TAYOUKA_GAKKO } from '@/lib/data/plannedManabiTayoukaGakko';
import { FREE_SCHOOLS } from '@/lib/data/freeSchools';
import { FREE_SCHOOL_COVERAGE } from '@/lib/data/freeschoolCoverage';
import { ONLINE_FREE_SCHOOLS } from '@/lib/data/onlineFreeSchools';
import { EDUCATION_SUPPORT_CENTERS } from '@/lib/data/educationSupportCenters';
import { EDUCATION_SUPPORT_COVERAGE } from '@/lib/data/educationSupportCoverage';
import {
  CORRESPONDENCE_HIGH_SCHOOLS,
  CORRESPONDENCE_HIGH_SCHOOL_SOURCE_URL,
  CORRESPONDENCE_HIGH_SCHOOL_AS_OF,
} from '@/lib/data/correspondenceHighSchools';
import { FREESCHOOL_SUBSIDIES } from '@/lib/data/freeschoolSubsidies';
import { teijiseiHighSchools } from '@/lib/data/teijiseiHighSchools';
import { ALTERNATIVE_SCHOOLS, METHOD_LABEL } from '@/lib/data/alternativeSchools';
import { INNOVATIVE_SCHOOLS } from '@/lib/data/innovativeSchools';
import { PREFECTURES } from '@/lib/data/prefectures';
import { getFeaturedFacilityNos } from '@/lib/facilityInfo';
import SchoolTypeExplorer from './SchoolTypeExplorer';
import FreeSchoolExplorer from './FreeSchoolExplorer';
import ShienExplorer from './ShienExplorer';
import TsushinExplorer from './TsushinExplorer';
import TeijiExplorer from './TeijiExplorer';
import JoseiExplorer from './JoseiExplorer';
import EventExplorer from './EventExplorer';
import RelatedConsultations from './RelatedConsultations';
import { EVENTS, EVENT_PAGE_TITLE, getCurrentEvents } from '@/lib/data/events';
import { getApprovedEventSubmissions } from '@/lib/eventSubmissions';
import { todayJstDateString } from '@/lib/dailyQuestions';

// 「学びの多様化学校」（旧：不登校特例校）と「フリースクール（民間施設）」の
// 全国検索ページ。前者は文部科学省の指定校一覧（MANABI_TAYOUKA_GAKKO）を、
// 後者は都道府県・市区町村教育委員会等が個別に公開している一覧を手動で収集した
// FREE_SCHOOLSを都道府県で絞り込んで表示する（2026-10-18、フリースクールタブ追加）。
//
// 学びの多様化学校と違い、フリースクールには全国統一の公的データベースが存在しないため、
// 都道府県によって「住所・連絡先つきの一覧あり」「市区町村単位のみ」「公開リストなし」が
// 混在する。この網羅状況の差は freeschoolCoverage.ts で管理し、ページ上でも
// 正直に（データがない都道府県には「ありません」と）表示する。
//
// データはいずれも公的機関の公開情報で著作権上の問題がなく、更新頻度も低いため、
// Supabaseにテーブルを作らずアプリ内の静的データとして持つ（「時間をかけたくない」との
// 方針に合わせた最小実装）。
export type GakkoType = 'gakko' | 'free' | 'online' | 'shien' | 'tsushin' | 'josei' | 'teiji' | 'alternative' | 'innovative' | 'event';

// 各タブに対応する、lib/searchTags.tsのテーマ語（実際の相談投稿を関連付けて表示する
// ために使う）。「このページに学びの多様化学校に関する相談の投稿も載っているといい」
// との指摘を受けて追加（2026-10-18）。オンラインフリースクール・助成金はこれに当たる
// テーマ語が無いため対象外（該当する語を増やしたくなったらlib/searchTags.tsに追加）。
const TAB_THEME_WORD: Partial<Record<GakkoType, string>> = {
  gakko: '不登校特例校',
  free: 'フリースクール',
  shien: '教育支援センター',
  tsushin: '通信制高校',
};

// URLのtype=クエリ文字列から表示タブを判定する。generateMetadata（OGP等）と
// ページ本体の両方で同じ判定を使うため共通化している（2026-10-18）。
export function normalizeGakkoType(rawType?: string): GakkoType {
  return rawType === 'free'
    ? 'free'
    : rawType === 'online'
      ? 'online'
      : rawType === 'shien'
        ? 'shien'
        : rawType === 'tsushin'
          ? 'tsushin'
          : rawType === 'josei'
            ? 'josei'
            : rawType === 'teiji'
              ? 'teiji'
              : rawType === 'alternative'
                ? 'alternative'
                : rawType === 'innovative'
                  ? 'innovative'
                  : rawType === 'event'
                    ? 'event'
                    : 'gakko';
}

// タブ（type）ごとのOGPタイトル・説明文・Xシェア文言。以前は全タブ共通の
// 固定metadataだったため、フリースクールタブを開いても「学びの多様化学校」の
// タイトルでシェアされてしまっていた。タブごとに内容を合わせるため、
// generateMetadataで動的に切り替える（2026-10-18）。
// ogImageを指定しないタブはサイト共通のog-image.png（layout.tsx）にフォール
// バックする。各タブの専用OGP画像は今後追加予定。
type GakkoPageContent = {
  title: string;
  description: string;
  tweetText: string;
  ogImage?: string;
  // タブ冒頭に表示する横長バナー（チャッピー＝ChatGPTに描いてもらった画像から、上下の
  // 白い余白を切り落として使っている）。ファイル名は中身を差し替えるたびに
  // _v1, _v2…と変えること。同じファイル名のまま中身だけ差し替えると、ブラウザ・CDNの
  // キャッシュにより古い画像が配信され続ける問題が実際に起きた（2026-10-18）。
  // width/height（2026-11-08追加）：imgタグのレイアウトずれ（CLS）防止用。
  // 実画像のピクセルサイズをそのまま入れる（CSS側はwidth:100%; height:autoのまま）。
  heroBanner?: { src: string; alt: string; width: number; height: number };
};

const PAGE_CONTENT: Record<GakkoType, GakkoPageContent> = {
  gakko: {
    title: `学びの多様化学校（旧：不登校特例校）を都道府県から探す｜${SITE_NAME}`,
    description:
      '不登校の子どもの実態に配慮して、文部科学省から特別な教育課程を組むことを認められた「学びの多様化学校」（旧：不登校特例校）を都道府県から探せます。フリースクールや教育支援センター、助成金情報も掲載。文部科学省や教育委員会等の公開情報をもとにしています。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。文部科学省が指定する「学びの多様化学校」（旧：不登校特例校）を都道府県から探せます。フリースクールや助成金情報も。',
    ogImage: '/og-image-gakko.jpg',
    heroBanner: { src: '/assets/gakko_hero_banner_v6.jpg', alt: '全国の学びの多様化学校一覧', width: 2035, height: 489 },
  },
  free: {
    title: `フリースクール（地域）を都道府県から探す｜${SITE_NAME}`,
    description:
      '学校以外の場所で過ごしたり学んだりできる、お住まいの地域の民間「フリースクール」を都道府県から探せます。都道府県・市区町村教育委員会等が公開している情報をもとに掲載。オンラインフリースクールや助成金情報も。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。お住まいの地域のフリースクールを都道府県から探せます。オンラインフリースクールや助成金情報も。',
    ogImage: '/og-image-free.jpg',
    // 2026-12-08、UI改善の一環で静的jpgバナーをやめ、コード製の専用バナー
    // （app/gakko/page.tsx内「.free-hero」ブロック、実件数を表示）に置き換えた。
  },
  online: {
    title: `オンラインフリースクールを探す｜${SITE_NAME}`,
    description:
      'お住まいの地域を問わず利用できる、オンラインのフリースクール・学習支援サービスを掲載しています。仲間づくり・居場所のあるタイプ、学習サポート中心のタイプなどから選べます。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。お住まいの地域を問わず利用できるオンラインフリースクールを探せます。',
  },
  shien: {
    title: `教育支援センター（適応指導教室）を都道府県から探す｜${SITE_NAME}`,
    description:
      '市区町村教育委員会が設置する、公的で無料の不登校支援施設「教育支援センター（適応指導教室）」を都道府県から探せます（全国約1,873か所、文部科学省・令和6年度調査）。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。公的で無料の「教育支援センター」を都道府県から探せます。',
  },
  tsushin: {
    title: `通信制高校（広域）を都道府県から探す｜${SITE_NAME}`,
    description:
      'レポート提出やスクーリングを中心に、本人のペースで学べる「広域」通信制高校を都道府県から探せます。お住まいの地域にかかわらず入学できます。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。本人のペースで学べる通信制高校（広域）を都道府県から探せます。',
  },
  josei: {
    title: `フリースクール等の助成金・支援制度を都道府県から探す｜${SITE_NAME}`,
    description:
      'フリースクール等の利用料助成や、国の「高等学校等就学支援金」など、不登校のご家庭が使える助成金・支援制度を都道府県から探せます。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。フリースクール等の利用料助成や就学支援金など、使える制度を都道府県から探せます。',
  },
  teiji: {
    title: `定時制高校（パレットスクール等）を都道府県から探す｜${SITE_NAME}`,
    description:
      '夜間部・多部制（三部制等）で学べる定時制高校を都道府県から探せます。埼玉県の「パレットスクール」、東京都の「チャレンジスクール」等、不登校経験者・中退者を主な対象にした単位制の定時制高校も含めて掲載しています。',
    tweetText:
      '不登校・中退経験からの学び直しに。夜間部・多部制の定時制高校（パレットスクール・チャレンジスクール等）を都道府県から探せます。',
  },
  alternative: {
    title: `オルタナティブスクール（シュタイナー・サドベリー等）を探す｜${SITE_NAME}`,
    description:
      'シュタイナー教育・サドベリー型民主主義学校・イエナプラン・きのくに型など、一般的な公教育とは異なる独自の教育哲学を持つ、認可外の「オルタナティブスクール」を全国から探せます。学校教育法上の「学校」ではない民間施設のみを掲載しています（認可私立学校は「独自教育の私立学校」タブに掲載）。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。シュタイナー・サドベリー・イエナプラン・きのくに型など、独自の教育哲学を持つオルタナティブスクール（認可外）を全国から探せます。',
  },
  innovative: {
    title: `独自教育の私立学校（自由の森学園・シュタイナー学園等）を探す｜${SITE_NAME}`,
    description:
      '自由の森学園・シュタイナー学園・きのくに子どもの村学園・軽井沢風越学園など、独自の教育方針を掲げる認可私立学校（一条校）を全国から探せます。卒業すると公的な卒業資格が得られる、学校教育法上の「学校」です。',
    tweetText:
      '不登校のお子さんがいるご家庭へ。自由の森学園・シュタイナー学園・きのくに子どもの村学園など、独自の教育方針を掲げる認可私立学校を全国から探せます。',
  },
  event: {
    title: `${EVENT_PAGE_TITLE}｜${SITE_NAME}`,
    description:
      '不登校の保護者向け座談会・相談会や、専門職・支援者向けの研修・セミナーなど、参加できるイベント情報をまとめて探せます。対象・開催形式・都道府県から絞り込めます。',
    tweetText:
      '不登校に関するイベント・セミナー情報をまとめました。保護者向けの座談会から専門職向け研修まで、今参加できるものを探せます。',
    // 2026-12-08、「Xでシェアした時このページ専用の画像にしたい」との要望を受けて追加。
    // 静的バナー（og-image-gakko.jpgのような）ではなく、app/api/event-og/route.tsx
    // で実データ（今申込可能な件数）を反映して動的生成している。
    ogImage: '/api/event-og',
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ pref?: string; type?: string }>;
}): Promise<Metadata> {
  const { type: rawType } = await searchParams;
  const type = normalizeGakkoType(rawType);
  const { title: baseTitle, description, ogImage } = PAGE_CONTENT[type];
  const image = ogImage ?? '/og-image.png';
  // 2026-12-08、「ページのタイトルにもいれてほしい」との指摘を受け、イベントタブの
  // <title>にも件数を入れた。ただし件数は保護者向け・専門職向けイベントを合算した
  // ものなので、「心理職にとっては違和感？（＝専門職向けの件数だと誤解されないか）」
  // との懸念を受け、「保護者向け・専門職向け計」と明記して合算値であることを
  // 明確にした（OGP画像side=app/api/event-og/route.tsxの件数表記も同様に修正済み）。
  // 件数は固定文言ではなく実データ（EVENTS）から出す。
  // 2026-12-13、会員投稿イベント機能の追加に伴い、件数も静的データ＋承認済み投稿の
  // 合計にする（EventExplorer.tsxの一覧件数表示と揃える）。
  const eventCount =
    type === 'event'
      ? getCurrentEvents(todayJstDateString()).length +
        (await getApprovedEventSubmissions(todayJstDateString())).length
      : 0;
  const title =
    type === 'event'
      ? `${EVENT_PAGE_TITLE}（保護者向け・専門職向け計${eventCount}件）｜${SITE_NAME}`
      : baseTitle;
  // canonical/og:urlが常に素の/gakko固定だったため、クローラーがこのURLを
  // 参照してtype=を失い、どのタブでシェアしても「学びの多様化学校」タブの
  // 画像・タイトルで表示される不具合があった（2026-11-06、定時制ページを
  // シェアしたら学びの多様化学校のOGP画像になっていた、との報告を受けて修正）。
  // デフォルトタブ（gakko）のみ従来通り素の/gakko、それ以外はtype=を含めて
  // タブごとに一意なURLにする。
  const pageUrl = type === 'gakko' ? `${SITE_URL}/gakko` : `${SITE_URL}/gakko?type=${type}`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

// 学びの多様化学校の学校種（文科省データのschoolTypeそのまま）。「小学校から高校まで
// ある？」との質問を受け、学校種で絞り込めるチップを追加した（2026-10-18）。
// 全国84校の内訳は中学校53・高等学校14・小中一貫9・小学校8で、中学校が中心だが
// 全学齢をカバーしている。都道府県を選ぶ前から絞り込みたい人もいるはず、との指摘を
// 受け、都道府県未選択の状態からでも選べるグローバルなチップにした（同日）。
const SCHOOL_TYPES = ['小学校', '中学校', '高等学校', '小・中'] as const;
type SchoolTypeFilter = (typeof SCHOOL_TYPES)[number];

function gakkoCount(pref: string, schoolType: SchoolTypeFilter | null = null) {
  return MANABI_TAYOUKA_GAKKO.filter((s) => s.prefecture === pref && (!schoolType || s.schoolType === schoolType)).length;
}


export default async function GakkoPage({
  searchParams,
}: {
  searchParams: Promise<{ pref?: string; type?: string; school?: string; city?: string }>;
}) {
  const { pref, type: rawType, school: rawSchoolType, city } = await searchParams;
  // 2026-10-18: オンラインフリースクールが21件まで増え、フリースクール（地域）タブに
  // 常に埋め込むと情報量が多すぎたため、「オンラインフリースクール」を独立した
  // 3つめのタブに分離した。
  // 同日、公的・無料の「教育支援センター（適応指導教室）」情報を4つめのタブ（shien）
  // として追加。さらに同日、広域通信制高校（私立中心）を5つめのタブ（tsushin）として
  // 追加した。通信制高校は「広域」＝居住地を問わず入学できるが、本校所在地の都道府県で
  // も絞り込めるようにしている（未選択時は全115校を表示）。
  // 同日、「助成金情報もみんな知りたいよね」との指摘を受け、フリースクール等の利用料
  // 助成（自治体ごと）・就学支援金（国の制度）の情報を6つめのタブ（josei）として追加。
  // 利用料助成は居住地（自治体）に紐づくため、学びの多様化学校等と同様に都道府県で
  // 絞り込める形にした。
  const type = normalizeGakkoType(rawType);
  // type未指定でアクセスした場合、normalizeGakkoTypeは既定で'gakko'を返す。これまでは
  // それをそのまま使っていたため、「学校種を選んで探す」という中立な入口のつもりで
  // 置いたリンク（/gakko、type指定なし）を踏むと、選んでもいないのに「学びの多様化
  // 学校」タブの中身（バナー・説明・一覧）がいきなり表示されてしまっていた
  // （2026-11-02、「学校種から選ぶと、学びの多様化学校のトップにいくよ」との指摘を
  // 受けて発覚）。type=gakkoを明示したリンク、または都道府県を選んで操作を続けている
  // 途中は従来どおり表示し、「type未指定かつ都道府県も未選択」の素のアクセス時だけ、
  // チップの選択肢を見せるにとどめる。
  const explicitType = rawType !== undefined;
  // Xシェアボタン（下部、「このページをシェアする」）用のURL。これまで常に
  // `${SITE_URL}/gakko`固定でハードコードされていたため、どのタブからシェアしても
  // 既定タブ（学びの多様化学校）のURLが共有され、OGP画像・タイトルもそちらになって
  // いた（2026-12-08、「Xでシェアした時リンクがまちがってたよ」との報告を受けて発覚）。
  // generateMetadata側のcanonical/og:url（pageUrl）と同じロジックで、タブごとに
  // 一意なURLにする。
  const shareUrl = type === 'gakko' ? `${SITE_URL}/gakko` : `${SITE_URL}/gakko?type=${type}`;
  // このタブに関連する実際の相談投稿（lib/themeSummary.ts、/dictionary/theme/[word]と
  // 同じ仕組み）。「学びの多様化学校に関する相談の投稿も載っているといい」との指摘を
  // 受けて追加（2026-10-18）。対応するテーマ語が無いタブ（online・josei）ではundefined。
  // 実際の取得（DB問い合わせ）はRelatedConsultations側・<Suspense>配下で行う
  // （「やっぱりすごく重い」との指摘を受け、このページ唯一のDB往復がページ全体の
  // 表示をブロックしないよう2026-10-18に分離）。
  const themeWord = TAB_THEME_WORD[type];
  const selected = pref && PREFECTURES.includes(pref) ? pref : null;
  const showGakkoContent = type === 'gakko' && (explicitType || !!selected);
  const selectedSchoolType: SchoolTypeFilter | null =
    rawSchoolType && (SCHOOL_TYPES as readonly string[]).includes(rawSchoolType)
      ? (rawSchoolType as SchoolTypeFilter)
      : null;
  // gakkoタブの絞り込み・結果一覧（都道府県・学校種とも）はSchoolTypeExplorer
  // （クライアントコンポーネント）側で行うため、ここではschoolTypeQuery
  // （他タブのhref組み立てに必要）だけ残す。
  // 学校側課金プラン（優先表示）の土台：承認済みで「優先掲載」フラグが立っている
  // 施設番号の一覧を、表示中のタブに該当する分だけ取得する（2026-11-07追加）。
  const featuredAlternativeNos =
    type === 'alternative' ? await getFeaturedFacilityNos('alternative') : new Set<number>();
  const featuredInnovativeNos =
    type === 'innovative' ? await getFeaturedFacilityNos('innovative') : new Set<number>();
  const featuredOnlineNos = type === 'online' ? await getFeaturedFacilityNos('online') : new Set<number>();
  const featuredFreeNos = type === 'free' ? await getFeaturedFacilityNos('free') : new Set<number>();
  // 会員投稿イベント（承認済み分）。eventタブ表示時のみ取得する（2026-12-13追加、
  // lib/eventSubmissions.ts参照）。
  const submittedEvents = type === 'event' ? await getApprovedEventSubmissions(todayJstDateString()) : [];

  // 「探したいものを選ぶ」カテゴリ切り替えチップ（全タブ共通）。2026-12-08、
  // イベントタブでは「探したいものを選ぶってここにいる？？」との指摘を受け、
  // 冒頭ではなく一覧の後ろ（他カテゴリへの導線として）に表示するよう変更した。
  // 他タブは従来通り冒頭に表示するため、JSXを変数化して2箇所から参照する。
  const categoryChipsCard = (
    <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
      <div className="answer-label" style={{ fontSize: 14 }}>探したいものを選ぶ</div>
      {/* 「学び場UI/UX見直し」の指摘（2026-11-01）を受け、8チップを3グループに
          視覚的に区切った（グループA：学校以外の居場所・学び方／グループB：
          学校（高校）の選択肢／単独：お金の支援）。過去に見出し付きセクションに
          分けたところ分かりにくいと指摘された経緯があるため、チップ列自体は
          1本のまま、グループの切れ目に細い縦線（.chip-group-divider）を挟む
          だけの軽い対応にとどめた（2026-11-02）。 */}
      <div className="chip-row chip-row-wrap">
        {/* グループA：学校以外の居場所・学び方 */}
        <Link
          href={selected ? `/gakko?pref=${encodeURIComponent(selected)}` : '/gakko'}
          className={`chip chip-tag${showGakkoContent ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          学びの多様化学校
        </Link>
        <Link
          href={selected ? `/gakko?type=free&pref=${encodeURIComponent(selected)}` : '/gakko?type=free'}
          className={`chip chip-tag${type === 'free' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          フリースクール
        </Link>
        <Link
          href="/gakko?type=online"
          className={`chip chip-tag${type === 'online' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          オンラインフリースクール
        </Link>
        <Link
          href={selected ? `/gakko?type=shien&pref=${encodeURIComponent(selected)}` : '/gakko?type=shien'}
          className={`chip chip-tag${type === 'shien' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          教育支援センター
        </Link>
        <Link
          href="/gakko?type=alternative"
          className={`chip chip-tag${type === 'alternative' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          オルタナティブスクール
        </Link>
        <Link
          href="/gakko?type=innovative"
          className={`chip chip-tag${type === 'innovative' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          独自教育の私立学校
        </Link>

        <span className="chip-group-divider" aria-hidden="true" />

        {/* グループB：学校（高校）の選択肢 */}
        <Link
          href={selected ? `/gakko?type=tsushin&pref=${encodeURIComponent(selected)}` : '/gakko?type=tsushin'}
          className={`chip chip-tag${type === 'tsushin' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          通信制高校（広域）
        </Link>
        <Link
          href={selected ? `/gakko?type=teiji&pref=${encodeURIComponent(selected)}` : '/gakko?type=teiji'}
          className={`chip chip-tag${type === 'teiji' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          定時制高校
        </Link>

        <span className="chip-group-divider" aria-hidden="true" />

        {/* 単独：お金の支援 */}
        <Link
          href="/gakko?type=josei"
          className={`chip chip-tag${type === 'josei' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          助成金・支援制度
        </Link>

        <span className="chip-group-divider" aria-hidden="true" />

        {/* 単独：イベント・セミナー情報（2026-12-07追加）。保護者向け座談会・
            相談会から専門職・支援者向け研修まで、都道府県・会場開催有無を
            問わず横断的に探せる入口。助成金・支援制度と同じく性質が異なるため
            独立した区切りに置く。 */}
        <Link
          href="/gakko?type=event"
          className={`chip chip-tag${type === 'event' ? ' active' : ''}`}
          style={{ textDecoration: 'none' }}
        >
          イベント・セミナー情報
        </Link>
      </div>
    </div>
  );

  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <Link href="/" className="backlink" style={{ margin: '14px 0' }}>‹ もどる</Link>

          {/* サイト全体に<h1>が1つも無かったため追加（2026-11-08）。見た目は変えず
              （.sr-only、globals.css）、タブごとのmetadata.titleと同じ文言を使う。 */}
          <h1 className="sr-only">{PAGE_CONTENT[type].title}</h1>

          {/* 全カテゴリ合計の掲載件数バッジは、2026-11-07にここへ追加したが、
              2026-11-08「これはトップページだけでよいよ」との指摘を受けて撤去。
              件数表示はTOPページ（app/HomeClient.tsx）とPCサイドバー
              （components/PcSidebar.tsx）のみに残す。 */}

          {/* タブ冒頭のトップバナー（PAGE_CONTENT[type].heroBanner参照）。チャッピー
              （ChatGPT）に描いてもらった画像の上下の白い余白をタイトにクロップして使用
              （2026-10-18）。都道府県選択時もタブ冒頭の目印として残す。 */}
          {PAGE_CONTENT[type].heroBanner && (type !== 'gakko' || showGakkoContent) && (
            <img
              src={PAGE_CONTENT[type].heroBanner!.src}
              alt={PAGE_CONTENT[type].heroBanner!.alt}
              width={PAGE_CONTENT[type].heroBanner!.width}
              height={PAGE_CONTENT[type].heroBanner!.height}
              loading="eager"
              fetchPriority="high"
              style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 16, margin: '0 0 12px' }}
            />
          )}

          {/* フリースクール（地域）タブ専用の冒頭ビジュアル（2026-12-08追加、
              globals.css「.free-hero」参照）。他タブの静的jpgバナーと違い、このタブは
              一覧のカード化・全国ディレクトリの見直しとセットでの刷新のため、実件数
              （FREE_SCHOOLS.length）をそのまま出せるコード製バナーにした。
              2026-12-08、実機（iPhone）で見ると3行の説明文込みで画面の2割近くを
              占め、本来の目的（下の検索・都道府県選択）にたどり着くまでが逆に
              遠くなっているとの指摘を受けて、説明文を削り1行の帯に大幅に縮小した。 */}
          {type === 'free' && (
            <div className="free-hero" style={{ margin: '0 0 12px' }}>
              <div className="free-hero-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 10.5 12 4l9 6.5" stroke="#3D7E65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 9.5V19a1 1 0 0 0 1 1h4v-5a2 2 0 0 1 2-2v0a2 2 0 0 1 2 2v5h4a1 1 0 0 0 1-1V9.5" stroke="#3D7E65" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="free-hero-title">フリースクールを探す</div>
              <div className="free-hero-count">全国{FREE_SCHOOLS.length}件</div>
            </div>
          )}

          {/* 学校探しの入口を1ページに統合したので、冒頭でタブを切り替えられるようにした
              （2026-10-18）。都道府県の選択はタブを切り替えても保持する。
              以前は「お住まいの地域で探す／全国どこからでも選べる／助成金・支援制度」の
              3グループに見出し付きで分けていたが、(1)カードで囲まれておらず浮いて見える、
              (2)3グループに分かれているのが分かりにくい、(3)助成金・支援制度だけ1個しか
              ないのに専用グループになっている、という3点の指摘を受け、他のセクションと
              同じカードに収めた1本のチップ列に統合した（2026-10-18）。 */}
          {/* 全種類の学校を学年・地域・通う頻度などで絞り込むページへの入口（2026-10-30追加）。
              旧名称「条件から学校を探す」は機能の説明そのままで誘導力が弱いとの指摘を受け、
              「診断」ワードを使った名称「学校タイプ診断」に変更（2026-11-03）→さらに
              「学び場マッチング」に変更（2026-11-09）。選択式で絞り込むだけで個別最適化
              まではしていないため、「ぴったり」等の言い過ぎは避けた。 */}
          {/* 2026-12-08、UI改善：「学び場マッチング」「都道府県からまとめて探す」は
              いずれも学校探しの入口であり、イベント・セミナー情報タブ（type=event）
              の利用目的（開催中のイベントを探す）とは噛み合わない。このタブでは
              ページ上部からフィルター・一覧にたどり着くまでが長いとの指摘
              （「ここら辺がページトップに来てるのを変えたい」）を受け、イベントタブ
              でのみこの2枚を非表示にした（他タブでは従来通り表示）。 */}
          {type !== 'event' && (
            <>
              <Link href="/gakko/shindan" className="card" style={{ textDecoration: 'none', color: 'inherit', alignItems: 'flex-start', gap: 4 }}>
                <div className="answer-label" style={{ fontSize: 14 }}>学び場マッチング ›</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  学年・好きなこと・通う頻度から、お子さんに合う学校を絞り込めます。
                </div>
              </Link>

              {/* 都道府県を1回選ぶだけで、助成金を含む全カテゴリをまとめて見られる
                  /gakko/matomeへの入口（2026-11-01追加）。以前からこのページ自体は存在して
                  いたが、トップから一切リンクされておらず発見できなかった（学び場UI/UX
                  見直しの指摘）。 */}
              <Link href="/gakko/matome" className="card" style={{ textDecoration: 'none', color: 'inherit', alignItems: 'flex-start', gap: 4 }}>
                <div className="answer-label" style={{ fontSize: 14 }}>都道府県からまとめて探す ›</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  都道府県を1つ選ぶだけで、全カテゴリをまとめて一覧できます。
                </div>
              </Link>
            </>
          )}

          {/* 2026-12-08、イベントタブでは下（一覧の後ろ）に表示するため、ここでは
              イベントタブ以外でのみ表示する（categoryChipsCard参照）。 */}
          {type !== 'event' && categoryChipsCard}
          {/* 「学びの多様化学校とは」の説明は、都道府県を選んで絞り込んだ後の画面でも
              毎回同じ説明が繰り返し表示されてしまっていた。説明自体は変わらないため、
              都道府県未選択（タブの最初の画面）のときだけ表示するようにした
              （2026-10-19、「最初のページだけ表示でいい」との指摘を受けて）。 */}
          {showGakkoContent && !selected && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>学びの多様化学校（旧：不登校特例校）とは</div>
              <div className="qtext">
                不登校の子どもの実態に配慮して、文部科学省から特別な教育課程を組むことを認められた学校・分校・分教室・コースです。通常の学校より授業時間を少なくしたり、体験活動を増やしたりと、学校ごとに柔軟な形で学べます。全国で{MANABI_TAYOUKA_GAKKO.length}校（本校・分校・分教室・コース指定を含む）が指定されています（{new Date().getFullYear()}年時点の文部科学省公表情報）。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                入学には学区・転校手続き・面談など各校ごとの条件があります。気になる学校が見つかったら、まずは学校または教育委員会に直接お問い合わせください。
              </div>
            </div>
          )}

          {/* 学校種（小学校・中学校・高等学校・小中一貫）の絞り込みチップ。以前は
              「都道府県から探す」カードと1枚にまとめていたが、都道府県選択後は結果一覧
              （84校など）の下に埋もれてしまい、絞り込みたい人がそこにたどり着く前に
              長い一覧を全部見る必要があった。結果一覧の直前（都道府県未選択時は直後に
              続く「都道府県から探す」の直前）に置き、絞り込んでから一覧を見られるように
              した（2026-10-18、「小中高で絞り込みできたらいい」との指摘を受けて）。 */}
          {showGakkoContent && (
            // 2026-10-19、都道府県の絞り込みもSchoolTypeExplorer内に統合したため
            // （「都道府県・学校種を操作した時の反応が遅い」との指摘を受けて）、
            // 都道府県の絞り込みカード自体もこのコンポーネントが描画する
            // （下にある共通の「都道府県から探す」カードはgakkoタブでは使わない）。
            <SchoolTypeExplorer
              allSchools={MANABI_TAYOUKA_GAKKO}
              initialPref={selected}
              initialSchoolType={selectedSchoolType}
            />
          )}

          {/* 文科省の正式指定（上のMANABI_TAYOUKA_GAKKO、全国◯◯校）はまだ確認できて
              いないが、自治体が開校を公表している学校（PLANNED_MANABI_TAYOUKA_GAKKO）。
              上の一覧・件数には混ぜず、「まだ指定校ではない」ことが分かるよう別カードで
              明示する（2026-11-05追加、「この学校情報も掲載したい」との要望を受けて。
              文科省の指定校一覧を前提にした既存の仕組みに、開校前の学校を事実と混ぜて
              入れてしまわないようにするため）。都道府県を選んでいる場合はその都道府県の
              ものだけ、未選択時は全件を表示する。 */}
          {showGakkoContent &&
            PLANNED_MANABI_TAYOUKA_GAKKO.filter((s) => !selected || s.prefecture === selected).length > 0 && (
              <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
                <div className="answer-label" style={{ fontSize: 14 }}>開校準備中の学びの多様化学校</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  まだ文部科学省の正式な指定校一覧には入っていませんが、自治体が「学びの多様化学校」としての開校を公表している学校です。入学・転入学の条件等は今後変わる可能性があるため、詳しくは各設置自治体の教育委員会に直接お問い合わせください。
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                  {PLANNED_MANABI_TAYOUKA_GAKKO.filter((s) => !selected || s.prefecture === selected).map((s) => (
                    <div key={s.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                      <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                        {s.prefecture}{s.city}・{s.schoolType}・{s.publicPrivate}・{s.plannedOpening}
                      </div>
                      {s.note && <div className="qtext" style={{ fontSize: 13, marginTop: 4 }}>{s.note}</div>}
                      <a
                        href={s.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 12, textDecoration: 'underline', display: 'inline-block', marginTop: 4 }}
                      >
                        出典：{s.sourceName}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {type === 'free' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>フリースクール（地域）とは</div>
              <div className="qtext">
                学校以外の場所で過ごしたり学んだりできる、お住まいの地域にある民間の施設です。学びの多様化学校（MEXT指定校）と違い、フリースクールには全国を網羅した公的なリストが存在しません。このページでは、都道府県や市区町村の教育委員会等が公開している一覧をもとに、見つかった範囲で掲載しています。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                都道府県によって、情報が充実している所もあれば、公開されたリストが見つからなかった所もあります。お住まいの地域が「見つかりませんでした」と表示される場合でも、フリースクール自体が無いとは限りません。お近くの教育委員会の相談窓口に直接お問い合わせいただくことをおすすめします。通える範囲に見つからない場合は、
                <Link href="/gakko?type=online" style={{ textDecoration: 'underline' }}>オンラインフリースクール</Link>
                も選択肢になります。
              </div>
            </div>
          )}

          {type === 'online' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>オンラインフリースクールとは</div>
              <div className="qtext">
                インターネット経由で参加できる、お住まいの地域を問わず利用できるフリースクール・学習支援サービスです。お住まいの地域に通えるフリースクールが見つからない場合の選択肢になります。都道府県の選択は不要です。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                件数が多いため、下記で「仲間づくり・居場所のあるタイプ」「学習サポート中心のタイプ」「利用に条件があるタイプ」に分けて掲載しています。
              </div>
            </div>
          )}

          {type === 'shien' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>教育支援センター（適応指導教室）とは</div>
              <div className="qtext">
                市区町村教育委員会が設置している、公的で無料の不登校支援施設です。フリースクールのような民間施設とは異なり、ほぼすべての市区町村に1つずつ設置されています（全国で約1,873か所、文部科学省・令和6年度調査）。学校に戻ることだけを目的とせず、個別のペースで過ごしたり学んだりできる場です。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                利用には在籍校・教育委員会を通じた申込みが必要な場合が多いため、まずはお子さんの学校またはお住まいの教育委員会にお問い合わせください。
              </div>
            </div>
          )}

          {/* 都道府県を選んだ後の画面では、この説明より下記の助成金情報の方が有用なため、
              未選択（タブの最初の画面）のときだけ表示する（2026-10-21、「神奈川の選択の
              ところに通信制高校とはを入れなくていい、むしろ神奈川の助成金情報を入れたい」
              との指摘を受けて変更。学びの多様化学校タブの説明文と同じ考え方）。 */}
          {type === 'tsushin' && !selected && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>通信制高校（広域）とは</div>
              <div className="qtext">
                レポート提出やスクーリング（面接指導）を中心に学び、高校卒業資格を取得できる正式な高等学校です。「広域」通信制高校は本校の都道府県以外からも入学できるため、お住まいの地域にかかわらず選択肢になります。全日制と違い、本人のペースに合わせて通学頻度や学び方を選べる学校が多いです。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                学費・カリキュラム・通学（キャンパス／サポート校）の有無は学校ごとに大きく異なります。このリストには個別のキャンパス所在地は含まれていないため（公式サイトURLは確認できた学校のみ各校の詳細ページに掲載しています）、気になる学校が見つかったら公式サイトで必ず確認してください。
              </div>
            </div>
          )}

          {type === 'teiji' && !selected && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>定時制高校とは</div>
              <div className="qtext">
                主に夜間部などで学ぶ、正式な高等学校の課程です。全日制高校に併設された夜間部に加えて、埼玉県の「パレットスクール」、東京都の「チャレンジスクール」等、都道府県ごとに異なる名称を持つ多部制（午前部・午後部・夜間部等）・単位制の定時制高校もあります。こうした学校は不登校経験者・中途退学者・学び直したい社会人などを主な対象としていることが多く、入学や転入のハードルが比較的低い場合があります。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                基本的にお住まいの都道府県・通える範囲の学校が対象です（通信制高校のような「広域」入学の仕組みはありません）。募集の有無・学科・入学条件は学校ごとに大きく異なるため、気になる学校が見つかったら学校または教育委員会に直接お問い合わせください。
              </div>
            </div>
          )}

          {/* 2026-12-08、UI改善：「イベント・セミナー情報とは」カードは、EventExplorer.tsx
              末尾の「このページのイベント情報について」カードと内容が重複していた
              （特に「過ぎたものは除外／公式ページで確認を」の注意書き）ため撤去し、
              ここにしかなかった「対象となる情報の種類」の一文は下の説明カードへ統合した
              （「ここもいらなくない？それか下にうつすとか」との指摘を受けて）。 */}

          {type === 'josei' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>助成金・支援制度とは</div>
              <div className="qtext">
                フリースクール等の利用料は原則自己負担ですが、国の「高等学校等就学支援金」（通信制高校等が対象）のほか、一部の都道府県・市区町村では、フリースクール等の利用料の一部を助成する制度を独自に設けています。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                利用料助成は自治体ごとに有無・条件・金額が大きく異なり、全国を網羅した公的な一覧も存在しません。下記はWeb検索で確認できた範囲の制度で、掲載が無い地域でも制度が存在する可能性があります。お住まいの市区町村教育委員会に直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'alternative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>オルタナティブスクールとは</div>
              <div className="qtext">
                このサイトでの「オルタナティブスクール」は、一般的な公教育とは異なる独自の教育哲学・教育メソッドで運営される<strong>認可外の私設施設</strong>を指します。シュタイナー教育・サドベリー型民主主義学校・イエナプラン・フレネ教育などのアプローチがあります。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                認可外施設のため公的な卒業資格は付与されませんが、在籍する学校と連携することで出席扱いが認められる場合があります。認可私立学校（一条校）タイプの独自教育校は「独自教育の私立学校」タブをご覧ください。
              </div>
            </div>
          )}

          {type === 'innovative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>独自教育の私立学校とは</div>
              <div className="qtext">
                学校教育法第一条に定める「認可私立学校（一条校）」でありながら、シュタイナー教育・イエナプラン・きのくに型（体験学習）など独自の教育哲学を取り入れた学校です。公的な卒業資格が取得でき、高校卒業資格も付与されます。
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                認可校のため転入・転出手続きは通常の私立学校と同様に行えます。授業料は各校により異なり、就学支援金の対象となる場合もあります。最新情報は各校に直接お問い合わせください。
              </div>
            </div>
          )}

          {type === 'josei' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>国の制度：高等学校等就学支援金</div>
              <div className="qtext">
                高校・通信制高校等に進学した場合、世帯の状況に応じて授業料の一部または全部を国が支援する全国統一の制度です。対象や支給額は入学した年度・学校の種類（公立／私立）によって仕組みが分かれており、ここで具体的な金額をお伝えすると古い情報になってしまう可能性があるため、詳しい内容は文部科学省の公式ページで直接ご確認ください。
              </div>
              <a
                href="https://www.mext.go.jp/a_menu/shotou/mushouka/index.htm"
                target="_blank"
                rel="noopener noreferrer"
                className="muted"
                style={{ fontSize: 12, textDecoration: 'underline' }}
              >
                文部科学省「高等学校等就学支援金制度」のページへ ›
              </a>
            </div>
          )}

          {/* 選んだ都道府県の学びの多様化学校の結果一覧は、学校種フィルターと合わせて
              SchoolTypeExplorer（クライアントコンポーネント）側でまとめて描画する
              （上記、「学校種で絞り込む」直後）。押すたびにページ全体を作り直す
              「リロードされる感じ」「反応が遅い」との指摘を受け、2026-10-18に
              Linkによるページ遷移からuseStateによるクライアント側の絞り込みに変更した。 */}

          {/* フリースクールタブの都道府県絞り込み＋結果一覧は、学びの多様化学校タブと同じ
              理由（押すたびにページが作り直される「反応が遅い」との指摘、2026-10-24）で
              FreeSchoolExplorer（クライアントコンポーネント）に統合した。 */}
          {type === 'free' && (
            <FreeSchoolExplorer
              allSchools={FREE_SCHOOLS}
              initialPref={selected}
              featuredNos={Array.from(featuredFreeNos)}
            />
          )}

          {/* 教育支援センタータブも同様にShienExplorerへ統合（2026-10-24）。 */}
          {type === 'shien' && (
            <ShienExplorer allCenters={EDUCATION_SUPPORT_CENTERS} initialPref={selected} />
          )}

          {/* オンラインフリースクールは居住地を問わず利用できるため、独立タブ（type=online）
              として表示する。以前はフリースクール（地域）タブの中に常時埋め込んでいたが、
              21件まで増えて情報量が多すぎたため、2026-10-18に分離した。 */}
          {type === 'online' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              {/* 件数が21件まで増えたため、性質（仲間づくりのある学校タイプ／学習サポート中心／
                  紹介制で利用に条件がある）で見出しを分けて表示する（2026-10-18）。 */}
              {([
                { key: 'community' as const, title: '仲間づくり・居場所のあるオンラインスクール', desc: '学習だけでなく、交流やイベントなど「居場所」としての機能があるタイプです。' },
                { key: 'tutoring' as const, title: '学習サポート中心（個別指導・家庭教師タイプ）', desc: '交流の場というより、1対1の学習指導が中心のサービスです。' },
                { key: 'referral' as const, title: '利用に条件があるもの', desc: '自治体等からの紹介がないと利用できず、個人が直接申し込めるわけではないものです。' },
              ]).map((group) => {
                // 優先掲載（学校側課金プランの土台）の施設を先頭に並べる（2026-11-07追加）。
                const items = [...ONLINE_FREE_SCHOOLS.filter((s) => s.category === group.key)].sort(
                  (a, b) => Number(featuredOnlineNos.has(b.no)) - Number(featuredOnlineNos.has(a.no))
                );
                if (items.length === 0) return null;
                return (
                  <div key={group.key} style={{ width: '100%' }}>
                    <div className="qtext" style={{ fontWeight: 700, fontSize: 13, marginTop: 6 }}>{group.title}</div>
                    <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>{group.desc}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                      {/* 2026-10-21、「オンラインもまず内部ページで循環させたい」との指摘を
                          受けて、他カテゴリ（学びの多様化学校・フリースクール・通信制高校）と
                          同じく、先に1校ごとの紹介ページ（/gakko/online/[no]）を経由する
                          ようにした（以前はここから直接/out経由で外部サイトに出ていた）。 */}
                      {items.map((s) => (
                        <Link
                          key={s.no}
                          href={`/gakko/online/${s.no}`}
                          style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 10, textDecoration: 'none', color: 'inherit' }}
                        >
                          <div className="qtext" style={{ fontWeight: 700 }}>
                            {s.name}
                            {featuredOnlineNos.has(s.no) && (
                              <span className="chip chip-tag" style={{ fontSize: 10, fontWeight: 700, marginLeft: 6, background: '#FFE49A' }}>
                                PR
                              </span>
                            )}
                          </div>
                          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                            {s.operator}・対象：{s.ageRange}
                          </div>
                          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.note}</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 通信制高校（広域）は居住地を問わず入学できるが、学びの多様化学校タブと同様に
              「本校所在地」の都道府県を選んでから一覧を見る形にする（2026-10-18、未選択時は
              一覧を出さずチップ選択を促す。以前は未選択時に全115校を表示していたが、
              わかりにくいとの指摘で変更）。 */}
          {/* 通信制高校タブ（結果一覧）も同じ理由でTsushinExplorerへ統合（2026-10-24）。
              助成金情報は以前このタブの中に従属的に埋め込まれていたが、「通信制高校は
              広域の制度、助成金はお住まいの自治体の制度」という性質の違いが噛み合って
              いなかったため、2026-11-01にJoseiExplorer（専用タブ）へ切り出した。 */}
          {type === 'tsushin' && (
            <TsushinExplorer allSchools={CORRESPONDENCE_HIGH_SCHOOLS} initialPref={selected} />
          )}

          {/* 定時制高校タブも同じ理由でTeijiExplorerへ統合（2026-10-29追加）。 */}
          {type === 'teiji' && (
            <TeijiExplorer allSchools={teijiseiHighSchools} initialPref={selected} />
          )}

          {/* 助成金・支援制度タブ（2026-11-01追加）。それまで説明文のカードしかなく、
              都道府県を選んでも一覧を見る手段が無かった（学び場UI/UX見直しの指摘）。
              他タブと同じ都道府県選択＋一覧パターンに統合。 */}
          {type === 'josei' && <JoseiExplorer initialPref={selected} initialCity={city ?? null} />}

          {/* イベント・セミナー情報タブ（2026-12-07追加）。EventExplorer.tsx参照。 */}
          {type === 'event' && <EventExplorer initialPref={selected} submittedEvents={submittedEvents} />}

          {/* 2026-12-08、「探したいものを選ぶ」カテゴリ切り替えチップは、イベントタブ
              では冒頭ではなくここ（カレンダー・フィルター・一覧の後ろ）に表示する。
              「探したいものを選ぶってここにいる？？」との指摘を受け、他カテゴリへの
              導線として一覧の後に移動した（他タブは引き続き冒頭に表示）。 */}
          {type === 'event' && categoryChipsCard}

          {/* オルタナティブスクール一覧（認可外施設のみ、2026-11-08より）。
              一条校タイプは「独自教育の私立学校」タブ（innovative）へ移動した。 */}
          {type === 'alternative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>認可外施設（オルタナティブスクール）</div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                学校教育法上の「学校」ではありませんが、独自の教育哲学に基づいて運営されている民間施設です。
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                {[...ALTERNATIVE_SCHOOLS]
                  .sort((a, b) => Number(featuredAlternativeNos.has(b.no)) - Number(featuredAlternativeNos.has(a.no)))
                  .map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/alternative/${s.no}`}
                    style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>
                      {s.name}
                      {featuredAlternativeNos.has(s.no) && (
                        <span className="chip chip-tag" style={{ fontSize: 10, fontWeight: 700, marginLeft: 6, background: '#FFE49A' }}>
                          PR
                        </span>
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}{s.city}・{s.schoolType}・{METHOD_LABEL[s.method]}
                    </div>
                    {s.note && (
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.note.length > 60 ? s.note.slice(0, 60) + '…' : s.note}</div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 独自教育の私立学校（一条校）一覧（2026-11-08追加）。 */}
          {type === 'innovative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>独自教育の私立学校（一条校）</div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                学校教育法第一条に基づく認可を受けた私立学校です。公的な卒業資格が取得できます。
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
                {[...INNOVATIVE_SCHOOLS]
                  .sort((a, b) => Number(featuredInnovativeNos.has(b.no)) - Number(featuredInnovativeNos.has(a.no)))
                  .map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/innovative/${s.no}`}
                    style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>
                      {s.name}
                      {featuredInnovativeNos.has(s.no) && (
                        <span className="chip chip-tag" style={{ fontSize: 10, fontWeight: 700, marginLeft: 6, background: '#FFE49A' }}>
                          PR
                        </span>
                      )}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}{s.city}・{s.schoolType}・{METHOD_LABEL[s.method]}
                    </div>
                    {s.note && (
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.note.length > 60 ? s.note.slice(0, 60) + '…' : s.note}</div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {showGakkoContent && (
            <a
              href={MEXT_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="card"
              style={{ alignItems: 'flex-start', gap: 10, textDecoration: 'none' }}
            >
              <div className="answer-label" style={{ fontSize: 14 }}>文部科学省の最新の指定校一覧を見る</div>
              <div className="qtext">
                このページのデータは文部科学省の公表情報をもとにしています。最新の指定状況や各校の詳しい案内は文部科学省のページでご確認ください。
              </div>
              <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
                文部科学省のページへ ›
              </div>
            </a>
          )}

          {type === 'free' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページのフリースクール情報について</div>
              <div className="qtext">
                フリースクールには文部科学省の全国統一リストがないため、このページのデータは都道府県・市区町村教育委員会等が個別に公開している一覧を集めたものです（{FREE_SCHOOL_COVERAGE.filter((c) => c.tier === 'good').length}都道府県で住所・連絡先つきの情報、{FREE_SCHOOL_COVERAGE.filter((c) => c.tier === 'partial').length}都道府県で一部情報、残りは公開リストなし）。最新情報は各施設・教育委員会に直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'online' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページのオンラインフリースクール情報について</div>
              <div className="qtext">
                教育委員会・都道府県・市区町村が公開している一覧（{ONLINE_FREE_SCHOOLS.filter((s) => s.sourceKind === 'government').length}件）と、運営会社・団体自身の公式サイト・発表（{ONLINE_FREE_SCHOOLS.filter((s) => s.sourceKind === 'official-site').length}件）をもとに掲載しています。教育委員会・学校等が認証・あっせんするものではなく、全国のサービスを網羅したものでもありません。利用前には各団体へ直接お問い合わせください。
              </div>
            </div>
          )}

          {type === 'shien' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページの教育支援センター情報について</div>
              <div className="qtext">
                教育支援センターには文部科学省の全国統一リストがなく、全国の合計数のみが公表されています。このページのデータは、都道府県教育委員会が県内市区町村分をまとめて公開している一覧をもとにしています（{EDUCATION_SUPPORT_COVERAGE.filter((c) => c.tier === 'good').length}都道府県で名称・所在地つきの一覧、{EDUCATION_SUPPORT_COVERAGE.filter((c) => c.tier === 'partial').length}都道府県で一部情報、残りの都道府県は都道府県単位でまとめた一覧が見つかりませんでした）。一覧が見つからない都道府県でも、お住まいの市区町村には教育支援センターがある可能性が高いです。最新情報は各施設・教育委員会に直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'tsushin' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページの通信制高校情報について</div>
              <div className="qtext">
                文部科学省は通信制高校の学校名を含む全国一覧を公表していないため、このページのデータは東京都生活文化局が公開している「通信教育を行う区域に東京都を含む通信制高校の一覧」（{CORRESPONDENCE_HIGH_SCHOOLS.length}校、{CORRESPONDENCE_HIGH_SCHOOL_AS_OF}）をもとにしています。東京都を対象地域に含まない狭域の学校は含まれていないため、広域通信制高校のすべてを網羅したものではありません。学費・キャンパス所在地・カリキュラム等は各校の公式サイトで直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'teiji' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページの定時制高校情報について</div>
              <div className="qtext">
                文部科学省は定時制高校の学校名を含む全国一覧を公表していないため、このページのデータは各都道府県教育委員会が公開している定時制高校一覧・入学者選抜実施要項等（現在{teijiseiHighSchools.length}校分）をもとにしています。都道府県によって確認できた情報の詳しさに差があり、すべての定時制高校を網羅したものではありません。最新の募集状況・学科・入学条件は学校の公式サイトまたは教育委員会で直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'josei' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>この助成金情報について</div>
              <div className="qtext">
                フリースクール等の利用料助成には文部科学省の全国統一リストがなく、実施する都道府県・市区町村も毎年変わる可能性があります。このページのデータは、2026年10〜11月時点でWeb検索により確認できた、家庭（保護者）が直接利用料の助成を受けられる制度（{FREESCHOOL_SUBSIDIES.length}件）のみを掲載しており、フリースクール運営者向けの運営費補助等は含めていません。掲載の有無にかかわらず、最新の制度内容・対象条件・金額は必ずお住まいの自治体に直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'alternative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページのオルタナティブスクール情報について</div>
              <div className="qtext">
                このページのデータは、各校の公式サイト・メディア掲載情報・都道府県教育委員会の公開情報等をもとに手動で収集したもの（{ALTERNATIVE_SCHOOLS.length}施設、2026年11月時点）です。オルタナティブスクールには文部科学省の全国統一リストが存在しないため、全国のすべての施設を網羅したものではありません。閉校・移転・変更等の可能性があるため、最新情報は必ず各校に直接ご確認ください。
              </div>
            </div>
          )}

          {type === 'innovative' && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>このページの独自教育の私立学校情報について</div>
              <div className="qtext">
                このページのデータは、各校の公式サイト・メディア掲載情報等をもとに手動で収集したもの（{INNOVATIVE_SCHOOLS.length}校、2026年11月時点）です。全国のすべての学校を網羅したものではありません。閉校・移転・変更等の可能性があるため、最新情報は必ず各校に直接ご確認ください。
              </div>
            </div>
          )}

          {/* このタブに関連する実際の相談投稿。/dictionary/theme/[word]と同じデータを
              使い、同じテーマの相談を実際にしている他の保護者がいることが伝わるように
              した上で、そのテーマ辞典ページ・相談するページへつなげる（2026-10-18、
              「学びの多様化学校に関する相談の投稿も載っているといい」との指摘を受けて
              追加）。該当するテーマ語が無いタブ（online・josei）や、まだ投稿が無い
              テーマでは表示しない。 */}
          {themeWord && (
            <Suspense fallback={null}>
              <RelatedConsultations themeWord={themeWord} />
            </Suspense>
          )}

          {/* 「相談してみませんか？」の導線が、他の情報カードと同じ控えめな見た目のカード
              リンクだったため目立たなかった。PCサイドの相談ボタン（.sidebar-ask-btn-pink）
              と同じ、大きく塗りつぶされたボタンに変更して目立たせる（2026-10-18、
              「ボタン大きくおきたいね」との指摘を受けて）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>
              {type === 'free' ? 'フリースクール' : type === 'online' ? 'オンラインフリースクール' : type === 'shien' ? '教育支援センター' : type === 'tsushin' ? '通信制高校' : type === 'teiji' ? '定時制高校' : type === 'josei' ? '助成金・支援制度' : type === 'alternative' ? 'オルタナティブスクール' : type === 'innovative' ? '独自教育の私立学校' : type === 'event' ? '不登校関連のイベント' : '学びの多様化学校'}について相談してみませんか？
            </div>
            <div className="qtext">
              {type === 'free' ? 'フリースクール' : type === 'online' ? 'オンラインフリースクール' : type === 'shien' ? '教育支援センター' : type === 'tsushin' ? '通信制高校' : type === 'teiji' ? '定時制高校' : type === 'josei' ? '助成金・支援制度' : type === 'alternative' ? 'オルタナティブスクール' : type === 'innovative' ? '独自教育の私立学校' : type === 'event' ? '不登校関連のイベント' : '学びの多様化学校'}が合うかどうかも含め、今のお子さんの状況からどうする先生が一緒に考えます。登録不要・匿名で利用できます。
            </div>
            <Link
              href="/ask"
              className="btn-primary sidebar-ask-btn-pink"
              style={{ textDecoration: 'none', width: '100%' }}
            >
              {type === 'free' ? 'フリースクール' : type === 'online' ? 'オンラインフリースクール' : type === 'shien' ? '教育支援センター' : type === 'tsushin' ? '通信制高校' : type === 'teiji' ? '定時制高校' : type === 'josei' ? '助成金・支援制度' : type === 'alternative' ? 'オルタナティブスクール' : type === 'innovative' ? '独自教育の私立学校' : type === 'event' ? '不登校関連のイベント' : '学びの多様化学校'}について相談する →
            </Link>
          </div>

          {/* Xシェアボタン */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 0 4px' }}>
            <div className="muted" style={{ fontSize: 12 }}>このページをシェアする</div>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(PAGE_CONTENT[type].tweetText)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                backgroundColor: '#000',
                color: '#fff',
                borderRadius: 20,
                padding: '9px 18px',
                fontSize: 14,
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
              </svg>
              Xでシェアする
            </a>
          </div>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
