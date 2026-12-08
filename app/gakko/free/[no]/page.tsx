import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { FREE_SCHOOLS } from '@/lib/data/freeSchools';
import { findSimilarFreeSchools } from '@/lib/similarSchools';
import RelatedListingsCard from '@/components/RelatedListingsCard';
import { NoteParagraphs } from '@/components/NoteParagraphs';
import FavoriteButton from '@/components/FavoriteButton';
import FacilityConsultations from '@/components/FacilityConsultations';
import FacilityExperiencedParents from '@/components/FacilityExperiencedParents';
import FacilityReviews from '@/components/FacilityReviews';
import SchoolQuotedReviews from '@/components/SchoolQuotedReviews';
import FacilityInfoCard from '@/components/FacilityInfoCard';
import FacilityInfoSubmitForm from '@/components/FacilityInfoSubmitForm';
import FacilityCategoryInfo from '@/components/FacilityCategoryInfo';
import { Suspense } from 'react';
import { buildBreadcrumbJsonLd } from '@/lib/breadcrumbs';
import { FREE_ZERO_IMPRESSION_NOS } from '@/lib/data/seoZeroImpressionNoindex';
// フリースクール（地域）、1件ごとの紹介ページ。一覧（/gakko?type=free）の施設名を
// 押すとここに来る（2026-10-21、「学びの多様化学校と同じ仕組みでフリースクールも
// 詳細ページにつなげたい」との要望を受けて、app/gakko/school/[no]/page.tsxと
// 同じ考え方で追加）。
//
// 学びの多様化学校のデータ（manabiTayoukaGakko.ts）と違い、フリースクールの
// データ（freeSchools.ts）にはofficialUrl・noteが無く、住所・連絡先の有無も
// 施設ごとにバラつきがある。住所が確認できている施設だけをindex対象にする
// （学びの多様化学校の詳細ページと同じ閾値の考え方）。
export const instant = false;

function findFreeSchool(noParam: string) {
  const no = Number(noParam);
  if (!Number.isInteger(no)) return null;
  return FREE_SCHOOLS.find((s) => s.no === no) || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ no: string }>;
}): Promise<Metadata> {
  const { no } = await params;
  const school = findFreeSchool(no);
  if (!school) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const title = `${school.name}｜フリースクール - ${SITE_NAME}`;
  const baseDescription = `${school.prefecture}${school.city}にあるフリースクール「${school.name}」の情報です。`;
  const description = school.note ? `${baseDescription}${school.note}` : baseDescription;
  const url = `${SITE_URL}/gakko/free/${school.no}`;
  // 2026-10-21、officialUrl・noteを追加したが、generateMetadataのhasEnoughInfoに
  // officialUrlを反映していなかったため、公式サイト・紹介文が確認できている施設でも
  // ページがnoindexのままになっていた（学びの多様化学校のhasEnoughInfo判定と
  // 同じ考え方に合わせる）。
  const hasEnoughInfo = !!(school.address || school.officialUrl);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: hasEnoughInfo && !FREE_ZERO_IMPRESSION_NOS.has(school.no) ? { index: true, follow: true } : { index: false, follow: true },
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

export default async function FreeSchoolPage({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const { no } = await params;
  const school = findFreeSchool(no);
  if (!school) {
    notFound();
  }

  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(school.name + ' ' + school.city)}`;
  const mapQuery = school.address || `${school.name} ${school.prefecture}${school.city}`;
  const schoolUrl = `${SITE_URL}/gakko/free/${school.no}`;
  // Xでのシェア文にnoteの抜粋も添える（app/gakko/school/[no]/page.tsxと同じ考え方、
  // 2026-10-29追加）。
  const shareNoteExcerpt = school.note
    ? school.note.length > 50
      ? `${school.note.slice(0, 50)}…`
      : school.note
    : '';

  // 構造化データ（schema.org/EducationalOrganization）。住所または公式サイトが
  // 確認できている施設のみ出力（noindexページには出力しない、schoolページと同じ方針）。
  const jsonLd = (school.address || school.officialUrl)
    ? {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: school.name,
        ...(school.officialUrl ? { url: school.officialUrl } : {}),
        address: {
          '@type': 'PostalAddress',
          addressCountry: 'JP',
          ...(school.address
            ? { streetAddress: school.address }
            : { addressRegion: school.prefecture, addressLocality: school.city }),
        },
        mainEntityOfPage: schoolUrl,
      }
    : null;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'ホーム', url: SITE_URL },
    { name: '学び場', url: `${SITE_URL}/gakko/matome` },
    { name: `${school.prefecture}の学び場`, url: `${SITE_URL}/gakko/matome?pref=${encodeURIComponent(school.prefecture)}` },
    { name: school.name, url: schoolUrl },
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
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0' }}>
            <Link href={`/gakko?type=free&pref=${encodeURIComponent(school.prefecture)}`} className="backlink">
              ‹ {school.prefecture}の一覧へもどる
            </Link>
            <Link href="/gakko?type=free" className="backlink">
              フリースクールトップへ
            </Link>
            {/* フリースクールだけでなく、同じ都道府県の学びの多様化学校・通信制高校等も
                含めて回遊してもらえるよう追加（2026-10-22、離脱対策の一環）。 */}
            <Link href={`/gakko/matome?pref=${encodeURIComponent(school.prefecture)}`} className="backlink--forward">
              {school.prefecture}の学び場をまとめて見る
            </Link>
          </div>

          {/* タイトル・概要・施設の特徴（あれば）をまとめて先に見せる（2026-12-07、
              「相談・公式サイト・お気に入り・シェアの4つの全幅ボタンが縦に並んで
              しまい、本当に知りたい施設の特徴がボタン分スクロールした先にある」
              との指摘を受けて、app/gakko/online/[no]/page.tsxと同じ並び順に揃えた）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <h1 className="answer-label" style={{ fontSize: 14, margin: 0 }}>{school.name}</h1>
            <div className="qtext">
              {school.prefecture}{school.city}にあるフリースクール（民間施設）です。
            </div>
            {school.note && (
              <>
                <div className="answer-label" style={{ fontSize: 13 }}>施設の特徴</div>
                <div className="qtext">
                  <NoteParagraphs text={school.note} />
                </div>
              </>
            )}
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <Link
              href={`/ask?prefill=${encodeURIComponent(`「${school.name}」がうちの子に合うかどうか知りたいです。

`)}&childHint=1`}
              className="btn-primary sidebar-ask-btn-pink"
              style={{ textDecoration: 'none', width: '100%' }}
            >
              うちの子に合うか確かめる →
            </Link>
            {/* 公式サイト・お気に入り・シェアは、相談CTAより目立たないよう1行に
                まとめる（2026-12-07、.facility-action-rowはapp/globals.css参照）。
                フリースクールは非営利・NPO運営が多くアフィリエイトの懸念が薄いため、
                通信制高校（app/gakko/tsushin/[no]/page.tsx）の/out経由とは異なり、
                学びの多様化学校と同じ「中立な直リンク」方針で通常の<a>タグを使う
                （2026-10-21追加）。 */}
            <div className="facility-action-row">
              {school.officialUrl && (
                <a href={school.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  公式サイト
                </a>
              )}
              <FavoriteButton type="free" no={school.no} name={school.name} meta={`${school.prefecture}${school.city}`} />
              <a
                className="share-btn"
                href={`https://twitter.com/intent/tweet?${new URLSearchParams({
                  text: `【フリースクール】「${school.name}」（${school.prefecture}${school.city}）${shareNoteExcerpt ? `\n${shareNoteExcerpt}` : ''}`,
                  url: schoolUrl,
                  hashtags: 'どうする先生,フリースクール',
                })}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="share-btn-icon">𝕏</span>
                シェア
              </a>
            </div>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>基本データ</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              {[
                { label: '所在地', value: school.address || `${school.prefecture}${school.city}` },
                { label: '連絡先', value: school.contact || '記載なし' },
                { label: '対象', value: school.ageRange || '記載なし' },
                { label: '出典の時点', value: school.asOf },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                  <span className="muted" style={{ fontSize: 13 }}>{row.label}</span>
                  <span className="qtext" style={{ fontSize: 13, fontWeight: 700, textAlign: 'right' }}>{row.value}</span>
                </div>
              ))}
              {school.ageRangeSourceUrl && (
                <div className="muted" style={{ fontSize: 12 }}>
                  「対象」の出典：
                  <a href={school.ageRangeSourceUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>公式サイトのページ</a>
                </div>
              )}
            </div>

            {/* 費用・特徴タグ（施設からの自己申告、承認済みのみ表示。2026-11-07追加）。 */}
            <Suspense fallback={null}>
              <FacilityInfoCard facilityType="free" facilityNo={school.no} />
            </Suspense>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>アクセス</div>
            {/* 学びの多様化学校の詳細ページと同じ考え方（app/gakko/school/[no]/page.tsx参照）。
                施設の写真は無断転載・AI生成どちらも避け、実際の所在地の地図で代替する。 */}
            <div style={{ width: '100%' }}>
              <iframe
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=k&z=18&output=embed`}
                width="100%"
                height={220}
                style={{ border: 0, borderRadius: 12, display: 'block' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${school.name}の地図`}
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
              </div>
            </div>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>
              うちの子に合うか、確かめてみませんか？
            </div>
            <div className="qtext">
              この施設が今のお子さんの状況に合うかどうかも含め、どうする先生が一緒に考えます。登録不要・匿名で利用できます。
            </div>
            <Link
              href={`/ask?prefill=${encodeURIComponent(`「${school.name}」がうちの子に合うかどうか知りたいです。

`)}&childHint=1`}
              className="btn-primary sidebar-ask-btn-pink"
              style={{ textDecoration: 'none', width: '100%' }}
            >
              相性を確かめる →
            </Link>
          </div>

          {/* この施設名を含む実際の相談（2026-10-22追加）。 */}
          <Suspense fallback={null}>
            <FacilityConsultations name={school.name} label="この施設についての相談" />
          </Suspense>
          <Suspense fallback={null}>
            <FacilityExperiencedParents name={school.name} label="経験者からこの学校の話を聞く" />
          </Suspense>
          {/* 行政資料・メディア取材記事・学校公式資料等からの実在の引用口コミ
              （2026-11-14追加）。データがある施設のみ表示（大多数は非表示）。 */}
          <SchoolQuotedReviews facilityType="free" facilityNo={school.no} />
          <Suspense fallback={null}>
            <FacilityReviews facilityType="free" facilityNo={school.no} facilityName={school.name} />
          </Suspense>

          {/* 「似ている学校というか、それを見た人が次に見たくなるような掲載」との
              要望を受けて追加（2026-10-21）。同じ市区町村を最優先し、足りなければ
              同じ都道府県内から補う（lib/similarSchools.ts参照）。 */}
          <RelatedListingsCard
            title="他のフリースクールも見てみませんか"
            items={findSimilarFreeSchools(FREE_SCHOOLS, school).map((s) => ({
              key: s.no,
              href: `/gakko/free/${s.no}`,
              name: s.name,
              meta: `${s.prefecture}${s.city}`,
            }))}
          />

          <FacilityCategoryInfo type="free" />

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>このページについて</div>
            <div className="qtext">
              このページの情報は、都道府県・市区町村教育委員会等が公開している一覧や、確認できた範囲の公式サイト等をもとにしています。利用条件・費用・活動内容は変更される場合があるため、
              {school.officialUrl ? '最新の正確な情報は施設の公式サイトで直接ご確認ください。' : '最新の正確な情報は施設に直接お問い合わせください。'}
            </div>
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="muted"
              style={{ fontSize: 12, textDecoration: 'underline' }}
            >
              「{school.name}」をWebで調べる ›
            </a>
            <a
              href={school.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="muted"
              style={{ fontSize: 12, textDecoration: 'underline' }}
            >
              出典を見る ›
            </a>
          </div>

          <FacilityInfoSubmitForm facilityType="free" facilityNo={school.no} facilityName={school.name} />
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
