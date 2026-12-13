'use client';

import { useState } from 'react';
import { CATS } from '@/lib/categories';
import type { CareerField } from '@/lib/careerFields';
import { FACILITY_FEATURE_LABEL, type FacilityFeatureTag } from '@/lib/data/facilityFeatures';
import ExpertAvatar from '@/components/ExpertAvatar';

// 管理者が専門家本人に代わって写真をアップロードするための小さな部品
// （2026-12-13追加、app/api/admin/experts/photo/route.ts参照）。本人用の
// /expert/profileと同じアップロード処理を、運営側からexpert_idを指定して
// 呼べるようにしたもの。確認済み専門家カード1人につき1つ置く想定のため、
// ファイルの状態はこのコンポーネント内に閉じて持たせている。
function ExpertPhotoUploader({ expertId, photoUrl }: { expertId: string; photoUrl: string | null | undefined }) {
  const [currentUrl, setCurrentUrl] = useState(photoUrl || '');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function upload() {
    if (!file) return;
    setUploading(true);
    setError('');
    const body = new FormData();
    body.set('expert_id', expertId);
    body.set('photo', file);
    const res = await fetch('/api/admin/experts/photo', { method: 'POST', body });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || 'アップロードに失敗しました');
      return;
    }
    setCurrentUrl(data.photo_url);
    setFile(null);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
      <ExpertAvatar photoUrl={currentUrl} size={40} />
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        style={{ fontSize: 12 }}
      />
      <button className="btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }} disabled={!file || uploading} onClick={upload}>
        {uploading ? 'アップロード中…' : '写真を設定'}
      </button>
      {error && <span style={{ color: '#C0392B', fontSize: 12 }}>{error}</span>}
    </div>
  );
}

// 専門家の個別ページ（/experts/[id]）に出す案内バナー（画像＋リンク先）を
// 運営側から設定する小さな部品（2026-12-13追加）。
// 最初は「田村さんのところに3ヶ月プログラムのリンクとバナーを貼りたい」という
// 依頼を受けてON/OFFの専用フラグ（show_oyako_banner）として作ったが、「専門家が
// 自分でリンク貼ったり、バナー貼ったりもできるようにしたい」という追加の依頼を
// 受けて、本人の/expert/profileと同じpromo_banner_url・promo_link_urlの汎用欄に
// 一本化した（本人が自分で設定できるのに加えて、運営側からも代行設定できるように、
// 写真のExpertPhotoUploaderと同じ構成にしている）。
function ExpertBannerEditor({
  expertId,
  bannerUrl,
  linkUrl,
}: {
  expertId: string;
  bannerUrl: string | null | undefined;
  linkUrl: string | null | undefined;
}) {
  const [currentBannerUrl, setCurrentBannerUrl] = useState(bannerUrl || '');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [linkValue, setLinkValue] = useState(linkUrl || '');
  const [savedLinkValue, setSavedLinkValue] = useState(linkUrl || '');
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkSaved, setLinkSaved] = useState(false);
  const [linkError, setLinkError] = useState('');

  async function uploadBanner() {
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const body = new FormData();
    body.set('expert_id', expertId);
    body.set('banner', file);
    const res = await fetch('/api/admin/experts/banner', { method: 'POST', body });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setUploadError(data.error || 'アップロードに失敗しました');
      return;
    }
    setCurrentBannerUrl(data.promo_banner_url);
    setFile(null);
  }

  async function saveLink() {
    setLinkSaving(true);
    setLinkError('');
    setLinkSaved(false);
    const res = await fetch('/api/admin/experts/promo-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expert_id: expertId, promo_link_url: linkValue }),
    });
    const data = await res.json();
    setLinkSaving(false);
    if (!res.ok) {
      setLinkError(data.error || '失敗しました');
      return;
    }
    setSavedLinkValue(data.promo_link_url);
    setLinkSaved(true);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
      <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>個別ページの案内バナー（本人も/expert/profileから設定可）</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {currentBannerUrl && (
          <img src={currentBannerUrl} alt="" style={{ width: 80, height: 'auto', borderRadius: 6, border: '1px solid var(--border)' }} />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          style={{ fontSize: 12 }}
        />
        <button className="btn-secondary" style={{ fontSize: 12, padding: '4px 10px' }} disabled={!file || uploading} onClick={uploadBanner}>
          {uploading ? 'アップロード中…' : 'バナー画像を設定'}
        </button>
      </div>
      {uploadError && <span style={{ color: '#C0392B', fontSize: 12 }}>{uploadError}</span>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          className="input"
          style={{ fontSize: 12, padding: '4px 8px', flex: 1 }}
          placeholder="バナーのリンク先 https://..."
          value={linkValue}
          onChange={(e) => {
            setLinkValue(e.target.value);
            setLinkSaved(false);
          }}
        />
        <button
          className="btn-secondary"
          style={{ fontSize: 12, padding: '4px 10px' }}
          disabled={linkSaving || linkValue === savedLinkValue}
          onClick={saveLink}
        >
          {linkSaving ? '保存中…' : 'リンク先を保存'}
        </button>
      </div>
      {linkError && <span style={{ color: '#C0392B', fontSize: 12 }}>{linkError}</span>}
      {linkSaved && <span style={{ color: 'var(--main)', fontSize: 12 }}>保存しました</span>}
    </div>
  );
}

type UnverifiedExpert = {
  id: string;
  name: string;
  display_name?: string | null;
  email: string;
  credential: string;
  license_number: string;
  license_doc_path: string | null;
  verification_method?: 'upload' | 'call'; // 2026-10-30追加
  specialty_categories?: string[]; // 2026-10-30追加
  experienced_school_names?: string[]; // 2026-10-31追加（経験者が話せる学校名）
  career_fields?: CareerField[]; // 2026-11-03追加（経歴確認。本人の自己申告で、運営による裏付け確認は行わない）
  other_credentials?: string[]; // 2026-11-03追加（保有資格・その他、複数可）
  bio?: string | null; // 自己紹介文
  review_status?: string; // 'pending' | 'needs_fix'（一覧に残るのはこの2つ。rejectedは一覧から除外済み）
  review_note?: string | null;
  created_at: string;
  // 2026-12-04追加。公開側の結果ページ（PublicAnswerInvite）から「その場で回答→登録」
  // した場合に、どの相談にどんな回答を書いて登録に至ったかが分かるようにする。
  pending_answers?: { id: string; question: string; answer: string; created_at: string }[];
};

type VerifiedExpert = {
  id: string;
  name: string;
  display_name?: string | null;
  email: string;
  credential: string;
  license_number?: string | null;
  bio?: string | null;
  specialty_categories?: string[];
  experienced_school_names?: string[];
  career_fields?: CareerField[];
  other_credentials?: string[];
  photo_url?: string | null;
  promo_banner_url?: string | null; // 2026-12-13追加（/experts/[id]の案内バナー画像）
  promo_link_url?: string | null; // 2026-12-13追加（案内バナーのリンク先）
  created_at: string;
  // 2026-12-04追加。実際の稼働状況が分かるように集計して渡す。
  answer_count: number;
  last_answer_at: string | null;
};

type RecentConsultation = {
  id: string;
  category: string;
  question: string;
  author_id: string;
  hidden: boolean;
  request_type: 'ai' | 'expert';
  created_at: string;
  reports?: number;
};

type ReportedDailyComment = {
  id: string;
  question_slug: string;
  value: string;
  comment: string;
  comment_reports: number;
  comment_hidden: boolean;
  created_at: string;
};

type OverdueExpertRequest = {
  id: string;
  question: string;
  price_jpy: number | null;
  created_at: string;
  stripe_session_id: string | null;
};

type SidebarBanner = {
  enabled: boolean;
  image_url: string;
  link_url: string;
  alt_text: string;
};

type UnpaidPayoutSummary = {
  count: number;
  total: number;
};

type AiLimitHitSummary = {
  hitCount: number;
  uniqueUserCount: number;
};

// 希死念慮・自傷等の安全上書き（crisis_detected）が実際にどれくらいの頻度で発動しているか
// を把握するための集計。「AIがいつもその手の回答ばかりになっていないか（過剰発動では
// ないか）」を確認したいとの要望を受けて追加した（2026-10-14）。
type CrisisDetectedSummary = {
  realCount: number;
  realTotal: number;
};

// 閲覧数の上位表示用（2026-10-14追加）。
type TopViewedConsultation = {
  id: string;
  question: string;
  category: string;
  views: number;
  request_type: 'ai' | 'expert';
};

type PayoutResult = {
  paid: { expertName: string; amount: number; count: number }[];
  skipped: { expertName: string; amount: number; count: number; reason: string }[];
  errors: { expertName: string; message: string }[];
};

// 施設・学校からの費用・特徴タグ提案（未確認分、2026-11-07追加）。
type PendingFacilityInfo = {
  id: string;
  facility_type: 'free' | 'alternative' | 'online' | 'innovative';
  facility_no: number;
  facility_name: string;
  fee: string | null;
  features: FacilityFeatureTag[];
  photo_url: string | null;
  submitter_role: 'staff' | 'parent';
  submitter_contact: string | null;
  note: string | null;
  created_at: string;
};

const FACILITY_TYPE_LABEL: Record<PendingFacilityInfo['facility_type'], string> = {
  free: 'フリースクール',
  alternative: 'オルタナティブスクール',
  online: 'オンラインフリースクール',
  innovative: '独自教育の私立学校',
};

const FACILITY_DETAIL_PATH: Record<PendingFacilityInfo['facility_type'], string> = {
  free: '/gakko/free',
  alternative: '/gakko/alternative',
  online: '/gakko/online',
  innovative: '/gakko/innovative',
};

// 承認済みの施設・学校情報（学校側課金プランの土台＝優先掲載のON/OFF管理用、2026-11-07追加）。
type ApprovedFacilityInfo = {
  id: string;
  facility_type: 'free' | 'alternative' | 'online' | 'innovative';
  facility_no: number;
  facility_name: string;
  fee: string | null;
  features: FacilityFeatureTag[];
  featured: boolean;
  reviewed_at: string | null;
};

// 会員投稿イベント（未確認分、2026-12-13追加）。lib/eventSubmissions.tsのFutokoEvent
// 互換データとはフィールド名が違う（DBの生のカラム名のまま）点に注意。
type PendingEventSubmission = {
  id: string;
  title: string;
  organizer: string;
  target: 'parent' | 'professional' | 'both';
  format: 'online' | 'venue' | 'ondemand';
  prefecture: string | null;
  event_date: string | null;
  event_date_label: string;
  application_deadline: string | null;
  fee: number;
  fee_label: string;
  description: string;
  url: string;
  photo_url: string | null;
  submitter_role: 'professional' | 'experienced' | 'general';
  submitter_name: string;
  submitter_contact: string | null;
  created_at: string;
};

const EVENT_TARGET_LABEL: Record<PendingEventSubmission['target'], string> = {
  parent: '保護者向け',
  professional: '専門職・支援者向け',
  both: '保護者・専門職どちらも',
};

const EVENT_FORMAT_LABEL: Record<PendingEventSubmission['format'], string> = {
  online: 'オンライン',
  venue: '会場開催',
  ondemand: 'オンデマンド',
};

const EVENT_SUBMITTER_ROLE_LABEL: Record<PendingEventSubmission['submitter_role'], string> = {
  professional: '専門家',
  experienced: '経験者（先輩保護者）',
  general: '一般会員',
};

type RecentExpertAnswer = {
  id: string;
  question: string;
  expert_answer: string | null;
  expert_answer_helpful: boolean | null;
  created_at: string;
  experts: { name: string; credential: string } | null;
  // 主回答とは別に追加でついた回答（consultation_extra_answers）かどうか
  // （2026-12-04追加）。追加回答には利用者フィードバック機能が無い。
  is_extra?: boolean;
};

export default function AdminClient({
  unverifiedExperts,
  verifiedExperts,
  recentConsultations,
  reportedConsultations,
  reportedDailyComments,
  overdueExpertRequests,
  recentExpertAnswers,
  initialSidebarBanner,
  unpaidPayoutSummary,
  aiLimitHitSummary,
  crisisDetectedSummary,
  totalViews,
  topViewedConsultations,
  stripeConfigured,
  pendingFacilityInfo,
  approvedFacilityInfo,
  pendingEventSubmissions,
}: {
  pendingFacilityInfo: PendingFacilityInfo[];
  approvedFacilityInfo: ApprovedFacilityInfo[];
  pendingEventSubmissions: PendingEventSubmission[];
  unverifiedExperts: UnverifiedExpert[];
  verifiedExperts: VerifiedExpert[];
  recentConsultations: RecentConsultation[];
  reportedConsultations: RecentConsultation[];
  reportedDailyComments: ReportedDailyComment[];
  overdueExpertRequests: OverdueExpertRequest[];
  recentExpertAnswers: RecentExpertAnswer[];
  initialSidebarBanner: SidebarBanner;
  unpaidPayoutSummary: UnpaidPayoutSummary;
  aiLimitHitSummary: AiLimitHitSummary;
  crisisDetectedSummary: CrisisDetectedSummary;
  totalViews: number;
  topViewedConsultations: TopViewedConsultation[];
  stripeConfigured: boolean;
}) {
  const [experts, setExperts] = useState(unverifiedExperts);
  const [consultations, setConsultations] = useState(recentConsultations);
  const [reported, setReported] = useState(reportedConsultations);
  const [reportedComments, setReportedComments] = useState(reportedDailyComments);
  const [overdue, setOverdue] = useState(overdueExpertRequests);
  const [busy, setBusy] = useState<string | null>(null);
  const [banner, setBanner] = useState(initialSidebarBanner);
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bannerMessage, setBannerMessage] = useState('');
  const [payoutSummary, setPayoutSummary] = useState(unpaidPayoutSummary);
  const [payoutRunning, setPayoutRunning] = useState(false);
  const [payoutResult, setPayoutResult] = useState<PayoutResult | null>(null);
  const [payoutError, setPayoutError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [facilityInfoList, setFacilityInfoList] = useState(pendingFacilityInfo);
  const [featuredList, setFeaturedList] = useState(approvedFacilityInfo);
  const [eventSubmissionList, setEventSubmissionList] = useState(pendingEventSubmissions);

  async function reviewFacilityInfo(id: string, action: 'approve' | 'reject') {
    setBusy(id);
    const res = await fetch('/api/admin/facility-info/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    setBusy(null);
    if (res.ok) {
      setFacilityInfoList((list) => list.filter((f) => f.id !== id));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function reviewEventSubmission(id: string, action: 'approve' | 'reject') {
    setBusy(id);
    const res = await fetch('/api/admin/events/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    setBusy(null);
    if (res.ok) {
      setEventSubmissionList((list) => list.filter((e) => e.id !== id));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function toggleFeatured(id: string, action: 'set_featured' | 'unset_featured') {
    setBusy(id);
    const res = await fetch('/api/admin/facility-info/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    setBusy(null);
    if (res.ok) {
      setFeaturedList((list) =>
        list.map((f) => (f.id === id ? { ...f, featured: action === 'set_featured' } : f))
      );
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function viewLicenseDoc(id: string) {
    setBusy(id);
    const res = await fetch('/api/admin/experts/doc-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expert_id: id }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) {
      alert(data.error || '取得に失敗しました');
      return;
    }
    window.open(data.url, '_blank', 'noopener,noreferrer');
  }

  async function verifyExpert(id: string) {
    setBusy(id);
    const res = await fetch('/api/admin/experts/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expert_id: id, action: 'approve' }),
    });
    setBusy(null);
    if (res.ok) {
      setExperts((list) => list.filter((e) => e.id !== id));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  // 差し戻し：何を直してほしいかが本人に伝わらないと再提出できないため、理由の入力を必須にする。
  // 却下：却下理由は登録証の不備・期限切れなど事務的なものが大半で、ダッシュボード側に
  // 既に定型文があるため、本人への問い合わせを誘発する個別の理由入力は求めない
  // （2026-10-13、「理由を聞いて答える流れはやめたい」との指摘を受けて変更）。
  // 運営の内部メモとして一言残したい場合だけ、任意でnoteを入力できる。
  async function reviewExpert(id: string, action: 'needs_fix' | 'reject') {
    let note = '';
    if (action === 'needs_fix') {
      const input = window.prompt(
        '差し戻しの理由（本人に表示されます）を入力してください\n例：登録証の画像が不鮮明なため、再度ご提出ください',
        ''
      );
      if (input === null) return; // キャンセル
      if (!input.trim()) {
        alert('差し戻しには、本人に伝える理由の入力が必要です');
        return;
      }
      note = input.trim();
    }
    // reject時の確認ダイアログは呼び出し元（却下するボタンのonClick）で既に出しているので、ここでは出さない。
    setBusy(id);
    const res = await fetch('/api/admin/experts/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expert_id: id, action, note: note || undefined }),
    });
    setBusy(null);
    if (res.ok) {
      setExperts((list) => (action === 'reject' ? list.filter((e) => e.id !== id) : list));
      if (action === 'needs_fix') {
        setExperts((list) =>
          list.map((e) => (e.id === id ? { ...e, review_status: 'needs_fix', review_note: note } : e))
        );
      }
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function toggleHidden(id: string, hidden: boolean) {
    setBusy(id);
    const res = await fetch('/api/admin/consultations/hide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, hidden }),
    });
    setBusy(null);
    if (res.ok) {
      setConsultations((list) => list.map((c) => (c.id === id ? { ...c, hidden } : c)));
      setReported((list) => list.map((c) => (c.id === id ? { ...c, hidden } : c)));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function toggleCommentHidden(id: string, hidden: boolean) {
    setBusy(id);
    const res = await fetch('/api/admin/daily-comments/hide', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, hidden }),
    });
    setBusy(null);
    if (res.ok) {
      setReportedComments((list) => list.map((c) => (c.id === id ? { ...c, comment_hidden: hidden } : c)));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  function startEdit(c: RecentConsultation) {
    setEditingId(c.id);
    setEditText(c.question);
  }

  // プロンプトの文字数の目安などを変えたあと、既存の投稿（特にサンプル相談）を
  // 新しい設定で作り直したいケース向け（2026-10-13追加）。無料AI相談のみ対象。
  async function regenerateOne(id: string): Promise<boolean> {
    const res = await fetch('/api/admin/consultations/regenerate-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    return res.ok;
  }

  async function regenerateAnswer(id: string) {
    if (!window.confirm('この相談のAI回答を、今のプロンプト設定で作り直します。元の回答は上書きされます。よろしいですか？')) return;
    setBusy(id);
    const ok = await regenerateOne(id);
    setBusy(null);
    alert(ok ? 'AI回答を再生成しました' : '再生成に失敗しました');
  }

  // 「公開前に、これまでの回答を全部見直したい」という要望向け（2026-10-13、
  // 当初は「今日投稿した分だけ」だったが、サービス公開前の一括見直しに対象を広げた）。
  // 直近50件の一覧に含まれる無料AI相談すべてをまとめて再生成する
  // （1件ずつ順番に処理。Anthropic APIへの同時多発リクエストを避けるため並列化はしない）。
  const [bulkRegenerating, setBulkRegenerating] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ done: number; total: number } | null>(null);

  const allAiConsultations = consultations.filter((c) => c.request_type === 'ai');

  async function regenerateAllAi() {
    const targets = allAiConsultations;
    if (targets.length === 0) return;
    if (
      !window.confirm(
        `無料AI相談、${targets.length}件のAI回答をまとめて作り直します。元の回答は上書きされます。よろしいですか？`
      )
    )
      return;
    setBulkRegenerating(true);
    let okCount = 0;
    let ngCount = 0;
    for (let i = 0; i < targets.length; i++) {
      setBulkProgress({ done: i, total: targets.length });
      const ok = await regenerateOne(targets[i].id);
      if (ok) okCount++;
      else ngCount++;
    }
    setBulkProgress(null);
    setBulkRegenerating(false);
    alert(`完了：成功${okCount}件${ngCount ? `／失敗${ngCount}件` : ''}`);
  }

  // 「通報された相談」「相談一覧」の両方で同じカード見た目を使うための共通レンダラー
  // （通報件数バッジを両方に出したいので2026-10-12に関数へ切り出した）。
  function renderConsultationCard(c: RecentConsultation) {
    const cat = CATS[c.category as keyof typeof CATS] || CATS.other;
    return (
      <div key={c.id} className="card" style={{ opacity: c.hidden ? 0.5 : 1 }}>
        <div className="row">
          <div className={`cat-badge ${cat.cls}`}>{cat.label}</div>
          <span className="muted">{c.request_type === 'expert' ? '専門家' : 'AI'}</span>
          {!!c.reports && (
            <span
              className="muted"
              style={{ color: '#C0392B', fontWeight: 700, marginLeft: 'auto' }}
            >
              ⚠ 通報 {c.reports}件
            </span>
          )}
        </div>
        {editingId === c.id ? (
          <textarea
            className="input"
            style={{ width: '100%', minHeight: 80 }}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
          />
        ) : (
          <div className="qtext">{c.question}</div>
        )}
        <div className="muted">{new Date(c.created_at).toLocaleString('ja-JP')}</div>
        <div className="row" style={{ gap: 8 }}>
          <button
            className="btn-secondary"
            disabled={busy === c.id}
            onClick={() => toggleHidden(c.id, !c.hidden)}
          >
            {busy === c.id ? '処理中…' : c.hidden ? '表示に戻す' : '非表示にする'}
          </button>
          {editingId === c.id ? (
            <>
              <button className="btn-primary" disabled={busy === c.id} onClick={() => saveEdit(c.id)}>
                {busy === c.id ? '保存中…' : '保存'}
              </button>
              <button className="btn-secondary" disabled={busy === c.id} onClick={() => setEditingId(null)}>
                キャンセル
              </button>
            </>
          ) : (
            <button className="btn-secondary" disabled={busy === c.id} onClick={() => startEdit(c)}>
              本文を編集
            </button>
          )}
          {c.request_type === 'ai' && (
            <button className="btn-secondary" disabled={busy === c.id} onClick={() => regenerateAnswer(c.id)}>
              {busy === c.id ? '処理中…' : 'AI回答を再生成'}
            </button>
          )}
        </div>
      </div>
    );
  }

  async function saveEdit(id: string) {
    if (!editText.trim()) {
      alert('本文を入力してください');
      return;
    }
    setBusy(id);
    const res = await fetch('/api/admin/consultations/edit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, question: editText }),
    });
    setBusy(null);
    if (res.ok) {
      setConsultations((list) => list.map((c) => (c.id === id ? { ...c, question: editText.trim() } : c)));
      setReported((list) => list.map((c) => (c.id === id ? { ...c, question: editText.trim() } : c)));
      setEditingId(null);
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function refund(id: string) {
    if (!confirm('この相談の決済を返金します。よろしいですか？')) return;
    setBusy(id);
    const res = await fetch('/api/admin/refund', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setBusy(null);
    if (res.ok) {
      setOverdue((list) => list.filter((o) => o.id !== id));
    } else {
      const data = await res.json();
      alert(data.error || '失敗しました');
    }
  }

  async function runPayout() {
    if (!confirm(`未振込分（${payoutSummary.count}件・¥${payoutSummary.total.toLocaleString()}）を、Stripe設定済みの専門家へ一括送金します。よろしいですか？`)) return;
    setPayoutRunning(true);
    setPayoutError('');
    setPayoutResult(null);
    const res = await fetch('/api/admin/payout/run', { method: 'POST' });
    const data = await res.json();
    setPayoutRunning(false);
    if (!res.ok) {
      setPayoutError(data.error || '失敗しました');
      return;
    }
    setPayoutResult(data);
    const paidCount = (data.paid as PayoutResult['paid']).reduce((sum, p) => sum + p.count, 0);
    setPayoutSummary((s) => ({ count: s.count - paidCount, total: s.total - (data.paid as PayoutResult['paid']).reduce((sum, p) => sum + p.amount, 0) }));
  }

  async function saveBanner() {
    setBannerSaving(true);
    setBannerMessage('');
    const res = await fetch('/api/admin/sidebar-banner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(banner),
    });
    setBannerSaving(false);
    if (res.ok) {
      setBannerMessage('保存しました');
    } else {
      const data = await res.json();
      setBannerMessage(data.error || '保存に失敗しました');
    }
  }

  return (
    <div className="app-shell">
      <div className="header">
        <div style={{ fontWeight: 700, fontSize: 16 }}>管理画面</div>
      </div>
      <div className="main">
        <div style={{ fontWeight: 700 }}>施設・学校からの情報提案（未確認：{facilityInfoList.length}件）</div>
        <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
          {facilityInfoList.length === 0 ? (
            <div className="muted" style={{ fontSize: 13 }}>未確認の提案はありません。</div>
          ) : (
            facilityInfoList.map((f) => (
              <div key={f.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  <a href={`${FACILITY_DETAIL_PATH[f.facility_type]}/${f.facility_no}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                    {f.facility_name || `(no.${f.facility_no})`}
                  </a>
                  <span className="muted" style={{ fontWeight: 400, marginLeft: 6 }}>（{FACILITY_TYPE_LABEL[f.facility_type]}）</span>
                </div>
                {f.photo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.photo_url} alt="提案された写真" style={{ maxWidth: 240, borderRadius: 8, display: 'block' }} />
                )}
                {f.fee && <div style={{ fontSize: 13 }}>費用：{f.fee}</div>}
                {f.features.length > 0 && (
                  <div style={{ fontSize: 13 }}>
                    特徴タグ：{f.features.map((tag) => FACILITY_FEATURE_LABEL[tag]).join('、')}
                  </div>
                )}
                <div className="muted" style={{ fontSize: 12 }}>
                  提案者：{f.submitter_role === 'staff' ? '施設・学校の運営関係者' : '利用者・保護者（利用経験者）'}
                  {f.submitter_contact ? `（連絡先：${f.submitter_contact}）` : ''}
                </div>
                {f.note && <div className="muted" style={{ fontSize: 12 }}>補足：{f.note}</div>}
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button className="btn-primary" disabled={busy === f.id} onClick={() => reviewFacilityInfo(f.id, 'approve')}>
                    承認して掲載
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={busy === f.id}
                    onClick={() => {
                      if (window.confirm('この提案を却下します。よろしいですか？')) reviewFacilityInfo(f.id, 'reject');
                    }}
                  >
                    却下
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ fontWeight: 700, marginTop: 16 }}>
          会員投稿イベント・セミナー（未確認：{eventSubmissionList.length}件）
        </div>
        <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
          {eventSubmissionList.length === 0 ? (
            <div className="muted" style={{ fontSize: 13 }}>未確認の投稿はありません。</div>
          ) : (
            eventSubmissionList.map((e) => (
              <div key={e.id} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  <a href={e.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                    {e.title}
                  </a>
                  <span className="muted" style={{ fontWeight: 400, marginLeft: 6 }}>
                    （{EVENT_TARGET_LABEL[e.target]}・{EVENT_FORMAT_LABEL[e.format]}）
                  </span>
                </div>
                <div style={{ fontSize: 13 }}>主催：{e.organizer}</div>
                <div style={{ fontSize: 13 }}>{e.event_date_label}</div>
                {e.application_deadline && <div style={{ fontSize: 13 }}>申込締切：{e.application_deadline}</div>}
                <div style={{ fontSize: 13 }}>
                  参加費：{e.fee_label}
                  {e.prefecture ? `・会場：${e.prefecture}` : ''}
                </div>
                <div style={{ fontSize: 13 }}>{e.description}</div>
                {e.photo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.photo_url} alt="投稿されたチラシ画像" style={{ maxWidth: 240, borderRadius: 8, display: 'block' }} />
                )}
                <div className="muted" style={{ fontSize: 12 }}>
                  投稿者：{e.submitter_name}（{EVENT_SUBMITTER_ROLE_LABEL[e.submitter_role]}）
                  {e.submitter_contact ? `（連絡先：${e.submitter_contact}）` : ''}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button className="btn-primary" disabled={busy === e.id} onClick={() => reviewEventSubmission(e.id, 'approve')}>
                    承認して掲載
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={busy === e.id}
                    onClick={() => {
                      if (window.confirm('この投稿を却下します。よろしいですか？')) reviewEventSubmission(e.id, 'reject');
                    }}
                  >
                    却下
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ fontWeight: 700, marginTop: 16 }}>
          施設・学校の優先掲載管理（学校側課金プランの土台・現在は手動ON/OFF）
        </div>
        <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
          {featuredList.length === 0 ? (
            <div className="muted" style={{ fontSize: 13 }}>承認済みの施設・学校情報はまだありません。</div>
          ) : (
            featuredList.map((f) => (
              <div
                key={f.id}
                style={{
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  <a
                    href={`${FACILITY_DETAIL_PATH[f.facility_type]}/${f.facility_no}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: 'underline' }}
                  >
                    {f.facility_name || `(no.${f.facility_no})`}
                  </a>
                  <span className="muted" style={{ fontWeight: 400, marginLeft: 6 }}>
                    （{FACILITY_TYPE_LABEL[f.facility_type]}）
                  </span>
                  {f.featured && (
                    <span
                      className="chip chip-tag"
                      style={{ fontSize: 11, fontWeight: 700, marginLeft: 8, background: '#FFE49A' }}
                    >
                      PR・優先掲載中
                    </span>
                  )}
                </div>
                {f.fee && <div style={{ fontSize: 13 }}>費用：{f.fee}</div>}
                {f.features.length > 0 && (
                  <div style={{ fontSize: 13 }}>
                    特徴タグ：{f.features.map((tag) => FACILITY_FEATURE_LABEL[tag]).join('、')}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  {f.featured ? (
                    <button
                      className="btn-secondary"
                      disabled={busy === f.id}
                      onClick={() => toggleFeatured(f.id, 'unset_featured')}
                    >
                      優先掲載を解除
                    </button>
                  ) : (
                    <button
                      className="btn-primary"
                      disabled={busy === f.id}
                      onClick={() => toggleFeatured(f.id, 'set_featured')}
                    >
                      優先掲載にする
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ fontWeight: 700, marginTop: 16 }}>専門家への報酬振込</div>
        <div className="card" style={{ gap: 10, alignItems: 'flex-start' }}>
          {!stripeConfigured ? (
            <div className="muted" style={{ fontSize: 13 }}>決済機能の準備中のため、振込はまだ実行できません（STRIPE_SECRET_KEY未設定）。</div>
          ) : (
            <>
              <div className="muted" style={{ fontSize: 13 }}>
                未振込：{payoutSummary.count}件・¥{payoutSummary.total.toLocaleString()}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                Stripeアカウントの設定が完了している専門家にだけ送金します。未完了の専門家の分はスキップされ、設定が完了すれば次回対象になります。
              </div>
              <button className="btn-primary" onClick={runPayout} disabled={payoutRunning || payoutSummary.count === 0}>
                {payoutRunning ? '振込処理中…' : '今回分を一括振込する'}
              </button>
              {payoutError && <div style={{ color: '#C0392B', fontSize: 13 }}>{payoutError}</div>}
              {payoutResult && (
                <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {payoutResult.paid.map((p, i) => (
                    <div key={i} style={{ color: 'var(--main)' }}>✓ {p.expertName}：¥{p.amount.toLocaleString()}（{p.count}件）送金しました</div>
                  ))}
                  {payoutResult.skipped.map((s, i) => (
                    <div key={i} className="muted">－ {s.expertName}：¥{s.amount.toLocaleString()}（{s.count}件）{s.reason}のためスキップ</div>
                  ))}
                  {payoutResult.errors.map((e, i) => (
                    <div key={i} style={{ color: '#C0392B' }}>✕ {e.expertName}：送金エラー（{e.message}）</div>
                  ))}
                  {payoutResult.paid.length === 0 && payoutResult.skipped.length === 0 && payoutResult.errors.length === 0 && (
                    <div className="muted">対象の未振込分はありませんでした。</div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div style={{ fontWeight: 700, marginTop: 16 }}>ホーム画面サイドバーのバナー（PC表示のみ）</div>
        <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input
              type="checkbox"
              checked={banner.enabled}
              onChange={(e) => setBanner((b) => ({ ...b, enabled: e.target.checked }))}
            />
            表示する
          </label>
          <input
            className="input"
            placeholder="画像URL（例：https://...banner.png）"
            value={banner.image_url}
            onChange={(e) => setBanner((b) => ({ ...b, image_url: e.target.value }))}
          />
          <input
            className="input"
            placeholder="リンク先URL（アフィリエイトリンク等）"
            value={banner.link_url}
            onChange={(e) => setBanner((b) => ({ ...b, link_url: e.target.value }))}
          />
          <input
            className="input"
            placeholder="代替テキスト（画像が表示できない時用）"
            value={banner.alt_text}
            onChange={(e) => setBanner((b) => ({ ...b, alt_text: e.target.value }))}
          />
          {banner.enabled && banner.image_url && (
            <img src={banner.image_url} alt={banner.alt_text} style={{ maxWidth: 260, borderRadius: 8 }} />
          )}
          <div className="row">
            <button className="btn-primary" disabled={bannerSaving} onClick={saveBanner}>
              {bannerSaving ? '保存中…' : '保存する'}
            </button>
            {bannerMessage && <span className="muted">{bannerMessage}</span>}
          </div>
        </div>

        {/* 無料AI相談の1日10回の上限に実際に当たっている人の数（2026-10-13追加）。
            「もっと使いたい人」向け有料プランを作るかどうかの判断材料として、
            ユーザーには見せずにここでだけ確認する。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>AI相談の上限到達状況（直近30日）</div>
        <div className="card">
          <div className="qtext">
            1日10回の上限に当たった回数：{aiLimitHitSummary.hitCount}回（のべ{aiLimitHitSummary.uniqueUserCount}人）
          </div>
        </div>

        {/* 希死念慮・自傷等の安全上書き（ホットライン案内のみの回答）が実際にどのくらいの
            頻度で発動しているかの確認用（2026-10-14追加）。「AIがいつもその手の回答ばかりに
            なっていないか」を、印象ではなく実数で確認できるようにした。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>安全上書き（希死念慮等）の発動状況（直近30日）</div>
        <div className="card">
          <div className="qtext">
            実ユーザーの相談：{crisisDetectedSummary.realTotal}件中{crisisDetectedSummary.realCount}件
            {crisisDetectedSummary.realTotal > 0 &&
              `（${((crisisDetectedSummary.realCount / crisisDetectedSummary.realTotal) * 100).toFixed(1)}%）`}
          </div>
        </div>

        {/* 閲覧数は各相談カード・詳細ページに個別には出ているが、全体の合計や上位を
            まとめて見られる場所が無かったため追加（2026-10-14）。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>閲覧数</div>
        <div className="card">
          <div className="qtext">合計閲覧数：{totalViews.toLocaleString()}</div>
        </div>
        <div className="muted" style={{ margin: '4px 0 2px', fontSize: 12 }}>閲覧数が多い相談（上位10件）</div>
        {topViewedConsultations.length === 0 ? (
          <div className="muted" style={{ fontSize: 13 }}>まだ相談がありません。</div>
        ) : (
          topViewedConsultations.map((c, i) => {
            const cat = CATS[c.category] || CATS.other;
            return (
              <a
                key={c.id}
                href={`/result/${c.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="card"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, textDecoration: 'none' }}
              >
                <span className="muted" style={{ fontSize: 12, flex: '0 0 auto' }}>{i + 1}</span>
                <span className={`cat-badge ${cat.cls}`} style={{ fontSize: 11, padding: '2px 8px', flex: '0 0 auto' }}>
                  {cat.label}
                </span>
                <span className="qtext" style={{ flex: 1, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.question}
                </span>
                <span className="muted" style={{ fontSize: 12, flex: '0 0 auto' }}>👁 {c.views}</span>
              </a>
            );
          })
        )}

        <div style={{ fontWeight: 700, marginTop: 16 }}>専門家の本人確認待ち（{experts.length}件）</div>
        {experts.length === 0 && <div className="muted">確認待ちの専門家はいません。</div>}
        {experts.map((e) => (
          <div key={e.id} className="card">
            <div style={{ fontWeight: 700 }}>{e.credential}・{e.name}（本名）</div>
            {e.display_name && <div className="muted">表示名：{e.display_name}</div>}
            <div className="muted">{e.email}</div>
            <div className="muted">登録番号：{e.license_number || '（未入力）'}</div>
            {!!e.specialty_categories?.length && (
              <div className="muted">
                対応カテゴリ：{e.specialty_categories.map((k) => CATS[k]?.label || k).join('・')}
              </div>
            )}
            {!!e.experienced_school_names?.length && (
              <div className="muted">
                話せる学校：{e.experienced_school_names.join('・')}
              </div>
            )}
            {!!e.career_fields?.length && (
              <div className="muted">
                経歴（自己申告）：{e.career_fields.map((c) => (c.years ? `${c.field}（${c.years}年）` : c.field)).join('・')}
              </div>
            )}
            {!!e.other_credentials?.length && (
              <div className="muted">
                保有資格（その他）：{e.other_credentials.join('・')}
              </div>
            )}
            {!!e.bio && (
              <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>
                自己紹介文：{e.bio}
              </div>
            )}
            {!!e.pending_answers?.length && (
              <div style={{ marginTop: 4 }}>
                <div className="muted" style={{ fontWeight: 700 }}>
                  この相談を読んで回答を書き、その場で登録した可能性があります（公開は承認後）：
                </div>
                {e.pending_answers.map((pa) => (
                  <div
                    key={pa.id}
                    className="muted"
                    style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', marginTop: 4 }}
                  >
                    <div style={{ fontWeight: 700 }}>質問：{pa.question}</div>
                    <div style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>回答：{pa.answer}</div>
                  </div>
                ))}
              </div>
            )}
            {e.review_status === 'needs_fix' && (
              <div className="muted" style={{ color: 'var(--orange-text)' }}>
                差し戻し中（本人の再提出待ち）：{e.review_note}
              </div>
            )}
            {/* 「気軽に登録できる流れがいいな」との指摘を受けて（2026-10-31）、
                通話を前提とした案内文から、登録内容を読んで直接承認してよい
                （必要な場合のみ連絡する）という案内に変更。 */}
            {e.verification_method === 'call' && (
              <div className="muted" style={{ color: 'var(--orange-text)' }}>
                資格証の提出なし。登録内容（自己紹介文）を確認し、問題なければそのまま「確認済みにする」で承認してください。内容に確認したい点がある場合のみ、ご本人のメールアドレスへ連絡してください。
              </div>
            )}
            <div className="row">
              {e.verification_method !== 'call' && (
                <button className="btn-secondary" disabled={busy === e.id || !e.license_doc_path} onClick={() => viewLicenseDoc(e.id)}>
                  {e.license_doc_path ? (busy === e.id ? '取得中…' : '登録証を確認') : '登録証未提出'}
                </button>
              )}
              <button className="btn-primary" disabled={busy === e.id} onClick={() => verifyExpert(e.id)}>
                {busy === e.id ? '処理中…' : '確認済みにする'}
              </button>
            </div>
            <div className="row">
              <button className="btn-secondary" disabled={busy === e.id} onClick={() => reviewExpert(e.id, 'needs_fix')}>
                差し戻す
              </button>
              <button
                className="btn-secondary"
                style={{ color: '#C0392B' }}
                disabled={busy === e.id}
                onClick={() => {
                  if (window.confirm(`${e.name}さんを却下します。よろしいですか？`)) reviewExpert(e.id, 'reject');
                }}
              >
                却下する
              </button>
            </div>
          </div>
        ))}

        {/* Stripe登録の案内など、専門家への連絡は今のところ自動メールの仕組みが無く、
            運営から手動でメールする運用にしたため、確認済みの専門家の連絡先を
            ここでまとめて見られるようにした（2026-10-13）。
            2026-12-04、「名前・表示名・メールしか出ておらずわかりにくい」との
            指摘を受けて、①プロフィール内容（自己紹介文・対応カテゴリ・話せる
            学校名・経歴等）、②活動状況（回答数・最終回答日）を追加し、③稼働の
            多い順に並べ替えて一覧性を上げた。プロフィール本文は1人あたりの分量が
            まちまちなため、<details>で畳んでおき必要な人だけ開けるようにしている。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>確認済みの専門家（{verifiedExperts.length}件）</div>
        {verifiedExperts.length === 0 && <div className="muted">確認済みの専門家はまだいません。</div>}
        {[...verifiedExperts]
          .sort((a, b) => b.answer_count - a.answer_count || a.created_at.localeCompare(b.created_at))
          .map((e) => {
            const hasProfile =
              !!e.bio || !!e.specialty_categories?.length || !!e.experienced_school_names?.length || !!e.career_fields?.length || !!e.other_credentials?.length;
            return (
              <div key={e.id} className="card">
                <div style={{ fontWeight: 700 }}>
                  {e.credential}・{e.name}（本名）
                  {e.display_name && <span className="muted" style={{ fontWeight: 400 }}>　表示名：{e.display_name}</span>}
                </div>
                <div className="muted">
                  <a href={`mailto:${e.email}`}>{e.email}</a>
                  　登録日：{new Date(e.created_at).toLocaleDateString('ja-JP')}
                  {e.license_number && <>　登録番号：{e.license_number}</>}
                </div>
                <div className="muted" style={{ fontWeight: e.answer_count > 0 ? 700 : 400 }}>
                  活動状況：回答{e.answer_count}件
                  {e.last_answer_at
                    ? `（最終回答：${new Date(e.last_answer_at).toLocaleDateString('ja-JP')}）`
                    : e.answer_count === 0
                      ? '（まだ回答なし）'
                      : ''}
                </div>
                <ExpertPhotoUploader expertId={e.id} photoUrl={e.photo_url} />
                <ExpertBannerEditor expertId={e.id} bannerUrl={e.promo_banner_url} linkUrl={e.promo_link_url} />
                {hasProfile && (
                  <details>
                    <summary className="muted" style={{ cursor: 'pointer' }}>
                      プロフィールを見る
                    </summary>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                      {!!e.bio && (
                        <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>
                          自己紹介文：{e.bio}
                        </div>
                      )}
                      {!!e.specialty_categories?.length && (
                        <div className="muted">
                          対応カテゴリ：{e.specialty_categories.map((k) => CATS[k]?.label || k).join('・')}
                        </div>
                      )}
                      {!!e.experienced_school_names?.length && (
                        <div className="muted">
                          話せる学校：{e.experienced_school_names.join('・')}
                        </div>
                      )}
                      {!!e.career_fields?.length && (
                        <div className="muted">
                          経歴（自己申告）：{e.career_fields.map((c) => (c.years ? `${c.field}（${c.years}年）` : c.field)).join('・')}
                        </div>
                      )}
                      {!!e.other_credentials?.length && (
                        <div className="muted">
                          保有資格（その他）：{e.other_credentials.join('・')}
                        </div>
                      )}
                    </div>
                  </details>
                )}
              </div>
            );
          })}

        <div style={{ fontWeight: 700, marginTop: 16 }}>未回答の専門家向け相談（5日以上経過・{overdue.length}件）</div>
        {overdue.length === 0 && <div className="muted">対象の相談はありません。</div>}
        {overdue.map((o) => (
          <div key={o.id} className="card">
            <div className="qtext">{o.question}</div>
            <div className="muted">¥{(o.price_jpy || 0).toLocaleString()}・{new Date(o.created_at).toLocaleDateString('ja-JP')}</div>
            <button className="btn-secondary" disabled={busy === o.id} onClick={() => refund(o.id)}>
              {busy === o.id ? '処理中…' : '返金する'}
            </button>
          </div>
        ))}

        <div style={{ fontWeight: 700, marginTop: 16 }}>専門家の回答（直近30件・事後チェック用）</div>
        {recentExpertAnswers.length === 0 && <div className="muted">まだ回答された相談はありません。</div>}
        {recentExpertAnswers.map((a) => (
          <div key={a.id} className="card">
            <div className="row">
              <span style={{ fontWeight: 700 }}>
                {a.experts ? `${a.experts.credential}・${a.experts.name}` : '（専門家情報なし）'}
                {a.is_extra && (
                  <span
                    className="muted"
                    style={{ fontSize: 11, fontWeight: 700, border: '1px solid var(--border)', borderRadius: 999, padding: '1px 8px', marginLeft: 6 }}
                  >
                    追加回答
                  </span>
                )}
              </span>
              <span className="muted">{new Date(a.created_at).toLocaleDateString('ja-JP')}</span>
            </div>
            <div className="qtext">💬 {a.question}</div>
            <div className="qtext" style={{ whiteSpace: 'pre-wrap', background: 'var(--bg)', borderRadius: 8, padding: '8px 10px' }}>
              {a.expert_answer}
            </div>
            {!a.is_extra && (
              <div className="muted" style={{ fontSize: 12 }}>
                利用者フィードバック：
                {a.expert_answer_helpful === true && '👍 参考になった'}
                {a.expert_answer_helpful === false && '👎 あまり'}
                {a.expert_answer_helpful === null && '（未評価）'}
              </div>
            )}
          </div>
        ))}

        {/* 通報された相談（2026-10-12追加）。直近50件の一覧に埋もれると見逃されるため、
            通報が1件以上あるものだけを別枠で、件数が多い順に出す。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>通報された相談</div>
        {reported.length === 0 ? (
          <div className="muted">現在、通報はありません。</div>
        ) : (
          reported.map((c) => renderConsultationCard(c))
        )}

        {/* 「みんなのデータ」の任意コメントが通報された場合の確認・非表示切り替え
            （2026-10-17追加。コメント機能自体の設計意図はapp/api/daily-question/
            route.tsのコメント参照）。 */}
        <div style={{ fontWeight: 700, marginTop: 16 }}>通報されたコメント（みんなのデータ）</div>
        {reportedComments.length === 0 ? (
          <div className="muted">現在、通報はありません。</div>
        ) : (
          reportedComments.map((c) => (
            <div key={c.id} className="card" style={{ opacity: c.comment_hidden ? 0.5 : 1 }}>
              <div className="row">
                <span className="muted">{c.question_slug}</span>
                <span
                  className="muted"
                  style={{ color: '#C0392B', fontWeight: 700, marginLeft: 'auto' }}
                >
                  ⚠ 通報 {c.comment_reports}件
                </span>
              </div>
              <div className="qtext">{c.comment}</div>
              <div className="muted">{new Date(c.created_at).toLocaleString('ja-JP')}</div>
              <div className="row" style={{ gap: 8 }}>
                <button
                  className="btn-secondary"
                  disabled={busy === c.id}
                  onClick={() => toggleCommentHidden(c.id, !c.comment_hidden)}
                >
                  {busy === c.id ? '処理中…' : c.comment_hidden ? '表示に戻す' : '非表示にする'}
                </button>
              </div>
            </div>
          ))
        )}

        <div style={{ fontWeight: 700, marginTop: 16 }}>相談一覧（直近50件）</div>
        {allAiConsultations.length > 0 && (
          <div className="card" style={{ gap: 8 }}>
            <div className="muted">無料AI相談：{allAiConsultations.length}件</div>
            <button className="btn-secondary" disabled={bulkRegenerating} onClick={regenerateAllAi}>
              {bulkRegenerating
                ? `再生成中…（${bulkProgress ? bulkProgress.done + 1 : 1}/${allAiConsultations.length}）`
                : 'AI相談をまとめて再生成（公開前の一括見直し）'}
            </button>
          </div>
        )}
        {consultations.map((c) => renderConsultationCard(c))}
      </div>
    </div>
  );
}
