import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import { SENPAI_CREDENTIAL } from '@/lib/config';
import { getOwnEventSubmissionForEdit, submissionStatusLabel } from '@/lib/eventSubmissions';
import EventSubmitForm from '../../EventSubmitForm';

// イベント投稿の編集ページ（2026-12-13追加）。投稿者本人のみ編集でき、編集すると
// 審査状況がpendingに戻る（app/api/events/submit/[id]/route.ts参照）。
export const metadata = {
  title: 'イベント・セミナー投稿の編集｜どうする先生',
  robots: { index: false },
};

export default async function EditEventSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="pagetitle">イベント・セミナー投稿の編集</h1>
          <Suspense fallback={<div className="card">読み込み中…</div>}>
            <EditGate id={id} />
          </Suspense>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}

async function EditGate({ id }: { id: string }) {
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);

  if (!expert && !member) {
    return (
      <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
        <div style={{ fontSize: 14 }}>編集には会員登録・ログインが必要です。</div>
        <Link href={`/account/login?next=/gakko/event/submit/${id}/edit`} className="btn-primary" style={{ textAlign: 'center' }}>
          会員としてログイン
        </Link>
        <Link href={`/expert/login?next=/gakko/event/submit/${id}/edit`} className="btn-secondary" style={{ textAlign: 'center' }}>
          専門家・経験者としてログイン
        </Link>
      </div>
    );
  }

  const submission = await getOwnEventSubmissionForEdit(id, expert?.id ?? null, member?.id ?? null);
  if (!submission) notFound();

  const isSenpai = expert?.credential === SENPAI_CREDENTIAL;
  const defaultRole = expert ? (isSenpai ? 'experienced' : 'professional') : 'general';
  const loggedInAsLabel = expert ? (isSenpai ? '経験者（先輩保護者）' : '専門家') : '一般会員';
  const loggedInAsName = expert ? expert.display_name || expert.name : member?.name || member?.email || '';

  return (
    <>
      <div className="card" style={{ fontSize: 13, color: 'var(--muted)' }}>
        現在のステータス：{submissionStatusLabel(submission.status)}
        {submission.status !== 'pending' && '（編集して保存すると、運営の再確認が終わるまで一時的に非公開になります）'}
      </div>
      <EventSubmitForm
        defaultRole={defaultRole}
        loggedInAsLabel={loggedInAsLabel}
        loggedInAsName={loggedInAsName}
        editSubmission={submission}
      />
    </>
  );
}
