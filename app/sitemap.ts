import type { MetadataRoute } from 'next';
import { getSupabaseAdmin } from '@/lib/supabase';
import { SITE_URL } from '@/lib/site';
import { CATS } from '@/lib/categories';
import { DICTIONARY_INDEX_THRESHOLD } from '@/lib/categorySummary';
import { SEARCH_TAG_CANDIDATES, buildThemeOrFilter } from '@/lib/searchTags';
import { MANABI_TAYOUKA_GAKKO } from '@/lib/data/manabiTayoukaGakko';
import { FREE_SCHOOLS } from '@/lib/data/freeSchools';
import { CORRESPONDENCE_HIGH_SCHOOLS } from '@/lib/data/correspondenceHighSchools';
import { ONLINE_FREE_SCHOOLS } from '@/lib/data/onlineFreeSchools';
import { teijiseiHighSchools } from '@/lib/data/teijiseiHighSchools';
import { EDUCATION_SUPPORT_CENTERS } from '@/lib/data/educationSupportCenters';
import { ALTERNATIVE_SCHOOLS } from '@/lib/data/alternativeSchools';
import { INNOVATIVE_SCHOOLS } from '@/lib/data/innovativeSchools';
import {
  FREE_ZERO_IMPRESSION_NOS,
  SCHOOL_ZERO_IMPRESSION_NOS,
  SHIEN_ZERO_IMPRESSION_NOS,
  TEIJI_ZERO_IMPRESSION_NOS,
  TSUSHIN_ZERO_IMPRESSION_NOS,
  ALTERNATIVE_ZERO_IMPRESSION_NOS,
  ONLINE_ZERO_IMPRESSION_NOS,
} from '@/lib/data/seoZeroImpressionNoindex';
import { SENPAI_CREDENTIAL } from '@/lib/config';
import { PREFECTURES } from '@/lib/data/prefectures';
import { NEWS_ITEMS } from '@/lib/data/news';
import { FUTOUKOU_DATA_CARDS } from '@/lib/data/futoukouDataCards';
import { MIMAMORI_RESULTS } from '@/lib/mimamoriShindan';
import { EVENTS, isEventCurrent } from '@/lib/data/events';
import { todayJstDateString } from '@/lib/dailyQuestions';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = getSupabaseAdmin();

  // 会員登録・ログイン・管理者ページなど、検索結果に出す意味のないページは含めない。
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/ask`, changeFrequency: 'monthly', priority: 0.6 },
    // 「子どもとの関わり方3ヶ月実践プログラム」申込みLP（2026-12-05追加。
    // ページ自体は2026-11-24公開済みだったが、sitemapへの追加が漏れていた）。
    { url: `${SITE_URL}/oyako-program`, changeFrequency: 'weekly', priority: 0.6 },
    // 「みんなのデータ」。2026-11-08、layout.tsx追加でmetadataを持たせたのに
    // 合わせてsitemapにも追加（それまではmetadataが無くsitemapにも含めていなかった）。
    { url: `${SITE_URL}/today`, changeFrequency: 'daily', priority: 0.4 },
    // about・support・theme・experts・expertlistは、以前はページ固有のmetadataが
    // 無くsitemapにも含めていなかったが、metadataを追加したのに合わせて
    // 追加した（2026-10-14、SEO対策の一環）。
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    // 編集方針・情報の正確性についてのページ（2026-12-08追加）。
    { url: `${SITE_URL}/editorial-policy`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/support`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/theme`, changeFrequency: 'weekly', priority: 0.5 },
    // 不登校に関する最新ニュースまとめページ（2026-10-29追加）。
    { url: `${SITE_URL}/news`, changeFrequency: 'weekly', priority: 0.4 },
    // 「データで見る不登校」ページ（2026-11-08追加）。文部科学省の公的統計を
    // まとめた、全国網羅のシェア向けコンテンツ。
    { url: `${SITE_URL}/data/futoukou`, changeFrequency: 'yearly', priority: 0.5 },
    // 「データで見る不登校」の個別シェア用ページ（2026-11-08追加）。1つの数字・
    // グラフだけを主役にした、Xシェア専用のページ（app/data/futoukou/[slug]参照）。
    ...FUTOUKOU_DATA_CARDS.map((c) => ({
      url: `${SITE_URL}/data/futoukou/${c.slug}`,
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    })),
    { url: `${SITE_URL}/experts`, changeFrequency: 'weekly', priority: 0.4 },
    { url: `${SITE_URL}/expertlist`, changeFrequency: 'weekly', priority: 0.4 },
    // 経験者・専門家の募集ページ（2026-11-08追加。3ページとも元々sitemapに
    // 含まれておらず、/expert/recruitはrobots.ts側のブロックにも巻き込まれていた）。
    { url: `${SITE_URL}/recruit`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/expert/recruit`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/senpai/recruit`, changeFrequency: 'monthly', priority: 0.4 },
    // 経験者が回答した相談の一覧（2026-11-02追加、/expertlistの経験者版）。
    { url: `${SITE_URL}/senpailist`, changeFrequency: 'weekly', priority: 0.4 },
    // 学びの多様化学校（旧：不登校特例校）の都道府県別一覧ページ（2026-10-18追加）。
    { url: `${SITE_URL}/gakko`, changeFrequency: 'monthly', priority: 0.4 },
    // イベント・セミナー一覧タブ（2026-12-07追加、2026-12-08にsitemap追加）。
    // /gakko?type=eventはgenerateMetadata側でタブごとに一意なcanonical
    // （/gakko?type=event）を持つ（app/gakko/page.tsx参照）ため、/gakko/matome
    // 同様に個別URLとして追加する。なお、josei・innovative等/gakkoの他タブも
    // 同じ仕組みで個別canonicalを持つがsitemapには未登録（既存の抜け漏れ、今回の
    // 対応範囲外）。
    { url: `${SITE_URL}/gakko?type=event`, changeFrequency: 'daily', priority: 0.4 },
    // 学校以外の学びの場・居場所のまとめページ（2026-10-21追加。/gakkoの各タブは
    // canonicalが常に/gakko自体を指すため個別にはインデックスされない設計だが、
    // このページは独立したcanonicalを持つため別途追加している）。
    { url: `${SITE_URL}/gakko/matome`, changeFrequency: 'monthly', priority: 0.4 },
    // 注目の学び場ランキング全件ページ（2026-10-29追加）。
    { url: `${SITE_URL}/gakko/ranking`, changeFrequency: 'daily', priority: 0.4 },
    // 都道府県別まとめページ（?pref=XXX）。クエリパラメータ形式だがGoogleはインデックス
    // するため、実データがある都道府県（学びの多様化学校・フリースクール・通信制高校の
    // どれか1件以上ある）のみsitemapに追加（2026-10-22追加）。
    ...PREFECTURES.filter((pref) =>
      MANABI_TAYOUKA_GAKKO.some((s) => s.prefecture === pref) ||
      FREE_SCHOOLS.some((s) => s.prefecture === pref) ||
      CORRESPONDENCE_HIGH_SCHOOLS.some((s) => s.prefecture === pref) ||
      teijiseiHighSchools.some((s) => s.prefecture === pref)
    ).map((pref) => ({
      url: `${SITE_URL}/gakko/matome?pref=${encodeURIComponent(pref)}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    // 拡散をメインに置いた診断コンテンツ（2026-11-01追加）。結果ページ（タイプごとの
    // シェア用個別URL、opengraph-image.tsx付き）も合わせて登録する。
    { url: `${SITE_URL}/shindan/mimamori`, changeFrequency: 'yearly', priority: 0.5 },
    ...Object.keys(MIMAMORI_RESULTS).map((type) => ({
      url: `${SITE_URL}/shindan/mimamori/result/${type}`,
      changeFrequency: 'yearly' as const,
      priority: 0.4,
    })),
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    // 特定商取引法に基づく表記（2026-11-08追加。metadataが無く、sitemapにも
    // 入っていなかった）。
    { url: `${SITE_URL}/tokushoho`, changeFrequency: 'yearly', priority: 0.2 },
  ];

  const { data } = await supabase
    .from('consultations')
    .select('id, created_at')
    .eq('hidden', false)
    // AIの回答への返信（ラリー）の続きは、単独の詳細ページとしては出さないため
    // サイトマップにも含めない（lib/consultations.ts参照、2026-10-16追加）。
    .is('parent_id', null)
    // 希死念慮・自傷等の安全上書きが発動した相談は、検索エンジン・外部クローラーに
    // 積極的に案内する対象から外す（2026-10-31、lib/consultations.tsの一覧非表示化と
    // 合わせて対応。ページ自体は直リンクなら引き続き閲覧可能）。
    .or('crisis_detected.is.null,crisis_detected.eq.false')
    .order('created_at', { ascending: false })
    .limit(5000);

  const consultationEntries: MetadataRoute.Sitemap = (data || []).map((row) => ({
    url: `${SITE_URL}/result/${row.id}`,
    lastModified: row.created_at,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // カテゴリ別「お悩み辞典」ページ（/dictionary/[category]）は、投稿が少ないうちは
  // ページ自体がnoindexになる（app/dictionary/[category]/page.tsx参照）。noindexの
  // ページをsitemapに載せても意味がない（むしろ矛盾したシグナルになる）ため、同じ
  // 閾値を満たしたカテゴリだけをここに含める（2026-10-15追加）。
  const categoryKeys = Object.keys(CATS);
  const categoryCounts = await Promise.all(
    categoryKeys.map((key) =>
      supabase
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .eq('hidden', false)
        .is('parent_id', null)
        .eq('category', key)
    )
  );
  const dictionaryEntries: MetadataRoute.Sitemap = categoryKeys
    .filter((key, i) => (categoryCounts[i].count || 0) >= DICTIONARY_INDEX_THRESHOLD)
    .map((key) => ({
      url: `${SITE_URL}/dictionary/${key}`,
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

  // テーマ別「お悩み辞典」ページ（/dictionary/theme/[word]）も同様に、カテゴリ版と
  // 同じ閾値・考え方でnoindexのページを除外する（2026-10-15追加、「カテゴリーだけ
  // じゃなく、テーマも対象にして」との指摘を受けて）。
  const themeCounts = await Promise.all(
    SEARCH_TAG_CANDIDATES.map((word) =>
      supabase
        .from('consultations')
        .select('id', { count: 'exact', head: true })
        .eq('hidden', false)
        .is('parent_id', null)
        .or(buildThemeOrFilter(word))
    )
  );
  const themeEntries: MetadataRoute.Sitemap = SEARCH_TAG_CANDIDATES.filter(
    (_, i) => (themeCounts[i].count || 0) >= DICTIONARY_INDEX_THRESHOLD
  ).map((word) => ({
    url: `${SITE_URL}/dictionary/theme/${encodeURIComponent(word)}`,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  // 学校紹介ページ（/gakko/school/[no]）も、カテゴリ・テーマ辞典と同じ考え方で
  // 抜け漏れていた（2026-10-18、「SEO的にどう？」との質問を受けて確認したところ発覚）。
  // officialUrl・addressのどちらも確認できていない学校はページ自体がnoindexになる
  // （app/gakko/school/[no]/page.tsx参照）ため、同じ条件でここも絞り込む。
  const schoolEntries: MetadataRoute.Sitemap = MANABI_TAYOUKA_GAKKO.filter(
    (s) => (s.officialUrl || s.address) && !SCHOOL_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/school/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // フリースクール紹介ページ（/gakko/free/[no]）も同じ考え方で追加（2026-10-21、
  // 「学びの多様化学校と同じ仕組みでフリースクールも詳細ページにつなげたい」との
  // 要望を受けて追加）。住所または公式サイトURLが確認できている施設のみindex対象
  // （app/gakko/free/[no]/page.tsxのhasEnoughInfoと同じ条件に合わせる。officialUrlだけ
  // 確認できた施設がここから漏れていたため2026-10-21に修正）。
  const freeSchoolEntries: MetadataRoute.Sitemap = FREE_SCHOOLS.filter(
    (s) => (s.address || s.officialUrl) && !FREE_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/free/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // 通信制高校紹介ページ（/gakko/tsushin/[no]）。公式サイトURLを調査・追加した
  // ため、officialUrlが確認できている学校のみindex対象とする（app/gakko/tsushin/
  // [no]/page.tsxのhasEnoughInfoと同じ条件。2026-10-21、全校officialUrl調査完了に
  // 合わせて追加。それまでは確認できている情報が少なく全校noindexだった）。
  const tsushinSchoolEntries: MetadataRoute.Sitemap = CORRESPONDENCE_HIGH_SCHOOLS.filter(
    (s) => s.officialUrl && !TSUSHIN_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/tsushin/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // オンラインフリースクール紹介ページ（/gakko/online/[no]）。情報は元々すべて確認済みの
  // ため、他カテゴリと異なりofficialUrl等の確認状況によるフィルターは不要（2026-10-21、
  // 「オンラインもまず内部ページで循環させたい」との指摘を受けて紹介ページを追加した際に
  // 合わせて追加）。
  const onlineSchoolEntries: MetadataRoute.Sitemap = ONLINE_FREE_SCHOOLS.filter(
    (s) => !ONLINE_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/online/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // 定時制高校紹介ページ（/gakko/teiji/[no]）。app/gakko/teiji/[no]/page.tsxの
  // hasEnoughInfoと同じ条件に合わせる（2026-10-29追加、2026-11-16に条件を強化。
  // 526校を10/27〜10/30の短期間で一気に追加した結果、noteが「普通科」「定時制課程は
  // 普通科」等の極めて短い定型文のみの重複コンテンツが過半数を占めており（25文字未満の
  // noteが291件）、Search Consoleでクロールリクエスト数の急減・表示回数の急落が発生。
  // 薄い重複ページの母数を減らしクロール予算を内容のあるページに集中させるため、
  // municipality/officialUrlに加えてnoteが一定の長さ（25文字）以上あることを
  // index対象の条件に追加した）。
  const TEIJI_MIN_NOTE_LENGTH = 25;
  const teijiSchoolEntries: MetadataRoute.Sitemap = teijiseiHighSchools.filter(
    (s) =>
      (s.municipality || s.officialUrl) &&
      (s.note?.length ?? 0) >= TEIJI_MIN_NOTE_LENGTH &&
      !TEIJI_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/teiji/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // オルタナティブスクール紹介ページ（/gakko/alternative/[no]）。他カテゴリと
  // 同じ考え方（app/gakko/alternative/[no]/page.tsxのhasEnoughInfoと同じ条件）だが、
  // これまでsitemapへの追加自体が漏れていた（2026-11-08、「SEO最優先で」との
  // 指摘を受けて確認したところ発覚）。
  const alternativeSchoolEntries: MetadataRoute.Sitemap = ALTERNATIVE_SCHOOLS.filter(
    (s) => (s.officialUrl || s.address) && !ALTERNATIVE_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/alternative/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  const innovativeSchoolEntries: MetadataRoute.Sitemap = INNOVATIVE_SCHOOLS.filter(
    (s) => s.officialUrl || s.address
  ).map((s) => ({
    url: `${SITE_URL}/gakko/innovative/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // 専門家・経験者の個別プロフィールページ（/experts/[id]、/senpai/[id]）。
  // 2026-11-08、両ページにmetadataを追加したのに合わせてsitemapにも追加
  // （それまではmetadataが無くsitemapにも含めていなかった）。
  const { data: expertRows } = await supabase
    .from('experts')
    .select('id, credential')
    .eq('verified', true);
  const expertEntries: MetadataRoute.Sitemap = (expertRows || [])
    .filter((e) => e.credential !== SENPAI_CREDENTIAL)
    .map((e) => ({
      url: `${SITE_URL}/experts/${e.id}`,
      changeFrequency: 'monthly',
      priority: 0.3,
    }));
  const senpaiEntries: MetadataRoute.Sitemap = (expertRows || [])
    .filter((e) => e.credential === SENPAI_CREDENTIAL)
    .map((e) => ({
      url: `${SITE_URL}/senpai/${e.id}`,
      changeFrequency: 'monthly',
      priority: 0.3,
    }));

  // ニュース個別記事ページ（/news/[id]）。2026-10-29追加。
  const newsEntries: MetadataRoute.Sitemap = NEWS_ITEMS.map((n) => ({
    url: `${SITE_URL}/news/${n.id}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // 教育支援センター紹介ページ（/gakko/shien/[no]）。app/gakko/shien/[no]/page.tsxの
  // hasEnoughInfoと同じ条件に合わせる（2026-11-02追加、「個別施設への直リンクして
  // 欲しかった」との指摘を受けて個別ページを追加した際に合わせて追加。2026-11-29、
  // address条件のみだと471件中345件がindex対象になるが、うち314件はnoteもofficialUrlも
  // 無いテンプレート的な薄いページだったため、noteかofficialUrlのいずれかも必須の条件に
  // 強化した。詳細はpage.tsx側のコメントとfutoukou-seo-drop-2026-11.md参照）。
  const shienEntries: MetadataRoute.Sitemap = EDUCATION_SUPPORT_CENTERS.filter(
    (s) => s.address && (s.note || s.officialUrl) && !SHIEN_ZERO_IMPRESSION_NOS.has(s.no)
  ).map((s) => ({
    url: `${SITE_URL}/gakko/shien/${s.no}`,
    changeFrequency: 'monthly',
    priority: 0.3,
  }));

  // イベント・セミナー個別詳細ページ（/gakko/event/[id]、2026-12-08追加）。
  // 開催日・申込締切を過ぎたイベントはページ自体がnoindexになる
  // （app/gakko/event/[id]/page.tsxのgenerateMetadata参照）ため、同じ条件
  // （isEventCurrent）で絞り込んだものだけをsitemapにも含める。
  const todayJstForEvents = todayJstDateString();
  const eventEntries: MetadataRoute.Sitemap = EVENTS.filter((e) =>
    isEventCurrent(e, todayJstForEvents)
  ).map((e) => ({
    url: `${SITE_URL}/gakko/event/${e.id}`,
    changeFrequency: 'weekly',
    priority: 0.3,
  }));

  return [
    ...staticEntries,
    ...eventEntries,
    ...dictionaryEntries,
    ...themeEntries,
    ...schoolEntries,
    ...freeSchoolEntries,
    ...onlineSchoolEntries,
    ...tsushinSchoolEntries,
    ...teijiSchoolEntries,
    ...shienEntries,
    ...alternativeSchoolEntries,
    ...innovativeSchoolEntries,
    ...expertEntries,
    ...senpaiEntries,
    ...newsEntries,
    ...consultationEntries,
  ];
}
