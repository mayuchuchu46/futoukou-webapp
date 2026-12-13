import Link from 'next/link';
import { Suspense } from 'react';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import { SENPAI_CREDENTIAL } from '@/lib/config';
import EventSubmitForm from './EventSubmitForm';

// イベント投稿フォーム（2026-12-13追加）。「自分のイベントをここに登録できるように
// するのどう？」という提案を受けて新設。専門家・経験者（experts）または一般会員
// （members）としてログインしていないと投稿できない（なりすまし・スパム防止のため、
// 既存の会員登録の仕組みをそのまま使う）。投稿してもすぐには公開されず、運営が内容
// （不登校との関連・開催日等）を確認してから公開する（app/api/events/submit、
// app/api/admin/events/review参照）。
//
// Cache Componentsの制約上、cookies()を読むコンポーネントはSuspense配下に置く必要が
// あるため、ログイン確認部分を専用コンポーネントに分けている（app/account/page.tsx等
// と同じパターン）。
export const metadata = {
  title: 'イベント・セミナーを投稿する｜どうする先生',
  robots: { index: false },
};

export default function EventSubmitPage() {
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="pagetitle">イベント・セミナーを投稿する</h1>
          <div className="card" style={{ fontSize: 13, color: 'var(--muted)' }}>
            不登校の保護者・専門職・支援者向けのイベント・セミナーを投稿できます。投稿後すぐには公開されず、運営が内容（不登校に関連するものかどうか・開催日等）を確認したうえで、問題なければ「イベント・セミナー情報」一覧に掲載します。
          </div>
          <Suspense fallback={<div className="card">読み込み中…</div>}>
            <SubmitGate />
          </Suspense>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}

async function SubmitGate() {
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);

  if (!expert && !member) {
    return (
      <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
        <div style={{ fontSize: 14 }}>イベントの投稿には会員登録・ログインが必要です。</div>
        {/* 2026-12-13、「ログインした後に、このイベント登録ページの導線にいかないな」
            との指摘を受けて、?next=でログイン後にこのページへ戻るようにした
            （/account/login・/expert/loginはどちらもnextパラメータに対応済み）。 */}
        <Link href="/account/login?next=/gakko/event/submit" className="btn-primary" style={{ textAlign: 'center' }}>
          会員としてログイン
        </Link>
        <Link href="/expert/login?next=/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center' }}>
          専門家・経験者としてログイン
        </Link>
        <Link href="/senpai/register?next=/gakko/event/submit" className="muted" style={{ fontSize: 13, textAlign: 'center', textDecoration: 'underline' }}>
          先輩保護者（経験者）としてまだ登録していない方はこちら
        </Link>
      </div>
    );
  }

  const isSenpai = expert?.credential === SENPAI_CREDENTIAL;
  const defaultRole = expert ? (isSenpai ? 'experienced' : 'professional') : 'general';
  const loggedInAsLabel = expert ? (isSenpai ? '経験者（先輩保護者）' : '専門家') : '一般会員';
  const loggedInAsName = expert ? expert.display_name || expert.name : member?.name || member?.email || '';

  return (
    <>
      {/* 2026-12-13、「投稿した後に編集できるんだっけ？」との質問を受けて追加。
          自分の投稿の確認・編集はここから。 */}
      <Link href="/gakko/event/submit/mine" className="muted" style={{ fontSize: 13, textAlign: 'right', textDecoration: 'underline' }}>
        自分の投稿一覧・編集はこちら
      </Link>
      <EventSubmitForm defaultRole={defaultRole} loggedInAsLabel={loggedInAsLabel} loggedInAsName={loggedInAsName} />
    </>
  );
}
