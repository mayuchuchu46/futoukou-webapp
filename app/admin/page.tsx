import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { deleteExpiredLicenseDocs } from '@/lib/expertLicenseDoc';
import { isStripeConfigured } from '@/lib/stripe';
import AdminClient from './AdminClient';

// Cache Componentsではcookies()を読むコンポーネントをSuspense配下に置かないと、
// レンダリング結果がCDNの共有キャッシュに乗ってしまい、未ログインの訪問者にも
// 直前にアクセスした内容がそのまま配信される（instant=falseだけでは防げない）。
export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent() {
  const admin = await isAdmin();
  if (!admin) redirect('/admin/login');

  const supabase = getSupabaseAdmin();

  const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  // 以下のクエリは互いの結果に依存しない独立したものなので、1本ずつawaitして
  // 直列実行するのではなくPromise.allでまとめて投げ、Supabaseとの往復待ち時間を
  // 足し合わせない（管理画面を開くたび/更新するたびに重かった問題への対処、2026-11-07）。
  const [
    licenseDocsResult,
    unverifiedExpertsResult,
    verifiedExpertsResult,
    recentConsultationsResult,
    reportedConsultationsResult,
    reportedDailyCommentsResult,
    overdueExpertRequestsResult,
    unpaidPayoutRowsResult,
    aiLimitHitRowsResult,
    crisisCheckRowsResult,
    viewRowsResult,
    topViewedConsultationsResult,
    sidebarBannerResult,
    recentExpertAnswersRawResult,
    pendingFacilityInfoResult,
    approvedFacilityInfoResult,
    pendingEventSubmissionsResult,
    pendingExpertAnswersRawResult,
    expertAnswerStatsRawResult,
    recentExtraAnswersRawResult,
    extraAnswerStatsRawResult,
  ] = await Promise.all([
    // 運営の確認完了から一定期間が過ぎた登録証（本人確認書類）を自動削除する。
    // 専用のスケジューラは設けず、運営がこの管理画面を開いたタイミングで実行する。
    deleteExpiredLicenseDocs(),

    // 'rejected'（却下済み）は運営側でこれ以上やることが無いので、一覧から外す
    // （2026-10-13、却下した相手がいつまでも「本人確認待ち」に残り続けていたのを修正）。
    // 'needs_fix'（差し戻し・本人の再提出待ち）は、今は運営側のアクション待ちではないが、
    // 状況を把握できるよう引き続き一覧に残す。
    supabase
      .from('experts')
      .select('id, name, display_name, email, credential, license_number, license_doc_path, verification_method, specialty_categories, experienced_school_names, career_fields, other_credentials, bio, review_status, review_note, created_at')
      .in('review_status', ['pending', 'needs_fix'])
      .order('created_at', { ascending: true }),

    // 確認済みの専門家は上の一覧から外れてしまい、連絡先（メールアドレス）を
    // 確認する手段が無くなっていたため追加（2026-10-13、Stripe設定案内などを
    // 運営から直接メールする運用にしたことに伴う）。
    // 2026-12-04、「名前・表示名・メールしか出ておらずわかりにくい」との指摘を
    // 受けて、本人確認待ち一覧と同じプロフィール項目（自己紹介文・対応カテゴリ・
    // 話せる学校名・経歴等）も合わせて取得するよう拡張。
    supabase
      .from('experts')
      .select(
        // promo_banner_url・promo_link_url: 専門家の個別ページ（/experts/[id]）に出す
        // 案内バナー画像・リンク先（2026-12-13追加。本人が/expert/profileから自分で
        // 設定できるのに加え、運営側からもこの管理画面から代行設定できるようにした）。
        'id, name, display_name, email, credential, license_number, bio, specialty_categories, experienced_school_names, career_fields, other_credentials, photo_url, promo_banner_url, promo_link_url, created_at'
      )
      .eq('verified', true)
      .order('created_at', { ascending: true }),

    supabase
      .from('consultations')
      .select('id, category, question, author_id, hidden, request_type, created_at, reports')
      .order('created_at', { ascending: false })
      .limit(50),

    // 通報が1件以上ある相談は、直近50件の中に埋もれて見逃されないよう、
    // 直近50件とは別に新着順で取得して画面の先頭に出す（2026-10-12）。
    supabase
      .from('consultations')
      .select('id, category, question, author_id, hidden, request_type, created_at, reports')
      .gt('reports', 0)
      .order('reports', { ascending: false })
      .limit(50),

    // 「みんなのデータ」の任意コメントで通報されたものを、通報された相談と同じ考え方で
    // 別枠表示する（2026-10-17追加。コメント機能自体の説明はapp/api/daily-question/
    // route.tsのコメント参照）。
    supabase
      .from('daily_answers')
      .select('id, question_slug, value, comment, comment_reports, comment_hidden, created_at')
      .gt('comment_reports', 0)
      .order('comment_reports', { ascending: false })
      .limit(50),

    supabase
      .from('consultations')
      .select('id, question, price_jpy, created_at, stripe_session_id')
      .eq('request_type', 'expert')
      .eq('paid', true)
      .eq('expert_status', 'pending')
      .eq('refunded', false)
      .lt('created_at', fiveDaysAgo)
      .order('created_at', { ascending: true }),

    // 専門家への報酬の未振込分を、管理画面で一括振込ボタンを押す前に件数・金額で把握できるよう集計する。
    supabase
      .from('consultations')
      .select('expert_payout_jpy')
      .eq('payout_status', 'unpaid')
      .eq('expert_status', 'answered')
      .not('expert_id', 'is', null)
      .gt('expert_payout_jpy', 0),

    // 無料AI相談の1日10回の上限に、直近30日でどれだけの人が当たっているかを把握する
    // （「もっと使いたい人」向け有料プランを作るかどうかの判断材料、2026-10-13追加）。
    supabase
      .from('ai_limit_hits')
      .select('author_id')
      .gte('created_at', thirtyDaysAgo),

    // 希死念慮・自傷等の安全上書きが、実際にどのくらいの頻度で発動しているかの確認用
    // （「AIがいつもその手の回答ばかりになっていないか」を実数で見られるようにする、
    // 2026-10-14追加）。
    supabase
      .from('consultations')
      .select('crisis_detected')
      .eq('request_type', 'ai')
      .gte('created_at', thirtyDaysAgo),

    // 閲覧数（views）は各相談カード・詳細ページに個別には出ているが、全体の合計や
    // 上位をまとめて見られる場所が無かったため追加（2026-10-14、「どこで閲覧数見れる
    // んだっけ」という質問をきっかけに）。非表示（hidden）の相談は除く。
    supabase.from('consultations').select('views').eq('hidden', false),

    supabase
      .from('consultations')
      .select('id, question, category, views, request_type')
      .eq('hidden', false)
      .order('views', { ascending: false })
      .limit(10),

    supabase
      .from('sidebar_banners')
      .select('enabled, image_url, link_url, alt_text')
      .eq('id', 'default')
      .single(),

    // 専門家の回答は送信後すぐに公開されるため、運営が後から質をチェックできるよう、
    // 直近の回答を一覧表示する（事前審査はしない＝公開を遅らせない）。
    // consultationsからexpertsへの参照はexpert_id／requested_expert_idの2つあるため、
    // experts!expert_id と明示する（指定しないとPostgRESTがどちらか判断できずエラーになる）。
    supabase
      .from('consultations')
      .select('id, question, expert_answer, expert_answer_helpful, created_at, experts!expert_id(name, credential)')
      .eq('request_type', 'expert')
      .eq('expert_status', 'answered')
      .order('created_at', { ascending: false })
      .limit(30),

    // 施設・学校からの費用・特徴タグ提案（未確認分）。2026-11-07追加。
    supabase
      .from('facility_info_submissions')
      .select('id, facility_type, facility_no, facility_name, fee, features, photo_url, submitter_role, submitter_contact, note, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: true }),

    // 承認済みの施設・学校情報（学校側課金プランの土台＝優先掲載のON/OFF管理用）。
    // 2026-11-07追加。
    supabase
      .from('facility_info_submissions')
      .select('id, facility_type, facility_no, facility_name, fee, features, featured, reviewed_at')
      .eq('status', 'approved')
      .order('reviewed_at', { ascending: false })
      .limit(100),

    // 会員投稿イベント（未確認分）。2026-12-13追加。「自分のイベントをここに登録
    // できるようにするのどう？」との提案を受けて新設した投稿機能。即時公開はせず、
    // 運営が内容（不登校との関連・開催日等）を確認してから承認する
    // （app/api/admin/events/review/route.ts参照）。
    supabase
      .from('event_submissions')
      .select(
        'id, title, organizer, target, format, prefecture, event_date, event_date_label, application_deadline, fee, fee_label, description, url, photo_url, submitter_role, submitter_name, submitter_contact, created_at'
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: true }),

    // 本人確認待ちの専門家・経験者が、公開側の結果ページから「その場で回答→登録」
    // 導線（PublicAnswerInvite／/api/expert/public-answer）で書いた回答の下書き。
    // 「どういう流れで登録したのか知りたい」との要望を受けて追加（2026-12-04）。
    // 承認済みの行はapprove時に削除される（app/api/admin/experts/verify/route.ts参照）
    // ため、このテーブルに残っているのは常に未確認の相手の分のみ。
    supabase
      .from('expert_pending_answers')
      .select('id, expert_id, consultation_id, answer, created_at, consultations(question)')
      .order('created_at', { ascending: true }),

    // 確認済みの専門家・経験者ごとの活動状況（回答数・最終回答日）。
    // 2026-12-04追加。「実際にどれだけ稼働しているか分かるようにしたい」との
    // 指摘を受けて、expert_idごとに集計する（件数が少ない規模のため、集計関数を
    // 使わずJS側でgroup byする簡易な実装にしている）。
    supabase
      .from('consultations')
      .select('expert_id, created_at')
      .eq('expert_status', 'answered')
      .not('expert_id', 'is', null),

    // 主回答とは別に追加でついた回答（consultation_extra_answers、2026-12-04追加）。
    // 「事後チェック用」の直近回答一覧・活動状況の集計の両方に、主回答と合わせて
    // 含める（表示のみ対応のため、報酬・振込集計はここには含めない）。
    supabase
      .from('consultation_extra_answers')
      .select('id, answer, created_at, expert_id, consultations(question), experts(name, credential)')
      .order('created_at', { ascending: false })
      .limit(30),

    supabase.from('consultation_extra_answers').select('expert_id, created_at'),
  ]);
  void licenseDocsResult;

  const { data: unverifiedExperts } = unverifiedExpertsResult;
  const { data: verifiedExperts } = verifiedExpertsResult;
  const { data: recentConsultations } = recentConsultationsResult;
  const { data: reportedConsultations } = reportedConsultationsResult;
  const { data: reportedDailyComments } = reportedDailyCommentsResult;
  const { data: overdueExpertRequests } = overdueExpertRequestsResult;

  const { data: unpaidPayoutRows } = unpaidPayoutRowsResult;
  const unpaidPayoutSummary = {
    count: (unpaidPayoutRows || []).length,
    total: (unpaidPayoutRows || []).reduce((sum, r) => sum + (r.expert_payout_jpy || 0), 0),
  };

  const { data: aiLimitHitRows } = aiLimitHitRowsResult;
  const aiLimitHitSummary = {
    hitCount: (aiLimitHitRows || []).length,
    uniqueUserCount: new Set((aiLimitHitRows || []).map((r) => r.author_id)).size,
  };

  const { data: crisisCheckRows } = crisisCheckRowsResult;
  const crisisDetectedSummary = {
    realCount: (crisisCheckRows || []).filter((r) => r.crisis_detected).length,
    realTotal: (crisisCheckRows || []).length,
  };

  const { data: viewRows } = viewRowsResult;
  const totalViews = (viewRows || []).reduce((sum, r) => sum + (r.views || 0), 0);

  const { data: topViewedConsultations } = topViewedConsultationsResult;
  const { data: sidebarBanner } = sidebarBannerResult;
  const { data: recentExpertAnswersRaw } = recentExpertAnswersRawResult;
  const { data: pendingFacilityInfo } = pendingFacilityInfoResult;
  const { data: approvedFacilityInfo } = approvedFacilityInfoResult;
  const { data: pendingEventSubmissions } = pendingEventSubmissionsResult;
  const { data: pendingExpertAnswersRaw } = pendingExpertAnswersRawResult;
  const { data: expertAnswerStatsRaw } = expertAnswerStatsRawResult;
  const { data: recentExtraAnswersRaw } = recentExtraAnswersRawResult;
  const { data: extraAnswerStatsRaw } = extraAnswerStatsRawResult;

  // supabase-jsはこの形のjoinを配列型として推論するため、1件のオブジェクト（またはnull）に正規化する。
  // 追加回答（consultation_extra_answers、2026-12-04追加）も主回答と同じ並びで
  // 混ぜ込み、作成日時の新しい順に並べ直す。フィードバック（expert_answer_helpful）
  // は主回答にしかない機能なので、追加回答側は常にnull（未評価扱い）で表示する。
  const recentExpertAnswers = [
    ...(recentExpertAnswersRaw || []).map((row) => ({
      ...row,
      experts: Array.isArray(row.experts) ? row.experts[0] || null : row.experts,
    })),
    ...(recentExtraAnswersRaw || []).map((row) => {
      const consultation = Array.isArray(row.consultations) ? row.consultations[0] : row.consultations;
      return {
        id: row.id,
        question: consultation?.question || '（相談本文が見つかりませんでした）',
        expert_answer: row.answer,
        expert_answer_helpful: null,
        created_at: row.created_at,
        experts: Array.isArray(row.experts) ? row.experts[0] || null : row.experts,
        is_extra: true,
      };
    }),
  ]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 30);

  // expert_id別にグルーピングして、本人確認待ち一覧の各カードに紐づけられるようにする。
  const pendingExpertAnswersByExpertId = new Map<string, { id: string; question: string; answer: string; created_at: string }[]>();
  for (const row of pendingExpertAnswersRaw || []) {
    const consultation = Array.isArray(row.consultations) ? row.consultations[0] : row.consultations;
    const list = pendingExpertAnswersByExpertId.get(row.expert_id) || [];
    list.push({
      id: row.id,
      question: consultation?.question || '（相談本文が見つかりませんでした）',
      answer: row.answer,
      created_at: row.created_at,
    });
    pendingExpertAnswersByExpertId.set(row.expert_id, list);
  }
  const unverifiedExpertsWithPendingAnswers = (unverifiedExperts || []).map((e) => ({
    ...e,
    pending_answers: pendingExpertAnswersByExpertId.get(e.id) || [],
  }));

  // expert_idごとに回答数・最終回答日を集計し、確認済み一覧の各行にマージする。
  // 追加回答（consultation_extra_answers）も合わせて数える（2026-12-04追加。
  // 「回答0件」のまま表示されていたijdさんのケースのように、主回答が無くても
  // 追加回答だけはある状態を「未回答」のまま見せないため）。
  const answerStatsByExpertId = new Map<string, { count: number; lastAt: string }>();
  for (const row of [...(expertAnswerStatsRaw || []), ...(extraAnswerStatsRaw || [])]) {
    if (!row.expert_id) continue;
    const prev = answerStatsByExpertId.get(row.expert_id);
    if (!prev) {
      answerStatsByExpertId.set(row.expert_id, { count: 1, lastAt: row.created_at });
    } else {
      prev.count += 1;
      if (row.created_at > prev.lastAt) prev.lastAt = row.created_at;
    }
  }
  const verifiedExpertsWithStats = (verifiedExperts || []).map((e) => ({
    ...e,
    answer_count: answerStatsByExpertId.get(e.id)?.count || 0,
    last_answer_at: answerStatsByExpertId.get(e.id)?.lastAt || null,
  }));

  return (
    <AdminClient
      unverifiedExperts={unverifiedExpertsWithPendingAnswers}
      verifiedExperts={verifiedExpertsWithStats}
      recentConsultations={recentConsultations || []}
      reportedConsultations={reportedConsultations || []}
      reportedDailyComments={reportedDailyComments || []}
      aiLimitHitSummary={aiLimitHitSummary}
      crisisDetectedSummary={crisisDetectedSummary}
      totalViews={totalViews}
      topViewedConsultations={topViewedConsultations || []}
      overdueExpertRequests={overdueExpertRequests || []}
      recentExpertAnswers={recentExpertAnswers}
      initialSidebarBanner={
        sidebarBanner || { enabled: false, image_url: '', link_url: '', alt_text: '' }
      }
      unpaidPayoutSummary={unpaidPayoutSummary}
      stripeConfigured={isStripeConfigured()}
      pendingFacilityInfo={pendingFacilityInfo || []}
      approvedFacilityInfo={approvedFacilityInfo || []}
      pendingEventSubmissions={pendingEventSubmissions || []}
    />
  );
}
