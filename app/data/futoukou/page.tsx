import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import NewsStatsChart from '@/components/NewsStatsChart';
import YearTrendChart from '@/components/YearTrendChart';
import FutoukouSummaryGrid from '@/components/FutoukouSummaryGrid';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import {
  FUTOUKOU_YEARLY_TREND,
  FUTOUKOU_LATEST,
  FUTOUKOU_LATEST_R7,
  FUTOUKOU_BY_GRADE,
  FUTOUKOU_BY_PREFECTURE,
  FUTOUKOU_NATIONAL_AVG_PER_1000,
  FUTOUKOU_FACTORS,
  FUTOUKOU_FACTORS_R7_TOP5,
  FUTOUKOU_HIGH_SCHOOL_TREND,
  FUTOUKOU_CONTINUATION_RATE,
  FUTOUKOU_BUDGET_ESTIMATE,
  FUTOUKOU_NO_SUPPORT_TREND,
  FUTOUKOU_ABSENCE_OVER_90DAYS,
  FUTOUKOU_ABSENCE_OVER_90DAYS_R7,
  FUTOUKOU_HIGH_SCHOOL_OUTCOME,
  FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8,
  FUTOUKOU_TAYOUKA_GAKKOU,
  FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT,
  FUTOUKOU_ABSENCE_START_TIMING,
  FUTOUKOU_ABSENCE_START_GRADE,
  FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT,
  FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET,
  FUTOUKOU_BUDGET_REQUEST_R9_TOTAL,
  FUTOUKOU_BUDGET_OUTREACH_R9,
  FUTOUKOU_SC_SSW_DEPLOYMENT,
  FUTOUKOU_LEARNING_OUTCOME_REFLECTED,
  FUTOUKOU_SUPPORT_NEEDS,
  FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE,
  FUTOUKOU_SUPPORT_CENTER_SCALE,
  FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON,
  FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON,
  FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND,
  FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE,
  FUTOUKOU_TSUSHINSEI_ENTRANTS,
  FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND,
  FUTOUKOU_FREESCHOOL_SURVEY,
  FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT,
  FUTOUKOU_CONSULT_DESTINATIONS,
  FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6,
  FUTOUKOU_ELEMENTARY_SHARE_TREND,
  FUTOUKOU_BUDGET_PARENT_SUPPORT_R9,
  FUTOUKOU_BUDGET_CAREER_EDUCATION_R9,
  FUTOUKOU_BUDGET_SCSSW_R9,
  FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8,
  FUTOUKOU_SC_SSW_CASES,
  FUTOUKOU_IJIME_JUUDAIJITAI,
  FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN,
  FUTOUKOU_BUDGET_EARLY_TRANSITION_R9,
  FUTOUKOU_SUPPORT_CENTER_USAGE_R7,
  FUTOUKOU_SC_SOUDAN_NAIYOU_R6,
  FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7,
  FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7,
  FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6,
  FUTOUKOU_SOURCE,
  FUTOUKOU_SOURCE_R7,
} from '@/lib/data/futoukouStats';

// 「データで見る不登校」ページ（2026-11-08新設）。
//
// 【目的】（claude/futoukou-data-page-concept.mdに企画の記録あり）
// 1. 文部科学省の公的統計を可視化した客観コンテンツとして、シェア・被リンクを
//    獲得しやすい「リンクされる資産」を作る。
// 2. 最大の競合と判定したTOKYO多様な学びの場・居場所ナビ（東京都公式、対象は
//    都内＋隣接4県限定）に対し、「全国データ」という網羅性で差別化する。
//
// 【データの正確性について】掲載する数値はすべて文部科学省「令和6年度 児童生徒の
// 問題行動・不登校等生徒指導上の諸課題に関する調査結果」（公表：令和7年10月29日）
// から確認したもの（lib/data/futoukouStats.ts参照）。推測の数値は載せない。
//
// 【構成（2026-11-08見直し）】「1ページに羅列だけどもっと整理したUIにして」との
// 指摘を受けて、以下の2段構成にした：
// 1. 冒頭のFutoukouSummaryGrid（全データの数字タイル一覧、タップで個別シェア
//    ページ/data/futoukou/[slug]に飛べる）で、まず全体を見渡せるようにする。
// 2. その下に、詳細セクションを「①数の変化」「②誰が・どこで」「③なぜ・そして
//    どうする」の3グループに分けて並べる（.futoukou-section-heading見出し）。
//    以前は8セクションを単純に縦へ並べているだけだった。
export const metadata: Metadata = {
  title: `データで見る不登校｜不登校児童生徒数は過去最多${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人 - ${SITE_NAME}`,
  description:
    `文部科学省の最新調査（令和7年度）から、不登校児童生徒数の推移・学年別・都道府県別・要因別のデータをまとめました。小・中学校・特別支援学校の不登校児童生徒数は過去最多の${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人。一方で新規の不登校は2年連続で減少しています。`,
  alternates: { canonical: `${SITE_URL}/data/futoukou` },
  openGraph: {
    title: `不登校児童生徒数は過去最多${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人｜データで見る不登校`,
    description: '文部科学省の最新調査から、不登校の推移・学年別・都道府県別・要因別のデータをまとめました。',
    url: `${SITE_URL}/data/futoukou`,
    siteName: SITE_NAME,
    type: 'article',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: `不登校児童生徒数は過去最多${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人｜データで見る不登校`,
    description: '文部科学省の最新調査から、不登校の推移・学年別・都道府県別・要因別のデータをまとめました。',
  },
};

export default function FutoukouDataPage() {
  const trendData = FUTOUKOU_YEARLY_TREND.map((d) => ({ label: d.year, value: d.total }));
  const gradeStats = FUTOUKOU_BY_GRADE.map((g) => ({ label: g.grade, value: g.r7, unit: '人' }));
  const factorStats = FUTOUKOU_FACTORS.map((f) => ({ label: f.label, value: f.total, unit: '件' }));
  const factorStatsR7 = FUTOUKOU_FACTORS_R7_TOP5.map((f) => ({ label: f.label, value: f.total, unit: '件' }));
  const prefRanked = [...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000 - a.per1000);
  const highSchoolTrendData = FUTOUKOU_HIGH_SCHOOL_TREND.map((d) => ({ label: d.year, value: d.value }));
  const continuationLatest = FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1];
  const continuationPrev = FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 2];
  const noSupportTrendData = FUTOUKOU_NO_SUPPORT_TREND.map((d) => ({ label: d.year, value: d.receivedNonePercent }));
  const noSupportLatest = FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1];
  const over90TrendData = FUTOUKOU_ABSENCE_OVER_90DAYS.map((d) => ({ label: d.year, value: d.percent }));
  const over90Latest = FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 1];
  const attendanceCountedOutsideTrendData = FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.map((d) => ({ label: d.year, value: d.total }));
  const attendanceCountedOutsideFirst = FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[0];
  const attendanceCountedOutsideLatest = FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.length - 1];
  const over90Prev = FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 2];
  const over90R7TrendData = FUTOUKOU_ABSENCE_OVER_90DAYS_R7.map((d) => ({ label: d.year, value: d.percent }));
  const over90R7Latest = FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 1];
  const over90R7Prev = FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 2];

  const url = `${SITE_URL}/data/futoukou`;

  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="pagetitle">データで見る不登校</h1>
          <div className="muted" style={{ marginBottom: 4 }}>
            文部科学省「{FUTOUKOU_SOURCE_R7.name}」（公表：{FUTOUKOU_SOURCE_R7.publishedAt}）および「{FUTOUKOU_SOURCE.name}」（公表：{FUTOUKOU_SOURCE.publishedAt}）をもとに、不登校に関する統計データをまとめました。気になるものをタップすると、その数字だけのシェア用ページに飛べます。
          </div>

          <FutoukouSummaryGrid />

          {/* 一番伝えたい数字を主役にする（app/news/[id]/page.tsxのheadlineカードと
              同じ考え方）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 6, background: 'var(--main)', border: 'none' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: '#fff', lineHeight: 1.1 }}>
              {FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.92)' }}>
              小・中学校・特別支援学校の不登校児童生徒数（{FUTOUKOU_LATEST_R7.label}）— 過去最多、13年連続で増加
            </div>
          </div>

          {/* ① 数の変化：経年推移／新規減少／継続率 */}
          <div className="futoukou-section-heading">① 数はどう変わった？</div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校児童生徒数の推移（小・中学校合計）</div>
            <YearTrendChart data={trendData} unit="人" />
            <div className="qtext" style={{ fontSize: 13 }}>
              平成26年度の122,897人から、{FUTOUKOU_LATEST_R7.label}には{FUTOUKOU_LATEST_R7.totalElementaryJuniorHigh.toLocaleString()}人へ。13年連続で増加しています。なお、特別支援学校を含めた不登校児童生徒数全体の増加率は、前年度の{FUTOUKOU_LATEST_R7.prevIncreaseRateTotal}%から{FUTOUKOU_LATEST_R7.increaseRateTotal}%に低下しています。
            </div>
            <Link href="/data/futoukou/total" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「増え続けている」わけではない数字も</div>
            <div className="qtext">
              新たに不登校になった児童生徒数（新規不登校児童生徒数）は、小・中学校合計で{FUTOUKOU_LATEST_R7.newTotal.toLocaleString()}人（前年度{FUTOUKOU_LATEST_R7.prevNewTotal.toLocaleString()}人）と、<b>2年連続で減少</b>しました。不登校児童生徒数全体が過去最多になっている一方で、新しく不登校になる子どもの数自体は2年連続で減っています。
            </div>
            <NewsStatsChart
              stats={[
                { label: '新規（前年度）', value: FUTOUKOU_LATEST_R7.prevNewTotal, unit: '人' },
                { label: `新規（${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.newTotal, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/shinki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校が「続く」割合（継続率）も下がった</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              前回調査で不登校だった児童生徒のうち、今回調査でも不登校だった割合（継続率）は、小学校{continuationLatest.elementary}%（前年度{continuationPrev.elementary}%）、中学校{continuationLatest.juniorHigh}%（前年度{continuationPrev.juniorHigh}%）で、どちらも前年度より低下しました。新規の減少だけでなく、継続率自体も下がっています。
            </div>
            <NewsStatsChart
              stats={[
                { label: '小学校（前年度）', value: continuationPrev.elementary, unit: '%' },
                { label: '小学校（今年度）', value: continuationLatest.elementary, unit: '%' },
                { label: '中学校（前年度）', value: continuationPrev.juniorHigh, unit: '%' },
                { label: '中学校（今年度）', value: continuationLatest.juniorHigh, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/keizoku" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-09追加（2回目）。「新規は9年ぶり減少」「継続率も下がった」という
              好転ぎみの数字が並ぶこのグループの中で、「それでも長期化の深刻さ自体は
              ほとんど変わっていない」という対比を示すカード（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>欠席90日以上の割合は55%前後で高止まり</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校児童生徒のうち欠席日数90日以上（ほぼ通えていない状態）の割合は、{FUTOUKOU_LATEST.label}は{over90Latest.percent}%（前年度{over90Prev.percent}%）。令和元年度の55.6%から6年間、ずっと55%前後で変わっていません。新規・継続率が下がっても、「長期化の深刻さの比率」自体は改善していないことがわかります。
            </div>
            <YearTrendChart data={over90TrendData} unit="%" />
            <Link href="/data/futoukou/chouki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-24追加。上の「欠席90日以上の割合は55%前後で高止まり」カード
              （R1〜R6）に令和7年度の値を加えたR7版。R7は53.6%で前年度（54.2%）より
              わずかに低下しており、「高止まり」から潮目が変わったかもしれない点を
              見せるカード（出典・相互確認の経緯はlib/data/futoukouStats.tsの
              FUTOUKOU_ABSENCE_OVER_90DAYS_R7のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>欠席90日以上の割合、令和7年度はわずかに低下</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              令和元年度から6年連続で55%前後の高止まりが続いていた欠席日数90日以上の割合は、{FUTOUKOU_LATEST_R7.label}は{over90R7Latest.percent}%（前年度{over90R7Prev.percent}%）とわずかに低下しました。人数では191,897人（前年度191,958人）。高止まりの傾向が変わるのか、引き続き注目したいデータです。
            </div>
            <YearTrendChart data={over90R7TrendData} unit="%" />
            <Link href="/data/futoukou/r7chouki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-08追加。上の「欠席90日以上の割合は55%前後で高止まり」カードは
              小中合計のみだったが、こちらは小学校・中学校別の内訳を見せ、「長期化」の
              深刻さが中学校でより際立っていることを示すカード（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>欠席90日以上、中学校は6割・小学校は4割強</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校児童生徒のうち欠席日数90日以上の割合は、小中合計では{FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].totalPercent}%ですが、学校種別に見ると中学校{FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].juniorHighPercent}%に対し小学校は{FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].elementaryPercent}%と、中学校の方がはっきり高くなっています。逆に欠席30〜49日（比較的短期）は小学校{FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[0].elementaryPercent}%・中学校{FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[0].juniorHighPercent}%と逆転しており、学年が上がるほど不登校が長期化しやすい傾向がうかがえます。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories.flatMap((c) => [
                { label: `${c.range}（小学校）`, value: c.elementaryPercent, unit: '%' },
                { label: `${c.range}（中学校）`, value: c.juniorHighPercent, unit: '%' },
              ])}
            />
            <Link href="/data/futoukou/kessekikikan" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-01追加。「不登校」は、そもそも「長期欠席者（年度間に30日以上
              欠席した児童生徒）」全体の一部でしかないことを見せるカード（出典・
              相互確認の経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「長期欠席」のうち不登校は7割、残りは病気など</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}、年度間に30日以上欠席した「長期欠席者」は小・中学校計{FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.total.toLocaleString()}人。このうち不登校が理由なのは{FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%で、残りは病気{FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%、その他{FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%など。「不登校」の数字は、長期間学校に通えていない子ども全体の一部を指しています。
            </div>
            <NewsStatsChart
              stats={[
                { label: '不登校', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent, unit: '%' },
                { label: '病気', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent, unit: '%' },
                { label: 'その他', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/choukiriyuu" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-02追加。choukiriyuuカード（小・中学校計）の高校版。高校では
              「長期欠席者」のうち不登校が占める割合がやや低く、病気の割合が高めという
              対比を見せるカード（出典・計算根拠はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>高校の「長期欠席」、不登校は65%・病気は26%</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}、年度間に30日以上欠席した高校生の「長期欠席者」は{FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.total.toLocaleString()}人。このうち不登校が理由なのは{FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%で、残りは病気{FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%、その他{FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%など。小・中学校計（69.8%）より不登校の割合はやや低く、病気を理由とする長期欠席が多いのが高校の特徴です。
            </div>
            <NewsStatsChart
              stats={[
                { label: '不登校', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent, unit: '%' },
                { label: '病気', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent, unit: '%' },
                { label: 'その他', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/koukouchouki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-12追加。文科省の公表数値（学校種別の不登校児童生徒数、
              FUTOUKOU_YEARLY_TREND）から本サイトが独自に算出した「小学生の占める
              割合」の経年推移。この割合自体は文科省の公表値ではない独自試算である
              旨を本文にも明記する（出典・計算式はlib/data/futoukouStats.tsの
              コメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校、小学生の割合が拡大（本サイト独自試算）</div>
            <YearTrendChart
              data={FUTOUKOU_ELEMENTARY_SHARE_TREND.map((d) => ({ label: d.year, value: d.elementarySharePercent }))}
              unit="%"
            />
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省の公表数値（学校種別の不登校児童生徒数）をもとに本サイトで算出した割合です。不登校児童生徒（小・中学校計）に占める小学生の割合は、平成26年度の{FUTOUKOU_ELEMENTARY_SHARE_TREND[0].elementarySharePercent}%から{FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].label}には{FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].elementarySharePercent}%まで上昇しました。全体の不登校が増え続ける中で、より低い学年での不登校が広がっていることがうかがえます（この割合自体は文科省の公表値ではなく独自試算です）。
            </div>
            <Link href="/data/futoukou/teinenreika" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* ② 誰が・どこで：学年別／都道府県別／高校 */}
          <div className="futoukou-section-heading">② 誰が・どこで多い？</div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>学年別の不登校児童生徒数（{FUTOUKOU_LATEST_R7.label}）</div>
            <NewsStatsChart stats={gradeStats} caption="学年が上がるほど多くなる傾向。小6→中1で大きく増えています。" />
            <Link href="/data/futoukou/gakunen" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>都道府県別 1,000人当たりの不登校児童生徒数</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              全国平均は{FUTOUKOU_NATIONAL_AVG_PER_1000}人／1,000人です。多い順にランキングしました。
            </div>
            <div className="ranking" style={{ width: '100%' }}>
              {prefRanked.map((p, i) => (
                <div key={p.prefecture} className="rank-item">
                  <span className="rank-num">{i + 1}</span>
                  <span className="rank-q" style={{ display: 'block', WebkitLineClamp: 'unset' }}>{p.prefecture}</span>
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700, color: 'var(--main)' }}>{p.per1000}人</span>
                </div>
              ))}
            </div>
            <Link href="/data/futoukou/todouhuken" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このランキングだけをシェアする →
            </Link>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>高等学校の不登校生徒数の推移</div>
            <YearTrendChart data={highSchoolTrendData} unit="人" />
            <div className="qtext" style={{ fontSize: 13 }}>
              小・中学校と違い、高校生の不登校生徒数は増減を繰り返しています。令和2年度に43,051人まで減った後、令和5年度には68,770人まで急増し、{FUTOUKOU_LATEST.label}はわずかに減って{FUTOUKOU_HIGH_SCHOOL_TREND[FUTOUKOU_HIGH_SCHOOL_TREND.length - 1].value.toLocaleString()}人でした。
            </div>
            <Link href="/data/futoukou/koukou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-28追加。上の「高校生の不登校の推移」カード（H26〜R6）の令和7年度版。
              小・中学校が13年連続で過去最多を更新する一方、高校生の不登校生徒数は前年度から
              ほぼ横ばいだったことを見せる（出典・相互確認の経緯はlib/data/futoukouStats.tsの
              FUTOUKOU_LATEST_R7コメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>高校生の不登校、令和7年度もほぼ横ばい</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_LATEST_R7.label}の高等学校の不登校生徒数は{FUTOUKOU_LATEST_R7.highSchoolTotal.toLocaleString()}人で、前年度の{FUTOUKOU_LATEST_R7.prevHighSchoolTotal.toLocaleString()}人から{FUTOUKOU_LATEST_R7.highSchoolTotal - FUTOUKOU_LATEST_R7.prevHighSchoolTotal}人増とほぼ横ばいでした。新規不登校生徒数（高校）は{FUTOUKOU_LATEST_R7.newHighSchoolTotal.toLocaleString()}人で前年度から引き続き減少しています。
            </div>
            <NewsStatsChart
              stats={[
                { label: '高校生（前年度）', value: FUTOUKOU_LATEST_R7.prevHighSchoolTotal, unit: '人' },
                { label: `高校生（${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.highSchoolTotal, unit: '人' },
                { label: `新規不登校・高校（${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.newHighSchoolTotal, unit: '人' },
                { label: `特別支援学校（高等部、${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.specialSupportHighSchoolTotal, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/r7koukou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-11追加。上の「高校生の不登校の推移」カードの「その後」を見せる
              カード（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校の高校生、5人に1人が中退・留年</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_HIGH_SCHOOL_OUTCOME.label}の不登校生徒{FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou.toLocaleString()}人のうち、中途退学は{FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout.toLocaleString()}人（{FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropoutPercent}%）、原級留置（留年）は{FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack.toLocaleString()}人（{FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBackPercent}%）。合わせて約{Math.round((FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout + FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack) / FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou * 100)}%が、同級生と同じ形で高校生活を続けられていません。
            </div>
            <NewsStatsChart
              stats={[
                { label: '中途退学', value: FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropoutPercent, unit: '%' },
                { label: '原級留置（留年）', value: FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBackPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/chutai" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-31追加。上の学年別・都道府県別・高校生のカードはいずれも小・中学校
              （または高校）全体を扱っているが、こちらは「特別支援学校（小・中学部）」と
              いう学校種に絞ったカード。全体の増加率（1.1%）に比べ際立って高い19.9%増・
              過去最多という、本サイトでまだ扱っていない切り口（出典・相互確認の経緯は
              lib/data/futoukouStats.tsのFUTOUKOU_SPECIAL_SUPPORT_SURGE_R7のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>特別支援学校の不登校、1年で19.9%増え過去最多</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              特別支援学校（小・中学部）の不登校児童生徒数は{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total.toLocaleString()}人（前年度{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal.toLocaleString()}人）で過去最多を更新。増加率{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.increasePercent}%は、小・中・特支全体の増加率（{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.overallIncreasePercent}%）と比べて際立って高くなっています。内訳は小学部{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.elementary.toLocaleString()}人・中学部{FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.juniorHigh.toLocaleString()}人です。
            </div>
            <NewsStatsChart
              stats={[
                { label: `全体（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevLabel}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal, unit: '人' },
                { label: `全体（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total, unit: '人' },
                { label: '小学部', value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.elementary, unit: '人' },
                { label: '中学部', value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.juniorHigh, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/tokushien" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2027-01-01追加。「誰が多いか」の切り口の一つとして、発達障害等のある子の
              不登校率を追加。ただし出典は上のカードとは別の、文部科学省委託の
              サンプル調査（悉皆調査ではない）。全国代表値ではない旨を本文で明記する
              （詳細・相互確認の経緯はlib/data/futoukouStats.tsの
              FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>発達障害等のある子の不登校率、全体の約{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.ratioVsAllStudents}倍（文科省サンプル調査）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省が委託した調査（{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.label}）によると、発達障害（疑い含む）に関する特別支援学級在籍・通級指導・特別な教育的支援の求めのいずれかに該当する児童生徒の不登校率は{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent}%で、全児童生徒（{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent}%）の約{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.ratioVsAllStudents}倍でした（倍率はどうする先生独自試算）。ただしこの調査は悉皆調査ではなく、全国{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyRequestedSchools.toLocaleString()}校に依頼し{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyRespondedSchools}校が回答した（回答率{FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyResponseRatePercent}%）サンプル調査で、資料自身も「結果が一部の地方に偏っている可能性がある」と注意しています。対象も小・中学校のみ（高校は含みません）。全国の確定値ではない点にご注意ください。
            </div>
            <NewsStatsChart
              stats={[
                { label: '全児童生徒', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent, unit: '%' },
                { label: '特別支援学級在籍', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.specialClass.total.percent, unit: '%' },
                { label: '通級指導を受けていた', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.resourceRoom.total.percent, unit: '%' },
                { label: '通常学級・支援の求めあり', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.regularClassNeedsSupport.total.percent, unit: '%' },
                { label: 'いずれか該当（計）', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/hattatsushougai" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ③ なぜ・そしてどうする：要因別／出席扱い制度 */}
          <div className="futoukou-section-heading">③ なぜ・そしてどうする？</div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校について学校が把握した事実（{FUTOUKOU_LATEST.label}、小・中学校合計）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              最も多いのは「学校生活に対してやる気が出ない等」（{FUTOUKOU_FACTORS[0].total.toLocaleString()}件）。「いじめ被害の情報や相談」は{FUTOUKOU_FACTORS[FUTOUKOU_FACTORS.length - 1].total.toLocaleString()}件で最も少なく、不登校の要因は一般的なイメージより幅広いことがわかります（1人に複数の項目が該当する場合があるため、合計は不登校児童生徒数とは一致しません）。
            </div>
            <NewsStatsChart stats={factorStats} />
            <Link href="/data/futoukou/youin" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-21追加。上の「学校が把握した事実」カードはR6年度調査だったが、
              こちらは最新の令和7年度調査における同じ設問（上位5項目）。1位は変わらない
              一方、2位の伸び方に注目したカード（出典・検証経緯はlib/data/futoukouStats.ts
              のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>学校が把握した事実（最新・令和7年度版）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              令和7年度調査でも1位は「{FUTOUKOU_FACTORS_R7_TOP5[0].label}」（{FUTOUKOU_FACTORS_R7_TOP5[0].total.toLocaleString()}件・{FUTOUKOU_FACTORS_R7_TOP5[0].percent}%）で変わりませんでしたが、件数はほぼ横ばい（前年度{FUTOUKOU_FACTORS_R7_TOP5[0].prevYearTotal.toLocaleString()}件）でした。一方、2位の「{FUTOUKOU_FACTORS_R7_TOP5[1].label}」は前年度より約4.5%増え（{FUTOUKOU_FACTORS_R7_TOP5[1].prevYearTotal.toLocaleString()}件→{FUTOUKOU_FACTORS_R7_TOP5[1].total.toLocaleString()}件）、トップ5の中で最も伸びが大きい項目でした。
            </div>
            <NewsStatsChart stats={factorStatsR7} />
            <Link href="/data/futoukou/r7youin" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-05追加。上の「学校が把握した事実」カードは学校（教員）側の認識
              だったが、こちらは18〜59歳の不登校経験者本人への回顧調査から、本人が
              振り返って答えた「休みはじめたきっかけ」を見せ、学校側の認識とのズレを
              伝えるカード（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校のきっかけ、学校の見方と本人の実感にズレ</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              学校側の統計では「学校生活に対してやる気が出なかった」が最多でしたが、不登校経験者（18〜59歳）本人に当時を振り返ってもらうインターネット調査（n={FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.n.toLocaleString()}）では「{FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].label}」が{FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].percent}%で最多でした（複数回答）。支援団体等経由のオンライン調査（n={FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.n}）では「{FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.top5[0].label}」が{FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.top5[0].percent}%で最多となり、調査対象による違いもうかがえます。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5.map((t) => ({ label: t.label, value: t.percent, unit: '%' }))}
            />
            <Link href="/data/futoukou/kikkake" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>学校以外の学びも「出席」として認められる制度</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              学校外の機関等で相談・指導を受け、指導要録上「出席扱い」となった児童生徒は{FUTOUKOU_LATEST.attendanceCountedOutsideSchool.toLocaleString()}人（前年度{FUTOUKOU_LATEST.prevAttendanceCountedOutsideSchool.toLocaleString()}人）、自宅でのICT等を活用した学習を出席扱いとされた児童生徒は{FUTOUKOU_LATEST.attendanceCountedIctHome.toLocaleString()}人（前年度{FUTOUKOU_LATEST.prevAttendanceCountedIctHome.toLocaleString()}人）で、どちらも前年度より増えています。
            </div>
            <Link href="/data/futoukou/shusseki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-03追加。上の「出席扱い制度」カードは最新・前年度の2点だけだったが、
              同じ指標（学校外の機関等での相談・指導が「出席扱い」とされた人数）を
              令和元年度からの6年間の推移として見せ、増加の勢いを伝えるカード（出典・
              検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>学校外での「出席扱い」、6年で66%増加</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              学校外の機関等で相談・指導を受け「指導要録上出席扱い」とされた不登校児童生徒数は、令和元年度の{attendanceCountedOutsideFirst.total.toLocaleString()}人から令和6年度には{attendanceCountedOutsideLatest.total.toLocaleString()}人まで、6年間で約{FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.totalIncreasePercent}%増えました。内訳では、小学校が{attendanceCountedOutsideFirst.elementary.toLocaleString()}人→{attendanceCountedOutsideLatest.elementary.toLocaleString()}人（約{FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.elementaryIncreasePercent}%増）と、中学校の{attendanceCountedOutsideFirst.juniorHigh.toLocaleString()}人→{attendanceCountedOutsideLatest.juniorHigh.toLocaleString()}人（約{FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.juniorHighIncreasePercent}%増）より大きく伸びています。
            </div>
            <YearTrendChart data={attendanceCountedOutsideTrendData} unit="人" />
            <Link href="/data/futoukou/shussekisuii" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-29追加。上の2件は「学校外の機関等での出席扱い」側の人数だったが、
              こちらは別の指標である「自宅でのICT等を活用した学習」側の出席扱い人数の
              令和7年度版（出典・相互確認の経緯はlib/data/futoukouStats.tsの
              FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7のコメント参照）。両者には重複が
              あり得る点を本文に明記した。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>自宅のICT学習を「出席扱い」に、前年度比8.7%増</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              学校外の機関等とは別に、自宅でのICT等を活用した学習活動を指導要録上出席扱いとされた小・中学生は、{FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label}に{FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current.toLocaleString()}人（前年度{FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.prev.toLocaleString()}人、約{FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.increasePercent}%増）でした。出典資料には、学校外の機関等での出席扱いと自宅ICT学習での出席扱いは重複もあり得ると注記されています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.prevLabel, value: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.prev, unit: '人' },
                { label: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label, value: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/ictshusseki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-11追加（2回目）。上の「出席扱い制度」カードをさらに掘り下げて、
              学校外の機関のうち教育支援センターとフリースクール等（民間団体・民間施設）
              を比べると、相談・指導を受けた人が実際に「出席扱い」とされる割合に差が
              あることを見せるカード（出典・検証経緯はlib/data/futoukouStats.tsのコメント
              参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「出席扱い」になる割合は機関によって差がある</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.label}、教育支援センター（適応指導教室）で相談・指導を受けた{FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.receivedCount.toLocaleString()}人のうち{FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent}%が「指導要録上出席扱い」とされましたが、民間団体・民間施設（フリースクール等）で相談・指導を受けた{FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.receivedCount.toLocaleString()}人では{FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent}%でした。同じ「学校外で相談・指導を受けた」でも、機関によって出席扱いになる割合には差があります。
            </div>
            <NewsStatsChart
              stats={[
                { label: '教育支援センター', value: FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent, unit: '%' },
                { label: '民間団体・フリースクール等', value: FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/shussekiritsu" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-29追加。上の「出席扱いになる割合は機関によって差がある」カードは
              学校側の行政統計だったが、今回は教育支援センターを設置する教育委員会・
              施設自身への実態調査（文部科学省委託調査）から、1施設あたり実際に何人が
              通っているかという利用規模を見せるカード（出典・検証経緯はlib/data/
              futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>教育支援センター、1施設の1日の利用者は平均8人程度</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省の委託調査（{FUTOUKOU_SUPPORT_CENTER_SCALE.publishedAt}公表、全国{FUTOUKOU_SUPPORT_CENTER_SCALE.validResponses.total.toLocaleString()}の教育委員会が回答）によると、{FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.month}時点の教育支援センター（適応指導教室）の1日あたり利用人数は、単独施設で平均{FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average}人（中央値{FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.median}人）、他施設と複合・併設されている施設で平均{FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.average}人（中央値{FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.median}人）でした。全国35万人超の不登校児童生徒数に対し、1つ1つの施設の受け入れ規模は小さいことがわかります。
            </div>
            <NewsStatsChart
              stats={[
                { label: '単独施設・平均', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average, unit: '人' },
                { label: '単独施設・中央値', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.median, unit: '人' },
                { label: '複合/併設・平均', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.average, unit: '人' },
                { label: '複合/併設・中央値', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.median, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/riyoukibo" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-04追加。ここまでのカードは在学中の不登校そのもの（問題行動・
              不登校等調査）が中心だったが、「進路」側のデータとして、文部科学省の別調査
              「令和7年度通信制高等学校実態調査」から、通信制高校の新入生のうち中学3年
              時点で不登校だった生徒の割合を見せるカード（出典・検証経緯はlib/data/
              futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>通信制高校の新入生、57%が中学3年時点で不登校だった</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省が通信制高校323校を対象に行った実態調査（{FUTOUKOU_TSUSHINSEI_ENTRANTS.publishedAt}公表、{FUTOUKOU_TSUSHINSEI_ENTRANTS.surveyDate}）によると、{FUTOUKOU_TSUSHINSEI_ENTRANTS.fiscalYear}の入学者{FUTOUKOU_TSUSHINSEI_ENTRANTS.entrants.total.toLocaleString()}人のうち、{FUTOUKOU_TSUSHINSEI_ENTRANTS.wasFutoukouInJunior3rdGrade.total.toLocaleString()}人（{FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total}%）が中学3年生のときに不登校だったと回答しています。通信制高校は、中学時代に不登校を経験した子どもたちにとって重要な進路の一つになっていることがわかります（設置形態別の割合はどうする先生独自の試算）。
            </div>
            <NewsStatsChart
              stats={[
                { label: '公立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.public, unit: '%' },
                { label: '私立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.private, unit: '%' },
                { label: '株式会社立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.corporate, unit: '%' },
                { label: '全体', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/tsushinsei" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-20追加。上の「通信制高校の新入生の57%が中学3年時点で不登校だった」
              カードは1時点のスナップショットだったが、こちらは通信制高校という受け皿
              自体が昭和45年度から令和8年度までの半世紀でどれだけ規模を拡大し、私立
              中心の構成に変わってきたかを見せる長期推移カード（出典・相互確認の経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>通信制高校の生徒数、半世紀で2.1倍に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省「学校基本調査」によると、通信制高校の生徒数は昭和45年度の{FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[0].total.toLocaleString()}人から、令和8年度には{FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.length - 1].total.toLocaleString()}人（速報値）へと約{FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.growthRatio}倍に増えました。私立が占める割合も昭和45年度の{FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.firstPrivateSharePercent}%から令和8年度には{FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.latestPrivateSharePercent}%まで上昇しています（私立割合はどうする先生独自の試算）。中学3年時点で不登校だった生徒の57%が通信制高校に進学しているという上の調査結果を踏まえると、この半世紀での私立を中心とした規模拡大が、不登校を経験した子どもたちの進路の選択肢を広げてきた面があるとみられます。
            </div>
            <YearTrendChart
              data={FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.map((d) => ({ label: d.label, value: d.total }))}
              unit="人"
            />
            <Link href="/data/futoukou/tsushinseisuii" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-09追加。上の「教育支援センター利用規模」「出席扱い率」カードは
              学校外の機関の利用状況・出席扱いの側面だったが、こちらは保護者が負担する
              費用（フリースクール等の月謝・会費）という、本サイトでまだ扱っていない
              角度のデータ。文部科学省が実施した現時点で唯一の全国調査（2015年・平成27年
              3月時点）であり、古いデータである旨を明記する（出典・検証経緯はlib/data/
              futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>フリースクールの月謝、平均は約3万3千円</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              文部科学省が全国のフリースクール等の民間団体・施設（474団体・施設に送付、{FUTOUKOU_FREESCHOOL_SURVEY.responseCount}件から回答、回収率{FUTOUKOU_FREESCHOOL_SURVEY.responseRatePercent}%）を対象に行った、現時点で唯一の全国調査（{FUTOUKOU_FREESCHOOL_SURVEY.surveyDate}）によると、月謝（会費）の平均は{FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.averageText}（月謝を徴収している{FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.n}団体の平均）。「5万円超」の団体・施設も{FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown[4].percent}%あり、幅があります。同じ調査では、在籍する小・中学生{FUTOUKOU_FREESCHOOL_SURVEY.enrollment.total.total.toLocaleString()}人のうち、在籍校で「出席扱い」とされた人は{FUTOUKOU_FREESCHOOL_SURVEY.enrollment.total.attendanceCountedPercent}%でした。2015年の調査のため、現在の実態とは変化している可能性があります。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown.map((b) => ({
                label: b.range,
                value: b.percent,
                unit: '%',
              }))}
            />
            <Link href="/data/futoukou/ryoukin" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-22追加。上の「出席扱い」（欠席日数の扱い）とは別の指標として、
              欠席期間中の学習成果が成績評価（指導要録の評定・総合所見）に反映された
              人数・割合を見せるカード（出典・検証経緯はlib/data/futoukouStats.tsの
              コメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>欠席中の学習成果、約2割が成績評価に反映</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_LEARNING_OUTCOME_REFLECTED.label}、自宅や学校外の機関等で欠席期間中に行った学習の成果を指導要録に反映された不登校児童生徒は{FUTOUKOU_LEARNING_OUTCOME_REFLECTED.total.toLocaleString()}人（不登校児童生徒全体の{FUTOUKOU_LEARNING_OUTCOME_REFLECTED.reflectedPercentOfAllFutoukou}%）。このうち{FUTOUKOU_LEARNING_OUTCOME_REFLECTED.kyoukaHyoutei.percentOfReflected}%は各教科の評価・評定等に、{FUTOUKOU_LEARNING_OUTCOME_REFLECTED.sougoShoken.percentOfReflected}%は総合所見等に反映されました。「出席扱い」（欠席日数の扱い）とは別の、成績評価そのものに関する指標です。
            </div>
            <NewsStatsChart
              stats={[
                { label: '反映あり（小学校）', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.elementary, unit: '人' },
                { label: '反映あり（中学校）', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.juniorHigh, unit: '人' },
              ]}
            />
            <Link href="/data/futoukou/hyoukahanei" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-09追加。上の「出席扱い制度」カードの裏側として、学校内外の
              どこからも専門的な相談・指導等を受けていない児童生徒の割合が増え続けて
              いることを見せるカード（出典・検証経緯はlib/data/futoukouStats.tsの
              コメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>相談も指導も受けていない子どもの割合は増えている</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校児童生徒のうち、学校内外のどこからも専門的な相談・指導等を受けていない人の割合は、令和元年度の29.6%から{FUTOUKOU_LATEST.label}には{noSupportLatest.receivedNonePercent}%（{noSupportLatest.receivedNone.toLocaleString()}人）まで上昇しました。支援につながれていない子どもの割合自体が増えています。
            </div>
            <YearTrendChart data={noSupportTrendData} unit="%" />
            <Link href="/data/futoukou/mushien" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-16追加。上の「相談も指導も受けていない子どもの割合は増えている」
              カードの"その後"を掘り下げるカード。専門的な相談・指導は受けていなくても、
              担任等からは週1回程度以上の継続的な関わりを受けている人が多いことを見せる
              （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>相談なしでも、担任からの関わりは89%に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              {FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].label}、専門的な相談・指導等を受けていない不登校児童生徒{FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].noProfessionalSupport.toLocaleString()}人のうち、{FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContact.toLocaleString()}人（{FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent.toFixed(1)}%）は担任等の教職員から週1回程度以上の継続的な関わりを受けていました（前年度も{FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].teacherContactPercent.toFixed(1)}%で同程度）。「専門的な相談・指導なし」は「誰からも一切関わりがない」という意味ではありません。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].label, value: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].teacherContactPercent, unit: '%' },
                { label: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].label, value: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/tanninkanyo" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-14追加。上の「相談も指導も受けていない子どもの割合は増えている」
              カード（現在在籍中の不登校児童生徒に関する行政統計）とは別に、不登校を
              経験した成人（18〜59歳）への回顧調査で、当時「相談した人・機関はない」と
              自己回答した割合を見せるカード（出典・検証経緯はlib/data/futoukouStats.ts
              のコメント参照）。調査方法・対象は異なるが、「相談先につながれていない
              経験」というテーマで上のカードと響き合う。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校経験者の半数超「相談先はなかった」</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              18〜59歳の不登校経験者を対象にした文部科学省の調査で、当時「相談した人・機関はない」と回答した人は、インターネット調査（n={FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.n.toLocaleString()}）で{FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent}%、支援団体等の協力によるオンライン調査（n={FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.n}）で{FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.noConsultPercent}%でした。上の行政統計とは調査方法が異なりますが、どちらも「相談先につながれていない」経験の広さを示しています。
            </div>
            <NewsStatsChart
              stats={[
                { label: `${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.label}（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.n.toLocaleString()}）`, value: FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent, unit: '%' },
                { label: `${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.label}（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.n}）`, value: FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.noConsultPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/sodannashi" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-06追加。上の「相談先はなかった」カードと同じ調査・同じ設問の、
              まだカード化していなかった「相談した」側の内訳。話題になりやすい
              「フリースクール」等の民間施設の利用率（7.3%）が「学校の先生」（21.1%）
              より低いという意外性のある数字を見せる（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>フリースクール利用、不登校経験者のうち7.3%にとどまる</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              同じ調査で「相談した」人たちの内訳（複数回答可）を見ると、最も多いのは「{FUTOUKOU_CONSULT_DESTINATIONS.items[0].item}」で{FUTOUKOU_CONSULT_DESTINATIONS.items[0].internetPercent}%。次いで「{FUTOUKOU_CONSULT_DESTINATIONS.items[1].item}」{FUTOUKOU_CONSULT_DESTINATIONS.items[1].internetPercent}%、「{FUTOUKOU_CONSULT_DESTINATIONS.items[2].item}」{FUTOUKOU_CONSULT_DESTINATIONS.items[2].internetPercent}%と続き、しばしば話題になる「{FUTOUKOU_CONSULT_DESTINATIONS.items[4].item}」は{FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent}%にとどまりました（支援団体経由の回答者が多いオンライン調査n={FUTOUKOU_CONSULT_DESTINATIONS.onlineN}では{FUTOUKOU_CONSULT_DESTINATIONS.items[4].onlinePercent}%）。
            </div>
            <NewsStatsChart
              stats={[
                { label: '学校の先生', value: FUTOUKOU_CONSULT_DESTINATIONS.items[0].internetPercent, unit: '%' },
                { label: '病院・診療所', value: FUTOUKOU_CONSULT_DESTINATIONS.items[1].internetPercent, unit: '%' },
                { label: '学校の相談員(SC等)', value: FUTOUKOU_CONSULT_DESTINATIONS.items[2].internetPercent, unit: '%' },
                { label: '教育支援センター等', value: FUTOUKOU_CONSULT_DESTINATIONS.items[3].internetPercent, unit: '%' },
                { label: 'フリースクール等', value: FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/minkanshisetsu" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-15追加。上の「相談なし」カードと同じ調査（不登校経験者等を対象と
              する調査）から、まだカード化していない「学校を休みはじめた時期」を見せる
              カード。新学期（4月）直後が多いというイメージに反し、実際は8〜12月が
              最多という結果（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校が始まるのは「4月」より「8〜12月」</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校経験者（18〜59歳）に休みはじめた時期を聞いた同じ調査では、「8〜12月」が{FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec}%で最多、「4〜7月」が{FUTOUKOU_ABSENCE_START_TIMING.internet.aprToJul}%、「1〜3月」が{FUTOUKOU_ABSENCE_START_TIMING.internet.janToMar}%でした（オンライン調査でも同じ傾向）。新学期直後に集中するイメージとは異なる結果です。
            </div>
            <NewsStatsChart
              stats={[
                { label: '4〜7月', value: FUTOUKOU_ABSENCE_START_TIMING.internet.aprToJul, unit: '%' },
                { label: '8〜12月', value: FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec, unit: '%' },
                { label: '1〜3月', value: FUTOUKOU_ABSENCE_START_TIMING.internet.janToMar, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/jiki" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-23追加。上の「jiki」カードと同じ調査・同じ見出し（〇学校を休みはじめた
              学年と時期）のうち、まだカード化していなかった「学年」側を見せるカード。
              インターネット調査（n=18,207）では中学2年生が最多、オンライン調査（n=321）では
              中学1年生が最多と調査によって結果が異なる点も含めて提示する
              （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校が始まる学年、中学1・2年にピーク</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              同じ調査で「学校を休みはじめた学年」を聞いたところ、{FUTOUKOU_ABSENCE_START_GRADE.internet.label}（n={FUTOUKOU_ABSENCE_START_GRADE.internet.n.toLocaleString()}）では中学2年生が{[...FUTOUKOU_ABSENCE_START_GRADE.internet.grades].sort((a, b) => b.percent - a.percent)[0].percent}%で最多、{FUTOUKOU_ABSENCE_START_GRADE.online.label}（n={FUTOUKOU_ABSENCE_START_GRADE.online.n}）では中学1年生が{[...FUTOUKOU_ABSENCE_START_GRADE.online.grades].sort((a, b) => b.percent - a.percent)[0].percent}%で最多でした。調査によって最頻学年は異なりますが、どちらも小学5年生あたりから中学1〜2年生にかけて割合が高まる傾向は共通しています。
            </div>
            <NewsStatsChart
              stats={[...FUTOUKOU_ABSENCE_START_GRADE.internet.grades].map((g) => ({ label: g.grade, value: g.percent, unit: '%' }))}
            />
            <Link href="/data/futoukou/kaishi" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-24追加。'jiki'・'kaishi'・'sodannashi'カードと同じ調査（不登校経験者等を
              対象とする調査、参考資料3）の、まだカード化していなかった「不登校当時に欲しかった
              支援（ニーズ）」設問。複数回答可・上位5つのみ資料に掲載。インターネット調査では
              「とくにない」が2番目に多い（31.3%）点もあわせて見せる（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校当時に欲しかった支援、最多は「気持ちの表現・人づきあいの相談」</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              同じ調査で「不登校だった当時に欲しかった相談や手助け」（複数回答可、上位5つ）を聞いたところ、{FUTOUKOU_SUPPORT_NEEDS.internet.label}（n={FUTOUKOU_SUPPORT_NEEDS.internet.n.toLocaleString()}）では「自分の気持ちをはっきり表現したり、人とうまくつきあったりするための方法についての相談や手助け」が{FUTOUKOU_SUPPORT_NEEDS.internet.items[0].percent}%で最多でした。一方「とくにない」と回答した人も{FUTOUKOU_SUPPORT_NEEDS.internet.items[1].percent}%で僅差の2位。{FUTOUKOU_SUPPORT_NEEDS.online.label}（n={FUTOUKOU_SUPPORT_NEEDS.online.n}）では同じ項目が{FUTOUKOU_SUPPORT_NEEDS.online.items[0].percent}%とさらに高く、「とくにない」は上位5項目に入りませんでした。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_SUPPORT_NEEDS.internet.items.map((i) => ({
                label: i.isNone ? i.item : i.item.length > 16 ? `${i.item.slice(0, 16)}…` : i.item,
                value: i.percent,
                unit: '%',
              }))}
            />
            <Link href="/data/futoukou/shienneeds" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-26追加。'jiki'・'kaishi'・'sodannashi'・'shienneeds'カードと同じ調査
              （不登校経験者等を対象とする調査、参考資料3）の、まだカード化していなかった
              「不登校経験と中学校卒業後の経験との関連」設問。7項目のうち最も割合が高い
              「人との関わりに不安」をメインに、前向きな変化（成長した・優しくなった）も
              あわせて見せる（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校経験者の7割、卒業後も「人との関わりに不安」</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              同じ調査で「中学校卒業後今までに、次のようなことがあったか」を聞いたところ、{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.label}（n={FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.n.toLocaleString()}）では「人との関わりに不安を感じたり、人と関わりをもつことに苦労した」が{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[4].yesPercent}%と最も高くなりました（{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.online.label}では{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.online.items[4].yesPercent}%）。一方「成長した、視野が広がった」（{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[5].yesPercent}%）、「人に優しくなった、人の痛みが分かるようになった」（{FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[6].yesPercent}%）という前向きな変化を挙げた人も過半数を占めています。
            </div>
            <NewsStatsChart
              stats={[...FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items]
                .sort((a, b) => b.yesPercent - a.yesPercent)
                .map((i) => ({
                  label: i.item.length > 16 ? `${i.item.slice(0, 16)}…` : i.item,
                  value: i.yesPercent,
                  unit: '%',
                }))}
            />
            <Link href="/data/futoukou/sotsugo" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-12追加。上の「相談も指導も受けていない子どもが増えている」カードと
              対になる、支援体制側の動きを見せるカード。学校外の「教育支援センター
              （適応指導教室）」（'shussekiritsu'カード）とは別に、各学校の中に設ける
              「校内教育支援センター」の設置率が1年で12.6ポイント上昇したことを示す
              （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>校内の「居場所」はこの1年で増えている</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校（傾向）の児童生徒が校内で落ち着いて過ごせる場所「校内教育支援センター」を設置している公立小中学校は、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.label}の{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.nationalPercent}%から、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.label}には{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent}%まで上昇しました（中学校{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.juniorHighPercent}%、小学校{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.elementaryPercent}%）。学校外の「教育支援センター（適応指導教室）」とは別の、校内に設ける居場所の数字です。
            </div>
            <NewsStatsChart
              stats={[
                { label: `全国（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.nationalPercent, unit: '%' },
                { label: `全国（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent, unit: '%' },
                { label: `中学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.juniorHighPercent, unit: '%' },
                { label: `小学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.elementaryPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/kounaishien" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-17追加。上の「校内教育支援センター」設置率カード（'kounaishien'、
              令和6・7年度の%）に続く最新時点のデータ。'kokorokansatsu'カードと同一の
              COCOLOプラン進捗資料に、令和8年度時点の設置校数（実数のみ、%表記なし）が
              新たに記載されていたため追加した（出典・検証経緯はlib/data/futoukouStats.ts
              のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「校内の居場所」、設置校数はさらに増加</div>
            <YearTrendChart
              data={[
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r6.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r6.schools },
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools },
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools },
              ]}
              unit="校"
            />
            <div className="qtext" style={{ fontSize: 13 }}>
              「校内教育支援センター」の設置校数（実数）は、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.label}の{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools.toLocaleString()}校から、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.label}には{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools.toLocaleString()}校（小学校{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.elementarySchools.toLocaleString()}校・中学校{FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.juniorHighSchools.toLocaleString()}校）まで増えました。この最新値は文科省資料に設置率（%）の記載がなく、実数のみで示されています。
            </div>
            <Link href="/data/futoukou/kounaishienzou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-19追加。上の2枚（'kounaishien'＝R6・R7の設置率%、'kounaishienzou'＝
              R6〜R8の設置校数の実数）の間を埋める、R8時点の設置率（%）データ。別資料
              （参考資料５）に全国平均の設置率が明記されていたため追加（出典・相互確認・
              計算式はlib/data/futoukouStats.tsのコメント参照）。伸び幅（ポイント差）が
              前年より縮小している点を主役にする。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>設置率は64.4%に上昇、ただし伸びは鈍化</div>
            <YearTrendChart
              data={[
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent },
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent },
                { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent },
              ]}
              unit="%"
            />
            <div className="qtext" style={{ fontSize: 13 }}>
              「校内教育支援センター」の設置率（全国平均）は、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.label}の{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent}%から{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.label}には{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent}%（+{(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent).toFixed(1)}ポイント）、{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.label}には{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent}%（+{(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent).toFixed(1)}ポイント）と上昇を続けていますが、伸び幅は縮小しています。特に中学校は{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.juniorHighPercent}%→{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.juniorHighPercent}%（+{(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.juniorHighPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.juniorHighPercent).toFixed(1)}ポイント）と伸びが鈍っています（小学校は{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.elementaryPercent}%→{FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.elementaryPercent}%）。
            </div>
            <Link href="/data/futoukou/kounaishienritsu8" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-26追加。設置率('kounaishienritsu8'カード)の続きの角度として、
              「設置されている」ことと「実際にそこで支援を受けている」ことは別、という
              利用実績（令和7年度から新規に調査が始まった項目）を見せるカード（出典・
              相互確認・検算はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>実際に使っているのは不登校の子の{FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent}%</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              校内教育支援センターの設置率は64.4%まで広がりましたが（参考：令和8年6月時点）、文部科学省が{FUTOUKOU_SUPPORT_CENTER_USAGE_R7.label}調査から新たに調べ始めた「校内教育支援センター等で教員や支援員等による相談・指導を受けた児童生徒」は、小・中学校で{FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.count.toLocaleString()}人、不登校児童生徒に占める割合は{FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent}%にとどまりました（特別支援学校〔小・中学部〕は{FUTOUKOU_SUPPORT_CENTER_USAGE_R7.specialNeeds.percent}%）。この項目は今回新規の調査のため経年比較はできませんが、「居場所をつくる」段階から「実際に使われる居場所にする」段階へ課題が移りつつあることがうかがえます。
            </div>
            <NewsStatsChart
              stats={[
                { label: '設置率（R8・参考）', value: 64.4, unit: '%' },
                { label: '利用率（R7）', value: FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/kounaishienriyou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このグラフだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-13追加。「校内教育支援センター」（校内の居場所）や「教育支援
              センター（適応指導教室）」（学校外の相談・指導機関）とは別に、不登校の
              子ども向けに教育課程を柔軟にできる専用の「学校」そのものの設置数を見せる
              カード（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校の子のための「学校」は全国84校</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              授業時数の削減や教科の新設など教育課程を柔軟にできる「学びの多様化学校（いわゆる不登校特例校）」は、{FUTOUKOU_TAYOUKA_GAKKOU.asOf}時点で全国{FUTOUKOU_TAYOUKA_GAKKOU.total}校（公立{FUTOUKOU_TAYOUKA_GAKKOU.public}校・私立{FUTOUKOU_TAYOUKA_GAKKOU.private}校）。政府の将来目標{FUTOUKOU_TAYOUKA_GAKKOU.goalFuture}校の約{Math.round((FUTOUKOU_TAYOUKA_GAKKOU.total / FUTOUKOU_TAYOUKA_GAKKOU.goalFuture) * 100)}%にとどまり、設置予定がない県も{FUTOUKOU_TAYOUKA_GAKKOU.prefecturesWithNone}県あります。
            </div>
            <NewsStatsChart
              stats={[
                { label: '現在の設置数', value: FUTOUKOU_TAYOUKA_GAKKOU.total, unit: '校' },
                { label: '政府目標（将来的に）', value: FUTOUKOU_TAYOUKA_GAKKOU.goalFuture, unit: '校' },
              ]}
            />
            <Link href="/data/futoukou/tayouka" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-11-21追加。「校内教育支援センター」('kounaishien'カード)や「教育
              支援センター等での出席扱い率」('shussekiritsu'カード)とは別に、相談を
              担う「人」の配置状況（SC・SSWの配置実績）を見せるカード（出典・検証
              経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>SC・SSWの配置実績（{FUTOUKOU_SC_SSW_DEPLOYMENT.label}）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              スクールカウンセラー（SC）の配置実績は小学校{FUTOUKOU_SC_SSW_DEPLOYMENT.sc.elementary}%・中学校{FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh}%・高等学校{FUTOUKOU_SC_SSW_DEPLOYMENT.sc.highSchool}%。スクールソーシャルワーカー（SSW）は中学校区単位で{FUTOUKOU_SC_SSW_DEPLOYMENT.sswJuniorHighDistrictPercent}%でした。文部科学省の表現は「配置実績」であり、常勤・専任を意味するものではありません。
            </div>
            <NewsStatsChart
              stats={[
                { label: 'SC・小学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.elementary, unit: '%' },
                { label: 'SC・中学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh, unit: '%' },
                { label: 'SC・高等学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.highSchool, unit: '%' },
                { label: 'SSW・中学校区', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sswJuniorHighDistrictPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/scssw" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-27追加。'scssw'カード（配置率%）'scsswyosan'カード（配置予算）
              とは別に、SCが実際に受けている相談の「中身」の内訳を見せるカード
              （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>SCへの相談、最多は「不登校」（{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              スクールカウンセラー（SC）への相談内容の内訳（{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}、相談件数計{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.total.toLocaleString()}件）で最も多いのは「{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].label}」（{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].count.toLocaleString()}件・{FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].percent}%）でした。この件数には児童生徒本人だけでなく保護者や教職員からの相談も含まれ、対象校種の限定表記はありません。SCはいじめ・虐待・発達障害・ヤングケアラーなど幅広い相談にも対応しています。
            </div>
            <NewsStatsChart
              stats={[...FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories]
                .sort((a, b) => b.percent - a.percent)
                .slice(0, 5)
                .map((c) => ({ label: c.label, value: c.percent, unit: '%' }))}
            />
            <Link href="/data/futoukou/scsoudannaiyou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-16追加。相談を担う「人」の配置（'scssw'カード）とは別に、
              GIGAスクール構想の１人１台端末を使って心身の不調を早期に把握する
              ICT面の取組を見せるカード（出典・検証経緯はlib/data/futoukouStats.ts
              のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>1人1台端末で「心の健康観察」（{FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.label}）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              GIGAスクール構想の１人１台端末などを使って児童生徒の心身の状況を把握する取組を行っている学校は、{FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.label}時点で小学校{FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.elementaryPercent}%・中学校{FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent}%。日々の気分や体調の変化を端末で記録し、不調のサインを早期に見つける不登校の未然防止策の一つです。不登校児童生徒に限った統計ではなく、全児童生徒を対象とした取組の実施率です。
            </div>
            <NewsStatsChart
              stats={[
                { label: '小学校', value: FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.elementaryPercent, unit: '%' },
                { label: '中学校', value: FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent, unit: '%' },
              ]}
            />
            <Link href="/data/futoukou/kokorokansatsu" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-18追加。'scssw'カード（配置率%）とは別に、SC・SSWが実際に
              対応した件数の経年推移を見せるカード。特にSSWの「継続支援」対応件数の
              伸びが目立つ（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>SSWの「継続支援」対応件数、2年で33%増加</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              SSW（スクールソーシャルワーカー）が「継続して支援が必要な児童生徒」に対応した件数は、令和5年度の{FUTOUKOU_SC_SSW_CASES.ssw.r5.toLocaleString()}件から令和7年度（速報値）には{FUTOUKOU_SC_SSW_CASES.ssw.r7.toLocaleString()}件へ増加。同じ資料のSC（スクールカウンセラー）相談対応件数（{FUTOUKOU_SC_SSW_CASES.sc.r5.toLocaleString()}件→{FUTOUKOU_SC_SSW_CASES.sc.r7.toLocaleString()}件）より伸びが大きくなっています。不登校児童生徒に限った件数ではなく学校教育全体における対応件数で、令和7年度は速報値（未確定）です。
            </div>
            <NewsStatsChart
              stats={[
                { label: 'SSW(R5)', value: FUTOUKOU_SC_SSW_CASES.ssw.r5, unit: '件' },
                { label: 'SSW(R7)', value: FUTOUKOU_SC_SSW_CASES.ssw.r7, unit: '件' },
              ]}
            />
            <Link href="/data/futoukou/sswzouka" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2026-12-23追加。これまでのカードは「不登校そのもの」の数・要因・支援を
              扱うものが中心だったが、こちらはいじめ防止対策推進法上の「重大事態」の
              うち「長期欠席」に関するもの（第2号）がどれだけあるかを見せる、
              本ページでまだ扱っていない新しいテーマ（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>いじめの「重大事態」、6割超が長期欠席に関するもの（{FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              いじめ防止対策推進法上の「重大事態」（学校・教育委員会が調査義務を負う重いケース）は{FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}に{FUTOUKOU_IJIME_JUUDAIJITAI.r6.total.toLocaleString()}件（過去最多、前年度{FUTOUKOU_IJIME_JUUDAIJITAI.r5.total.toLocaleString()}件から+{FUTOUKOU_IJIME_JUUDAIJITAI.totalIncreasePercent}%）。このうち、いじめによって「相当の期間学校を欠席することを余儀なくされている疑い」があるとされたケース（第2号）は{FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2.toLocaleString()}件で、重大事態全体の{FUTOUKOU_IJIME_JUUDAIJITAI.type2SharePercent}%を占め、前年度（{FUTOUKOU_IJIME_JUUDAIJITAI.r5.type2.toLocaleString()}件）からも{FUTOUKOU_IJIME_JUUDAIJITAI.type2IncreaseCount}件増えました。学校基本調査上の「不登校」（年間30日以上の欠席等）とは定義・集計方法が異なる別の統計のため、直接比較はできません。
            </div>
            <NewsStatsChart
              stats={[
                { label: '重大事態 総数', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.total, unit: '件' },
                { label: '第1号（生命・心身・財産）', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.type1, unit: '件' },
                { label: '第2号（長期欠席）', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2, unit: '件' },
              ]}
            />
            <Link href="/data/futoukou/ijimejuudaijitai" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* 2027-01-02追加。'ijimejuudaijitai'カード（重大事態全体のうち第2号＝長期欠席
              に関するものが63.8%）の続き。今回は第1号（生命・心身・財産の被害）768件を
              被害の内容で4区分に分けた内訳を見せる（出典・検証経緯はlib/data/futoukouStats.ts
              のコメント参照）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>いじめ重大事態、被害の内訳は「精神的な被害」が6割超（{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.label}）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              いじめの「重大事態」のうち生命・心身・財産の被害が生じた疑いがあるケース（第1号、{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.total.toLocaleString()}件）を被害の内容で見ると、「{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].label}」が{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].count.toLocaleString()}件（{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].percent}%）で最も多く、次いで「{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[1].label}」{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[1].percent}%、「{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[0].label}」{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[0].percent}%、「{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[3].label}」{FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[3].percent}%と続きます。「精神」は被害の類型としての集計区分で、個別の診断名・症状の詳細を示すものではありません。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items.map((i) => ({ label: i.label, value: i.percent, unit: '%' }))}
            />
            <Link href="/data/futoukou/ijimejuudaijitaitaiyou" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：不登校対策予算は人数比に見合っているか（2026-11-10追加）。
              「こういうデータをどんどん出したい、1日1個くらい」との要望を受けて、
              文科省の調査データだけでなく予算・政策系の一次資料も使った新しいカードを
              追加した。元ネタはSNSで見かけた「予算は人数比の6分の1」という趣旨の投稿
              だが、計算根拠が確認できなかったため、学校基本調査・義務教育費国庫負担金・
              COCOLOプラン予算という一次資料だけを使ってどうする先生独自に試算し直した
              （詳細はlib/data/futoukouStats.tsのコメント参照）。 */}
          <div className="futoukou-section-heading">④ お金の話</div>

          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校対策予算は「人数比」に見合っている？（どうする先生による試算）</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              全国の小中学生{FUTOUKOU_BUDGET_ESTIMATE.totalStudents.toLocaleString()}人のうち、不登校児童生徒は{FUTOUKOU_BUDGET_ESTIMATE.futoukouCount.toLocaleString()}人（約{FUTOUKOU_BUDGET_ESTIMATE.futoukouSharePercent}%）。この割合で義務教育費国庫負担金（{FUTOUKOU_BUDGET_ESTIMATE.fiscalYear}予算案、1兆6,210億円）を按分すると約{FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku}億円になりますが、実際の不登校対策（COCOLOプラン）予算は{FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku}億円で、按分額の約{Math.round((FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku / FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku) * 100)}%にとどまります。
            </div>
            <NewsStatsChart
              stats={[
                { label: '人数比で按分した額（試算）', value: FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku, unit: '億円' },
                { label: '実際のCOCOLOプラン予算', value: FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※この按分計算は文部科学省の公式見解ではなく、どうする先生が一次資料をもとに独自に試算したものです。
            </div>
            <Link href="/data/futoukou/yosan" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：校内教育支援センター支援員の配置事業の予算推移（2026-11-18追加）。
              「校内の居場所」設置率（'kounaishien'カード）を支える支援員配置の予算が
              1年で2倍以上に増えていることを見せるカード（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「校内の居場所」の支援員予算、1年で2倍超に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              校内教育支援センターに支援員を配置する国の補助事業の予算は、{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.label}の{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku}億円から{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label}には{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku}億円まで増加。{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.label}の概算要求ではさらに{FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.budgetOku}億円が要求されています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku, unit: '億円' },
                { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku, unit: '億円' },
                { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/shienin" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：不登校対策（COCOLOプラン関連）予算全体の令和9年度要求・要望額
              （2026-12-07追加）。'yosan'・'shienin'とは別に、予算「総額」の年度比較を
              見せるカード（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。
              令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>不登校対策予算、来年度は125億円を要求</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              不登校対策（COCOLOプラン関連）予算の{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.label}・要望額は{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku}億円。{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.label}の{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku}億円から+{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increaseOku}億円（約{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increasePercent}%増）の要求で、同じ資料には「不登校児童生徒は、小・中・高で{FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.futoukouCountContextText}にのぼり、過去最多の状況」とも記載されています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.label, value: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku, unit: '億円' },
                { label: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.label, value: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/gaisanyousei" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：教育支援センターの「アウトリーチ支援体制強化」予算（2026-12-10追加）。
              不登校対策予算の内訳のうち、訪問型支援（アウトリーチ）にしぼったカード
              （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。
              令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「訪問支援」の予算、来年度は2.4倍の要求に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              学校や教育支援センターに自分からは来られない児童生徒・家庭を訪問して支援する「アウトリーチ支援体制の強化」の予算は、{FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.label}の{FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku}億円から{FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label}には{FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku}億円へ、{FUTOUKOU_BUDGET_OUTREACH_R9.increaseRatio}倍（約{FUTOUKOU_BUDGET_OUTREACH_R9.increasePercent}%増）の要求となっています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.label, value: FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku, unit: '億円' },
                { label: FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label, value: FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/autorichshien" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：不登校児童生徒の保護者等への相談支援体制強化予算（2026-12-14追加）。
              'gaisanyousei'・'autorichshien'と同じ資料内の別の個別事業で、保護者支援に
              しぼったカード（出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。
              令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「保護者への相談支援」予算、来年度は2.1億円に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              一人で悩みを抱え込まないよう保護者を支援する「相談支援体制強化」の予算は、{FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label}の{FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku}億円から{FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label}には{FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku}億円へ、約{FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.increasePercent}%増の要求となっています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label, value: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku, unit: '億円' },
                { label: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label, value: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/hogoshasodan" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：不登校児童生徒を含めたキャリア教育の推進【新規】予算（2026-12-15追加）。
              'gaisanyousei'・'autorichshien'・'hogoshasodan'と同じ資料内の別の個別事業で、
              前年度実績のない完全新規事業にしぼったカード（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>来年度、新規で「不登校の子のキャリア教育」に1億円要求</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              令和9年度概算要求には、前年度までの実績がない新規事業「不登校児童生徒を含めたキャリア教育の推進」が盛り込まれ、{FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.budgetOku}億円が計上されています。同じ「教育支援センターの機能強化」のくくりでは、アウトリーチ支援体制の強化（{FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms[1].budgetOku}億円）・保護者への相談支援体制強化（{FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms[2].budgetOku}億円）と並ぶ事業として要求されています。
            </div>
            <NewsStatsChart
              stats={FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms.map((p) => ({
                label: p.label,
                value: p.budgetOku,
                unit: '億円',
              }))}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/kyaria" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：「SC・SSWの配置」予算（令和9年度概算要求）（2026-12-22追加）。
              'gaisanyousei'・'autorichshien'・'hogoshasodan'・'kyaria'と同じ資料内の
              別の個別事業。配置の"実績"を見せる'scssw'カードとは別物（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>SC・SSW配置の予算は95億円、伸びは全体より緩やか</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              スクールカウンセラー（SC）・スクールソーシャルワーカー（SSW）による「課題に応じた支援」の予算は、{FUTOUKOU_BUDGET_SCSSW_R9.priorYear.label}の{FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku}億円から、{FUTOUKOU_BUDGET_SCSSW_R9.requestYear.label}には{FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku}億円（+{FUTOUKOU_BUDGET_SCSSW_R9.increasePercent}%）が要求されています。COCOLOプラン関連予算全体の増加率（+{FUTOUKOU_BUDGET_SCSSW_R9.totalProgramIncreasePercent}%）と比べると、伸びは緩やかです。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_BUDGET_SCSSW_R9.priorYear.label, value: FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku, unit: '億円' },
                { label: FUTOUKOU_BUDGET_SCSSW_R9.requestYear.label, value: FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/scsswyosan" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ④ お金の話：「幼保小接続による不登校・いじめ対策等に関する調査研究事業」予算
              （令和9年度概算要求）（2026-12-25追加）。'gaisanyousei'等と同じ資料内の
              別の個別事業で、不登校になった後の支援ではなく、小学校入学前後の移行期に
              不登校・いじめを防ぐ調査研究にしぼったカード（出典・検証経緯は
              lib/data/futoukouStats.tsのコメント参照）。令和9年度分は概算要求（未確定）。 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>「幼保小接続」の不登校・いじめ対策研究、来年度は0.5億円に</div>
            <div className="qtext" style={{ fontSize: 13 }}>
              幼稚園・保育所等から小学校への移行（「幼保小接続」）の段階で不登校・いじめを防ぐための調査研究事業の予算は、{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.label}の{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku}億円から{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label}には{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku}億円へ、約{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increaseRatio}倍（約{FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increasePercent}%増）の要求となっています。
            </div>
            <NewsStatsChart
              stats={[
                { label: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.label, value: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku, unit: '億円' },
                { label: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label, value: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku, unit: '億円' },
              ]}
            />
            <div className="muted" style={{ fontSize: 11 }}>
              ※令和9年度分は概算要求額であり、確定額ではありません（今後変動する可能性があります）。
            </div>
            <Link href="/data/futoukou/setsuzoku" style={{ fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
              このデータだけをシェアする →
            </Link>
          </div>

          {/* ページ全体（まとめ）をシェアするボタン（app/news/[id]/page.tsxと同じ仕組み）。
              各セクション内の「このグラフだけをシェアする →」は、1つの数字・グラフだけを
              主役にした個別ページ（/data/futoukou/[slug]）へのリンク（2026-11-08追加、
              「それぞれのページを作ってシェアするときは一つのグラフや数字のインパクトで
              拡散を狙いたい」との要望を受けて）。こちらはまとめ全体をシェアしたい場合用。 */}
          <a
            className="share-btn"
            style={{ width: '100%' }}
            href={`https://twitter.com/intent/tweet?${new URLSearchParams({
              text: `不登校児童生徒数は過去最多の${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人。新規不登校は2年連続で減少。文部科学省の最新データをまとめました。`,
              url,
              hashtags: '不登校,どうする先生',
            })}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="share-btn-icon">𝕏</span>
            まとめ全体をシェア
          </a>

          {/* 相談・学校検索への誘導 */}
          <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
            <div className="answer-label" style={{ fontSize: 14 }}>
              データだけでなく、うちの子の場合はどうなんだろう……と思ったら
            </div>
            <div className="qtext">登録不要・匿名で、AIと専門家・経験者に相談できます。</div>
            <Link href="/ask" className="btn-primary sidebar-ask-btn-pink" style={{ textDecoration: 'none', width: '100%' }}>
              相談してみる →
            </Link>
            <Link href="/gakko/shindan" className="btn-secondary" style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}>
              学校・学びの場を条件から探す →
            </Link>
          </div>

          <a href={FUTOUKOU_SOURCE.url} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ fontSize: 13 }}>
            出典：{FUTOUKOU_SOURCE.name}（{FUTOUKOU_SOURCE.publishedAt}） ›
          </a>

          <Link href="/" className="backlink">← ホームに戻る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
