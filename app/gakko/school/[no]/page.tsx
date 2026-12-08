import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { MANABI_TAYOUKA_GAKKO, MEXT_SOURCE_URL } from '@/lib/data/manabiTayoukaGakko';
import { findSimilarManabiSchools } from '@/lib/similarSchools';
import RelatedListingsCard from '@/components/RelatedListingsCard';
import { NoteParagraphs } from '@/components/NoteParagraphs';
import FavoriteButton from '@/components/FavoriteButton';
import SchoolConsultations from './SchoolConsultations';
import SchoolExperiencedParents from './SchoolExperiencedParents';
import FacilityReviews from '@/components/FacilityReviews';
import SchoolFitCard from './SchoolFitCard';
import FacilityCategoryInfo from '@/components/FacilityCategoryInfo';
import { buildBreadcrumbJsonLd } from '@/lib/breadcrumbs';
import { SCHOOL_ZERO_IMPRESSION_NOS } from '@/lib/data/seoZeroImpressionNoindex';
// 学びの多様化学校、1校ごとの紹介ページ。一覧（/gakko）の学校名を押すとここに来る
// （2026-10-18、「学校名を押したらその学校の紹介ページに行くようにできる？」との
// 指摘を受けて追加）。
//
// 2026-10-18、各校のofficialUrl・addressをWeb調査で追加したが、84校中28校は
// まだ確認できておらずnullのまま（lib/data/manabiTayoukaGakko.ts参照）。
// 文部科学省の一覧にある事実情報（設置形態・学校種・公立/私立・指定年度・所在地の
// 市区町村）だけしか無いページは、他の85ページとほぼ同じテンプレート的な内容に
// なってしまい、検索エンジンに薄いコンテンツとして評価されるおそれがある。そのため、
// officialUrl・addressのどちらも確認できていない学校はnoindex（/dictionary/theme/[word]
// のDICTIONARY_INDEX_THRESHOLDと同じ考え方）にし、情報が増え次第自動でインデックス
// 対象になるようにしている。ページ自体は変わらず閲覧・内部リンクできる。
//
// 2026-10-18、「もうちょいその学校の紹介文かける？」との指摘を受けて、84校中51校に
// lib/data/manabiTayoukaGakko.tsのnoteフィールド（運営法人・愛称・設置場所・開校年月
// など、Web調査で確認できた固有の事実のみ）を追加し、トップの説明文に差し込んでいる。
// 推測で紹介文を埋めることはしていない（note自体が無い学校はテンプレ文のみ）。
//
// 2026-10-18、「SEO的にどう？」との質問を受けて確認し、見つかった漏れを修正：
// (1) サイトマップ（app/sitemap.ts）に82校分のURLが1つも入っていなかった→追加。
// (2) openGraph/twitterにimagesを明示していなかったため、SNSシェア時に画像が
//     付かない状態だった→サイト共通画像（/og-image.png）を明示。学校ごとの写真は
//     無い（実在校を誤って表す画像は載せない方針）ため、個別の写真は使っていない。
// (3) 構造化データ（schema.org/School）が無かった→officialUrl・addressの
//     どちらかが確認できている学校（＝index対象の学校）にのみ付与。
export const instant = false;

function findSchool(noParam: string) {
  const no = Number(noParam);
  if (!Number.isInteger(no)) return null;
  return MANABI_TAYOUKA_GAKKO.find((s) => s.no === no) || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ no: string }>;
}): Promise<Metadata> {
  const { no } = await params;
  const school = findSchool(no);
  if (!school) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const fullName = school.branchName ? `${school.name}（${school.branchName}）` : school.name;
  const title = `${fullName}｜学びの多様化学校 - ${SITE_NAME}`;
  // 2026-11-07：Search Consoleのデータで、表示回数が多い（順位6〜10位台）のに
  // CTRが低いページが複数見つかった。従来のdescriptionは「〇〇県〇〇市にある
  // 学びの多様化学校「校名」（種別・公私・指定年）の情報です。」という84校共通の
  // 定型文を先頭に置き、その学校固有の情報（note）は末尾に続ける構成だったため、
  // (1) noteが長い学校では合計文字数がGoogleの表示上限（150〜160字程度）を超え、
  //     固有情報が検索結果で途中から見えなくなる、(2) 定型文が先頭にあるため、
  //     検索結果のスニペット冒頭が他校ページと似た文言になりがちで差別化しにくい、
  // という2点の問題があった。そのため、学校名・地域・分類情報をまとめて短く
  // 冒頭に置いたうえで、固有情報（note）をできるだけ早い位置に出し、全体を
  // MAX_DESCRIPTION_LENGTH文字以内に収める構成に変更する。
  const classification = `${school.schoolType}・${school.publicPrivate}・${school.designatedYear}指定`;
  const intro = `「${fullName}」（${school.prefecture}${school.city}・${classification}）`;
  const MAX_DESCRIPTION_LENGTH = 160;
  let description: string;
  if (school.note) {
    const noteBudget = MAX_DESCRIPTION_LENGTH - intro.length - 1; // 1は句点「。」分
    const noteText =
      noteBudget > 0 && school.note.length > noteBudget
        ? `${school.note.slice(0, Math.max(noteBudget - 1, 0))}…`
        : school.note;
    description = `${intro}。${noteText}`;
  } else {
    description = `${intro}の学びの多様化学校（旧：不登校特例校）の情報です。`;
  }
  const url = `${SITE_URL}/gakko/school/${school.no}`;
  const hasEnoughInfo = !!(school.officialUrl || school.address);
  // 2026-10-19：学校ごとに学校名入りのOGP画像を動的生成するopengraph-image.tsxを
  // 追加したため、ここで静的なサイト共通画像（/og-image.png）をimagesに明示する
  // 必要がなくなった。/result/[id]/page.tsxのgenerateMetadataと同じく、
  // Next.jsのファイルベースの仕組み（opengraph-image.tsx）に任せ、ここでは
  // imagesを指定しない。

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: hasEnoughInfo && !SCHOOL_ZERO_IMPRESSION_NOS.has(school.no) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'article',
      locale: 'ja_JP',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function GakkoSchoolPage({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const { no } = await params;
  const school = findSchool(no);
  if (!school) {
    notFound();
  }

  const fullName = school.branchName ? `${school.name}（${school.branchName}）` : school.name;
  // 公式サイトURLを持っていないため、代わりに検索リンクを用意する。/out経由の
  // 外部リンク中継（app/out/route.ts）は商業サービス向けの仕組みで、公的な学校
  // 一覧はあえて中立な直リンクのままにする方針（同ファイルのコメント参照）ため、
  // ここも通常の<a>タグで直接リンクする。
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(fullName + ' ' + school.city)}`;
  // Googleマップに渡す検索語。確認済みの住所があれば最優先で使い、無ければ学校名＋
  // 市区町村でマップ検索する（架空の住所を作ることはしない）。
  const mapQuery = school.address || `${fullName} ${school.prefecture}${school.city}`;
  const schoolUrl = `${SITE_URL}/gakko/school/${school.no}`;
  // Xでのシェア文に、学校名・所在地だけでなく、noteがあればその学校固有の特徴も
  // 一言添える（2026-10-29、「それぞれのスクールの特徴とか情報入れたテキストで
  // シェアしたい」との指摘を受けて追加）。長すぎるとツイート全体が読みにくくなる
  // ため、opengraph-image.tsxと同じ考え方で50文字に切り詰める。
  const shareNoteExcerpt = school.note
    ? school.note.length > 50
      ? `${school.note.slice(0, 50)}…`
      : school.note
    : '';
  // 構造化データ（schema.org/School）。app/result/[id]/page.tsxのQAPage用jsonLdと
  // 同じ方式（<script type="application/ld+json">）。「SEO的にどう？」との質問を
  // 受けて追加（2026-10-18）。officialUrl・addressのどちらも確認できていない学校
  // （ページ自体がnoindexになっている）は、確かな情報が少ないため出力しない。
  const jsonLd =
    school.officialUrl || school.address
      ? {
          '@context': 'https://schema.org',
          '@type': 'School',
          name: fullName,
          ...(school.branchName ? { alternateName: school.name } : {}),
          ...(school.officialUrl ? { url: school.officialUrl } : {}),
          ...(school.address
            ? { address: { '@type': 'PostalAddress', addressCountry: 'JP', streetAddress: school.address } }
            : { address: { '@type': 'PostalAddress', addressCountry: 'JP', addressRegion: school.prefecture, addressLocality: school.city } }),
          mainEntityOfPage: schoolUrl,
        }
      : null;

  // パンくず構造化データ（ホーム→学び場→都道府県→個別校）。
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'ホーム', url: SITE_URL },
    { name: '学び場', url: `${SITE_URL}/gakko/matome` },
    { name: `${school.prefecture}の学び場`, url: `${SITE_URL}/gakko/matome?pref=${encodeURIComponent(school.prefecture)}` },
    { name: fullName, url: schoolUrl },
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
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          {/* 「戻るボタンが埼玉県しかなかったりするけど、学びの多様化学校のページトップに
              戻りたい導線が弱い」との指摘を受けて、都道府県の一覧に戻るリンクに加えて、
              絞り込み無しの/gakkoトップに戻るリンクも並べて置いた（2026-10-18）。 */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0' }}>
            <Link href={`/gakko?pref=${encodeURIComponent(school.prefecture)}`} className="backlink">
              ‹ {school.prefecture}の一覧へもどる
            </Link>
            <Link href="/gakko" className="backlink">
              学びの多様化学校トップへ
            </Link>
            {/* 学びの多様化学校だけでなく、同じ都道府県のフリースクール・通信制高校等も
                含めて回遊してもらえるよう追加（2026-10-22、離脱対策の一環）。 */}
            <Link href={`/gakko/matome?pref=${encodeURIComponent(school.prefecture)}`} className="backlink--forward">
              {school.prefecture}の学び場をまとめて見る
            </Link>
          </div>

          {/* 以前は名前〜地図〜各種ボタンまで全部を1つの巨大なカードに詰め込んでいて、
              「テキストが羅列してあるのが読みにくい」「デザインよく読みやすく、コンテンツ
              しっかりあるイメージにしたい」との指摘を受けた（2026-11-10）。他ページ
              （FacilityCategoryInfo等）と同じ「用件ごとに別カード＋answer-labelの
              見出し」というこのサイト既存のパターンに合わせて分割した。
              2026-12-07、「相談・公式サイト・お気に入り・シェアの4つの全幅ボタンが
              縦に並んでしまい、本当に知りたい学校の特徴がボタン分スクロールした先に
              ある」との指摘を受けて、学校の特徴をボタンより先に見せる並びに変更
              （app/gakko/online/[no]/page.tsxと同じ並び順）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <h1 className="answer-label" style={{ fontSize: 14, margin: 0 }}>{fullName}</h1>
            <div className="qtext">
              {school.prefecture}{school.city}にある、{school.publicPrivate}の{school.schoolType}の学びの多様化学校（旧：不登校特例校）です。{school.designatedYear}に指定を受けた、設置形態「{school.type}」の学校です。
            </div>
            {school.note && (
              <>
                <div className="answer-label" style={{ fontSize: 13 }}>学校の特徴</div>
                <div className="qtext">
                  <NoteParagraphs text={school.note} />
                </div>
              </>
            )}
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <Link
              href={`/ask?prefill=${encodeURIComponent(`「${fullName}」がうちの子に合うかどうか知りたいです。

`)}&childHint=1`}
              className="btn-primary sidebar-ask-btn-pink"
              style={{ textDecoration: 'none', width: '100%' }}
            >
              うちの子に合うか確かめる →
            </Link>
            {/* 公式サイト・お気に入り・シェアは、相談CTAより目立たないよう1行に
                まとめる（2026-12-07、.facility-action-rowはapp/globals.css参照）。
                お気に入り保存ボタン（2026-10-22追加）はオーガニック検索から各学校の
                詳細ページに来た訪問者がそのまま離脱してしまうのを防ぐ導線のひとつ。
                lib/favorites.tsにlocalStorageだけで保存し、/gakko/favoritesで
                一覧を見返せる（ログイン不要）。シェアボタン（2026-10-19追加）は
                /result/[id]のシェアボタンと同じ.share-btnクラスを使い、学校名＋
                このページのURLをXで共有できるようにする。シェア時のカード画像は、
                同じく追加済みのopengraph-image.tsx（学校名入りの動的OGP画像）が
                使われる。 */}
            <div className="facility-action-row">
              {school.officialUrl && (
                <a href={school.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  公式サイト
                </a>
              )}
              <FavoriteButton type="school" no={school.no} name={fullName} meta={`${school.prefecture}${school.city}`} />
              <a
                className="share-btn"
                href={`https://twitter.com/intent/tweet?${new URLSearchParams({
                  text: `【学びの多様化学校】「${fullName}」（${school.prefecture}${school.city}）${shareNoteExcerpt ? `\n${shareNoteExcerpt}` : ''}`,
                  url: schoolUrl,
                  hashtags: 'どうする先生,学びの多様化学校',
                })}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="share-btn-icon">𝕏</span>
                シェア
              </a>
            </div>
          </div>

          {school.admission && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
              <div className="answer-label" style={{ fontSize: 14 }}>入学・入試について</div>
              <div className="muted" style={{ fontSize: 12 }}>公式情報で確認できたもの</div>
              <div className="qtext" style={{ fontSize: 13 }}>{school.admission.text}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                <a href={school.admission.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>出典ページ</a>
                　募集内容は年度で変わります。最新の情報は必ず公式にご確認ください。
              </div>
            </div>
          )}

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>基本データ</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              {[
                { label: '所在地', value: school.address || `${school.prefecture}${school.city}` },
                { label: '学校種', value: school.schoolType },
                { label: '設置形態', value: school.type },
                { label: '公立／私立', value: school.publicPrivate },
                { label: '指定年度', value: school.designatedYear },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <span className="muted" style={{ fontSize: 13 }}>{row.label}</span>
                  <span className="qtext" style={{ fontSize: 13, fontWeight: 700, textAlign: 'right' }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>アクセス</div>
            {/* 「写真イメージはのせられないかなぁ？」との要望を受けて追加（2026-10-18）。
                学校自体の写真は、公式サイト等の写真を無断転載できず、AI生成では実在の学校の
                見た目として不正確な画像になってしまうため、どちらも避けた。代わりに、実際の
                所在地をGoogleマップで示すことで、写真に近い「その場所の実際の様子」を、
                正確な情報のまま見せられるようにした。「建物が見える写真のほうを見せられる？」
                との指摘を受け、初期表示を道路地図（t=m）から航空写真（t=k、建物が写る）に
                変更。ストリートビューにも手動で切替え可能。住所が未確認の学校は、代わりに
                学校名＋市区町村でマップ検索する（ピンの精度は落ちるが、架空の場所を示すことは
                ない）。APIキー不要のGoogleマップ埋め込み（maps.google.com/maps?...&output=embed）
                を利用している。 */}
            <div style={{ width: '100%' }}>
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=k&z=18&output=embed`}
                width="100%"
                height={220}
                style={{ border: 0, borderRadius: 12, display: 'block' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${fullName}の地図`}
              />
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <a
                  href={`https://www.google.com/maps/search/${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="muted"
                  style={{ fontSize: 12, textDecoration: 'underline', display: 'inline-block' }}
                >
                  Googleマップで開く ›
                </a>
                {/* ストリートビュー（実際の道路から撮影された写真）。撮影車が通っていない
                    場所（特に他の建物内にある分教室等）では画像が存在しないため、埋め込みは
                    せず別タブで開くリンクのみにしている（2026-10-18、「もっと違う写真の
                    見せ方」との相談を受けて追加）。Maps URLs（map_action=pano）はAPIキー
                    不要で、該当地点にストリートビュー画像があればそれを開く。 */}
                <a
                  href={`https://www.google.com/maps/@?api=1&map_action=pano&query=${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="muted"
                  style={{ fontSize: 12, textDecoration: 'underline', display: 'inline-block' }}
                >
                  ストリートビューで見る ›
                </a>
              </div>
            </div>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>
              うちの子に合うか、確かめてみませんか？
            </div>
            <div className="qtext">
              子どもの状況を話すだけで、どうする先生がこの学校との相性を一緒に考えます。登録不要・匿名で使えます。
            </div>
            <Link
              href={`/ask?prefill=${encodeURIComponent(`「${fullName}」がうちの子に合うかどうか知りたいです。

`)}&childHint=1`}
              className="btn-primary sidebar-ask-btn-pink"
              style={{ textDecoration: 'none', width: '100%' }}
            >
              相性を確かめる →
            </Link>
          </div>

          {/* 「相談するごとに、この学校が合うか分かってくると良くない？」との要望を
              受けて追加（2026-10-22）。会員登録済みの人だけが対象で、未ログインの間は
              何も表示しない（SchoolFitCard.tsx冒頭のコメント参照）。 */}
          <SchoolFitCard schoolNo={school.no} schoolName={fullName} />

          {/* この学校名を含む実際の相談（2026-10-18追加、「北沢学園についての相談を
              この学校のページに載せたい」との要望を受けて）。DB問い合わせがページ全体の
              表示を止めないよう、/gakkoのRelatedConsultationsと同じくSuspenseで囲む。 */}
          <Suspense fallback={null}>
            <SchoolConsultations schoolName={school.name} branchName={school.branchName} />
          </Suspense>

          {/* 「経験者からこの学校の話を聞くとかね」との要望を受けて追加
              （2026-10-30）。本人確認済みの経験者の自己紹介文に
              この学校名・愛称が含まれていれば表示する。 */}
          <Suspense fallback={null}>
            <SchoolExperiencedParents schoolName={school.name} branchName={school.branchName} />
          </Suspense>
          <Suspense fallback={null}>
            <FacilityReviews facilityType="school" facilityNo={school.no} facilityName={school.name} />
          </Suspense>

          {/* 「似ている学校というか、それを見た人が次に見たくなるような掲載」との
              要望を受けて追加（2026-10-21）。同じ都道府県を優先し、足りなければ
              同じ学校種を全国から補う（lib/similarSchools.ts参照）。静的データのみで
              計算できるためDB問い合わせは不要。 */}
          <RelatedListingsCard
            title="他の学びの多様化学校も見てみませんか"
            items={findSimilarManabiSchools(MANABI_TAYOUKA_GAKKO, school).map((s) => ({
              key: s.no,
              href: `/gakko/school/${s.no}`,
              name: s.branchName ? `${s.name}（${s.branchName}）` : s.name,
              meta: `${s.prefecture}${s.city}`,
            }))}
          />

          <FacilityCategoryInfo type="school" />

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>このページについて</div>
            <div className="qtext">
              {school.officialUrl || school.address
                ? 'このページの情報は、文部科学省が公表している指定校一覧と、各校・設置自治体の公式サイト等をもとにしています。学区や転入条件などの詳しい情報は含まれていないため、気になる場合は学校または教育委員会に直接お問い合わせください。'
                : 'このページの情報は、文部科学省が公表している指定校一覧をもとにしています。住所・公式サイトなどの詳しい情報はまだ確認できていないため、気になる学校が見つかったら学校名で検索するか、下記の文部科学省の一覧・学校または教育委員会に直接お問い合わせください。'}
            </div>
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="muted"
              style={{ fontSize: 12, textDecoration: 'underline' }}
            >
              「{fullName}」をWebで調べる ›
            </a>
            <a
              href={MEXT_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="muted"
              style={{ fontSize: 12, textDecoration: 'underline' }}
            >
              文部科学省の最新の指定校一覧を見る ›
            </a>
          </div>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
