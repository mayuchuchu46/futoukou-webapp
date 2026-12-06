import { getCurrentExpert } from '@/lib/expertAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import ExpertManagementPanel from './ExpertManagementPanel';

// 専門家・経験者としての管理内容（旧/expert/dashboard）をアカウントページに
// 統合したもの（2026-11-01、「アカウントページに、専門家や保護者の管理内容も
// 入れ込んじゃえばいい」との方針を受けて）。以前は専門家用ログイン（cookie）が
// 別建てで、ヘッダーの「マイページ」タブからしか辿れなかったため、そのタブが
// 何らかの理由で出なくなると専門家向け機能そのものが見えなくなる問題があった
// （2026-11-01、online_consult_url未マイグレーションによる実例）。
// このセクションは専門家としてログインしていない場合は何も表示しない
// （下にある「専門家として登録・ログイン」の案内カードのみが出る）。
//
// 2026-12-07、アカウントページ全体のUI見直しに合わせて、専門家としてログイン中は
// 必ず「専門家・経験者として」の見出し（.account-section-label）を添えるように
// した。以前は見出し無しでいきなりカードが始まり、会員向けの内容とどこで区切れて
// いるのか分かりにくかったため。
export default async function ExpertSection() {
  const expert = await getCurrentExpert();
  if (!expert) return null;

  if (!expert.verified) {
    const reviewStatus = expert.review_status || 'pending';

    if (reviewStatus === 'rejected') {
      return (
        <>
          <div className="account-section-label">専門家・経験者として</div>
          <div className="card">
            <div style={{ fontWeight: 700 }}>専門家・経験者としてのご登録について</div>
            <div className="qtext">
              この度は「どうする先生」登録にご関心をお寄せいただき、ありがとうございました。
              ご提出いただいた内容を確認した結果、今回は登録要件を満たしていることを確認できなかったため、ご登録を見送らせていただくこととなりました。
            </div>
            {expert.review_note && (
              <div className="qtext" style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 12px', fontSize: 13 }}>
                {expert.review_note}
              </div>
            )}
          </div>
        </>
      );
    }

    if (reviewStatus === 'needs_fix') {
      return (
        <>
          <div className="account-section-label">専門家・経験者として</div>
          <div className="card">
            <div style={{ fontWeight: 700 }}>ご登録内容の修正をお願いします</div>
            <div className="qtext">
              ご登録いただいた内容を確認したところ、以下の点についてご修正・再提出をお願いしたく、ご連絡いたしました。
            </div>
            {expert.review_note && (
              <div className="qtext" style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 12px', fontSize: 13 }}>
                {expert.review_note}
              </div>
            )}
            <a className="btn-primary" href="/expert/profile">登録内容を修正する</a>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="account-section-label">専門家・経験者として</div>
        <div className="card">
          <div style={{ fontWeight: 700 }}>本人確認中です</div>
          <div className="qtext">
            ご登録いただいた資格情報を、運営が確認しています。確認が完了するまで、相談への回答はできません。確認が完了すると、ここから相談への回答ができるようになります。
          </div>
        </div>
      </>
    );
  }

  const supabase = getSupabaseAdmin();
  // 2026-11-01、専門家への質問を恒久的に無料化したのに伴い、経験者をこの
  // キューから除外する理由（価格体系・報酬の違い）自体がなくなったため、常に含める。
  const { data: pending } = await supabase
    .from('consultations')
    .select('*')
    .eq('request_type', 'expert')
    .eq('paid', true)
    .eq('expert_status', 'pending')
    .or(`requested_expert_id.is.null,requested_expert_id.eq.${expert.id}`)
    .order('created_at', { ascending: true });

  // 「あとで見る」に退避済みの相談ID（本人ごと、2026-11-07追加）。回答待ちバッジの
  // 件数は「未確認」のものだけにしたいとの要望を受けて、pendingをここで分ける。
  // 2026-11-07、errorを無視していたバグを修正：テーブル未作成等でこのクエリが
  // エラーになった場合、dataがnullになりdeferredIdsが常に空になる＝「あとで見る」で
  // 退避したはずの相談が毎回全部「未確認」に戻って見えてしまっていた（実際に報告
  // された不具合）。エラー時はログに残し、退避なし（従来どおり全件を未確認扱い）
  // にフォールバックする。
  const { data: deferredRows, error: deferredError } = await supabase
    .from('expert_consultation_reviews')
    .select('consultation_id')
    .eq('expert_id', expert.id);
  if (deferredError) {
    console.error('[ExpertSection] expert_consultation_reviews の取得に失敗:', deferredError.message);
  }
  const deferredIds = new Set((deferredRows || []).map((r) => r.consultation_id));
  const newPending = (pending || []).filter((item) => !deferredIds.has(item.id));
  const deferredPending = (pending || []).filter((item) => deferredIds.has(item.id));

  const { data: answeredByMe } = await supabase
    .from('consultations')
    .select('*')
    .eq('expert_id', expert.id)
    .eq('expert_status', 'answered')
    .order('created_at', { ascending: false })
    .limit(20);

  // 「この方に直接相談をリクエストする」が押された件数（2026-11-01追加）。
  // オンライン相談リンク（online_consult_url）を既に設定済みなら、リクエストは
  // クライアント側でそちらへ直接誘導されるため記録されない。未設定の間だけ
  // ここで件数を見せ、設定を促す。
  const { count: consultRequestCount } = await supabase
    .from('consult_requests')
    .select('id', { count: 'exact', head: true })
    .eq('expert_id', expert.id);

  // 「報酬を見る」リンクは、質問・回答が恒久的に無料になった今、実際に報酬が発生した
  // 実績（2026-11-01以前の旧価格体系で回答した分）がある人にだけ出す（2026-11-01、
  // 「報酬のページがあるのはへんかな？」との指摘を受けて。無報酬のまま押しても
  // 「質問・回答は無料です」としか出ないリンクを常に出すのは実態と合わないため）。
  const { count: paidAnswerCount } = await supabase
    .from('consultations')
    .select('id', { count: 'exact', head: true })
    .eq('expert_id', expert.id)
    .eq('expert_status', 'answered')
    .gt('expert_payout_jpy', 0);

  return (
    <>
      <div className="account-section-label">専門家・経験者として</div>
      <ExpertManagementPanel
        expert={{ id: expert.id, name: expert.name, credential: expert.credential }}
        pending={newPending}
        deferredPending={deferredPending}
        answeredByMe={answeredByMe || []}
        consultRequestCount={!expert.online_consult_url ? consultRequestCount || 0 : 0}
        hasEarningsHistory={!!paidAnswerCount}
      />
    </>
  );
}
