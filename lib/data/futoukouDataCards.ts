// 「データで見る不登校」の個別シェア用ページ（/data/futoukou/[slug]）が使うカード定義。
// 2026-11-08追加：「それぞれのページを作ってシェアするときは一つのグラフや数字の
// インパクトで拡散を狙いたい」との要望を受けて追加。
//
// 考え方：/data/futoukou（全体まとめページ）は全部のグラフをまとめて見せる
// 「読み物」としての役割、こちらの個別ページ（/data/futoukou/[slug]）は
// 「1つの数字・1つのグラフだけ」を主役にした、Xシェア専用のページという役割分担。
// 見た目・構成はapp/news/[id]/page.tsx（個別記事＝インパクト数字1つを主役にする
// ページ）と同じ考え方を踏襲する。
//
// データ自体はlib/data/futoukouStats.tsの値をそのまま使う（数値の二重管理を避ける）。
import {
  FUTOUKOU_YEARLY_TREND,
  FUTOUKOU_LATEST,
  FUTOUKOU_BY_GRADE,
  FUTOUKOU_BY_PREFECTURE,
  FUTOUKOU_NATIONAL_AVG_PER_1000,
  FUTOUKOU_FACTORS,
  FUTOUKOU_HIGH_SCHOOL_TREND,
  FUTOUKOU_CONTINUATION_RATE,
  FUTOUKOU_BUDGET_ESTIMATE,
  FUTOUKOU_NO_SUPPORT_TREND,
  FUTOUKOU_ABSENCE_OVER_90DAYS,
  FUTOUKOU_HIGH_SCHOOL_OUTCOME,
  FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE,
  FUTOUKOU_TAYOUKA_GAKKOU,
  FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT,
  FUTOUKOU_ABSENCE_START_TIMING,
  FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT,
  FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET,
  FUTOUKOU_SC_SSW_DEPLOYMENT,
  FUTOUKOU_LEARNING_OUTCOME_REFLECTED,
  FUTOUKOU_ABSENCE_START_GRADE,
  FUTOUKOU_SUPPORT_NEEDS,
  FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE,
  FUTOUKOU_LATEST_R7,
  FUTOUKOU_NEW_FUTOUKOU_TREND,
  FUTOUKOU_CONTINUATION_RATE_COMBINED,
  FUTOUKOU_CONSULTATION_STATUS_R7,
  FUTOUKOU_NATIONAL_AVG_PER_1000_R7,
  FUTOUKOU_SUPPORT_CENTER_SCALE,
  FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON,
  FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON,
  FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND,
  FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE,
  FUTOUKOU_TSUSHINSEI_ENTRANTS,
  FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT,
  FUTOUKOU_CONSULT_DESTINATIONS,
  FUTOUKOU_BUDGET_REQUEST_R9_TOTAL,
  FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6,
  FUTOUKOU_FREESCHOOL_SURVEY,
  FUTOUKOU_BUDGET_OUTREACH_R9,
  FUTOUKOU_ELEMENTARY_SHARE_TREND,
  FUTOUKOU_BUDGET_PARENT_SUPPORT_R9,
  FUTOUKOU_BUDGET_CAREER_EDUCATION_R9,
  FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND,
  FUTOUKOU_SC_SSW_CASES,
  FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8,
  FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND,
  FUTOUKOU_FACTORS_R7_TOP5,
  FUTOUKOU_BUDGET_SCSSW_R9,
  FUTOUKOU_IJIME_JUUDAIJITAI,
  FUTOUKOU_ABSENCE_OVER_90DAYS_R7,
  FUTOUKOU_BUDGET_EARLY_TRANSITION_R9,
  FUTOUKOU_SUPPORT_CENTER_USAGE_R7,
  FUTOUKOU_SC_SOUDAN_NAIYOU_R6,
  FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7,
  FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7,
  FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6,
  FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN,
} from './futoukouStats';

export type FutoukouChartStat = { label: string; value: number; unit: string };

// カードを🆕扱いする期間（日数）。この日数以内に追加されたカードは、
// タイル一覧（FutoukouSummaryGrid）で🆕バッジ付きで先頭に表示される。
// 2026-11-10追加：「新しく追加されたものは🆕で、トップに出したい」との要望を受けて。
export const FUTOUKOU_NEW_BADGE_DAYS = 3;

export type FutoukouDataCard = {
  slug: string;
  // このカードを追加した日（YYYY-MM-DD）。新着順ソート・🆕バッジの判定に使う。
  addedAt: string;
  // 一覧(/data/futoukou)・OGP画像で使う短いタイトル
  title: string;
  // ページ本文・OGP画像で主役にする大きな数字
  headlineValue: string;
  // その数字の説明
  headlineLabel: string;
  // 本文に出す1〜2文の補足説明
  description: string;
  // Xシェア時のツイート文
  tweetText: string;
  chart:
    | { type: 'trend'; data: { label: string; value: number }[]; unit: string }
    | { type: 'bars'; stats: FutoukouChartStat[]; caption?: string }
    | { type: 'ranking'; items: { label: string; value: number; unit: string }[] };
};

export const FUTOUKOU_DATA_CARDS: FutoukouDataCard[] = [
  {
    slug: 'total',
    addedAt: '2026-11-08',
    title: '不登校児童生徒数は過去最多',
    headlineValue: `${FUTOUKOU_LATEST.total.toLocaleString()}人`,
    headlineLabel: `小・中学校の不登校児童生徒数（${FUTOUKOU_LATEST.label}）— 過去最多、12年連続で増加`,
    description: `平成26年度の122,897人から、${FUTOUKOU_LATEST.label}には${FUTOUKOU_LATEST.total.toLocaleString()}人へ。12年連続で増加していますが、増加率そのものは${FUTOUKOU_LATEST.prevIncreaseRateTotal}%（前年度）から${FUTOUKOU_LATEST.increaseRateTotal}%（${FUTOUKOU_LATEST.label}）に低下しています。`,
    tweetText: `不登校児童生徒数は過去最多の${FUTOUKOU_LATEST.total.toLocaleString()}人。12年連続で増加しています。`,
    chart: {
      type: 'trend',
      unit: '人',
      data: FUTOUKOU_YEARLY_TREND.map((d) => ({ label: d.year, value: d.total })),
    },
  },
  {
    slug: 'shinki',
    addedAt: '2026-11-08',
    title: '新規の不登校は9年ぶりに減少',
    headlineValue: `${FUTOUKOU_LATEST.newTotal.toLocaleString()}人`,
    headlineLabel: `新規不登校児童生徒数（${FUTOUKOU_LATEST.label}）— 9年ぶりの減少`,
    description:
      '不登校児童生徒数全体は過去最多を更新していますが、新たに不登校になった児童生徒数（新規不登校児童生徒数）は9年ぶりに減少しました。「増え続けている」わけではない変化が起きています。',
    tweetText: `不登校児童生徒数は過去最多。でも新しく不登校になった子どもの数（新規不登校児童生徒数）は9年ぶりに減少しています。`,
    chart: {
      type: 'bars',
      stats: [
        { label: '新規（前年度）', value: FUTOUKOU_LATEST.prevNewTotal, unit: '人' },
        { label: `新規（${FUTOUKOU_LATEST.label}）`, value: FUTOUKOU_LATEST.newTotal, unit: '人' },
      ],
    },
  },
  {
    slug: 'gakunen',
    addedAt: '2026-11-08',
    title: '学年別で見ると中学2年生が最多',
    headlineValue: `${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r6 > m.r6 ? g : m)).r6.toLocaleString()}人`,
    headlineLabel: `学年別で最も多いのは${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r6 > m.r6 ? g : m)).grade}（${FUTOUKOU_LATEST.label}）`,
    description: '学年が上がるほど不登校児童生徒数は多くなる傾向があり、小学6年生から中学1年生にかけて大きく増えます。',
    tweetText: '不登校児童生徒数を学年別に見ると、小6→中1で大きく増え、中学2年生が最多でした。',
    chart: {
      type: 'bars',
      caption: '学年が上がるほど多くなる傾向。小6→中1で大きく増えています。',
      stats: FUTOUKOU_BY_GRADE.map((g) => ({ label: g.grade, value: g.r6, unit: '人' })),
    },
  },
  {
    slug: 'todouhuken',
    addedAt: '2026-11-08',
    title: '都道府県別ランキング',
    headlineValue: `${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000 - a.per1000)[0].per1000}人`,
    headlineLabel: `1,000人当たりの不登校児童生徒数が最も多いのは${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000 - a.per1000)[0].prefecture}（全国平均${FUTOUKOU_NATIONAL_AVG_PER_1000}人）`,
    description: `全国平均は${FUTOUKOU_NATIONAL_AVG_PER_1000}人／1,000人です。都道府県ごとの差が見えます。`,
    tweetText: `不登校児童生徒数、1,000人当たりで最も多いのは${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000 - a.per1000)[0].prefecture}（全国平均${FUTOUKOU_NATIONAL_AVG_PER_1000}人）。都道府県ランキングをまとめました。`,
    chart: {
      type: 'ranking',
      items: [...FUTOUKOU_BY_PREFECTURE]
        .sort((a, b) => b.per1000 - a.per1000)
        .map((p) => ({ label: p.prefecture, value: p.per1000, unit: '人' })),
    },
  },
  {
    slug: 'youin',
    addedAt: '2026-11-08',
    title: '不登校の要因、最多は「やる気が出ない等」',
    headlineValue: `${FUTOUKOU_FACTORS[0].total.toLocaleString()}件`,
    headlineLabel: `不登校について学校が把握した事実で最も多いのは「${FUTOUKOU_FACTORS[0].label}」`,
    description: `「いじめ被害の情報や相談」は${FUTOUKOU_FACTORS[FUTOUKOU_FACTORS.length - 1].total.toLocaleString()}件で最も少なく、不登校の要因は一般的なイメージより幅広いことがわかります（1人に複数の項目が該当する場合があるため、合計は不登校児童生徒数とは一致しません）。`,
    tweetText: `不登校の要因で最も多いのは「${FUTOUKOU_FACTORS[0].label}」（${FUTOUKOU_FACTORS[0].total.toLocaleString()}件）。「いじめ」は最も少ない結果でした。`,
    chart: {
      type: 'bars',
      stats: FUTOUKOU_FACTORS.map((f) => ({ label: f.label, value: f.total, unit: '件' })),
    },
  },
  {
    // 2026-12-21追加。上の'youin'カードはR6年度調査だったが、こちらは最新の令和7年度
    // 調査における同じ設問（学校が把握した事実、上位5項目）。ランキング自体は1位
    // 「やる気が出ない等」のまま変わらなかったが、件数の伸び方には差があり、2位の
    // 「生活リズムの不調」が前年度より4.5%増（トップ5の中で最も伸びが大きい）だった
    // 一方、1位はほぼ横ばい（106,436件→106,413件）だったという変化を見せる
    // （出典・検証経緯はlib/data/futoukouStats.tsのコメント参照）。
    slug: 'r7youin',
    addedAt: '2026-12-21',
    title: '学校が把握した事実、最新版は「生活リズムの不調」が伸びる',
    headlineValue: '+4.5%',
    headlineLabel: `令和7年度調査でも学校が把握した事実の1位は「${FUTOUKOU_FACTORS_R7_TOP5[0].label}」のままだが、2位「${FUTOUKOU_FACTORS_R7_TOP5[1].label}」の件数は前年度より4.5%増え、トップ5の中で最も伸びが大きかった`,
    description: `令和7年度調査（小・中学校合計）でも学校が把握した事実の1位は「${FUTOUKOU_FACTORS_R7_TOP5[0].label}」（${FUTOUKOU_FACTORS_R7_TOP5[0].total.toLocaleString()}件・${FUTOUKOU_FACTORS_R7_TOP5[0].percent}%）で変わりませんでしたが、件数はほぼ横ばい（前年度${FUTOUKOU_FACTORS_R7_TOP5[0].prevYearTotal.toLocaleString()}件）でした。一方、2位の「${FUTOUKOU_FACTORS_R7_TOP5[1].label}」は${FUTOUKOU_FACTORS_R7_TOP5[1].prevYearTotal.toLocaleString()}件→${FUTOUKOU_FACTORS_R7_TOP5[1].total.toLocaleString()}件（${FUTOUKOU_FACTORS_R7_TOP5[1].percent}%）と、前年度より約4.5%増え、トップ5の中で最も伸びが大きい項目でした（不登校児童生徒数全体の伸びは約1.1%）。1人に複数の項目が該当する場合があるため、件数の合計は不登校児童生徒数とは一致しません。`,
    tweetText: `不登校について学校が把握した事実、令和7年度調査でも1位は「${FUTOUKOU_FACTORS_R7_TOP5[0].label}」（${FUTOUKOU_FACTORS_R7_TOP5[0].percent}%）。ただし2位「${FUTOUKOU_FACTORS_R7_TOP5[1].label}」は前年度より約4.5%増え、トップ5で最も伸びていました。`,
    chart: {
      type: 'bars',
      caption: '令和7年度調査、学校が把握した事実トップ5（件数）。',
      stats: FUTOUKOU_FACTORS_R7_TOP5.map((f) => ({ label: f.label, value: f.total, unit: '件' })),
    },
  },
  {
    // 2026-12-05追加。上の'youin'カードは学校（教員）側が把握した不登校の要因（R6年度
    // 調査、最多は「やる気が出ない等」）だったが、こちらは18〜59歳の不登校経験者本人への
    // 回顧調査（sodannashi・jiki等と同じ調査）から、本人が振り返って答えた「休みはじめた
    // きっかけ」。学校側の認識と本人の実感のズレを見せる（出典・検証経緯はfutoukouStats.ts
    // のコメント参照）。
    slug: 'kikkake',
    addedAt: '2026-12-05',
    title: '不登校のきっかけ、学校の見方と本人の実感にズレ',
    headlineValue: `${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].percent}%`,
    headlineLabel: `不登校経験者（18〜59歳）が答えた「休みはじめたきっかけ」で最多は「${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].label}」（インターネット調査、複数回答）`,
    description: `学校が把握した不登校の要因（学校が把握した事実カード参照）では「学校生活に対してやる気が出なかった」が最多でしたが、本人（18〜59歳の不登校経験者、インターネット調査n=${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.n.toLocaleString()}）に当時を振り返ってもらうと「${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].label}」が${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].percent}%で最多でした（複数回答のため合計は100%になりません）。支援団体等の協力を得たオンライン調査（n=${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.n}）では「${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.top5[0].label}」が${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.online.top5[0].percent}%で最多となり、調査対象によっても見え方が変わります。学校側の統計とは調査方法・対象年代が異なるため、数値を直接比較するものではありません。`,
    tweetText: `不登校の「きっかけ」、学校側の統計では「やる気が出ない等」が最多。でも本人（18〜59歳の経験者）に聞くと「${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].label}」が${FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5[0].percent}%で最多でした。`,
    chart: {
      type: 'bars',
      caption: `不登校経験者（18〜59歳）が答えた「休みはじめたきっかけ」上位5つ（インターネット調査、複数回答）。`,
      stats: FUTOUKOU_ABSENCE_TRIGGER_SELF_REPORT.internet.top5.map((t) => ({
        label: t.label,
        value: t.percent,
        unit: '%',
      })),
    },
  },
  {
    slug: 'shusseki',
    addedAt: '2026-11-08',
    title: '学校以外の学びも「出席」扱いに',
    headlineValue: `${FUTOUKOU_LATEST.attendanceCountedOutsideSchool.toLocaleString()}人`,
    headlineLabel: '学校外の機関等での相談・指導を「出席扱い」とされた児童生徒数',
    description: `自宅でのICT等を活用した学習を出席扱いとされた児童生徒は${FUTOUKOU_LATEST.attendanceCountedIctHome.toLocaleString()}人（前年度${FUTOUKOU_LATEST.prevAttendanceCountedIctHome.toLocaleString()}人）で、どちらも前年度より増えています。`,
    tweetText: `学校外の機関で学び「出席扱い」になった児童生徒は${FUTOUKOU_LATEST.attendanceCountedOutsideSchool.toLocaleString()}人。学校以外の選択肢も広がっています。`,
    chart: {
      type: 'bars',
      stats: [
        { label: '学校外の機関（前年度）', value: FUTOUKOU_LATEST.prevAttendanceCountedOutsideSchool, unit: '人' },
        { label: '学校外の機関（今年度）', value: FUTOUKOU_LATEST.attendanceCountedOutsideSchool, unit: '人' },
        { label: '自宅ICT学習（前年度）', value: FUTOUKOU_LATEST.prevAttendanceCountedIctHome, unit: '人' },
        { label: '自宅ICT学習（今年度）', value: FUTOUKOU_LATEST.attendanceCountedIctHome, unit: '人' },
      ],
    },
  },
  {
    // 2026-11-08追加（「今の調査でまだ使ってないデータを追加」との要望を受けて）。
    // 小・中学校は一貫して増加している一方、高校は増減を繰り返している点が
    // 小・中学校の推移（'total'カード）との対比になる。
    slug: 'koukou',
    addedAt: '2026-11-08',
    title: '高校生の不登校は増減を繰り返している',
    headlineValue: `${FUTOUKOU_HIGH_SCHOOL_TREND[FUTOUKOU_HIGH_SCHOOL_TREND.length - 1].value.toLocaleString()}人`,
    headlineLabel: `高等学校の不登校生徒数（${FUTOUKOU_LATEST.label}）`,
    description:
      '小・中学校の不登校児童生徒数が12年連続で増加しているのに対し、高校生の不登校生徒数は増減を繰り返しています。令和2年度に43,051人まで減った後、令和5年度には68,770人まで急増し、令和6年度はわずかに減少しました。',
    tweetText: `小・中学校の不登校は12年連続で増加。一方、高校生の不登校生徒数（${FUTOUKOU_HIGH_SCHOOL_TREND[FUTOUKOU_HIGH_SCHOOL_TREND.length - 1].value.toLocaleString()}人）は増減を繰り返しています。`,
    chart: {
      type: 'trend',
      unit: '人',
      data: FUTOUKOU_HIGH_SCHOOL_TREND.map((d) => ({ label: d.year, value: d.value })),
    },
  },
  {
    // 2026-11-08追加（同上）。「新規は9年ぶり減少」カードと合わせ、「前年度も不登校
    // だった子の割合（継続率）」もR5から低下したことを見せる。学校に戻る・別の
    // 学びの場につながるなど、不登校から抜けるケースが増えている可能性を示す数字。
    slug: 'keizoku',
    addedAt: '2026-11-08',
    title: '不登校が「続く」割合も下がった',
    headlineValue: `${FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1].juniorHigh}%`,
    headlineLabel: `中学校の不登校継続率（${FUTOUKOU_LATEST.label}、前年度も不登校だった生徒の割合）`,
    description: `小学校の継続率は${FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1].elementary}%（前年度${FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 2].elementary}%）、中学校は${FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1].juniorHigh}%（前年度${FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 2].juniorHigh}%）で、どちらも前年度より低下しました。不登校の「新規」が減っただけでなく、「続く」割合自体も下がっています。`,
    tweetText: `不登校の「継続率」（前年度も不登校だった割合）は中学校77.1%・小学校71.7%で、どちらも前年度より低下。新規の減少だけでなく、継続率も下がっています。`,
    chart: {
      type: 'bars',
      stats: [
        { label: '小学校（前年度）', value: FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 2].elementary, unit: '%' },
        { label: '小学校（今年度）', value: FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1].elementary, unit: '%' },
        { label: '中学校（前年度）', value: FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 2].juniorHigh, unit: '%' },
        { label: '中学校（今年度）', value: FUTOUKOU_CONTINUATION_RATE[FUTOUKOU_CONTINUATION_RATE.length - 1].juniorHigh, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-10追加。SNSで見かけた「不登校対策予算は人数比の6分の1しかない」との
    // 投稿がきっかけだが、元記事の按分根拠が確認できなかったため、一次資料（学校基本
    // 調査の児童生徒数、義務教育費国庫負担金、COCOLOプラン予算）だけを使って
    // どうする先生独自に試算し直した数字（詳細はfutoukouStats.tsのコメント参照）。
    slug: 'yosan',
    addedAt: '2026-11-10',
    title: '不登校対策予算は「人数比」に見合っている？',
    headlineValue: `約${Math.round(FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku / FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku * 100)}%`,
    headlineLabel: `不登校対策予算は、人数比で按分した額（試算）の約${Math.round(FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku / FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku * 100)}%（どうする先生による独自試算）`,
    description: `全国の小中学生${FUTOUKOU_BUDGET_ESTIMATE.totalStudents.toLocaleString()}人のうち、不登校児童生徒は${FUTOUKOU_BUDGET_ESTIMATE.futoukouCount.toLocaleString()}人（約${FUTOUKOU_BUDGET_ESTIMATE.futoukouSharePercent}%）。この割合で義務教育費国庫負担金（${FUTOUKOU_BUDGET_ESTIMATE.fiscalYear}予算案、1兆6,210億円）を按分すると約${FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku}億円になりますが、実際の不登校対策（COCOLOプラン）予算は${FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku}億円でした。`,
    tweetText: `不登校の小中学生は全体の約${FUTOUKOU_BUDGET_ESTIMATE.futoukouSharePercent}%。この割合で教育予算を按分すると約${FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku}億円のはずですが、実際の不登校対策予算は${FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku}億円（どうする先生による試算）。`,
    chart: {
      type: 'bars',
      caption: '人数比で按分した額（試算）と、実際のCOCOLOプラン予算の比較。',
      stats: [
        { label: '人数比で按分した額（試算）', value: FUTOUKOU_BUDGET_ESTIMATE.proportionalBudgetOku, unit: '億円' },
        { label: '実際のCOCOLOプラン予算', value: FUTOUKOU_BUDGET_ESTIMATE.actualCocoloBudgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-11-09追加。「学校以外の学びも出席扱いに」('shusseki'カード)の裏側として、
    // 学校内外のどこからも専門的な相談・指導等を受けていない不登校児童生徒の数・割合が
    // R1からR6まで一貫して増え続けていることを見せるカード（出典・検証経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'mushien',
    addedAt: '2026-11-09',
    title: '相談も指導も受けていない子が増えている',
    headlineValue: `${FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1].receivedNonePercent}%`,
    headlineLabel: `学校内外のどこからも専門的な相談・指導等を受けていない不登校児童生徒の割合（${FUTOUKOU_LATEST.label}、${FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1].receivedNone.toLocaleString()}人）`,
    description: `不登校児童生徒のうち、学校内外のどこからも専門的な相談・指導等を受けていない人の割合は、令和元年度の29.6%から${FUTOUKOU_LATEST.label}には${FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1].receivedNonePercent}%まで上昇しました。不登校児童生徒数の増加だけでなく、支援につながれていない子どもの割合自体も増えています。`,
    tweetText: `不登校の子どものうち、学校内外のどこからも相談・指導を受けていない割合は${FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1].receivedNonePercent}%（${FUTOUKOU_NO_SUPPORT_TREND[FUTOUKOU_NO_SUPPORT_TREND.length - 1].receivedNone.toLocaleString()}人）。令和元年度の29.6%から上昇し続けています。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: FUTOUKOU_NO_SUPPORT_TREND.map((d) => ({ label: d.year, value: d.receivedNonePercent })),
    },
  },
  {
    // 2026-11-09追加（2回目）。不登校児童生徒のうち欠席日数90日以上（ほぼ全く学校に
    // 通えていない状態）の割合が、R1〜R6にかけて55%前後で高止まりしていることを見せる
    // カード（出典・検証経緯はfutoukouStats.tsのコメント参照）。「新規は9年ぶり減少」
    // 「継続率も下がった」という好転ぎみの数字が並ぶ①グループの中で、「それでも長期化の
    // 深刻さ自体はほとんど変わっていない」という対比を示す。
    slug: 'chouki',
    addedAt: '2026-11-09',
    title: '欠席90日以上の割合は55%前後で高止まり',
    headlineValue: `${FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 1].percent}%`,
    headlineLabel: `不登校児童生徒のうち欠席日数90日以上の者の割合（${FUTOUKOU_LATEST.label}、前年度${FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 2].percent}%）`,
    description: `不登校児童生徒数全体は増え続けていますが、そのうち欠席日数90日以上（ほぼ通えていない状態）の割合は、令和元年度の55.6%から${FUTOUKOU_LATEST.label}の${FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 1].percent}%まで、6年間ずっと55%前後で変わっていません。人数は増えても、「長期化の深刻さの比率」自体は改善していないことがわかります。`,
    tweetText: `不登校児童生徒のうち欠席日数90日以上の割合は${FUTOUKOU_ABSENCE_OVER_90DAYS[FUTOUKOU_ABSENCE_OVER_90DAYS.length - 1].percent}%。令和元年度から6年間、ずっと55%前後で高止まりしています。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: FUTOUKOU_ABSENCE_OVER_90DAYS.map((d) => ({ label: d.year, value: d.percent })),
    },
  },
  {
    // 2026-11-11追加。「高校生の不登校は増減を繰り返している」('koukou'カード)の
    // 「その後」を見せるカード。不登校の高校生のうち中途退学・原級留置になった人の
    // 割合を合計すると約2割に達することを示す（出典・検証経緯はfutoukouStats.tsの
    // コメント参照）。
    slug: 'chutai',
    addedAt: '2026-11-11',
    title: '不登校の高校生、5人に1人が中退・留年',
    headlineValue: `約${Math.round((FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout + FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack) / FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou * 100)}%`,
    headlineLabel: `不登校の高校生のうち中途退学・原級留置（留年）になった生徒の合計割合（${FUTOUKOU_HIGH_SCHOOL_OUTCOME.label}）`,
    description: `${FUTOUKOU_HIGH_SCHOOL_OUTCOME.label}の不登校生徒${FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou.toLocaleString()}人のうち、中途退学に至った生徒は${FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout.toLocaleString()}人（${FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropoutPercent}%）、原級留置（留年）になった生徒は${FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack.toLocaleString()}人（${FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBackPercent}%）。合わせると約${Math.round((FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout + FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack) / FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou * 100)}%が、同級生と同じ形で高校生活を続けられていません（小・中学校の不登校には在籍・卒業の制度上、中途退学や原級留置という概念がないため、高校特有の数字です）。`,
    tweetText: `不登校の高校生のうち、中途退学が${FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropoutPercent}%、原級留置（留年）が${FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBackPercent}%。合わせて約${Math.round((FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropout + FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBack) / FUTOUKOU_HIGH_SCHOOL_OUTCOME.totalFutoukou * 100)}%、5人に1人が同級生と同じ形で高校生活を続けられていません。`,
    chart: {
      type: 'bars',
      caption: '不登校の高校生のうち、中途退学・原級留置（留年）になった生徒の割合。',
      stats: [
        { label: '中途退学', value: FUTOUKOU_HIGH_SCHOOL_OUTCOME.dropoutPercent, unit: '%' },
        { label: '原級留置（留年）', value: FUTOUKOU_HIGH_SCHOOL_OUTCOME.heldBackPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-11追加（2回目）。「学校以外の学びも『出席扱い』に」('shusseki'カード)は
    // 学校外の機関（教育委員会所管の機関・児童相談所等・保健所・病院等も含む）を合算
    // した数字だったが、そのうち主な2機関（教育支援センターとフリースクール等の
    // 民間団体・民間施設）を個別に取り出すと、相談・指導を受けた人のうち実際に
    // 「出席扱い」とされる割合に大きな差があることを見せるカード（出典・検証経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'shussekiritsu',
    addedAt: '2026-11-11',
    title: '「出席扱い」になる割合、機関によって差',
    headlineValue: `${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent}%`,
    headlineLabel: `教育支援センター利用者が「指導要録上出席扱い」とされる割合（${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.label}、民間団体・フリースクール等は${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent}%）`,
    description: `${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.label}、教育支援センター（適応指導教室）で相談・指導を受けた不登校児童生徒は${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.receivedCount.toLocaleString()}人（不登校児童生徒数の${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.receivedPercent}%）で、このうち${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent}%が「指導要録上出席扱い」とされました。一方、民間団体・民間施設（フリースクール等）で相談・指導を受けた${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.receivedCount.toLocaleString()}人（同${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.receivedPercent}%）のうち出席扱いとされたのは${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent}%でした。同じ「学校外で相談・指導を受けた」でも、機関によって出席扱いになる割合には差があります。`,
    tweetText: `不登校の子が学校外で相談・指導を受けたとき「出席扱い」になる割合は、教育支援センターで${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent}%、フリースクール等の民間団体で${FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent}%。利用する機関によって差があります。`,
    chart: {
      type: 'bars',
      caption: '学校外で相談・指導を受けた人のうち「指導要録上出席扱い」とされた人の割合。',
      stats: [
        { label: '教育支援センター', value: FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.kyouikuShienCenter.attendanceCountedPercent, unit: '%' },
        { label: '民間団体・フリースクール等', value: FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE.minkanDantai.attendanceCountedPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-12追加。学校外に設置される「教育支援センター（適応指導教室）」
    // （'shussekiritsu'カード）とは別に、各学校の中に設ける「校内教育支援センター」
    // （不登校（傾向）の児童生徒が落ち着いて過ごせる校内の居場所）の設置率が、
    // 1年で12.6ポイント上昇したことを見せるカード（出典・検証経緯はfutoukouStats.ts
    // のコメント参照）。
    slug: 'kounaishien',
    addedAt: '2026-11-12',
    title: '「校内の居場所」設置率、1年で12.6ポイント増',
    headlineValue: `${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent}%`,
    headlineLabel: `公立小中学校の「校内教育支援センター」設置率（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.label}、前年度比+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.nationalPercent).toFixed(1)}ポイント）`,
    description: `不登校（傾向）の児童生徒が校内で落ち着いて過ごせる場所「校内教育支援センター」を設置している公立小中学校は、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.label}の${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.nationalPercent}%（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.schools.toLocaleString()}校）から、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.label}には${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent}%（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.schools.toLocaleString()}校）まで上昇しました。中学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.juniorHighPercent}%）の方が小学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.elementaryPercent}%）より設置が進んでいます。学校外の「教育支援センター（適応指導教室）」とは別の、校内に設ける居場所の数字です。`,
    tweetText: `不登校の子が校内で落ち着いて過ごせる「校内教育支援センター」の設置率は58.7%。1年前の46.1%から12.6ポイント上昇しました（中学校77.5%・小学校49.1%）。`,
    chart: {
      type: 'bars',
      caption: '公立小中学校における「校内教育支援センター」設置率の変化。',
      stats: [
        { label: `全国（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.nationalPercent, unit: '%' },
        { label: `全国（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.nationalPercent, unit: '%' },
        { label: `小学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.elementaryPercent, unit: '%' },
        { label: `小学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.elementaryPercent, unit: '%' },
        { label: `中学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r6.juniorHighPercent, unit: '%' },
        { label: `中学校（${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.year}）`, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE.r7.juniorHighPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-13追加。「校内教育支援センター」（'kounaishien'カード）や
    // 「教育支援センター（適応指導教室）」（'shussekiritsu'カード）とは別に、
    // 不登校の子ども向けに教育課程を柔軟にできる専用の「学校」そのものの設置数
    // （出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'tayouka',
    addedAt: '2026-11-13',
    title: '不登校の子のための学校、全国84校',
    headlineValue: `${FUTOUKOU_TAYOUKA_GAKKOU.total}校`,
    headlineLabel: `「学びの多様化学校（いわゆる不登校特例校）」の全国設置数（${FUTOUKOU_TAYOUKA_GAKKOU.asOf}時点）`,
    description: `不登校の状況にある児童生徒に合わせ、授業時数の削減や教科の新設など教育課程を柔軟にできる学校「学びの多様化学校」は、${FUTOUKOU_TAYOUKA_GAKKOU.asOf}時点で全国${FUTOUKOU_TAYOUKA_GAKKOU.total}校（公立${FUTOUKOU_TAYOUKA_GAKKOU.public}校・私立${FUTOUKOU_TAYOUKA_GAKKOU.private}校）。政府は将来的に全国${FUTOUKOU_TAYOUKA_GAKKOU.goalFuture}校を目指していますが、現状はその約${Math.round((FUTOUKOU_TAYOUKA_GAKKOU.total / FUTOUKOU_TAYOUKA_GAKKOU.goalFuture) * 100)}%にとどまり、設置の予定がない県も${FUTOUKOU_TAYOUKA_GAKKOU.prefecturesWithNone}県あります。`,
    tweetText: `不登校の子のための学校「学びの多様化学校」は全国84校（${FUTOUKOU_TAYOUKA_GAKKOU.asOf}時点）。政府目標の300校にはまだ遠く、設置予定のない県も13県あります。`,
    chart: {
      type: 'bars',
      caption: '「学びの多様化学校」の現在の設置数と、政府が将来目標とする校数。',
      stats: [
        { label: '現在の設置数', value: FUTOUKOU_TAYOUKA_GAKKOU.total, unit: '校' },
        { label: 'うち公立', value: FUTOUKOU_TAYOUKA_GAKKOU.public, unit: '校' },
        { label: 'うち私立', value: FUTOUKOU_TAYOUKA_GAKKOU.private, unit: '校' },
        { label: '政府目標（将来的に）', value: FUTOUKOU_TAYOUKA_GAKKOU.goalFuture, unit: '校' },
      ],
    },
  },
  {
    // 2026-11-14追加。「相談も指導も受けていない子どもの割合は増えている」('mushien'
    // カード、現在在籍中の不登校児童生徒に関する行政統計）とは別に、不登校を経験した
    // 成人（18〜59歳）への回顧調査で、当時「相談した人・機関はない」と自己回答した割合を
    // 見せるカード（出典・検証経緯はfutoukouStats.tsのコメント参照）。調査方法・対象が
    // 異なるため直接比較する数字ではないが、「相談先につながれていない経験」という
    // テーマで'mushien'カードと響き合う、本サイトでまだ扱っていない調査。
    slug: 'sodannashi',
    addedAt: '2026-11-14',
    title: '不登校経験者の半数超「相談先はなかった」',
    headlineValue: `${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent}%`,
    headlineLabel: `小・中学校時に不登校を経験した人（18〜59歳）が、当時「相談した人・機関はない」と回答した割合（文部科学省、令和7年調査、インターネット調査n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.n.toLocaleString()}）`,
    description: `文部科学省が18〜59歳の不登校経験者を対象に行った調査で、当時「相談した人・機関はない」と答えた人はインターネット調査（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.n.toLocaleString()}）で${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent}%、支援団体等の協力によるオンライン調査（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.n}）で${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.noConsultPercent}%でした。現在の在籍児童生徒に関する行政統計（「相談も指導も受けていない子どもの割合は増えている」カード参照）とは調査方法が異なりますが、どちらも「相談先につながれていない」経験の広さを示しています。`,
    tweetText: `不登校を経験した人（18〜59歳）への調査で、当時「相談した人・機関はない」と答えた人は${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent}%（文部科学省調査）。半数超が相談先につながれていませんでした。`,
    chart: {
      type: 'bars',
      caption: '不登校経験者（18〜59歳）が当時「相談した人・機関はない」と回答した割合。',
      stats: [
        { label: `${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.label}（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.n.toLocaleString()}）`, value: FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.internet.noConsultPercent, unit: '%' },
        { label: `${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.label}（n=${FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.n}）`, value: FUTOUKOU_EXPERIENCE_SURVEY_NO_CONSULT.online.noConsultPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-06追加。'sodannashi'カード（相談先は「なかった」51.1%）と同じ調査・
    // 同じ設問の、まだカード化していなかった「相談した」側の内訳。話題に上がることの
    // 多い「フリースクール」等の民間施設の利用率（7.3%）が、「学校の先生」（21.1%）や
    // 「病院・診療所」（12.0%）よりかなり低いという、意外性のある数字を見せる
    // （出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'minkanshisetsu',
    addedAt: '2026-12-06',
    title: 'フリースクール利用、不登校経験者のうち7.3%にとどまる',
    headlineValue: `${FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent}%`,
    headlineLabel: `不登校経験者（18〜59歳）が当時の相談先として「フリースクール」等の民間施設を挙げた割合（文部科学省令和7年調査、インターネット調査n=${FUTOUKOU_CONSULT_DESTINATIONS.internetN.toLocaleString()}、複数回答可）`,
    description: `不登校を経験した人（18〜59歳）に当時相談した人・機関を聞いた文部科学省の調査（複数回答可）で、最も多かったのは「${FUTOUKOU_CONSULT_DESTINATIONS.items[0].item}」で${FUTOUKOU_CONSULT_DESTINATIONS.items[0].internetPercent}%。次いで「${FUTOUKOU_CONSULT_DESTINATIONS.items[1].item}」${FUTOUKOU_CONSULT_DESTINATIONS.items[1].internetPercent}%、「${FUTOUKOU_CONSULT_DESTINATIONS.items[2].item}」${FUTOUKOU_CONSULT_DESTINATIONS.items[2].internetPercent}%、「${FUTOUKOU_CONSULT_DESTINATIONS.items[3].item}」${FUTOUKOU_CONSULT_DESTINATIONS.items[3].internetPercent}%と続き、しばしば話題になる「${FUTOUKOU_CONSULT_DESTINATIONS.items[4].item}」は${FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent}%にとどまりました。支援団体・自治体経由の回答者が多いオンライン調査（n=${FUTOUKOU_CONSULT_DESTINATIONS.onlineN}）では${FUTOUKOU_CONSULT_DESTINATIONS.items[4].onlinePercent}%とより高く出ており、調査対象によって差があります（半数超が「相談先はなかった」と答えた割合は別カード参照）。`,
    tweetText: `不登校を経験した人への調査で、当時の相談先は「${FUTOUKOU_CONSULT_DESTINATIONS.items[0].item}」が最多（${FUTOUKOU_CONSULT_DESTINATIONS.items[0].internetPercent}%）。話題になりやすい「フリースクール」等の利用は${FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent}%にとどまりました（文部科学省調査）。`,
    chart: {
      type: 'bars',
      caption: '不登校経験者が当時相談した人・機関（上位5項目、インターネット調査、複数回答可）。',
      stats: [
        { label: '学校の先生', value: FUTOUKOU_CONSULT_DESTINATIONS.items[0].internetPercent, unit: '%' },
        { label: '病院・診療所', value: FUTOUKOU_CONSULT_DESTINATIONS.items[1].internetPercent, unit: '%' },
        { label: '学校の相談員(SC等)', value: FUTOUKOU_CONSULT_DESTINATIONS.items[2].internetPercent, unit: '%' },
        { label: '教育支援センター等', value: FUTOUKOU_CONSULT_DESTINATIONS.items[3].internetPercent, unit: '%' },
        { label: 'フリースクール等', value: FUTOUKOU_CONSULT_DESTINATIONS.items[4].internetPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-15追加。'sodannashi'カードと同じ調査（不登校経験者等を対象とする調査）
    // から、まだカード化していない「学校を休みはじめた時期」を取り出したカード。
    // 新学期（4月）直後が多いというイメージに反し、実際は8〜12月が最多という結果
    // （出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'jiki',
    addedAt: '2026-11-15',
    title: '不登校が始まるのは「4月」より「8〜12月」',
    headlineValue: `${FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec}%`,
    headlineLabel: `不登校経験者が学校を休みはじめた時期のうち「8〜12月」の割合（文部科学省調査、インターネット調査n=${FUTOUKOU_ABSENCE_START_TIMING.internet.n.toLocaleString()}）`,
    description: `小・中学校時に不登校を経験した人（18〜59歳）に、休みはじめた時期を聞いた文部科学省の調査では、「8〜12月」が${FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec}%で最多、「4〜7月」が${FUTOUKOU_ABSENCE_START_TIMING.internet.aprToJul}%、「1〜3月」が${FUTOUKOU_ABSENCE_START_TIMING.internet.janToMar}%でした（オンライン調査n=${FUTOUKOU_ABSENCE_START_TIMING.online.n}でも8〜12月${FUTOUKOU_ABSENCE_START_TIMING.online.augToDec}%が最多で同じ傾向）。新学期が始まる4月前後に集中するイメージとは異なり、2学期・3学期が始まった後の時期の方が多い結果でした。`,
    tweetText: `不登校が始まる時期は「4〜7月」ではなく「8〜12月」が最多（${FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec}%）。新学期直後のイメージとは違う結果でした（文部科学省の不登校経験者調査より）。`,
    chart: {
      type: 'bars',
      caption: '不登校経験者が学校を休みはじめた時期（複数回答ではなく単一回答）。',
      stats: [
        { label: `4〜7月（${FUTOUKOU_ABSENCE_START_TIMING.internet.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.internet.aprToJul, unit: '%' },
        { label: `8〜12月（${FUTOUKOU_ABSENCE_START_TIMING.internet.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.internet.augToDec, unit: '%' },
        { label: `1〜3月（${FUTOUKOU_ABSENCE_START_TIMING.internet.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.internet.janToMar, unit: '%' },
        { label: `4〜7月（${FUTOUKOU_ABSENCE_START_TIMING.online.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.online.aprToJul, unit: '%' },
        { label: `8〜12月（${FUTOUKOU_ABSENCE_START_TIMING.online.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.online.augToDec, unit: '%' },
        { label: `1〜3月（${FUTOUKOU_ABSENCE_START_TIMING.online.label}）`, value: FUTOUKOU_ABSENCE_START_TIMING.online.janToMar, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-16追加。「相談も指導も受けていない子どもの割合は増えている」('mushien'
    // カード)の"その後"を掘り下げるカード。専門的な相談・指導（スクールカウンセラーや
    // 教育支援センター等）は受けていなくても、担任等からは週1回程度以上の継続的な
    // 関わりを受けている人が多いことを見せる（出典・検証経緯はfutoukouStats.tsの
    // コメント参照）。
    slug: 'tanninkanyo',
    addedAt: '2026-11-16',
    title: '相談なしでも、担任からの関わりは89%に',
    headlineValue: `${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent.toFixed(1)}%`,
    headlineLabel: `学校内外で専門的な相談・指導等を受けていない不登校児童生徒のうち、担任等から週1回程度以上の継続的な関わりを受けていた割合（${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].label}）`,
    description: `${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].label}、学校内外のどこからも専門的な相談・指導等を受けていない不登校児童生徒${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].noProfessionalSupport.toLocaleString()}人のうち、${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContact.toLocaleString()}人（${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent.toFixed(1)}%）は担任等の教職員から週1回程度以上の継続的な関わりを受けていました（前年度も${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].teacherContactPercent.toFixed(1)}%で同程度）。「専門的な相談・指導なし」＝「誰からも一切関わりがない」ではない点に注意が必要です。`,
    tweetText: `専門的な相談・指導を受けていない不登校児童生徒（${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].noProfessionalSupport.toLocaleString()}人）のうち、${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent.toFixed(1)}%は担任等から週1回程度以上の関わりを受けています。「相談なし」は「関わりゼロ」ではありません。`,
    chart: {
      type: 'bars',
      caption: '学校内外で専門的な相談・指導等を受けていない児童生徒のうち、担任等から週1回程度以上の継続的な関わりを受けていた割合。',
      stats: [
        { label: `${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].label}`, value: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[0].teacherContactPercent, unit: '%' },
        { label: `${FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].label}`, value: FUTOUKOU_NO_PROFESSIONAL_SUPPORT_TEACHER_CONTACT[1].teacherContactPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-18追加。「校内の居場所」設置率（'kounaishien'カード）を支える「支援員」
    // 配置事業の予算額そのものが、R7予算4億円→R8予算9億円と1年で2倍以上に増え、
    // R9概算要求ではさらに19億円まで要求されていることを見せるカード（出典・検証経緯は
    // futoukouStats.tsのコメント参照）。R9は概算要求（未確定）であることを明記する。
    slug: 'shienin',
    addedAt: '2026-11-18',
    title: '校内の居場所、支援員の予算が2年で2倍超に',
    headlineValue: `${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku}億円`,
    headlineLabel: `「校内教育支援センター支援員の配置事業」予算（${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label}、前年度の${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku}億円から倍以上に増加）`,
    description: `不登校（傾向）の児童生徒が校内で落ち着いて過ごせる「校内教育支援センター」（設置率58.7%、kounaishienカード参照）に支援員を配置するための国の補助事業の予算は、${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.label}の${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku}億円から、${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label}には${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku}億円まで増えました。さらに${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.label}では${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.budgetOku}億円が要求されています（対象校数も${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.targetSchools.toLocaleString()}校から${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.targetSchools.toLocaleString()}校へ拡大予定）。令和9年度分は概算要求であり、今後の予算編成で変動する可能性があります。`,
    tweetText: `不登校の子が校内で過ごせる居場所に支援員を配置する事業の予算は、${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.label}${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku}億円→${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label}${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku}億円と2倍超に。来年度の概算要求ではさらに${FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.budgetOku}億円を要求中です。`,
    chart: {
      type: 'bars',
      caption: '「校内教育支援センター支援員の配置事業」予算額の推移。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r7.budgetOku, unit: '億円' },
        { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r8.budgetOku, unit: '億円' },
        { label: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.label, value: FUTOUKOU_SCHOOL_SUPPORT_STAFF_BUDGET.r9.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-11-21追加。「校内教育支援センター」('kounaishien'カード)や「教育支援
    // センター等での出席扱い率」('shussekiritsu'カード)とは別に、相談を担う「人」の
    // 配置状況（SC・SSWの配置実績）を見せるカード（出典・検証経緯はfutoukouStats.ts
    // のコメント参照）。
    slug: 'scssw',
    addedAt: '2026-11-21',
    title: 'SC・SSWの配置実績、中学校では99%超',
    headlineValue: `${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh}%`,
    headlineLabel: `スクールカウンセラー（SC）の配置実績があった中学校の割合（${FUTOUKOU_SC_SSW_DEPLOYMENT.label}）`,
    description: `${FUTOUKOU_SC_SSW_DEPLOYMENT.label}、SCの配置実績は小学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.elementary}%・中学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh}%・高等学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.highSchool}%。スクールソーシャルワーカー（SSW）は中学校区単位で${FUTOUKOU_SC_SSW_DEPLOYMENT.sswJuniorHighDistrictPercent}%でした（文部科学省の表現は「配置実績」であり、常勤・専任を意味するものではありません）。`,
    tweetText: `SC（スクールカウンセラー）の配置実績は小学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.elementary}%・中学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh}%・高等学校${FUTOUKOU_SC_SSW_DEPLOYMENT.sc.highSchool}%。SSWは中学校区の${FUTOUKOU_SC_SSW_DEPLOYMENT.sswJuniorHighDistrictPercent}%で配置実績がありました（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: 'SC・SSWの配置実績があった学校（SSWは中学校区）の割合。',
      stats: [
        { label: 'SC・小学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.elementary, unit: '%' },
        { label: 'SC・中学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.juniorHigh, unit: '%' },
        { label: 'SC・高等学校', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sc.highSchool, unit: '%' },
        { label: 'SSW・中学校区', value: FUTOUKOU_SC_SSW_DEPLOYMENT.sswJuniorHighDistrictPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-11-22追加。「出席扱い」（欠席日数の扱い、'shusseki'・'shussekiritsu'カード）とは
    // 別の指標として、欠席中に行った学習の成果を指導要録（成績評価）に反映した人数・割合を
    // 見せるカード（出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'hyoukahanei',
    addedAt: '2026-11-22',
    title: '欠席中の学習成果、約2割が成績評価に反映',
    headlineValue: `${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.reflectedPercentOfAllFutoukou}%`,
    headlineLabel: `不登校児童生徒のうち、欠席期間中の学習成果を指導要録（成績評価）に反映された人の割合（${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.label}、${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.total.toLocaleString()}人）`,
    description: `${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.label}、自宅や学校外の機関等で欠席期間中に行った学習の成果を指導要録に反映された不登校児童生徒は${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.total.toLocaleString()}人（不登校児童生徒全体の${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.reflectedPercentOfAllFutoukou}%）。このうち${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.kyoukaHyoutei.percentOfReflected}%は各教科の評価・評定等に、${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.sougoShoken.percentOfReflected}%は総合所見等に反映されました。なお、これは欠席日数を「出席扱い」とする仕組み（学校以外の学びも「出席」扱いにカード参照）とは別の指標で、学習の成果を成績評価そのものに反映するものです。小学校（${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.elementaryReflectedPercent}%）より中学校（${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.juniorHighReflectedPercent}%）の方が反映された割合が高くなっています。`,
    tweetText: `欠席中に自宅や学校外で行った学習の成果が成績評価（指導要録）に反映された不登校児童生徒は${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.total.toLocaleString()}人（不登校児童生徒全体の${FUTOUKOU_LEARNING_OUTCOME_REFLECTED.reflectedPercentOfAllFutoukou}%）。「出席扱い」とは別の、成績評価に関する指標です。`,
    chart: {
      type: 'bars',
      caption: '欠席期間中の学習成果が指導要録に反映された人数のうち、反映先の内訳（小・中学校別）。',
      stats: [
        { label: '反映あり（小学校）', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.elementary, unit: '人' },
        { label: '反映あり（中学校）', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.juniorHigh, unit: '人' },
        { label: 'うち評価・評定等に反映', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.kyoukaHyoutei.total, unit: '人' },
        { label: 'うち総合所見等に反映', value: FUTOUKOU_LEARNING_OUTCOME_REFLECTED.sougoShoken.total, unit: '人' },
      ],
    },
  },
  {
    slug: 'kaishi',
    addedAt: '2026-11-23',
    title: '不登校が始まる学年、中学1・2年にピーク',
    headlineValue: `${[...FUTOUKOU_ABSENCE_START_GRADE.internet.grades].sort((a, b) => b.percent - a.percent)[0].percent}%`,
    headlineLabel: `不登校経験者が学校を休みはじめた学年で最も多いのは中学2年生（${FUTOUKOU_ABSENCE_START_GRADE.internet.label}、n=${FUTOUKOU_ABSENCE_START_GRADE.internet.n.toLocaleString()}）`,
    description: `不登校を経験した18〜59歳への回顧調査で「学校を休みはじめた学年」を聞いたところ、${FUTOUKOU_ABSENCE_START_GRADE.internet.label}（n=${FUTOUKOU_ABSENCE_START_GRADE.internet.n.toLocaleString()}）では中学2年生が${[...FUTOUKOU_ABSENCE_START_GRADE.internet.grades].sort((a, b) => b.percent - a.percent)[0].percent}%で最多、${FUTOUKOU_ABSENCE_START_GRADE.online.label}（n=${FUTOUKOU_ABSENCE_START_GRADE.online.n}）では中学1年生が${[...FUTOUKOU_ABSENCE_START_GRADE.online.grades].sort((a, b) => b.percent - a.percent)[0].percent}%で最多と、調査によって最頻学年は異なります。ただしどちらの調査でも、小学5年生あたりから中学1〜2年生にかけて割合が高まる傾向は共通しています。`,
    tweetText: `不登校が始まった学年を聞いた調査では、中学2年生が${[...FUTOUKOU_ABSENCE_START_GRADE.internet.grades].sort((a, b) => b.percent - a.percent)[0].percent}%で最多（別の調査では中学1年生が最多）。小5〜中2にかけて割合が高まる傾向は共通しています。`,
    chart: {
      type: 'ranking',
      items: [...FUTOUKOU_ABSENCE_START_GRADE.internet.grades]
        .sort((a, b) => b.percent - a.percent)
        .map((g) => ({ label: g.grade, value: g.percent, unit: '%' })),
    },
  },
  {
    // 2026-11-24追加。'jiki'・'kaishi'・'sodannashi'カードと同じ回顧調査（参考資料3）の、
    // まだカード化していなかった「不登校当時に欲しかった支援（ニーズ）」設問。複数回答可で
    // 上位5つのみ資料に掲載。インターネット調査では「とくにない」が2番目に多い（31.3%）点も
    // あわせて見せる（出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'shienneeds',
    addedAt: '2026-11-24',
    title: '不登校当時に欲しかった支援、最多は「気持ちの表現・人づきあいの相談」',
    headlineValue: `${FUTOUKOU_SUPPORT_NEEDS.internet.items[0].percent}%`,
    headlineLabel: `不登校当時に欲しかった支援で最も多かった回答（${FUTOUKOU_SUPPORT_NEEDS.internet.label}、n=${FUTOUKOU_SUPPORT_NEEDS.internet.n.toLocaleString()}、複数回答可）`,
    description: `不登校を経験した18〜59歳への回顧調査で「不登校だった当時に欲しかった相談や手助け」（複数回答可、上位5つ）を聞いたところ、${FUTOUKOU_SUPPORT_NEEDS.internet.label}（n=${FUTOUKOU_SUPPORT_NEEDS.internet.n.toLocaleString()}）では「自分の気持ちをはっきり表現したり、人とうまくつきあったりするための方法についての相談や手助け」が${FUTOUKOU_SUPPORT_NEEDS.internet.items[0].percent}%で最多でした。一方で「とくにない」と回答した人も${FUTOUKOU_SUPPORT_NEEDS.internet.items[1].percent}%で僅差の2位に入っています。${FUTOUKOU_SUPPORT_NEEDS.online.label}（n=${FUTOUKOU_SUPPORT_NEEDS.online.n}、支援団体等経由の回答者が多く若年層の割合が高いとされる）では同じ項目が${FUTOUKOU_SUPPORT_NEEDS.online.items[0].percent}%とさらに高く、「とくにない」は上位5項目に入りませんでした。`,
    tweetText: `不登校当時に欲しかった支援を聞いた調査で最多だったのは「気持ちの表現・人づきあいについての相談や手助け」（${FUTOUKOU_SUPPORT_NEEDS.internet.items[0].percent}%）。一方「とくにない」という回答も${FUTOUKOU_SUPPORT_NEEDS.internet.items[1].percent}%で僅差の2位でした。`,
    chart: {
      type: 'ranking',
      items: FUTOUKOU_SUPPORT_NEEDS.internet.items.map((i) => ({
        label: i.isNone ? i.item : i.item.length > 20 ? `${i.item.slice(0, 20)}…` : i.item,
        value: i.percent,
        unit: '%',
      })),
    },
  },
  {
    // 2026-11-26追加。'jiki'・'kaishi'・'sodannashi'・'shienneeds'カードと同じ回顧調査
    // （参考資料3）の、まだカード化していなかった「不登校経験と中学校卒業後の経験との関連」
    // 設問。7項目のうち、最も割合が高い「人との関わりに不安を感じたり、人と関わりをもつ
    // ことに苦労した」をヘッドラインに採用（出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'sotsugo',
    addedAt: '2026-11-26',
    title: '不登校経験者の7割、卒業後も「人との関わりに不安」',
    headlineValue: `${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[4].yesPercent}%`,
    headlineLabel: `中学卒業後に「人との関わりに不安を感じたり、人と関わりをもつことに苦労した」人の割合（${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.label}、n=${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.n.toLocaleString()}）`,
    description: `不登校を経験した18〜59歳への回顧調査で「中学校卒業後今までに、次のようなことがあったか」を聞いたところ、${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.label}（n=${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.n.toLocaleString()}）では「人との関わりに不安を感じたり、人と関わりをもつことに苦労した」が${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[4].yesPercent}%と最も高くなりました（${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.online.label}では${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.online.items[4].yesPercent}%）。一方で「成長した、視野が広がった」（${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[5].yesPercent}%）、「人に優しくなった、人の痛みが分かるようになった」（${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[6].yesPercent}%）という前向きな変化を挙げた人も過半数を占めています。`,
    tweetText: `不登校を経験した人への調査で、中学卒業後「人との関わりに不安を感じたり、人と関わりをもつことに苦労した」と答えた人は${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[4].yesPercent}%。一方「人に優しくなった、人の痛みが分かるようになった」人も${FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items[6].yesPercent}%いました。`,
    chart: {
      type: 'ranking',
      items: [...FUTOUKOU_POST_JUNIOR_HIGH_EXPERIENCE.internet.items]
        .sort((a, b) => b.yesPercent - a.yesPercent)
        .map((i) => ({
          label: i.item.length > 20 ? `${i.item.slice(0, 20)}…` : i.item,
          value: i.yesPercent,
          unit: '%',
        })),
    },
  },
  {
    // 2026-11-26追加（2回目）。令和7年度（2025年度）調査結果の速報。文部科学省が
    // 令和8年11月26日に公表した最新値（出典・注意点はfutoukouStats.tsのコメント参照、
    // 令和7年度から特別支援学校（小・中学部）が集計対象に加わった点に注意）。
    slug: 'r7saishin',
    addedAt: '2026-11-26',
    title: '令和7年度も不登校は過去最多、ただし増加率は1.1%に鈍化',
    headlineValue: `${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人`,
    headlineLabel: `不登校の小・中学生（特別支援学校含む）は過去最多の${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人（${FUTOUKOU_LATEST_R7.label}、前年度比${FUTOUKOU_LATEST_R7.increaseRateTotal}%増）`,
    description: `文部科学省が令和8年11月26日に公表した${FUTOUKOU_LATEST_R7.label}の調査結果によると、不登校の小・中学生（特別支援学校の小・中学部を含む、令和7年度から新たに対象に追加）は${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人（前年度比較値${FUTOUKOU_LATEST_R7.prevYearTotalIncludingSpecialSupport.toLocaleString()}人）で過去最多を更新しましたが、増加率は${FUTOUKOU_LATEST_R7.prevIncreaseRateTotal}%（前年度）から${FUTOUKOU_LATEST_R7.increaseRateTotal}%へとさらに低下しました。内訳は小学校${FUTOUKOU_LATEST_R7.elementary.toLocaleString()}人、中学校${FUTOUKOU_LATEST_R7.juniorHigh.toLocaleString()}人、特別支援学校（小・中学部）${FUTOUKOU_LATEST_R7.specialSupport.toLocaleString()}人です。`,
    tweetText: `不登校の小・中学生（特別支援学校含む）は${FUTOUKOU_LATEST_R7.label}も過去最多の${FUTOUKOU_LATEST_R7.totalIncludingSpecialSupport.toLocaleString()}人。ただし増加率は${FUTOUKOU_LATEST_R7.increaseRateTotal}%とさらに鈍化しています（文部科学省、令和8年11月26日公表）。`,
    chart: {
      type: 'bars',
      caption: `${FUTOUKOU_LATEST_R7.label}の不登校児童生徒数の内訳（特別支援学校（小・中学部）を含む）。`,
      stats: [
        { label: '小学校', value: FUTOUKOU_LATEST_R7.elementary, unit: '人' },
        { label: '中学校', value: FUTOUKOU_LATEST_R7.juniorHigh, unit: '人' },
        { label: '特別支援学校（小・中学部）', value: FUTOUKOU_LATEST_R7.specialSupport, unit: '人' },
      ],
    },
  },
  {
    // 2026-11-26追加（3回目）。'shinki'カード（R6:9年ぶりの減少）の続き。令和7年度も
    // 新規不登校児童生徒数が減少し、2年連続の減少となったことを見せる（出典は
    // futoukouStats.tsのコメント参照）。
    slug: 'r7shinki',
    addedAt: '2026-11-26',
    title: '新規の不登校、2年連続で減少',
    headlineValue: `${FUTOUKOU_LATEST_R7.newTotal.toLocaleString()}人`,
    headlineLabel: `新規不登校児童生徒数（${FUTOUKOU_LATEST_R7.label}、小・中学校計）— 2年連続の減少`,
    description: `新たに不登校になった児童生徒数（新規不登校児童生徒数、小・中学校計）は、令和5年度の165,300人をピークに、令和6年度153,828人、${FUTOUKOU_LATEST_R7.label}${FUTOUKOU_LATEST_R7.newTotal.toLocaleString()}人と2年連続で減少しています。不登校児童生徒数全体は過去最多を更新し続けていますが、新しく不登校になる子どもの数という観点では改善の兆しが続いています。`,
    tweetText: `新規不登校児童生徒数（小・中学校計）は${FUTOUKOU_LATEST_R7.label}${FUTOUKOU_LATEST_R7.newTotal.toLocaleString()}人。令和5年度をピークに2年連続で減少しています。`,
    chart: {
      type: 'trend',
      unit: '人',
      data: FUTOUKOU_NEW_FUTOUKOU_TREND.map((d) => ({ label: d.year, value: d.value })),
    },
  },
  {
    // 2026-11-26追加（4回目）。'keizoku'カード（R6まで、小学校・中学校別の継続率）とは
    // 別に、PDFに記載されていた小中学校計の継続率推移を見せる。令和5年度をピークに
    // 2年連続で低下していた継続率が、令和7年度はわずかに上昇に転じた点が新しい動き
    // （出典はfutoukouStats.tsのコメント参照）。
    slug: 'r7keizoku',
    addedAt: '2026-11-26',
    title: '下がり続けていた継続率、令和7年度はわずかに上昇',
    headlineValue: `${FUTOUKOU_LATEST_R7.continuationRateCombined}%`,
    headlineLabel: `不登校継続率（小・中学校計、${FUTOUKOU_LATEST_R7.label}、前年度${FUTOUKOU_LATEST_R7.prevContinuationRateCombined}%）`,
    description: `前回調査で不登校だった児童生徒のうち、今回調査でも不登校に計上された人の割合（不登校継続率、小・中学校計）は、令和5年度の78.9%をピークに令和6年度75.2%まで2年連続で低下していましたが、${FUTOUKOU_LATEST_R7.label}は${FUTOUKOU_LATEST_R7.continuationRateCombined}%とわずかに上昇しました。新規の不登校は2年連続で減少している一方、一度不登校になった子が「続く」割合はわずかに増えており、単純に状況が改善しているとは言い切れない結果です。`,
    tweetText: `不登校継続率（小・中学校計）は令和5年度78.9%→令和6年度75.2%と2年連続で低下していましたが、${FUTOUKOU_LATEST_R7.label}は${FUTOUKOU_LATEST_R7.continuationRateCombined}%とわずかに上昇しました。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: FUTOUKOU_CONTINUATION_RATE_COMBINED.map((d) => ({ label: d.year, value: d.percent })),
    },
  },
  {
    // 2026-11-26追加（5回目）。'mushien'カード（R1〜R6、小・中学校のみ）の令和7年度版。
    // 令和7年度から特別支援学校（小・中学部）を含む集計に変わったため、既存の
    // FUTOUKOU_NO_SUPPORT_TRENDには接続せず、独立したカードとして追加（出典・注意点は
    // futoukouStats.tsのコメント参照）。
    slug: 'r7soudan',
    addedAt: '2026-11-26',
    title: '相談・指導を受けていない子は34.1%、担任からの関わりを含めると93.7%に',
    headlineValue: `${FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedPercent}%`,
    headlineLabel: `学校内外のどこからも専門的な相談・指導等を受けていない不登校児童生徒の割合（${FUTOUKOU_CONSULTATION_STATUS_R7.label}、${FUTOUKOU_CONSULTATION_STATUS_R7.notConsulted.toLocaleString()}人）`,
    description: `${FUTOUKOU_CONSULTATION_STATUS_R7.label}（特別支援学校の小・中学部を含む）、学校内外の機関等で専門的な相談・指導等を受けた不登校児童生徒は${FUTOUKOU_CONSULTATION_STATUS_R7.consulted.toLocaleString()}人（${FUTOUKOU_CONSULTATION_STATUS_R7.consultedPercent}%）、受けていない児童生徒は${FUTOUKOU_CONSULTATION_STATUS_R7.notConsulted.toLocaleString()}人（${FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedPercent}%）でした。ただし「受けていない」とされた児童生徒のうち${FUTOUKOU_CONSULTATION_STATUS_R7.teacherOnlyContact.toLocaleString()}人（${FUTOUKOU_CONSULTATION_STATUS_R7.teacherOnlyContactPercent}%）は担任等から継続的な相談・指導を受けており、学校内外の機関等か担任等のどちらかから相談・指導等を受けた児童生徒は合計${FUTOUKOU_CONSULTATION_STATUS_R7.consultedOrTeacherTotal.toLocaleString()}人（${FUTOUKOU_CONSULTATION_STATUS_R7.consultedOrTeacherPercent}%）に達します。どちらからも相談・指導を受けていない児童生徒は${FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedAtAll.toLocaleString()}人（${FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedAtAllPercent}%）でした。`,
    tweetText: `不登校の子のうち、学校内外の専門機関からの相談・指導を受けていない子は${FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedPercent}%。ただし担任からの関わりを含めると${FUTOUKOU_CONSULTATION_STATUS_R7.consultedOrTeacherPercent}%は何らかの関わりを受けています（${FUTOUKOU_CONSULTATION_STATUS_R7.label}）。`,
    chart: {
      type: 'bars',
      caption: '学校内外の相談・指導等の状況（特別支援学校の小・中学部を含む）。',
      stats: [
        { label: '機関等で相談・指導を受けた', value: FUTOUKOU_CONSULTATION_STATUS_R7.consulted, unit: '人' },
        { label: '受けていないが担任等の継続関与あり', value: FUTOUKOU_CONSULTATION_STATUS_R7.teacherOnlyContact, unit: '人' },
        { label: 'どちらも受けていない', value: FUTOUKOU_CONSULTATION_STATUS_R7.notConsultedAtAll, unit: '人' },
      ],
    },
  },
  {
    // 2026-11-26追加（6回目）。'gakunen'カード（R6、最多は中2）の令和7年度版。
    // ユーザーがe-Statから直接ダウンロードして提供してくれた表4-4①のExcelファイルを
    // 読み取って作成（出典・相互確認の経緯はfutoukouStats.tsのコメント参照）。
    // R6までは中学2年生が最多だったが、R7は中学3年生が最多に入れ替わっている点が
    // 新しい動き。
    slug: 'r7gakunen',
    addedAt: '2026-11-26',
    title: '学年別、令和7年度は中学3年生が最多に',
    headlineValue: `${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r7 > m.r7 ? g : m)).r7.toLocaleString()}人`,
    headlineLabel: `学年別で最も多いのは${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r7 > m.r7 ? g : m)).grade}（${FUTOUKOU_LATEST_R7.label}）`,
    description: `${FUTOUKOU_LATEST_R7.label}を学年別に見ると、小学6年生から中学1年生にかけて大きく増える傾向は変わっていませんが、最も多い学年は令和6年度の中学2年生（77,066人）から中学3年生（${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r7 > m.r7 ? g : m)).r7.toLocaleString()}人）に入れ替わりました。`,
    tweetText: `不登校児童生徒数を学年別に見ると、${FUTOUKOU_LATEST_R7.label}は中学3年生が${FUTOUKOU_BY_GRADE.reduce((m, g) => (g.r7 > m.r7 ? g : m)).r7.toLocaleString()}人で最多。令和6年度までの最多学年（中学2年生）から入れ替わりました。`,
    chart: {
      type: 'bars',
      caption: `${FUTOUKOU_LATEST_R7.label}。小6→中1で大きく増え、今回は中3が最多でした。`,
      stats: FUTOUKOU_BY_GRADE.map((g) => ({ label: g.grade, value: g.r7, unit: '人' })),
    },
  },
  {
    // 2026-11-26追加（7回目）。'todouhuken'カード（R6）の令和7年度版。
    // ユーザーがe-Statから直接ダウンロードして提供してくれた表4-15①のExcelファイルを
    // 読み取って作成（出典・相互確認の経緯はfutoukouStats.tsのコメント参照）。
    // R6までは沖縄県が最多（49.5人）だったが、R7は島根県（51.2人）が最多に入れ替わった
    // 点が新しい動き。
    slug: 'r7todouhuken',
    addedAt: '2026-11-26',
    title: '都道府県別ランキング（令和7年度版）',
    headlineValue: `${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000R7 - a.per1000R7)[0].per1000R7}人`,
    headlineLabel: `1,000人当たりの不登校児童生徒数が最も多いのは${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000R7 - a.per1000R7)[0].prefecture}（${FUTOUKOU_LATEST_R7.label}、全国平均${FUTOUKOU_NATIONAL_AVG_PER_1000_R7}人）`,
    description: `${FUTOUKOU_LATEST_R7.label}の全国平均は1,000人当たり${FUTOUKOU_NATIONAL_AVG_PER_1000_R7}人（令和6年度${FUTOUKOU_NATIONAL_AVG_PER_1000}人から上昇）です。令和6年度まで最も多かったのは沖縄県（49.5人）でしたが、令和7年度は島根県（${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000R7 - a.per1000R7)[0].per1000R7}人）が最多となりました。`,
    tweetText: `不登校児童生徒数、1,000人当たりで最も多いのは${[...FUTOUKOU_BY_PREFECTURE].sort((a, b) => b.per1000R7 - a.per1000R7)[0].prefecture}（${FUTOUKOU_LATEST_R7.label}、全国平均${FUTOUKOU_NATIONAL_AVG_PER_1000_R7}人）。令和6年度まで最多だった沖縄県から入れ替わりました。`,
    chart: {
      type: 'ranking',
      items: [...FUTOUKOU_BY_PREFECTURE]
        .sort((a, b) => b.per1000R7 - a.per1000R7)
        .map((p) => ({ label: p.prefecture, value: p.per1000R7, unit: '人' })),
    },
  },
  {
    // 2026-11-28追加。'koukou'カード（H26〜R6、増減を繰り返す高校生の不登校）の
    // 令和7年度版。小・中学校が13年連続で過去最多を更新し続ける一方、高校生の
    // 不登校生徒数は前年度からほぼ横ばい（+62人）だったことを見せる。数値の出典・
    // 相互確認の経緯はfutoukouStats.tsのFUTOUKOU_LATEST_R7のコメント参照
    // （本番の夜間自動実行からMEXT本体PDFへ直接アクセスできなかったため、同じ文科省
    // 資料を引用する独立した報道2件で相互確認した数値を使用）。
    slug: 'r7koukou',
    addedAt: '2026-11-28',
    title: '高校生の不登校、令和7年度もほぼ横ばい',
    headlineValue: `${FUTOUKOU_LATEST_R7.highSchoolTotal.toLocaleString()}人`,
    headlineLabel: `高等学校の不登校生徒数（${FUTOUKOU_LATEST_R7.label}、前年度${FUTOUKOU_LATEST_R7.prevHighSchoolTotal.toLocaleString()}人から${FUTOUKOU_LATEST_R7.highSchoolTotal - FUTOUKOU_LATEST_R7.prevHighSchoolTotal}人増）`,
    description: `小・中学校の不登校児童生徒数が13年連続で過去最多を更新し続けているのに対し、高校生の不登校生徒数は増減を繰り返してきました（高校生の不登校は増減を繰り返しているカード参照）。${FUTOUKOU_LATEST_R7.label}は${FUTOUKOU_LATEST_R7.highSchoolTotal.toLocaleString()}人で、前年度の${FUTOUKOU_LATEST_R7.prevHighSchoolTotal.toLocaleString()}人から${FUTOUKOU_LATEST_R7.highSchoolTotal - FUTOUKOU_LATEST_R7.prevHighSchoolTotal}人増とほぼ横ばいでした。新規不登校生徒数（高校）は${FUTOUKOU_LATEST_R7.newHighSchoolTotal.toLocaleString()}人で前年度から引き続き減少しています。このほか、特別支援学校（高等部）の不登校生徒数は${FUTOUKOU_LATEST_R7.specialSupportHighSchoolTotal.toLocaleString()}人でした。`,
    tweetText: `高校生の不登校生徒数は${FUTOUKOU_LATEST_R7.label}${FUTOUKOU_LATEST_R7.highSchoolTotal.toLocaleString()}人で、前年度の${FUTOUKOU_LATEST_R7.prevHighSchoolTotal.toLocaleString()}人からほぼ横ばい。小・中学校が13年連続で過去最多を更新する一方、高校生の不登校は増減を繰り返しています。`,
    chart: {
      type: 'bars',
      caption: '高等学校の不登校生徒数（前年度比）と、新規不登校生徒数・特別支援学校（高等部）の内訳。',
      stats: [
        { label: '高校生（前年度）', value: FUTOUKOU_LATEST_R7.prevHighSchoolTotal, unit: '人' },
        { label: `高校生（${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.highSchoolTotal, unit: '人' },
        { label: `新規不登校・高校（${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.newHighSchoolTotal, unit: '人' },
        { label: `特別支援学校（高等部、${FUTOUKOU_LATEST_R7.label}）`, value: FUTOUKOU_LATEST_R7.specialSupportHighSchoolTotal, unit: '人' },
      ],
    },
  },
  {
    // 2026-11-29追加。既存の'shussekiritsu'カード（学校側の行政統計から見た教育支援
    // センターの出席扱い率）とは別に、教育支援センターの設置主体（教育委員会・施設）
    // 自身への実態調査から、1施設あたりの実際の利用規模を見せるカード。相互確認の
    // 経緯はfutoukouStats.tsのFUTOUKOU_SUPPORT_CENTER_SCALEのコメント参照。
    slug: 'riyoukibo',
    addedAt: '2026-11-29',
    title: '教育支援センター、1施設の1日の利用者は平均8人程度',
    headlineValue: `${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average}人`,
    headlineLabel: `教育支援センター（単独施設）の1日あたり平均利用人数（${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.month}、文部科学省委託調査）`,
    description: `文部科学省の委託調査（${FUTOUKOU_SUPPORT_CENTER_SCALE.publishedAt}公表、全国${FUTOUKOU_SUPPORT_CENTER_SCALE.validResponses.total.toLocaleString()}の教育委員会が回答）によると、${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.month}時点で教育支援センター（適応指導教室）単独施設の1日あたり利用人数は平均${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average}人（中央値${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.median}人）、他の公共・民間施設と複合または併設されている施設では平均${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.average}人（中央値${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.median}人）でした。全国で35万人を超える不登校児童生徒数の規模に対し、1つ1つの施設が実際に受け入れている人数は小規模であることがわかります（なお${FUTOUKOU_SUPPORT_CENTER_SCALE.annualUsers.fiscalYear}の年間利用児童生徒数は、別集計で全国合計${FUTOUKOU_SUPPORT_CENTER_SCALE.annualUsers.total.toLocaleString()}人でした）。`,
    tweetText: `教育支援センター（適応指導教室）、1施設あたりの1日の利用者は単独施設で平均${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average}人（中央値${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.median}人）。全国35万人超の不登校児童生徒数に対し、1つ1つの居場所の規模は意外と小さいようです。`,
    chart: {
      type: 'bars',
      caption: `${FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.month}の1日あたり利用人数（単独施設・複合または併設施設別）。`,
      stats: [
        { label: '単独施設・平均', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.average, unit: '人' },
        { label: '単独施設・中央値', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.standalone.median, unit: '人' },
        { label: '複合/併設・平均', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.average, unit: '人' },
        { label: '複合/併設・中央値', value: FUTOUKOU_SUPPORT_CENTER_SCALE.dailyAverage.combined.median, unit: '人' },
      ],
    },
  },
  {
    // 2026-12-01追加。既存カードはすべて「不登校児童生徒数」そのものを主役にしているが、
    // 不登校はそもそも「長期欠席者（年度間に30日以上欠席した児童生徒）」の一部でしかない。
    // このカードは「長期欠席者数」全体のうち、不登校が占める割合は約7割にとどまり、
    // 残りは病気・その他の理由であることを見せる（出典・相互確認の経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'choukiriyuu',
    addedAt: '2026-12-01',
    title: '「長期欠席」のうち不登校は7割、残りは病気など',
    headlineValue: `${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%`,
    headlineLabel: `年度間に30日以上欠席した「長期欠席者」のうち、不登校が占める割合（小・中学校計、${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}）`,
    description: `${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}、年度間に30日以上欠席した「長期欠席者」は小・中学校計${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.total.toLocaleString()}人（前年度${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.prevYearCombinedTotal.toLocaleString()}人）。このうち不登校を理由とするのは${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.futoukou.toLocaleString()}人（${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%）で、残りは病気${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.illness.toLocaleString()}人（${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%）、経済的理由${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.economic.toLocaleString()}人（全国でごくわずか）、その他${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.other.toLocaleString()}人（${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%）でした。「不登校」というデータは、長期間学校に通えていない子ども全体のうちの一部を指す数字だとわかります。`,
    tweetText: `30日以上欠席した「長期欠席者」（小中計${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.combined.total.toLocaleString()}人）のうち、不登校が理由なのは${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%。残りは病気${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%・その他${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%など（文部科学省、${FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}）。`,
    chart: {
      type: 'bars',
      caption: '30日以上欠席した「長期欠席者」（小・中学校計）に占める理由別の割合。',
      stats: [
        { label: '不登校', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent, unit: '%' },
        { label: '病気', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent, unit: '%' },
        { label: 'その他', value: FUTOUKOU_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-02追加。choukiriyuuカード（小・中学校計の長期欠席者のうち不登校が占める割合
    // ＝7割）の高校版。高校では「長期欠席者」のうち不登校が占める割合は65.4%と、小・中学校
    // （69.8%）よりやや低く、病気の割合（25.6%）が小・中学校（21.6%）より高いという対比を
    // 見せる（出典・計算根拠はfutoukouStats.tsのコメント参照）。
    slug: 'koukouchouki',
    addedAt: '2026-12-02',
    title: '高校の「長期欠席」、不登校は65%・病気は26%',
    headlineValue: `${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%`,
    headlineLabel: `年度間に30日以上欠席した高校生の「長期欠席者」のうち、不登校が占める割合（${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}）`,
    description: `${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}、年度間に30日以上欠席した高校生の「長期欠席者」は${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.total.toLocaleString()}人（前年度${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.prevYearTotal.toLocaleString()}人）。このうち不登校を理由とするのは${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukou.toLocaleString()}人（${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%）で、残りは病気${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illness.toLocaleString()}人（${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%）、経済的理由${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.economic.toLocaleString()}人（全国でごくわずか）、その他${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.other.toLocaleString()}人（${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%）でした。小・中学校計（69.8%）と比べると不登校の割合はやや低く、病気を理由とする長期欠席の割合が高めなのが高校の特徴です。`,
    tweetText: `高校生の「長期欠席者」（${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.total.toLocaleString()}人）のうち、不登校が理由なのは${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent}%。病気${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent}%・その他${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent}%など（文部科学省、${FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.fiscalYear}）。`,
    chart: {
      type: 'bars',
      caption: '30日以上欠席した高校生の「長期欠席者」に占める理由別の割合。',
      stats: [
        { label: '不登校', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.futoukouSharePercent, unit: '%' },
        { label: '病気', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.illnessSharePercent, unit: '%' },
        { label: 'その他', value: FUTOUKOU_HIGH_SCHOOL_LONG_TERM_ABSENCE_BY_REASON.otherSharePercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-03追加。既存の'shusseki'カードは最新年度（R6）と前年度（R5）の2点だけ
    // だったが、同じ指標（学校外の機関等での相談・指導が「出席扱い」とされた人数）を
    // 令和元年度（R1）からの6年間の推移として見せ、増加の勢いを伝えるカード
    // （出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'shussekisuii',
    addedAt: '2026-12-03',
    title: '学校外での「出席扱い」、6年で66%増加',
    headlineValue: `約${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.totalIncreasePercent}%増`,
    headlineLabel: `学校外の機関等での相談・指導が「指導要録上出席扱い」とされた児童生徒数の、令和元年度から令和6年度までの増加率`,
    description: `学校外の機関等（教育支援センターやフリースクール等）で専門的な相談・指導等を受け、指導要録上「出席扱い」とされた不登校児童生徒数は、令和元年度の${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[0].total.toLocaleString()}人から令和6年度には${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.length - 1].total.toLocaleString()}人まで、6年間で約${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.totalIncreasePercent}%増えました。内訳を見ると、小学校は${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[0].elementary.toLocaleString()}人→${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.length - 1].elementary.toLocaleString()}人（約${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.elementaryIncreasePercent}%増）と、中学校の${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[0].juniorHigh.toLocaleString()}人→${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.length - 1].juniorHigh.toLocaleString()}人（約${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.juniorHighIncreasePercent}%増）より、小学校の伸びの方が大きくなっています。`,
    tweetText: `学校外の機関等で相談・指導を受け「出席扱い」とされた不登校児童生徒数は、令和元年度の${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[0].total.toLocaleString()}人から令和6年度には${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND[FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.length - 1].total.toLocaleString()}人へ、6年で約${FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_INCREASE.totalIncreasePercent}%増加しました。`,
    chart: {
      type: 'trend',
      unit: '人',
      data: FUTOUKOU_ATTENDANCE_COUNTED_OUTSIDE_TREND.map((d) => ({ label: d.year, value: d.total })),
    },
  },
  {
    // 2026-12-04追加。これまでのカードは在学中の不登校そのもの（問題行動・不登校等
    // 調査）が中心だったが、今回は「進路」側のデータとして、文部科学省の別調査
    // 「令和7年度通信制高等学校実態調査」から、通信制高校の新入生のうち中学3年時点で
    // 不登校だった生徒の割合を見せるカード（出典・検証経緯はfutoukouStats.tsの
    // コメント参照）。
    slug: 'tsushinsei',
    addedAt: '2026-12-04',
    title: '通信制高校の新入生、57%が中学3年時点で不登校だった',
    headlineValue: `${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total}%`,
    headlineLabel: `通信制高校の${FUTOUKOU_TSUSHINSEI_ENTRANTS.fiscalYear}入学者のうち、中学3年生のときに不登校だった生徒の割合`,
    description: `文部科学省が通信制高校323校を対象に行った実態調査（${FUTOUKOU_TSUSHINSEI_ENTRANTS.publishedAt}公表、${FUTOUKOU_TSUSHINSEI_ENTRANTS.surveyDate}）によると、${FUTOUKOU_TSUSHINSEI_ENTRANTS.fiscalYear}の入学者${FUTOUKOU_TSUSHINSEI_ENTRANTS.entrants.total.toLocaleString()}人のうち、${FUTOUKOU_TSUSHINSEI_ENTRANTS.wasFutoukouInJunior3rdGrade.total.toLocaleString()}人（${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total}%）が中学3年生のときに不登校だったと回答しています。設置形態別に見ると、公立（${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.public}%）や私立（${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.private}%）より、株式会社立（${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.corporate}%）でその割合が高い傾向でした（割合はどうする先生独自の試算）。通信制高校は、中学時代に不登校を経験した子どもたちにとって重要な進路の一つになっていることがわかります。`,
    tweetText: `通信制高校の${FUTOUKOU_TSUSHINSEI_ENTRANTS.fiscalYear}入学者${FUTOUKOU_TSUSHINSEI_ENTRANTS.entrants.total.toLocaleString()}人のうち、${FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total}%が中学3年時点で不登校だったと回答（文部科学省「通信制高等学校実態調査」）。通信制高校は不登校経験者の重要な進路の一つです。`,
    chart: {
      type: 'bars',
      caption: `設置形態別に見た、${FUTOUKOU_TSUSHINSEI_ENTRANTS.fiscalYear}入学者のうち中学3年時点で不登校だった生徒の割合（どうする先生独自試算）。`,
      stats: [
        { label: '公立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.public, unit: '%' },
        { label: '私立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.private, unit: '%' },
        { label: '株式会社立', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.corporate, unit: '%' },
        { label: '全体', value: FUTOUKOU_TSUSHINSEI_ENTRANTS.sharePercent.total, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-20追加。'tsushinsei'カード（FUTOUKOU_TSUSHINSEI_ENTRANTS、令和7年度の
    // 通信制高校新入生の57%が中学3年時点で不登校だったという1時点のスナップショット）の
    // 背景・文脈として、通信制高校という受け皿自体が昭和45年度から令和8年度までの
    // 半世紀でどれだけ規模を拡大し、私立中心の構成に変わってきたかを見せるカード
    // （出典・相互確認の経緯はfutoukouStats.tsのコメント参照）。「学校基本調査」
    // ベースの超長期推移データで、本サイトでまだ扱っていない角度。
    slug: 'tsushinseisuii',
    addedAt: '2026-12-20',
    title: '通信制高校の生徒数、半世紀で2.1倍に',
    headlineValue: `${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.growthRatio}倍`,
    headlineLabel: `通信制高校の生徒数は昭和45年度の${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[0].total.toLocaleString()}人から令和8年度には${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.length - 1].total.toLocaleString()}人（速報値）に`,
    description: `文部科学省「学校基本調査」によると、通信制高校の生徒数は昭和45年度の${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[0].total.toLocaleString()}人から、令和8年度には${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.length - 1].total.toLocaleString()}人（速報値）へと約${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.growthRatio}倍に増えました。内訳も大きく変わっていて、私立が占める割合は昭和45年度の${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.firstPrivateSharePercent}%から、令和8年度には${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.latestPrivateSharePercent}%まで上昇しています（私立割合はどうする先生独自の試算）。中学3年時点で不登校だった生徒の57%が通信制高校に進学しているという調査結果（本サイトの'tsushinsei'カード参照）を踏まえると、この半世紀での私立を中心とした規模拡大が、不登校を経験した子どもたちの進路の選択肢を広げてきた面があるとみられます。`,
    tweetText: `通信制高校の生徒数は昭和45年度の${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[0].total.toLocaleString()}人から令和8年度には${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints[FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.length - 1].total.toLocaleString()}人へ、約${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.growthRatio}倍に（私立割合は${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.firstPrivateSharePercent}%→${FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.latestPrivateSharePercent}%）。文部科学省「学校基本調査」より。`,
    chart: {
      type: 'trend',
      unit: '人',
      data: FUTOUKOU_TSUSHINSEI_STUDENT_COUNT_TREND.dataPoints.map((d) => ({ label: d.label, value: d.total })),
    },
  },
  {
    // 2026-12-07追加。'yosan'カード（令和7年度予算を使った人数比の独自試算）、
    // 'shienin'カード（「校内教育支援センター支援員の配置」1事業の予算推移）とは別に、
    // 不登校対策（COCOLOプラン関連）予算「全体の総額」が令和9年度要求でいくらに
    // なったかを見せるカード（出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'gaisanyousei',
    addedAt: '2026-12-07',
    title: '不登校対策予算、来年度は125億円を要求',
    headlineValue: `${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku}億円`,
    headlineLabel: `不登校対策（COCOLOプラン関連）予算の${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.label}・要望額（${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.label}の${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku}億円から+${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increaseOku}億円）`,
    description: `文部科学省は、不登校対策（COCOLOプラン関連）予算の${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.label}・要望額として${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku}億円を示しました。${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.label}の${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku}億円から+${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increaseOku}億円（約${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increasePercent}%増）の要求です。同じ資料には「不登校児童生徒は、小・中・高で${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.futoukouCountContextText}にのぼり、過去最多の状況」とも記載されており、過去最多が続く中での増額要求となっています。${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku}億円はあくまで令和9年度の「要求・要望額」であり、今後の予算編成・国会審議を経て変動する可能性がある未確定の金額です。`,
    tweetText: `不登校対策（COCOLOプラン関連）予算、来年度（令和9年度）の要求・要望額は${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku}億円。今年度の${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku}億円から+${FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.increaseOku}億円の増額要求です（まだ未確定）。`,
    chart: {
      type: 'bars',
      caption: '不登校対策（COCOLOプラン関連）予算の総額。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.label, value: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.priorYear.budgetOku, unit: '億円' },
        { label: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.label, value: FUTOUKOU_BUDGET_REQUEST_R9_TOTAL.requestYear.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-12-08追加。既存の'chouki'カード（FUTOUKOU_ABSENCE_OVER_90DAYS）は欠席日数
    // 90日以上の割合の経年推移（小中合計のみ）だったが、こちらはR6単年について
    // 小学校・中学校それぞれの欠席日数の内訳を比較し、「長期化」の深刻さが中学校で
    // より際立っていることを見せるカード（出典・検証経緯はfutoukouStats.tsのコメント
    // 参照）。
    slug: 'kessekikikan',
    addedAt: '2026-12-08',
    title: '欠席90日以上、中学校は6割・小学校は4割強',
    headlineValue: `${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].juniorHighPercent}%`,
    headlineLabel: `中学校の不登校生徒のうち欠席日数90日以上の者の割合（${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.label}、小学校は${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].elementaryPercent}%）`,
    description: `不登校児童生徒のうち欠席日数90日以上（ほぼ通えていない状態）の割合は、小中合計では${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].totalPercent}%ですが、学校種別に見ると中学校${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].juniorHighPercent}%に対し小学校は${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].elementaryPercent}%と、中学校の方がはっきり高くなっています。逆に欠席日数30〜49日（比較的短期）の割合は小学校${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[0].elementaryPercent}%・中学校${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[0].juniorHighPercent}%と逆転しており、学年が上がるほど不登校が長期化しやすい傾向がうかがえます。`,
    tweetText: `不登校の子のうち欠席90日以上（ほぼ通えていない状態）の割合は、中学校${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].juniorHighPercent}%・小学校${FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories[2].elementaryPercent}%。学年が上がるほど長期化しやすい傾向がうかがえます。`,
    chart: {
      type: 'bars',
      caption: '不登校児童生徒の欠席日数の内訳（学校種別、令和6年度）。',
      stats: FUTOUKOU_ABSENCE_DAYS_BY_LEVEL_R6.categories.flatMap((c) => [
        { label: `${c.range}（小学校）`, value: c.elementaryPercent, unit: '%' },
        { label: `${c.range}（中学校）`, value: c.juniorHighPercent, unit: '%' },
      ]),
    },
  },
  {
    // 2026-12-09追加。'shussekiritsu'カード（FUTOUKOU_SUPPORT_INSTITUTION_ATTENDANCE）は
    // 学校側の統計（令和6年度）を使って教育支援センターとフリースクール等の「出席扱い」
    // 率の差を見せていたが、こちらは保護者が負担する費用（月謝・会費）という、本サイトで
    // まだ扱っていない角度のデータ。文部科学省が実施した現時点で唯一の全国調査（2015年・
    // 平成27年3月時点）であり、古いデータである旨を本文・ページ上に明記する
    // （出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'ryoukin',
    addedAt: '2026-12-09',
    title: 'フリースクールの月謝、平均は約3万3千円',
    headlineValue: FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.averageText,
    headlineLabel: `フリースクール等の民間団体・施設の月謝（会費）平均額（文部科学省調査、${FUTOUKOU_FREESCHOOL_SURVEY.surveyDate}、n=${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.n}）`,
    description: `文部科学省が全国のフリースクール等の民間団体・施設（474団体・施設に送付、${FUTOUKOU_FREESCHOOL_SURVEY.responseCount}件から回答、回収率${FUTOUKOU_FREESCHOOL_SURVEY.responseRatePercent}%）を対象に行った、現時点で唯一の全国調査（${FUTOUKOU_FREESCHOOL_SURVEY.surveyDate}）によると、月謝（会費）の平均は${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.averageText}（月謝を徴収している${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.n}団体の平均）。金額の分布を見ると「1万円超〜3万円以下」${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown[2].percent}%、「3万円超〜5万円以下」${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown[3].percent}%が多数を占める一方、「5万円超」も${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown[4].percent}%あり、幅があります。同じ調査では、在籍する小・中学生${FUTOUKOU_FREESCHOOL_SURVEY.enrollment.total.total.toLocaleString()}人のうち、在籍校で「出席扱い」とされた人は${FUTOUKOU_FREESCHOOL_SURVEY.enrollment.total.attendanceCounted.toLocaleString()}人（${FUTOUKOU_FREESCHOOL_SURVEY.enrollment.total.attendanceCountedPercent}%）でした。2015年の調査のため、現在の実態とは変化している可能性がある点に注意が必要です。`,
    tweetText: `フリースクール等の月謝（会費）、文部科学省の調査（唯一の全国調査、2015年時点）では平均${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.averageText}。「5万円超」の団体・施設も${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown[4].percent}%ありました。`,
    chart: {
      type: 'bars',
      caption: `フリースクール等の民間団体・施設の月謝（会費）の分布（文部科学省調査、${FUTOUKOU_FREESCHOOL_SURVEY.surveyDate}、n=${FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.n}）。`,
      stats: FUTOUKOU_FREESCHOOL_SURVEY.monthlyFee.breakdown.map((b) => ({
        label: b.range,
        value: b.percent,
        unit: '%',
      })),
    },
  },
  {
    // 2026-12-10追加。'gaisanyousei'カード（FUTOUKOU_BUDGET_REQUEST_R9_TOTAL）は
    // 不登校対策予算「全体の総額」を見せていたが、こちらはその内訳のうち、学校や
    // 教育支援センターに自分から来られない児童生徒・家庭への訪問型支援
    // （アウトリーチ）を広げるための個別事業にしぼったカード（出典・検証経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'autorichshien',
    addedAt: '2026-12-10',
    title: '「訪問支援」の予算、来年度は2.4倍の要求に',
    headlineValue: `${FUTOUKOU_BUDGET_OUTREACH_R9.increaseRatio}倍`,
    headlineLabel: `教育支援センターの「アウトリーチ支援体制強化」予算（${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label}）。${FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku}億円→${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku}億円`,
    description: `文部科学省の不登校対策（COCOLOプラン関連）予算の令和9年度概算要求のうち、「教育支援センターのアウトリーチ支援体制の強化」（学校や教育支援センターに自分からは来られない児童生徒・家庭を訪問して支援する体制づくりの予算）は、${FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.label}の${FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku}億円から${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label}は${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku}億円へと、${FUTOUKOU_BUDGET_OUTREACH_R9.increaseRatio}倍（+${FUTOUKOU_BUDGET_OUTREACH_R9.increaseOku}億円、約${FUTOUKOU_BUDGET_OUTREACH_R9.increasePercent}%増）の要求となっています。同じ資料では、不登校児童生徒の保護者等への相談支援体制強化にも2.1億円（令和7年度補正予算では1.7億円）が計上されるなど、「家庭から出てこられない・相談につながれない」ケースへの支援を広げる方向の予算要求が目立ちます。${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku}億円はあくまで${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label}であり、今後の予算編成・国会審議を経て変動する可能性がある未確定の金額です。`,
    tweetText: `学校や教育支援センターに自分から来られない子・家庭への「訪問支援（アウトリーチ）」予算、来年度の概算要求では今年度の${FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku}億円から${FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku}億円へ、${FUTOUKOU_BUDGET_OUTREACH_R9.increaseRatio}倍の要求に（まだ未確定）。`,
    chart: {
      type: 'bars',
      caption: '教育支援センターの「アウトリーチ支援体制強化」予算。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.label, value: FUTOUKOU_BUDGET_OUTREACH_R9.priorYear.budgetOku, unit: '億円' },
        { label: FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.label, value: FUTOUKOU_BUDGET_OUTREACH_R9.requestYear.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-12-12追加。既存カード群は「不登校児童生徒数」の総数・学年別・都道府県別
    // などを扱っているが、こちらは文科省の公表している学校種別（小学校／中学校）の
    // 人数（FUTOUKOU_YEARLY_TREND、相互確認済み）から本サイトが独自に算出した
    // 「小学生の占める割合」の経年推移。本サイトでまだ扱っていない「低年齢化」の
    // 角度（出典・計算式・「独自試算である」旨の注記はfutoukouStats.tsのコメント
    // 参照）。
    slug: 'teinenreika',
    addedAt: '2026-12-12',
    title: '不登校、小学生の割合が21%→39%に拡大',
    headlineValue: `${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].elementarySharePercent}%`,
    headlineLabel: `不登校児童生徒（小・中学校計）に占める小学生の割合（${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].label}、本サイトの独自試算）`,
    description: `文部科学省の公表数値（学校種別の不登校児童生徒数）をもとに本サイトで算出した割合です。平成26年度は不登校児童生徒（小・中学校計）のうち小学生は${FUTOUKOU_ELEMENTARY_SHARE_TREND[0].elementarySharePercent}%でしたが、${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].label}には${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].elementarySharePercent}%まで上昇。全体の不登校が増え続ける中で、より低い学年での不登校が広がっていることがうかがえます（この割合自体は文科省の公表値ではなく独自試算です）。`,
    tweetText: `不登校児童生徒（小・中学校計）に占める小学生の割合は、平成26年度の${FUTOUKOU_ELEMENTARY_SHARE_TREND[0].elementarySharePercent}%から${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].label}には${FUTOUKOU_ELEMENTARY_SHARE_TREND[FUTOUKOU_ELEMENTARY_SHARE_TREND.length - 1].elementarySharePercent}%に（本サイトの独自試算）。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: FUTOUKOU_ELEMENTARY_SHARE_TREND.map((d) => ({ label: d.year, value: d.elementarySharePercent })),
    },
  },
  {
    // 2026-12-14追加。'gaisanyousei'（予算総額）・'autorichshien'（アウトリーチ
    // 支援強化）と同じ出典PDF内の、まだカード化していない個別事業。「保護者支援」
    // という、本サイトでまだ扱っていない角度（出典・相互確認の経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'hogoshasodan',
    addedAt: '2026-12-14',
    title: '「保護者への相談支援」予算、来年度は2.1億円に',
    headlineValue: `${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku}億円`,
    headlineLabel: `不登校児童生徒の保護者等への相談支援体制強化予算（${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label}）。${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label}は${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku}億円`,
    description: `文部科学省の不登校対策（COCOLOプラン関連）予算の令和9年度概算要求のうち、「不登校児童生徒の保護者等への相談支援体制強化」（一人で悩みを抱え込まないよう、保護者を支援するための予算）は、${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label}の${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku}億円から${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label}は${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku}億円へと、+${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.increaseOku}億円（約${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.increasePercent}%増）の要求となっています。同じ資料では、学校や教育支援センターに自分から来られない児童生徒・家庭への訪問支援（アウトリーチ）の予算も2.4倍の要求となるなど、「家庭から出てこられない・相談につながれない」ケースへの支援を広げる方向の予算要求が目立ちます。${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku}億円はあくまで${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label}であり、今後の予算編成・国会審議を経て変動する可能性がある未確定の金額です。`,
    tweetText: `不登校の子を持つ保護者への相談支援予算、来年度の概算要求では${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label}の${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku}億円から${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku}億円へ、約${FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.increasePercent}%増の要求に（まだ未確定）。`,
    chart: {
      type: 'bars',
      caption: '不登校児童生徒の保護者等への相談支援体制強化予算。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.label, value: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.comparisonYear.budgetOku, unit: '億円' },
        { label: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.label, value: FUTOUKOU_BUDGET_PARENT_SUPPORT_R9.requestYear.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-12-15追加。'gaisanyousei'（予算総額）・'autorichshien'（アウトリーチ
    // 支援強化）・'hogoshasodan'（保護者への相談支援）と同じ出典PDF内の、まだ
    // カード化していない個別事業。他の3件と異なり前年度実績がない完全新規事業
    // という、本サイトでまだ扱っていない角度（出典・相互確認の経緯は
    // futoukouStats.tsのコメント参照）。
    slug: 'kyaria',
    addedAt: '2026-12-15',
    title: '来年度、新規で「不登校の子のキャリア教育」に1億円要求',
    headlineValue: `${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.budgetOku}億円`,
    headlineLabel: `不登校児童生徒を含めたキャリア教育の推進【新規】予算（${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.label}）`,
    description: `文部科学省の不登校対策（COCOLOプラン関連）予算の令和9年度概算要求には、「不登校児童生徒を含めたキャリア教育の推進」という新規事業が盛り込まれ、${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.budgetOku}億円が計上されています。これまでの既存事業（アウトリーチ支援体制の強化、保護者への相談支援体制強化など）とは異なり、前年度までの実績がない完全新規の事業です。同じ「教育支援センターの機能強化」のくくりの中では、アウトリーチ支援体制の強化（${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms[1].budgetOku}億円）、保護者への相談支援体制強化（${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms[2].budgetOku}億円）と並ぶ事業として要求されており、不登校の子どもへの支援が「学校に戻すこと」だけでなく、その先の進路選びまで視野に入れた形で広がっていることがうかがえます。${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.budgetOku}億円はあくまで${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.label}であり、今後の予算編成・国会審議を経て変動する可能性がある未確定の金額です。`,
    tweetText: `不登校対策予算の来年度概算要求に、新規事業「不登校児童生徒を含めたキャリア教育の推進」${FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.requestYear.budgetOku}億円が登場。学校に戻ることだけでなく、その先の進路選びまで支援の視野が広がっています（まだ未確定）。`,
    chart: {
      type: 'bars',
      caption: '「教育支援センターの機能強化」に関わる令和9年度概算要求の個別事業（未確定）。',
      stats: FUTOUKOU_BUDGET_CAREER_EDUCATION_R9.relatedPrograms.map((p) => ({
        label: p.label,
        value: p.budgetOku,
        unit: '億円',
      })),
    },
  },
  {
    // 2026-12-16追加。'gaisanyousei'・'autorichshien'・'hogoshasodan'・'kyaria'
    // （いずれも令和9年度概算要求の個別予算事業）とは異なる角度として、GIGAスクール
    // 構想の１人１台端末を使って児童生徒の心身の不調を早期に把握する取組の導入率を
    // 見せるカード（出典・検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'kokorokansatsu',
    addedAt: '2026-12-16',
    title: '1人1台端末で心の健康観察、中学校は60%に',
    headlineValue: `${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent}%`,
    headlineLabel: `１人１台端末等を使って児童生徒の心身の状況を把握している中学校の割合（${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.label}）`,
    description: `文部科学省のCOCOLOプラン（不登校対策）の進捗資料によると、${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.label}時点で、GIGAスクール構想の１人１台端末などを使って児童生徒の心身の状況を把握する取組を行っている学校は、小学校${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.elementaryPercent}%・中学校${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent}%。端末のアンケート機能などで日々の気分や体調の変化を記録し、不調のサインを早期に見つけて声かけにつなげる取組で、不登校の未然防止策の一つとして位置づけられています。この数値は不登校児童生徒に限った統計ではなく、全児童生徒を対象とした取組の実施率です。`,
    tweetText: `GIGAスクール端末を使って児童生徒の心身の状況を把握する取組、${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.label}は小学校${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.elementaryPercent}%・中学校${FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent}%で実施（文部科学省・COCOLOプラン進捗資料）。不登校の未然防止策の一つです。`,
    chart: {
      type: 'bars',
      caption: '１人１台端末等を使って児童生徒の心身の状況を把握している学校の割合。',
      stats: [
        { label: '小学校', value: FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.elementaryPercent, unit: '%' },
        { label: '中学校', value: FUTOUKOU_ICT_MENTAL_HEALTH_CHECK_R8.juniorHighPercent, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-17追加。'kounaishien'カード（令和6・7年度の設置率%）の続き。
    // 'kokorokansatsu'カードと同一出典のCOCOLOプラン進捗資料に、令和8年度時点の
    // 設置校数（実数のみ、%表記なし）が新たに記載されていたため追加した（出典・
    // 検証経緯はfutoukouStats.tsのコメント参照）。
    slug: 'kounaishienzou',
    addedAt: '2026-12-17',
    title: '「校内の居場所」、1年でさらに1,663校増加',
    headlineValue: `${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools.toLocaleString()}校`,
    headlineLabel: `「校内教育支援センター」の設置校数（小中学校合計、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.label}）`,
    description: `不登校（傾向）の児童生徒が校内で落ち着いて過ごせる場所「校内教育支援センター」の設置校数は、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.label}の${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools.toLocaleString()}校から、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.label}には${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools.toLocaleString()}校（小学校${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.elementarySchools.toLocaleString()}校・中学校${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.juniorHighSchools.toLocaleString()}校）まで増え、1年で${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools - FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools).toLocaleString()}校（約${(((FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools - FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools) / FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools) * 100).toFixed(1)}%）増加しました。この最新値は設置率（%）ではなく実際の設置校数で示されています。`,
    tweetText: `不登校の子が校内で落ち着いて過ごせる「校内教育支援センター」、設置校数は${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.label}に${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools.toLocaleString()}校（小学校${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.elementarySchools.toLocaleString()}・中学校${FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.juniorHighSchools.toLocaleString()}）。1年で約${(((FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools - FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools) / FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools) * 100).toFixed(1)}%増えました（文部科学省）。`,
    chart: {
      type: 'trend',
      unit: '校',
      data: [
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r6.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r6.schools },
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r7.schools },
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND.r8.schools },
      ],
    },
  },
  {
    // 2026-12-18追加。'scssw'カード（FUTOUKOU_SC_SSW_DEPLOYMENT、令和6年度のSC・SSW
    // 配置率%）とは異なる角度として、SC・SSWが実際に対応した件数の経年推移（令和5→7年度）
    // を見せるカード。特に「継続して支援が必要な児童生徒」へのSSW対応件数が2年で33%増と、
    // SCの対応件数（4.3%増）より大きく伸びている点を主役にする（出典・相互確認・計算式は
    // futoukouStats.tsのコメント参照）。
    slug: 'sswzouka',
    addedAt: '2026-12-18',
    title: 'SSWの「継続支援」対応件数、2年で33%増加',
    headlineValue: `${(
      ((FUTOUKOU_SC_SSW_CASES.ssw.r7 - FUTOUKOU_SC_SSW_CASES.ssw.r5) / FUTOUKOU_SC_SSW_CASES.ssw.r5) *
      100
    ).toFixed(1)}%`,
    headlineLabel: `SSW（スクールソーシャルワーカー）の継続支援対象児童生徒への対応件数の増加率（令和5→7年度、速報値）`,
    description: `文部科学省のCOCOLOプラン進捗資料によると、SSW（スクールソーシャルワーカー）が「継続して支援が必要な児童生徒」に対応した件数は、令和5年度の${FUTOUKOU_SC_SSW_CASES.ssw.r5.toLocaleString()}件から令和7年度（速報値）には${FUTOUKOU_SC_SSW_CASES.ssw.r7.toLocaleString()}件へと、約${(
      ((FUTOUKOU_SC_SSW_CASES.ssw.r7 - FUTOUKOU_SC_SSW_CASES.ssw.r5) / FUTOUKOU_SC_SSW_CASES.ssw.r5) *
      100
    ).toFixed(1)}%増加しました。同じ資料ではSC（スクールカウンセラー）の相談対応件数も${FUTOUKOU_SC_SSW_CASES.sc.r5.toLocaleString()}件から${FUTOUKOU_SC_SSW_CASES.sc.r7.toLocaleString()}件へと増えていますが、増加率は約${(
      ((FUTOUKOU_SC_SSW_CASES.sc.r7 - FUTOUKOU_SC_SSW_CASES.sc.r5) / FUTOUKOU_SC_SSW_CASES.sc.r5) *
      100
    ).toFixed(1)}%にとどまり、SSWによる継続的な支援対応の伸びの大きさが目立ちます。SC・SSWの対応件数は不登校児童生徒に限った件数ではなく学校教育全体における対応件数であり、令和7年度の数値はいずれも速報値（未確定）です。`,
    tweetText: `SSW（スクールソーシャルワーカー）が「継続して支援が必要な児童生徒」に対応した件数、令和5年度${FUTOUKOU_SC_SSW_CASES.ssw.r5.toLocaleString()}件→令和7年度${FUTOUKOU_SC_SSW_CASES.ssw.r7.toLocaleString()}件（速報値）と2年で約${(
      ((FUTOUKOU_SC_SSW_CASES.ssw.r7 - FUTOUKOU_SC_SSW_CASES.ssw.r5) / FUTOUKOU_SC_SSW_CASES.ssw.r5) *
      100
    ).toFixed(1)}%増（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: 'SSW（スクールソーシャルワーカー）の継続支援対象児童生徒への対応件数の推移（速報値）。',
      stats: [
        { label: '令和5年度', value: FUTOUKOU_SC_SSW_CASES.ssw.r5, unit: '件' },
        { label: '令和7年度', value: FUTOUKOU_SC_SSW_CASES.ssw.r7, unit: '件' },
      ],
    },
  },
  {
    // 2026-12-19追加。'kounaishien'カード（FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE、
    // R6・R7の設置率%）と'kounaishienzou'カード（FUTOUKOU_SCHOOL_SUPPORT_CENTER_COUNT_TREND、
    // R6〜R8の設置校数＝実数のみ）の間を埋める、R8時点の設置率（%）データ。別資料
    // （参考資料５）に全国平均の設置率が明記されていたため追加（出典・相互確認・
    // 計算式はfutoukouStats.tsのコメント参照）。伸び幅（ポイント差）が前年より
    // 縮小している点を主役にする。
    slug: 'kounaishienritsu8',
    addedAt: '2026-12-19',
    title: '「校内の居場所」設置率64.4%、伸びは鈍化',
    headlineValue: `${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent}%`,
    headlineLabel: `「校内教育支援センター」の設置率（全国平均、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.label}）`,
    description: `校内に設ける居場所「校内教育支援センター」の設置率（全国平均）は、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.label}の${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent}%から${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.label}には${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent}%（+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent).toFixed(1)}ポイント）、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.label}には${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent}%（+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent).toFixed(1)}ポイント）と上昇を続けています。ただし伸び幅は${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent).toFixed(1)}ポイントから${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent).toFixed(1)}ポイントへと縮小しており、特に中学校は${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.juniorHighPercent}%→${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.juniorHighPercent}%（+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.juniorHighPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.juniorHighPercent).toFixed(1)}ポイント）と伸びが鈍っています（小学校は${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.elementaryPercent}%→${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.elementaryPercent}%）。`,
    tweetText: `「校内教育支援センター」の設置率（全国平均）、${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.label}${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent}%→${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.label}${FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent}%。上昇は続くものの伸び幅は前年の+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent).toFixed(1)}ptから+${(FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent - FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent).toFixed(1)}ptへ縮小（文部科学省）。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: [
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r6.nationalPercent },
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r7.nationalPercent },
        { label: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.year, value: FUTOUKOU_SCHOOL_SUPPORT_CENTER_RATE_R8.r8.nationalPercent },
      ],
    },
  },
  {
    // 2026-12-22追加。「校内の居場所」('shienin'カード、支援員予算が2年で2倍超）や
    // COCOLOプラン関連予算の総額('gaisanyousei')・個別事業（アウトリーチ・保護者相談・
    // キャリア教育）はすでにカード化済み。同じ資料にある「SC・SSWの配置」予算は未使用
    // だったため追加。配置の"実績"（約97〜99%の学校に配置あり）を見せる'scssw'カードとは
    // 別物（出典・計算式はfutoukouStats.tsのコメント参照）。
    slug: 'scsswyosan',
    addedAt: '2026-12-22',
    title: 'SC・SSW配置の予算は95億円、伸びは全体より緩やか',
    headlineValue: `${FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku}億円`,
    headlineLabel: `「課題に応じた支援を実施するためのSC・SSWの配置」予算（${FUTOUKOU_BUDGET_SCSSW_R9.requestYear.label}、前年度の${FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku}億円から増額要求）`,
    description: `スクールカウンセラー（SC）・スクールソーシャルワーカー（SSW）による「課題に応じた支援」を実施するための予算は、${FUTOUKOU_BUDGET_SCSSW_R9.priorYear.label}の${FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku}億円から、${FUTOUKOU_BUDGET_SCSSW_R9.requestYear.label}には${FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku}億円（+${FUTOUKOU_BUDGET_SCSSW_R9.increaseOku}億円、+${FUTOUKOU_BUDGET_SCSSW_R9.increasePercent}%）が要求されています。ただし、不登校対策（COCOLOプラン）関連予算全体の増加率（+${FUTOUKOU_BUDGET_SCSSW_R9.totalProgramIncreasePercent}%、gaisanyouseiカード参照）と比べると伸びは緩やかで、校内教育支援センター支援員の配置（2年で2倍超、shieninカード参照）のような急増ではありません。令和9年度分は概算要求であり、今後の予算編成で変動する可能性があります。`,
    tweetText: `不登校の子を支えるSC・SSW（スクールカウンセラー・スクールソーシャルワーカー）の「課題に応じた支援」予算、来年度の概算要求は${FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku}億円（今年度${FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku}億円から+${FUTOUKOU_BUDGET_SCSSW_R9.increasePercent}%）。COCOLOプラン予算全体の伸び（+${FUTOUKOU_BUDGET_SCSSW_R9.totalProgramIncreasePercent}%）よりは緩やかな増額です（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: '「課題に応じた支援を実施するためのSC・SSWの配置」予算額の推移。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_BUDGET_SCSSW_R9.priorYear.label, value: FUTOUKOU_BUDGET_SCSSW_R9.priorYear.budgetOku, unit: '億円' },
        { label: FUTOUKOU_BUDGET_SCSSW_R9.requestYear.label, value: FUTOUKOU_BUDGET_SCSSW_R9.requestYear.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    // 2026-12-23追加。これまでのカードは「不登校そのもの」の数・要因・支援を扱う
    // ものが中心だったが、本カードはいじめ防止対策推進法上の「重大事態」のうち、
    // 「長期欠席（第2号）」に関するものがどれだけあるかを見せる、本ファイルで
    // まだ扱っていない新しいテーマ（出典・検証経緯はlib/data/futoukouStats.tsの
    // コメント参照）。
    slug: 'ijimejuudaijitai',
    addedAt: '2026-12-23',
    title: 'いじめの「重大事態」、6割超が長期欠席に関するもの',
    headlineValue: `${FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2}件`,
    headlineLabel: `いじめの「重大事態」のうち「長期欠席」に関するもの（${FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}）`,
    description: `いじめ防止対策推進法上の「重大事態」（学校・教育委員会が調査義務を負う重いケース）は${FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}に${FUTOUKOU_IJIME_JUUDAIJITAI.r6.total.toLocaleString()}件（過去最多、前年度${FUTOUKOU_IJIME_JUUDAIJITAI.r5.total.toLocaleString()}件から+${FUTOUKOU_IJIME_JUUDAIJITAI.totalIncreasePercent}%）。このうち、いじめによって「相当の期間学校を欠席することを余儀なくされている疑い」があるとされたケース（第2号）は${FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2.toLocaleString()}件で、重大事態全体の${FUTOUKOU_IJIME_JUUDAIJITAI.type2SharePercent}%を占め、前年度（${FUTOUKOU_IJIME_JUUDAIJITAI.r5.type2.toLocaleString()}件）からも${FUTOUKOU_IJIME_JUUDAIJITAI.type2IncreaseCount}件増えました。学校基本調査上の「不登校」（年間30日以上の欠席等）とは定義・集計方法が異なる別の統計のため、直接比較はできません。`,
    tweetText: `いじめの「重大事態」、${FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}は${FUTOUKOU_IJIME_JUUDAIJITAI.r6.total.toLocaleString()}件で過去最多。うち「長期欠席を余儀なくされている疑い」があるケース（第2号）は${FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2.toLocaleString()}件で全体の${FUTOUKOU_IJIME_JUUDAIJITAI.type2SharePercent}%、前年度より${FUTOUKOU_IJIME_JUUDAIJITAI.type2IncreaseCount}件増（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: `重大事態の内訳（${FUTOUKOU_IJIME_JUUDAIJITAI.r6.label}）。第1号・第2号は重複あり（${FUTOUKOU_IJIME_JUUDAIJITAI.r6.type1And2Both}件）。前年度は総数${FUTOUKOU_IJIME_JUUDAIJITAI.r5.total.toLocaleString()}件・第2号${FUTOUKOU_IJIME_JUUDAIJITAI.r5.type2.toLocaleString()}件。`,
      stats: [
        { label: '重大事態 総数', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.total, unit: '件' },
        { label: '第1号（生命・心身・財産）', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.type1, unit: '件' },
        { label: '第2号（長期欠席）', value: FUTOUKOU_IJIME_JUUDAIJITAI.r6.type2, unit: '件' },
      ],
    },
  },
  {
    // 2026-12-24追加。既存の'chouki'カード（FUTOUKOU_ABSENCE_OVER_90DAYS、R1〜R6、
    // 小・中学校計で55%前後の高止まりを示す）に、令和7年度の最新値を加えたR7版。
    // R7は53.6%で前年度（54.2%）よりわずかに低下しており、'chouki'カードの「55%前後で
    // 高止まり」という見せ方とは異なる切り口（低下に転じたこと）を主役にするため、
    // 既存カードを書き換えず別slugとして追加した（出典・相互確認の経緯は
    // lib/data/futoukouStats.tsのFUTOUKOU_ABSENCE_OVER_90DAYS_R7のコメント参照）。
    slug: 'r7chouki',
    addedAt: '2026-12-24',
    title: '欠席90日以上の割合、令和7年度はわずかに低下',
    headlineValue: `${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 1].percent}%`,
    headlineLabel: `不登校児童生徒のうち欠席日数90日以上の者の割合（${FUTOUKOU_LATEST_R7.label}、小・中学校計、前年度${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 2].percent}%）`,
    description: `不登校児童生徒のうち欠席日数90日以上（ほぼ通えていない状態）の割合は、令和元年度から6年連続で55%前後の高止まりが続いていましたが、${FUTOUKOU_LATEST_R7.label}は${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 1].percent}%（前年度${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 2].percent}%）と、わずかに低下しました。人数では191,897人（前年度191,958人）で、不登校児童生徒数自体は増え続けている一方、そのうち「長期化」している子の割合はやや下がった形です。今後も高止まりが続くのか、低下傾向が定着するのか、引き続き注目したいデータです。`,
    tweetText: `不登校児童生徒のうち欠席日数90日以上の割合、${FUTOUKOU_LATEST_R7.label}は${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 1].percent}%（前年度${FUTOUKOU_ABSENCE_OVER_90DAYS_R7[FUTOUKOU_ABSENCE_OVER_90DAYS_R7.length - 2].percent}%）。令和元年度から6年続いた55%前後の高止まりから、わずかに低下しました（文部科学省）。`,
    chart: {
      type: 'trend',
      unit: '%',
      data: FUTOUKOU_ABSENCE_OVER_90DAYS_R7.map((d) => ({ label: d.year, value: d.percent })),
    },
  },
  {
    // 2026-12-25追加。'gaisanyousei'・'autorichshien'・'hogoshasodan'・'kyaria'・
    // 'scsswyosan'と同じ資料（令和9年度概算要求・参考資料６）内の別の個別事業。これまでの
    // 予算系カードは不登校の状態になった後の支援（校内の居場所・訪問支援・保護者相談・
    // SC/SSW等）が中心だったが、この事業は就学前（幼稚園・保育所等）から小学校への移行
    // （「幼保小接続」）の段階で不登校・いじめを防ぐための調査研究という、学校段階の
    // 「前」に踏み込んだ切り口（出典・相互確認の経緯はlib/data/futoukouStats.tsの
    // FUTOUKOU_BUDGET_EARLY_TRANSITION_R9のコメント参照）。令和9年度分は概算要求（未確定）。
    slug: 'setsuzoku',
    addedAt: '2026-12-25',
    title: '「幼保小接続」の不登校・いじめ対策研究、来年度は0.5億円に',
    headlineValue: `${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku}億円`,
    headlineLabel: `「幼保小接続による不登校・いじめ対策等に関する調査研究事業」${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label}（前年度${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku}億円から約${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increaseRatio}倍）`,
    description: `文部科学省の不登校対策（COCOLOプラン関連）予算の令和9年度概算要求には、幼稚園・保育所等から小学校への移行（「幼保小接続」）の段階で不登校・いじめを防ぐための「幼保小接続による不登校・いじめ対策等に関する調査研究事業」が盛り込まれています。予算額は${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.label}の${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku}億円から、${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label}には${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku}億円へ、約${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increaseRatio}倍（+${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increaseOku}億円、約${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increasePercent}%増）の要求となっています。金額自体はCOCOLOプラン関連予算全体（125億円）の中ではごく小さいものですが、不登校になった後の支援だけでなく、小学校入学前後という早い段階からの予防研究にも目が向き始めていることがうかがえます。${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku}億円はあくまで${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label}であり、今後の予算編成・国会審議を経て変動する可能性がある未確定の金額です。`,
    tweetText: `幼稚園・保育所等から小学校への移行期に不登校・いじめを防ぐ調査研究の予算、来年度の概算要求では今年度の${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku}億円から${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku}億円へ、約${FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.increaseRatio}倍の要求に（まだ未確定）。`,
    chart: {
      type: 'bars',
      caption: '「幼保小接続による不登校・いじめ対策等に関する調査研究事業」予算。令和9年度は概算要求（未確定）。',
      stats: [
        { label: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.label, value: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.priorYear.budgetOku, unit: '億円' },
        { label: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.label, value: FUTOUKOU_BUDGET_EARLY_TRANSITION_R9.requestYear.budgetOku, unit: '億円' },
      ],
    },
  },
  {
    slug: 'kounaishienriyou',
    addedAt: '2026-12-26',
    title: '「校内の居場所」、実際に使っているのは不登校の子の18.7%',
    headlineValue: `${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent}%`,
    headlineLabel: `校内教育支援センター等で教員・支援員等から相談・指導を受けた不登校児童生徒の割合（小・中学校、${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.label}）`,
    description: `学校の中につくる居場所「校内教育支援センター」は、全国の公立小中学校での設置率が64.4%まで広がっています（令和8年6月時点）。ただし「設置されている」ことと「実際にそこで支援を受けている」ことは別問題です。文部科学省が${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.label}の調査から新たに調べ始めた「校内教育支援センター等で教員や支援員等による相談・指導を受けた児童生徒」は、小・中学校で${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.count.toLocaleString()}人、不登校児童生徒に占める割合は${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent}%にとどまりました（特別支援学校〔小・中学部〕は${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.specialNeeds.count}人・${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.specialNeeds.percent}%）。この項目は令和7年度調査からの新規調査項目のため、過去との比較はまだできません。「居場所をつくる」段階から「実際に使われる居場所にする」段階へ、課題が移りつつあることがうかがえる数字です。`,
    tweetText: `校内教育支援センターの設置率は64.4%まで広がったものの、実際にそこで相談・指導を受けた不登校の子は${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent}%（${FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.count.toLocaleString()}人）にとどまる。令和7年度から新たに調査が始まった項目です（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: '校内教育支援センターの設置率（令和8年6月時点、全国平均）と、実際にそこで相談・指導を受けた不登校児童生徒の割合（令和7年度、小・中学校）。調査時点が異なる点に注意。',
      stats: [
        { label: '設置率（R8）', value: 64.4, unit: '%' },
        { label: '利用率（R7）', value: FUTOUKOU_SUPPORT_CENTER_USAGE_R7.elementaryAndJuniorHigh.percent, unit: '%' },
      ],
    },
  },
  {
    // 2026-12-27追加。既存のSC・SSW関連カード（'scssw'＝配置率、'scsswyosan'＝配置予算、
    // 'sswzouka'＝SSWの対応件数の伸び等）は「配置の広がり」「予算」「対応件数の推移」を
    // 扱ってきたが、こちらはSCが実際に受けている相談の「中身」の内訳という新しい切り口。
    // 出典・検証経緯はlib/data/futoukouStats.tsのFUTOUKOU_SC_SOUDAN_NAIYOU_R6のコメント
    // 参照。
    slug: 'scsoudannaiyou',
    addedAt: '2026-12-27',
    title: 'SCへの相談、最も多いのは「不登校」',
    headlineValue: `${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].percent}%`,
    headlineLabel: `スクールカウンセラー（SC）への相談内容（${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}、相談件数計${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.total.toLocaleString()}件）のうち、最も多いのは「${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].label}」`,
    description: `文部科学省が公表しているスクールカウンセラー（SC）への相談内容の内訳（${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}、相談件数計${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.total.toLocaleString()}件）によると、最も多いのは「${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].label}」で${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].count.toLocaleString()}件（${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].percent}%）でした。この件数には児童生徒本人だけでなく保護者や教職員からの相談も含まれており、1回の相談が複数項目に該当する場合は主となる項目1つのみをカウントしています（対象校種の限定表記はありませんでした）。SCは不登校以外にも、いじめ・虐待・発達障害・ヤングケアラーなど幅広い相談に対応していることもわかります。`,
    tweetText: `スクールカウンセラーへの相談内容（${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}、計${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.total.toLocaleString()}件）、最多は「${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].label}」で${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories[0].percent}%（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: `スクールカウンセラーへの相談内容、割合が高い上位5項目（${FUTOUKOU_SC_SOUDAN_NAIYOU_R6.label}）。`,
      stats: [...FUTOUKOU_SC_SOUDAN_NAIYOU_R6.categories]
        .sort((a, b) => b.percent - a.percent)
        .slice(0, 5)
        .map((c) => ({ label: c.label, value: c.percent, unit: '%' })),
    },
  },
  {
    // 2026-12-29追加。既存の'shusseki'カード（学校外の機関等＋自宅ICT学習の出席扱い、
    // R6単年）・'shussekisuii'カード（学校外の機関等のみ、R1〜R6の経年推移）の続き。
    // 今回は「自宅でのICT等を活用した学習」側の令和7年度の値を追加する切り口（出典・
    // 相互確認の経緯はlib/data/futoukouStats.tsのFUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7の
    // コメント参照）。「学校外の機関等」の人数とは別の指標で、両者には重複があり得る点を
    // 出典資料の脚注どおり本文に明記した。
    slug: 'ictshusseki',
    addedAt: '2026-12-29',
    title: '自宅のICT学習を「出席扱い」に、前年度比8.7%増',
    headlineValue: `${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current.toLocaleString()}人`,
    headlineLabel: `自宅でのICT等を活用した学習活動を指導要録上出席扱いとした児童生徒数（小・中学校、${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label}、前年度${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.prev.toLocaleString()}人）`,
    description: `不登校の子が自宅でICT等（オンライン教材やタブレット学習など）を使って学習した場合に、学校がそれを「指導要録上出席扱い」と認める制度があります。文部科学省の調査によると、${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label}にこの仕組みで出席扱いとされた小・中学生は${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current.toLocaleString()}人（前年度${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.prev.toLocaleString()}人、約${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.increasePercent}%増）で、内訳は小学校${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.elementary.toLocaleString()}人・中学校${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.juniorHigh.toLocaleString()}人でした（特別支援学校〔小・中学部〕は${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.specialNeeds.current}人）。これは「学校外の機関等で相談・指導を受けて出席扱いになった」人数（小・中学校43,794人）とは別の指標で、出典資料には両者が重複する場合もあると注記されています。自宅からでも学びを「出席」として認める仕組みが、少しずつ広がっていることがうかがえます。`,
    tweetText: `自宅でICT等を使って学習し「出席扱い」になった不登校の小中学生は${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current.toLocaleString()}人（${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label}、前年度比約${FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.increasePercent}%増）。学校の外からでも「出席」を認める仕組みが広がっています（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: '自宅でのICT等を活用した学習活動を指導要録上出席扱いとした児童生徒数（小・中学校計）。',
      stats: [
        { label: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.prevLabel, value: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.prev, unit: '人' },
        { label: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.label, value: FUTOUKOU_ATTENDANCE_COUNTED_ICT_HOME_R7.elementaryAndJuniorHigh.current, unit: '人' },
      ],
    },
  },
  {
    // 2026-12-31追加。既存のR7関連カード（r7saishin・r7shinki・r7keizoku・r7soudan・
    // r7gakunen・r7todouhuken・r7koukou・r7chouki・ictshusseki）はいずれも小・中学校
    // （または小・中・高）全体の数字を扱っているが、こちらは「特別支援学校（小・中学部）」
    // という学校種に絞った不登校児童生徒数。全体の増加率が1.1%まで鈍化している
    // （r7saishinカード参照）のに対し、この学校種だけは19.9%増と際立って高い伸びを示し、
    // 過去最多を更新したという、本サイトでまだ扱っていない新しい切り口（出典・相互確認の
    // 経緯はlib/data/futoukouStats.tsのFUTOUKOU_SPECIAL_SUPPORT_SURGE_R7のコメント参照）。
    slug: 'tokushien',
    addedAt: '2026-12-31',
    title: '特別支援学校の不登校、1年で19.9%増え過去最多',
    headlineValue: `${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total.toLocaleString()}人`,
    headlineLabel: `特別支援学校（小・中学部）における不登校児童生徒数（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}、前年度${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal.toLocaleString()}人から${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.increasePercent}%増、過去最多）`,
    description: `文部科学省の${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}調査によると、特別支援学校（小・中学部）の不登校児童生徒数は${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total.toLocaleString()}人（前年度${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal.toLocaleString()}人）で過去最多を更新しました。増加率は${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.increasePercent}%で、前年度の増加率（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevIncreasePercent}%）を上回っています。内訳は小学部${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.elementary.toLocaleString()}人（前年度${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevElementary.toLocaleString()}人）、中学部${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.juniorHigh.toLocaleString()}人（前年度${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevJuniorHigh.toLocaleString()}人）で、1,000人当たりでは${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.per1000.toFixed(1)}人（前年度${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevPer1000}人）です。小・中・特別支援学校全体の不登校児童生徒数の増加率が${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.overallIncreasePercent}%まで鈍化する中、特別支援学校だけは際立って高い伸びを見せています。`,
    tweetText: `特別支援学校（小・中学部）の不登校児童生徒数は${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total.toLocaleString()}人。前年度（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal.toLocaleString()}人）から${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.increasePercent}%増え、過去最多を更新しました。全体の伸び（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.overallIncreasePercent}%増）と比べ際立って大きい増加率です（文部科学省）。`,
    chart: {
      type: 'bars',
      caption: '特別支援学校（小・中学部）の不登校児童生徒数（全体・小学部・中学部別）。',
      stats: [
        { label: `全体（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevLabel}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.prevTotal, unit: '人' },
        { label: `全体（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.total, unit: '人' },
        { label: `小学部（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.elementary, unit: '人' },
        { label: `中学部（${FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.label}）`, value: FUTOUKOU_SPECIAL_SUPPORT_SURGE_R7.juniorHigh, unit: '人' },
      ],
    },
  },
  {
    // 2027-01-01追加。既存カードは「問題行動・不登校等調査」（悉皆調査）の数字が
    // 中心だが、本カードは出典が異なる文部科学省委託のサンプル調査（詳細・注意点は
    // lib/data/futoukouStats.tsのFUTOUKOU_DEVELOPMENTAL_DISABILITY_R6のコメント
    // 参照）。「発達障害等のある子の不登校率は高いのか」という本サイトでまだ扱って
    // いない切り口だが、全国代表値ではないサンプル調査である旨をタイトル・本文の
    // 両方で明記する。
    slug: 'hattatsushougai',
    addedAt: '2027-01-01',
    title: '発達障害等のある子の不登校率、全体の約3.6倍（文科省サンプル調査）',
    headlineValue: `${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent}%`,
    headlineLabel: `発達障害等に該当する児童生徒の不登校率（全児童生徒は${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent}%、令和6年度の状況・令和7年度文部科学省委託調査）`,
    description: `文部科学省が委託した調査（全国${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyRequestedSchools.toLocaleString()}校に依頼し、${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyRespondedSchools}校が回答＝回答率${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.surveyResponseRatePercent}%）によると、発達障害（疑い含む）に関する特別支援学級在籍・通級指導・特別な教育的支援の求めのいずれかに該当する児童生徒の不登校率は${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent}%で、全児童生徒の${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent}%と比べて約${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.ratioVsAllStudents}倍でした（倍率はどうする先生による独自試算）。ただし本調査は悉皆調査ではなく、資料自身も「回答は地方によってばらつきがあり、結果が一部の地方に偏っている可能性がある」と注意しており、対象も小・中学校のみ（高校は含まず）です。全国の確定値として扱える数字ではない点にご注意ください。`,
    tweetText: `文科省委託調査によると、発達障害等に該当する子の不登校率は${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent}%。全児童生徒（${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent}%）の約${FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.ratioVsAllStudents}倍です（※回答率27.5%のサンプル調査、全国代表値ではありません）。`,
    chart: {
      type: 'bars',
      caption: '不登校率（%）。発達障害等に該当する区分別の内訳と、全児童生徒との比較。',
      stats: [
        { label: '全児童生徒', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.allStudents.total.percent, unit: '%' },
        { label: '特別支援学級在籍', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.specialClass.total.percent, unit: '%' },
        { label: '通級指導を受けていた', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.resourceRoom.total.percent, unit: '%' },
        { label: '通常学級・支援の求めあり', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.regularClassNeedsSupport.total.percent, unit: '%' },
        { label: 'いずれか該当（計）', value: FUTOUKOU_DEVELOPMENTAL_DISABILITY_R6.anyApplicable.total.percent, unit: '%' },
      ],
    },
  },
  {
    // 2027-01-02追加。'ijimejuudaijitai'カード（重大事態全体のうち第2号＝長期欠席に関する
    // ものが63.8%）の続き。今回は第1号（生命・心身・財産の被害、768件）を被害の内容で
    // 4区分（生命／身体／精神／金品等）に分けた内訳を見せる（出典・検証経緯はfutoukouStats.ts
    // のコメント参照）。「精神」は被害類型としての集計区分であり、個人の診断名・症状を
    // 示すものではない点に注意。
    slug: 'ijimejuudaijitaitaiyou',
    addedAt: '2027-01-02',
    title: 'いじめ重大事態、被害の内訳は「精神的な被害」が6割超',
    headlineValue: `${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].percent}%`,
    headlineLabel: `いじめ重大事態のうち生命・心身・財産の被害（第1号、${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.total.toLocaleString()}件）の態様別内訳で最も多いのは「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].label}」（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.label}）`,
    description: `いじめの「重大事態」のうち、長期欠席（不登校に近い区分、第2号）ではなく生命・心身・財産に重大な被害が生じた疑いがある「第1号」（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.total.toLocaleString()}件）を被害の内容で見ると、「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].label}」が${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].count.toLocaleString()}件（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].percent}%）で最も多く、次いで「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[1].label}」${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[1].count.toLocaleString()}件（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[1].percent}%）、「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[0].label}」${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[0].count.toLocaleString()}件（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[0].percent}%）、「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[3].label}」${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[3].count.toLocaleString()}件（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[3].percent}%）と続きます（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.label}、文部科学省）。「精神」は被害の類型としての集計区分であり、個別の診断名や症状の詳細を示すものではありません。`,
    tweetText: `いじめの「重大事態」のうち、生命・心身・財産に関わる被害（第1号、${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.total.toLocaleString()}件）を内容別に見ると、「${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].label}」が${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items[2].percent}%で最多でした（文部科学省、${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.label}）。`,
    chart: {
      type: 'bars',
      caption: `いじめ重大事態のうち第1号（生命・心身・財産の被害）${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.total.toLocaleString()}件の内訳（${FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.label}）。`,
      stats: FUTOUKOU_IJIME_JUUDAIJITAI_TYPE1_BREAKDOWN.items.map((i) => ({ label: i.label, value: i.percent, unit: '%' })),
    },
  },
];

export function getFutoukouDataCard(slug: string): FutoukouDataCard | null {
  return FUTOUKOU_DATA_CARDS.find((c) => c.slug === slug) || null;
}

// 新着順（addedAtが新しい順）に並べ替えたカード一覧。FutoukouSummaryGridが使う。
// 2026-11-10追加：「新しく追加されたものは🆕で、トップに出したい」との要望を受けて。
export function getFutoukouDataCardsSortedByNewest(): FutoukouDataCard[] {
  return [...FUTOUKOU_DATA_CARDS].sort((a, b) => (a.addedAt < b.addedAt ? 1 : a.addedAt > b.addedAt ? -1 : 0));
}

// addedAtがFUTOUKOU_NEW_BADGE_DAYS日以内なら🆕扱い。
export function isFutoukouCardNew(addedAt: string): boolean {
  const added = new Date(`${addedAt}T00:00:00+09:00`).getTime();
  const now = Date.now();
  const diffDays = (now - added) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays < FUTOUKOU_NEW_BADGE_DAYS;
}
