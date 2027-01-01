import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import RelatedConsultations from '../RelatedConsultations';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { PREFECTURES } from '@/lib/data/prefectures';
import { MANABI_TAYOUKA_GAKKO } from '@/lib/data/manabiTayoukaGakko';
import { FREE_SCHOOLS } from '@/lib/data/freeSchools';
import { getFreeSchoolCoverage } from '@/lib/data/freeschoolCoverage';
import { ONLINE_FREE_SCHOOLS } from '@/lib/data/onlineFreeSchools';
import { CORRESPONDENCE_HIGH_SCHOOLS } from '@/lib/data/correspondenceHighSchools';
import { teijiseiHighSchools } from '@/lib/data/teijiseiHighSchools';
import { FREESCHOOL_SUBSIDIES, getFreeschoolSubsidiesByPrefecture } from '@/lib/data/freeschoolSubsidies';
import { notFoundText } from '@/lib/emptyStateText';
import MatomePrefectureSelect from './MatomePrefectureSelect';
import MatomeTypeFilter, { MatomeSection } from './MatomeTypeFilter';
import MatomeSearchBox from './MatomeSearchBox';

// 「学校以外の学びの場・居場所」を都道府県で1回選べば、6カテゴリすべての該当件数・
// 一覧をその場で見られるまとめページ（2026-10-21追加）。
//
// 変遷：
// 1. 最初はカテゴリの説明と各タブへのリンクだけを並べたページだった。
// 2. 「一括で探せるUIがいい」との指摘を受け、都道府県を選ぶと6カテゴリ分の
//    一覧がこのページの中に全部表示される形に変更した。
// 3. 「種類で探すのもあるといい」との指摘を受け、各タブへ飛ぶリンク一覧
//    （「種類で探す」カード）を追加した。
// 4. 「オンラインフリースクールだけ一覧なのもどうなんだろ、もっと最適な
//    プロのUIを」との指摘を受け、(3)のリンク一覧（押すとページ遷移する点が
//    (2)の「その場で全部見られる」と挙動が揃っていなかった）を撤去し、
//    代わりにその場でカテゴリの表示・非表示を切り替えられる「種類で絞り込む」
//    チップ（MatomeTypeFilter、クライアント側トグル）に統合した。オンライン
//    フリースクールも、本来の/gakko?type=onlineタブと同じ3分類（仲間づくり・
//    学習サポート中心・紹介制）で見出し分けして表示するようにした。
// 5. 教育支援センター（公的機関）のカードを撤去（2026-10-28）。「ユーザーが本当に
//    知りたいのは不登校生徒への寛容さ・支援の充実度であり、公的窓口の一覧ではない」
//    「マネタイズ観点では私立校（通信制高校・私立の学びの多様化学校）の方が
//    やりやすい」との方針転換を受けた対応。データ自体（lib/data/educationSupportCenters.ts）
//    と/gakko?type=shienタブは残しているが、このまとめページからは外した。
//
// 各カテゴリのさらに詳しい絞り込み（学校種など）は/gakkoの各タブ側に残し、
// このページは「全部をまとめて見る」専用の入口として位置づけている。
const PAGE_TITLE = `学校以外の学びの場・居場所を都道府県からまとめて探す｜${SITE_NAME}`;
const PAGE_DESCRIPTION =
  '不登校のお子さんが学校以外に過ごせる場所・学べる場所（学びの多様化学校・フリースクール・通信制高校・助成金制度・オンラインフリースクール）を、都道府県を選ぶだけでまとめて一覧できます。';

const ONLINE_GROUPS = [
  { key: 'community' as const, title: '仲間づくり・居場所のあるタイプ', desc: '学習だけでなく、交流やイベントなど「居場所」としての機能があるタイプです。' },
  { key: 'tutoring' as const, title: '学習サポート中心（個別指導・家庭教師タイプ）', desc: '交流の場というより、1対1の学習指導が中心のサービスです。' },
  { key: 'referral' as const, title: '利用に条件があるもの', desc: '自治体等からの紹介がないと利用できず、個人が直接申し込めるわけではないものです。' },
];

// オンラインフリースクールのまとめページ内プレビューは、1グループあたりこの件数まで
// しかチップ表示しない（超過分は「ほかN件」リンクで/gakko?type=onlineへ誘導）。
// 都道府県による絞り込みが効かずここだけ件数が増え続けていく一方なので、今後
// 掲載数が増えてもこのページの縦幅が際限なく伸びないよう上限を設けている
// （2026-10-22追加）。
//
// 【2027-01-01追記】当初6件だったが、「UIUX改善したい」との依頼を受けて画面を
// 確認したところ、都道府県未選択のままだと掲載順の先頭（たまたま同じ地域）の
// 学校が住所付きでずらずら並ぶだけで、見ている人にはほぼ無関係な情報が長々と
// 表示される形になっていた（都道府県選択までの導線を短くする一連の見直しの一環）。
// 「選ぶとこれくらい絞り込める」という一部抜粋の役割には3件で十分なため、3件に縮小した。
const ONLINE_PREVIEW_LIMIT = 3;

// 都道府県未選択時、種類の絞り込みチップで1種類だけに絞った場合に「都道府県を
// 選んでください」という文言だけが出て中身が空に見える、という指摘を受け
// （2026-11-02）、学びの多様化学校・フリースクール・通信制高校・定時制高校・
// 助成金の5カテゴリも、全国データの先頭からこの件数まではその場で一覧表示する
// ようにした（オンラインフリースクールのONLINE_PREVIEW_LIMITと同じ考え方）。
// 【2027-01-01追記】ONLINE_PREVIEW_LIMITと同じ理由（都道府県未選択時のプレビューが
// 掲載順の先頭の地域に偏って無関係な情報が多く、情報量が多すぎるとの指摘）で8→3に縮小。
const NATIONWIDE_PREVIEW_LIMIT = 3;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ pref?: string; q?: string }>;
}): Promise<Metadata> {
  // 2026-11-08修正：以前はprefを見ずに常に/gakko/matome（pref無し）を返していたため、
  // sitemap.tsが都道府県ごとに個別URL（?pref=XXX）をインデックス対象として登録している
  // にもかかわらず、各ページのcanonicalが全部pref無しの基本URLを指す、という矛盾した
  // シグナルをGoogleに送っていた（都道府県別ページが実質インデックスされない状態に
  // なっていた可能性が高い）。都道府県が選択されている場合はそのURLをcanonicalにし、
  // タイトル・descriptionも都道府県名を含む内容に変える。
  const { pref } = await searchParams;
  const selected = pref && PREFECTURES.includes(pref) ? pref : null;

  const title = selected
    ? `${selected}の学校以外の学びの場・居場所まとめ｜${SITE_NAME}`
    : PAGE_TITLE;
  const description = selected
    ? `${selected}で不登校のお子さんが学校以外に過ごせる場所・学べる場所（学びの多様化学校・フリースクール・通信制高校・助成金制度・オンラインフリースクール）をまとめて一覧できます。`
    : PAGE_DESCRIPTION;
  const url = selected
    ? `${SITE_URL}/gakko/matome?pref=${encodeURIComponent(selected)}`
    : `${SITE_URL}/gakko/matome`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

// 都道府県未選択時、各カテゴリの見出し行を押すとアコーディオンが開いて全国データの
// 抜粋が出る作りだったが、「どうせ件数がすごいから、さっさと該当ページにリンクしたい」
// との指摘を受け（2026-11-08）、未選択時は開閉せず該当タイプのページへ直接遷移する
// リンクに変更した。都道府県を選んだ後は、その都道府県の実データを見せる意味がある
// ため、従来通りアコーディオンのまま。
function NationwideLinkCard({ icon, label, count, href }: { icon: string; label: string; count: number; href: string }) {
  return (
    <Link
      href={href}
      className="card"
      style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, textDecoration: 'none', color: 'inherit' }}
    >
      <span style={{ fontWeight: 700, fontSize: 14 }}>
        {icon} {label}（全国{count}件）
      </span>
      <span className="muted">›</span>
    </Link>
  );
}

// 空状態の文言テンプレート（notFoundText）は、他タブ（FreeSchoolExplorer.tsx・
// ShienExplorer.tsx・JoseiExplorer.tsx等）とも共有するため lib/emptyStateText.ts に
// 切り出した（2026-11-02、学び場UI/UX見直しP3対応）。

export default async function GakkoMatomePage({
  searchParams,
}: {
  searchParams: Promise<{ pref?: string; q?: string }>;
}) {
  const { pref, q: rawQ } = await searchParams;
  const selected = pref && PREFECTURES.includes(pref) ? pref : null;
  // q: 1文字以上のとき有効。大文字小文字を区別しない（toLowerCase）。
  const q = rawQ && rawQ.trim().length > 0 ? rawQ.trim().toLowerCase() : null;

  // 都道府県で絞った母集団。q がある場合はそのうえさらに名前で絞る。
  // q のみで pref 未選択の場合は全国を対象にする。
  const gakkoBase = selected ? MANABI_TAYOUKA_GAKKO.filter((s) => s.prefecture === selected) : MANABI_TAYOUKA_GAKKO;
  const gakkoSchools =
    q ? gakkoBase.filter((s) => `${s.name}${s.branchName ?? ''}`.toLowerCase().includes(q))
    : selected ? gakkoBase
    : [];

  const freeBase = selected ? FREE_SCHOOLS.filter((s) => s.prefecture === selected) : FREE_SCHOOLS;
  const freeSchools =
    q ? freeBase.filter((s) => s.name.toLowerCase().includes(q))
    : selected ? freeBase
    : [];
  const freeCoverage = selected ? getFreeSchoolCoverage(selected) : undefined;

  // このデータの出典（東京都生活文化局の資料）自体が「通信教育を行う区域に東京都を含む」
  // 学校の一覧、つまり掲載校は全校すでに東京都在住者を対象にしている。そのため、東京都が
  // 選ばれた場合は本校所在地で絞り込む意味がなく（本校が東京都以外でも東京都在住者は
  // 入学できる、というのがこのリストの掲載条件そのもののため）、他県のような「本校が
  // 東京都にある学校」という絞り込みをすると、本校が東京都認可（＝このリストの対象外）の
  // 学校だけが漏れて常に0件になってしまう（2026-10-27、「東京都で検索して0件はおかしい」
  // との指摘を受けて対応）。東京都選択時は絞り込まず全校を対象にする。
  // 東京都以外は、本校所在地が一致する学校に加えて、campuses（キャンパス・学習センター）に
  // その都道府県が含まれる学校も対象にする（2026-10-27追加、app/gakko/TsushinExplorer.tsx
  // と同じ理由。本校所在地だけで絞り込むと、実際にその都道府県にキャンパスがある学校を
  // 取りこぼすため）。
  const tsushinBase =
    selected === '東京都'
      ? CORRESPONDENCE_HIGH_SCHOOLS
      : selected
      ? CORRESPONDENCE_HIGH_SCHOOLS.filter(
          (s) => s.prefecture === selected || s.campuses?.some((c) => c.prefecture === selected)
        )
      : CORRESPONDENCE_HIGH_SCHOOLS;
  const tsushinFiltered =
    q ? tsushinBase.filter((s) => `${s.name}${s.operator ?? ''}`.toLowerCase().includes(q))
    : selected ? tsushinBase
    : [];
  // 不登校生徒への対応・支援内容（note）が確認できている学校を上位に表示する
  // （2026-10-28、app/gakko/TsushinExplorer.tsxと同じ理由。安定ソートで都道府県内の
  // 元の順序はそのまま維持する）。
  const tsushinSchools = [...tsushinFiltered].sort((a, b) => (b.note ? 1 : 0) - (a.note ? 1 : 0));

  const joseiBase = selected ? getFreeschoolSubsidiesByPrefecture(selected) : FREESCHOOL_SUBSIDIES;
  const joseiSubsidies =
    q ? joseiBase.filter((s) => `${s.name}${s.entity ?? ''}`.toLowerCase().includes(q))
    : selected ? joseiBase
    : [];

  // 定時制高校は通信制高校（広域）と違い、基本的にその都道府県に通える人が対象の
  // 「地域」の学校のため、フリースクールと同じ都道府県一致のみで絞り込む（2026-10-29追加）。
  const teijiBase = selected ? teijiseiHighSchools.filter((s) => s.prefecture === selected) : teijiseiHighSchools;
  const teijiSchools =
    q ? teijiBase.filter((s) => s.name.toLowerCase().includes(q))
    : selected ? teijiBase
    : [];

  // オンラインは都道府県によらず全国対応。名前検索のみ絞り込む。
  const onlineSchools = q
    ? ONLINE_FREE_SCHOOLS.filter((s) => s.name.toLowerCase().includes(q))
    : ONLINE_FREE_SCHOOLS;

  // 都道府県・名前どちらも未選択のときは全国の総数を表示する（2026-10-21対応）。
  // q や pref がある場合は実際の絞り込み結果の件数を表示する。
  const gakkoCountDisplay = q || selected ? gakkoSchools.length : MANABI_TAYOUKA_GAKKO.length;
  const freeCountDisplay = q || selected ? freeSchools.length : FREE_SCHOOLS.length;
  const tsushinCountDisplay = q || selected ? tsushinSchools.length : CORRESPONDENCE_HIGH_SCHOOLS.length;
  const joseiCountDisplay = q || selected ? joseiSubsidies.length : FREESCHOOL_SUBSIDIES.length;
  const teijiCountDisplay = q || selected ? teijiSchools.length : teijiseiHighSchools.length;

  const sections: MatomeSection[] = [
    {
      key: 'gakko',
      icon: '🏫',
      label: '学びの多様化学校',
      count: gakkoCountDisplay,
      node: (
        <details className="card" style={{ padding: 0 }} open={!!(selected || q)}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            🏫 学びの多様化学校（{(q || selected) ? `${gakkoCountDisplay}件` : `全国${gakkoCountDisplay}件`}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!selected && !q ? (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  全国に{gakkoCountDisplay}校あります（一部を抜粋して表示）。都道府県を選ぶと、その都道府県に絞った一覧に切り替わります。
                </div>
                {MANABI_TAYOUKA_GAKKO.slice(0, NATIONWIDE_PREVIEW_LIMIT).map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/school/${s.no}`}
                    className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>
                      {s.name}{s.branchName ? `（${s.branchName}）` : ''}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}{s.city}・{s.schoolType}・{s.publicPrivate}
                    </div>
                  </Link>
                ))}
                {MANABI_TAYOUKA_GAKKO.length > NATIONWIDE_PREVIEW_LIMIT && (
                  <Link href="/gakko" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                    ほか{MANABI_TAYOUKA_GAKKO.length - NATIONWIDE_PREVIEW_LIMIT}校・全国の一覧を見る ›
                  </Link>
                )}
              </>
            ) : gakkoSchools.length === 0 ? (
              <div className="muted">{notFoundText(selected ?? '', '文部科学省指定の学びの多様化学校')}</div>
            ) : (
              gakkoSchools.map((s) => (
                <Link
                  key={s.no}
                  href={`/gakko/school/${s.no}`}
                  className="matome-list-row"
                  style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="qtext" style={{ fontWeight: 700 }}>
                    {s.name}{s.branchName ? `（${s.branchName}）` : ''}
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    {s.city}・{s.schoolType}・{s.publicPrivate}
                  </div>
                </Link>
              ))
            )}
            {selected && (
              <Link href={`/gakko?pref=${encodeURIComponent(selected)}`} className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                学校種（小学校／中学校／高等学校）で絞り込む ›
              </Link>
            )}
            <Link href="/gakko" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              学びの多様化学校のページへ ›
            </Link>
            <Link href="/gakko/manabi/kokoro-care" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              心のケア専門職が常駐する学校だけを見る ›
            </Link>
          </div>
        </details>
      ),
    },
    {
      key: 'free',
      icon: '🏠',
      label: 'フリースクール',
      count: freeCountDisplay,
      node: (
        <details className="card" style={{ padding: 0 }} open={!!(selected || q)}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            🏠 フリースクール（地域）（{(q || selected) ? `${freeCountDisplay}件` : `全国${freeCountDisplay}件`}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!selected && !q ? (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  全国に{freeCountDisplay}件掲載しています（一部を抜粋して表示）。都道府県を選ぶと、その都道府県に絞った一覧に切り替わります。
                </div>
                {FREE_SCHOOLS.slice(0, NATIONWIDE_PREVIEW_LIMIT).map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/free/${s.no}`}
                    className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}{s.city}
                    </div>
                  </Link>
                ))}
                {FREE_SCHOOLS.length > NATIONWIDE_PREVIEW_LIMIT && (
                  <Link href="/gakko?type=free" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                    ほか{FREE_SCHOOLS.length - NATIONWIDE_PREVIEW_LIMIT}件・全国の一覧を見る ›
                  </Link>
                )}
              </>
            ) : !selected && freeSchools.length === 0 ? (
              <div className="muted">「{rawQ}」に一致するフリースクールが見つかりませんでした。</div>
            ) : freeCoverage?.tier === 'none' || freeCoverage?.tier === 'unprocessed' ? (
              <div className="muted">
                {selected}については、{freeCoverage.note}フリースクールが無いという意味ではなく、確認できなかったということです。
              </div>
            ) : freeSchools.length === 0 ? (
              <div className="muted">{notFoundText(selected ?? '', 'フリースクール')}</div>
            ) : (
              freeSchools.map((s) => (
                <Link
                  key={s.no}
                  href={`/gakko/free/${s.no}`}
                  className="matome-list-row"
                  style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    {s.city}
                    {s.address ? `・${s.address}` : ''}
                  </div>
                </Link>
              ))
            )}
            <Link href="/gakko?type=free" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              フリースクール（地域）のページへ ›
            </Link>
          </div>
        </details>
      ),
    },
    {
      key: 'tsushin',
      icon: '📮',
      label: '通信制高校',
      count: tsushinCountDisplay,
      node: (
        <details className="card" style={{ padding: 0 }} open={!!(selected || q)}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            📮 通信制高校（広域）（{selected ? (selected === '東京都' ? `入学できる学校：${tsushinCountDisplay}件` : `${selected}の学校・キャンパス：${tsushinCountDisplay}件`) : (q ? `${tsushinCountDisplay}件` : `全国${tsushinCountDisplay}件`)}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!selected && !q ? (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  全国に{tsushinCountDisplay}校あります（一部を抜粋して表示）。都道府県を選ぶと、その都道府県から入学できる学校の一覧に切り替わります。
                </div>
                {CORRESPONDENCE_HIGH_SCHOOLS.slice(0, NATIONWIDE_PREVIEW_LIMIT).map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/tsushin/${s.no}`}
                    className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      本校：{s.prefecture}{s.municipality}・設置者：{s.operator}
                    </div>
                  </Link>
                ))}
                {CORRESPONDENCE_HIGH_SCHOOLS.length > NATIONWIDE_PREVIEW_LIMIT && (
                  <Link href="/gakko?type=tsushin" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                    ほか{CORRESPONDENCE_HIGH_SCHOOLS.length - NATIONWIDE_PREVIEW_LIMIT}校・全国の一覧を見る ›
                  </Link>
                )}
              </>
            ) : !selected ? (
              // q はあるが pref なし → 全国から名前検索
              tsushinSchools.length === 0 ? (
                <div className="muted">「{rawQ}」に一致する通信制高校が見つかりませんでした。</div>
              ) : (
                tsushinSchools.map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/tsushin/${s.no}`}
                    className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      本校：{s.prefecture}{s.municipality}・設置者：{s.operator}
                    </div>
                  </Link>
                ))
              )
            ) : (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  {selected === '東京都'
                    ? // このデータの出典自体が「通信教育を行う区域に東京都を含む」学校の一覧のため、
                      // 掲載校は全校すでに東京都在住者が入学対象（本校の所在地は問わない）。
                      'このデータに載っている学校は、本校の所在地にかかわらず、すべて東京都にお住まいの方が入学の対象になっている「広域」通信制高校です。'
                    : '「広域」通信制高校は本校の都道府県以外からも入学できます。'}
                </div>
                {tsushinSchools.length === 0 ? (
                  <div className="muted">
                    {notFoundText(selected, '本校・キャンパスがある通信制高校', '他の都道府県の学校も入学できる場合があります。')}
                  </div>
                ) : (
                  tsushinSchools.map((s) => {
                    const isCampusOnly = selected !== '東京都' && s.prefecture !== selected;
                    return (
                      <Link
                        key={s.no}
                        href={`/gakko/tsushin/${s.no}`}
                        className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                      >
                        <div className="qtext" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {s.name}
                          {s.note && (
                            <span className="chip chip-tag" style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px' }}>
                              支援情報あり
                            </span>
                          )}
                          {s.hasDedicatedMentalCareStaff && (
                            <span
                              className="muted"
                              style={{ fontSize: 11, fontWeight: 700, padding: '1px 6px', borderRadius: 4, border: '1px solid var(--border)', color: 'var(--orange-text)' }}
                            >
                              心のケア専門職常駐
                            </span>
                          )}
                        </div>
                        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                          {selected === '東京都' ? `本校：${s.prefecture}${s.municipality}・` : ''}設置者：{s.operator}
                          {isCampusOnly && <>　※本校は{s.prefecture}ですが、{selected}にキャンパス・学習センターがあります</>}
                        </div>
                        {s.note && (
                          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                            {s.note.length > 70 ? `${s.note.slice(0, 70)}…` : s.note}
                          </div>
                        )}
                      </Link>
                    );
                  })
                )}
              </>
            )}
            <Link href="/gakko?type=tsushin" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              通信制高校（広域）のページへ ›
            </Link>
            <Link href="/gakko/tsushin/kokoro-care" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              心のケア専門職が常駐する学校だけを見る ›
            </Link>
          </div>
        </details>
      ),
    },
    {
      key: 'teiji',
      icon: '🌙',
      label: '定時制高校',
      count: teijiCountDisplay,
      node: (
        <details className="card" style={{ padding: 0 }} open={!!(selected || q)}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            🌙 定時制高校（{(q || selected) ? `${teijiCountDisplay}件` : `全国${teijiCountDisplay}件`}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!selected && !q ? (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  全国に{teijiCountDisplay}校あります（一部を抜粋して表示）。都道府県を選ぶと、その都道府県に絞った一覧に切り替わります。
                </div>
                {teijiseiHighSchools.slice(0, NATIONWIDE_PREVIEW_LIMIT).map((s) => (
                  <Link
                    key={s.no}
                    href={`/gakko/teiji/${s.no}`}
                    className="matome-list-row"
                    style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                  >
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}{s.municipality ? s.municipality : ''}・{s.publicPrivate}
                    </div>
                  </Link>
                ))}
                {teijiseiHighSchools.length > NATIONWIDE_PREVIEW_LIMIT && (
                  <Link href="/gakko?type=teiji" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                    ほか{teijiseiHighSchools.length - NATIONWIDE_PREVIEW_LIMIT}校・全国の一覧を見る ›
                  </Link>
                )}
              </>
            ) : teijiSchools.length === 0 ? (
              <div className="muted">{notFoundText(selected ?? '', '定時制高校')}</div>
            ) : (
              teijiSchools.map((s) => (
                <Link
                  key={s.no}
                  href={`/gakko/teiji/${s.no}`}
                  className="matome-list-row"
                  style={{ display: 'block', borderTop: '1px solid var(--border)', paddingTop: 10, textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="qtext" style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {s.name}
                    {s.nickname && (
                      <span className="chip chip-tag" style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px' }}>
                        {s.nickname}
                      </span>
                    )}
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    {s.municipality ? `${s.municipality}・` : ''}{s.publicPrivate}
                    {s.parts ? `・${s.parts}` : ''}
                  </div>
                </Link>
              ))
            )}
            <Link href="/gakko?type=teiji" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              定時制高校のページへ ›
            </Link>
          </div>
        </details>
      ),
    },
    {
      key: 'josei',
      icon: '💴',
      label: '助成金・支援制度',
      count: joseiCountDisplay,
      node: (
        <details className="card" style={{ padding: 0 }} open={!!(selected || q)}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            💴 {selected ? `${selected}の助成金・支援制度` : '助成金・支援制度'}（{(q || selected) ? `${joseiCountDisplay}件` : `全国${joseiCountDisplay}件`}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {!selected && !q ? (
              <>
                <div className="muted" style={{ fontSize: 12 }}>
                  確認できている制度は全国に{joseiCountDisplay}件あります（一部を抜粋して表示）。通信制高校の学費は国の「高等学校等就学支援金」が対象です（全国統一の制度のため一覧には含みません）。
                </div>
                {FREESCHOOL_SUBSIDIES.slice(0, NATIONWIDE_PREVIEW_LIMIT).map((s, i) => (
                  <div key={`${s.entity}-${s.name}-${i}`} style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}・実施主体：{s.entity}{s.entityLevel === 'city' ? '（市区町村独自の制度）' : ''}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.summary}</div>
                  </div>
                ))}
                {FREESCHOOL_SUBSIDIES.length > NATIONWIDE_PREVIEW_LIMIT && (
                  <Link href="/gakko?type=josei" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
                    ほか{FREESCHOOL_SUBSIDIES.length - NATIONWIDE_PREVIEW_LIMIT}件・全国の一覧を見る ›
                  </Link>
                )}
              </>
            ) : !selected ? (
              // q はあるが pref なし → 全国から名前検索
              joseiSubsidies.length === 0 ? (
                <div className="muted">「{rawQ}」に一致する助成金・支援制度が見つかりませんでした。</div>
              ) : (
                joseiSubsidies.map((s, i) => (
                  <div key={`${s.entity}-${s.name}-${i}`} style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                    <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                      {s.prefecture}・実施主体：{s.entity}{s.entityLevel === 'city' ? '（市区町村独自の制度）' : ''}
                    </div>
                    <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.summary}</div>
                  </div>
                ))
              )
            ) : (
              joseiSubsidies.map((s, i) => (
                <div key={`${s.entity}-${s.name}-${i}`} style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                  <div className="qtext" style={{ fontWeight: 700 }}>{s.name}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    実施主体：{s.entity}{s.entityLevel === 'city' ? '（市区町村独自の制度）' : ''}
                  </div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{s.summary}</div>
                </div>
              ))
            )}
            <Link href="/gakko?type=josei" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              助成金・支援制度のページへ ›
            </Link>
          </div>
        </details>
      ),
    },
    {
      key: 'online',
      icon: '💻',
      label: 'オンラインフリースクール',
      count: q ? onlineSchools.length : ONLINE_FREE_SCHOOLS.length,
      node: (
        // 他のカテゴリ（学びの多様化学校・フリースクール等）は都道府県を選ぶまでは
        // 中身を「都道府県を選んでください」の一文だけにして縦幅を抑えているが、
        // オンラインフリースクールは全国対応で都道府県による絞り込みが効かないため、
        // 同じ仕組みが使えない。かわりにこのカード自体を閉じた状態から始める（件数は
        // 常にsummaryに出るので一覧性は保ったまま）のと、開いたときも1グループ
        // あたり{ONLINE_PREVIEW_LIMIT}件までのチップ表示＋「もっと見る」導線にして、
        // 今後件数が増えていっても縦幅が青天井に伸びないようにした（2026-10-22、
        // 「いまいち」「数が増えていくことも考えてUI設計したい」との指摘を受けて設計し直し）。
        <details className="card" style={{ padding: 0 }} open={!!q}>
          <summary style={{ padding: 16, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>
            💻 オンラインフリースクール（全国どこからでも・{q ? `${onlineSchools.length}件` : `${ONLINE_FREE_SCHOOLS.length}件`}）
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {q && onlineSchools.length === 0 ? (
              <div className="muted">「{rawQ}」に一致するオンラインフリースクールが見つかりませんでした。</div>
            ) : ONLINE_GROUPS.map((group) => {
              const items = (q ? onlineSchools : ONLINE_FREE_SCHOOLS).filter((s) => s.category === group.key);
              if (items.length === 0) return null;
              const shown = q ? items : items.slice(0, ONLINE_PREVIEW_LIMIT);
              const hiddenCount = q ? 0 : items.length - shown.length;
              return (
                <div key={group.key}>
                  <div className="qtext" style={{ fontWeight: 700, fontSize: 13 }}>{group.title}</div>
                  <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>{group.desc}</div>
                  <div className="chip-row chip-row-wrap">
                    {shown.map((s) => (
                      <Link
                        key={s.no}
                        href={`/gakko/online/${s.no}`}
                        className="chip chip-tag"
                        style={{ textDecoration: 'none', display: 'inline-block' }}
                      >
                        {s.name}
                      </Link>
                    ))}
                    {hiddenCount > 0 && (
                      <Link
                        href="/gakko?type=online"
                        className="chip chip-tag"
                        style={{ textDecoration: 'none', display: 'inline-block' }}
                      >
                        ほか{hiddenCount}件 ›
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
            <Link href="/gakko?type=online" className="muted" style={{ fontSize: 12, textDecoration: 'underline' }}>
              オンラインフリースクールのページへ ›
            </Link>
          </div>
        </details>
      ),
    },
  ];

  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          {/* このページに<h1>が無かったため追加（2026-11-08、app/gakko/page.tsx・
              app/HomeClient.tsxと同じ「サイト全体に<h1>が1つも無かった」対応の
              続き。見た目は変えず.sr-onlyにし、generateMetadataのtitleと同じ
              文言を使う）。 */}
          <h1 className="sr-only">
            {selected ? `${selected}の学校以外の学びの場・居場所まとめ` : '学校以外の学びの場・居場所を都道府県からまとめて探す'}
          </h1>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0' }}>
            <Link href="/" className="backlink" style={{ margin: 0 }}>‹ もどる</Link>
            {/* 学校詳細ページで保存したお気に入りの一覧への入口（2026-10-22追加）。以前は
                「条件から学校を探す」等と並ぶフルサイズのカードだったが、利用頻度の低い
                補助的な導線がメインの導線と同格の幅を取っていたため、小さなテキスト
                リンクに縮小してこの位置に移した（2026-11-03、「この位置でよいの？幅
                取りすぎてるような」との指摘を受けて対応）。 */}
            <Link href="/gakko/favorites" className="muted" style={{ fontSize: 13, textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span aria-hidden>★</span>お気に入り
            </Link>
          </div>

          {/* 学び場トップのイメージバナー（2026-11-02追加、ユーザー提供画像。
              同日、差し替え依頼を受けv2→v3に更新）。/gakko各タブのheroBanner
              （PAGE_CONTENT参照）と同じ扱いで、カード類の前にページ冒頭の目印として
              表示する。 */}
          <img
            src="/assets/matome_hero_banner_v3.jpg"
            alt="学校以外の学びの選択肢（フリースクール・通信制高校・定時制高校・学びの多様化学校・オルタナティブスクール・オンラインフリースクール）"
            width={2172}
            height={724}
            loading="eager"
            fetchPriority="high"
            style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 16, margin: '0 0 12px' }}
          />

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>学校以外の学びの場・居場所まとめ</div>
            {/* 2つの段落（都道府県を選ぶと〜／このページと/gakko本体の違い）が内容的に
                重複気味で長かったため、1段落に短縮した（2026-11-02、「短縮できない？」
                との指摘を受けて）。「種類で絞り込む」チップの説明は、チップ自体に
                見出しが付いているため省略した。 */}
            <div className="qtext">
              都道府県を1つ選ぶと、学びの多様化学校・フリースクール・通信制高校・助成金制度などをまとめて確認できます。1種類だけ詳しく見たいときは<Link href="/gakko" style={{ textDecoration: 'underline' }}>学校種を選んで探すページ</Link>へ。
            </div>
          </div>

          {/* 【2027-01-01】「UIUX改善したい」との指摘を受けて画面を確認したところ、
              このページの主機能である都道府県選択（直下のカード）が、紹介カードの後
              さらに「学び場マッチング」カード1つ分スクロールしないと出てこず、
              到達までの導線が長くなっていた。「学び場マッチング」は条件診断という
              別の探し方への入口（サブ導線）のため、主導線である都道府県選択カードを
              先に出し、こちらは後ろに回した（要素自体は変更なし）。 */}
          {/* 2027-01-01追加：このページの主機能であることが一目でわかるよう、
              同格の白カードが並ぶ中でここだけ.card-primary（左アクセント線＋
              薄い色味）で視覚的に目立たせる。 */}
          <div className="card card-primary" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>{selected ? '都道府県を選び直す' : '都道府県から探す'}</div>
            {/* 以前はこの下にPREFECTURES全47件のチップ一覧も並べていたが、プルダウンと
                内容が完全に重複しており冗長なため削除した（2026-10-22、「ここはプルダウン
                だけでいいかも」との指摘を受けて）。 */}
            <MatomePrefectureSelect selected={selected} />
            <div style={{ width: '100%' }}>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>名前で絞り込む</div>
              {/* MatomeSearchBox は useSearchParams() を使うため Suspense が必要
                  （Next.js App Router のルール）。fallback={null} にして表示の
                  ちらつきを最小限にする（2026-11-08追加）。 */}
              <Suspense fallback={null}>
                <MatomeSearchBox />
              </Suspense>
            </div>
          </div>

          {/* 学年・通う頻度などの条件で絞り込むページへの入口（2026-10-30追加）。
              2027-01-01、主導線（都道府県選択カード、上）の後ろに移動（理由は上のコメント参照）。 */}
          <Link
            href="/gakko/shindan"
            className="card"
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span>
              <span style={{ display: 'block', fontWeight: 700 }}>学び場マッチング</span>
              <span className="muted" style={{ display: 'block', fontSize: 12 }}>学年・好きなこと・通う頻度などを選んで、お子さんに合う学校を絞り込む</span>
            </span>
            <span className="muted">›</span>
          </Link>

          <MatomeTypeFilter sections={sections} />

          {/* 「学び場についての質問と回答を出したい」との指摘を受けて追加（2026-10-21）。
              lib/searchTags.tsに追加した包括的なテーマ語「学びの場」（フリースクール・
              通信制高校・学びの多様化学校・教育支援センターいずれかに触れる投稿を同義語
              機構で拾う）を使い、/gakkoの各タブと同じ仕組み（RelatedConsultations）で
              実際の相談を表示する。 */}
          <Suspense fallback={null}>
            <RelatedConsultations themeWord="学びの場" />
          </Suspense>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>どれが合うか迷ったら</div>
            <div className="qtext">
              種類ごとの違いだけでは判断しづらいことも多いです。今のお子さんの状況を伝えていただければ、どうする先生が一緒に考えます。登録不要・匿名で利用できます。
            </div>
            <Link href="/ask" className="btn-primary sidebar-ask-btn-pink" style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}>
              相談する →
            </Link>
          </div>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
