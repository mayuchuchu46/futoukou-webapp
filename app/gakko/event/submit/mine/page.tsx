import Link from 'next/link';
import { Suspense } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import { getOwnEventSubmissions, submissionStatusLabel } from '@/lib/eventSubmissions';
import DeleteSubmissionButton from './DeleteSubmissionButton';

// 投稿者本人の投稿一覧ページ（2026-12-13追加）。「投稿した後に編集できるんだっけ？」
// との質問を受けて新設。/gakko/event/submit/[id]/editへの入口になる。
export const metadata = {
  title: '自分の投稿一覧｜どうする先生',
  robots: { index: false },
};

export default function MyEventSubmissionsPage() {
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="pagetitle">自分の投稿一覧</h1>
          <Suspense fallback={<div className="card">読み込み中…</div>}>
            <MySubmissionsGate />
          </Suspense>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}

async function MySubmissionsGate() {
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);

  if (!expert && !member) {
    return (
      <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
        <div style={{ fontSize: 14 }}>投稿一覧の確認には会員登録・ログインが必要です。</div>
        <Link href="/account/login?next=/gakko/event/submit/mine" className="btn-primary" style={{ textAlign: 'center' }}>
          会員としてログイン
        </Link>
        <Link href="/expert/login?next=/gakko/event/submit/mine" className="btn-secondary" style={{ textAlign: 'center' }}>
          専門家・経験者としてログイン
        </Link>
      </div>
    );
  }

  const submissions = await getOwnEventSubmissions(expert?.id ?? null, member?.id ?? null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Link href="/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center' }}>
        新しいイベント・セミナーを投稿する
      </Link>

      {submissions.length === 0 ? (
        <div className="card">まだ投稿がありません。</div>
      ) : (
        submissions.map((s) => (
          <div key={s.id} className="card" style={{ gap: 6, alignItems: 'stretch' }}>
            <div style={{ fontWeight: 700 }}>{s.title}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{s.event_date_label}</div>
            <div style={{ fontSize: 13 }}>ステータス：{submissionStatusLabel(s.status)}</div>
            {s.status === 'rejected' && s.admin_note && (
              <div style={{ fontSize: 13, color: '#C0392B' }}>運営からのコメント：{s.admin_note}</div>
            )}
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href={`/gakko/event/submit/${s.id}/edit`} className="btn-secondary" style={{ textAlign: 'center', flex: 1 }}>
                編集する
              </Link>
              <div style={{ flex: 1 }}>
                <DeleteSubmissionButton id={s.id} title={s.title} />
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
