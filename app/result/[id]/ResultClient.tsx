'use client';

import { Fragment, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Consultation, ConsultationExtraAnswer } from '@/lib/types';
import { getUid } from '@/lib/uid';
import { schoolAwareAnswerSectionLabel } from '@/lib/expertDisplay';
import { EXPERT_VOLUNTEER_MODE, SENPAI_CREDENTIAL } from '@/lib/config';
import ExpertAvatar from '@/components/ExpertAvatar';

// 「この回答をした人」が一目で分かるよう、テキストリンクだけでなく写真・自己紹介
// つきの簡易プロフィールカードにした（2026-11-01、「この回答をした人って感じで
// プロフィールが出る感じがいいかも。答えた人は目立ちたいわけだから」との指摘を
// 受けて、リンク1行だけの控えめな見た目から、名前・顔写真・自己紹介が目立つ
// カードに変更）。
function AnswererMiniProfile({ experts }: { experts: NonNullable<Consultation['experts']> }) {
  if (!experts.id) return null;
  const isSenpai = experts.credential === SENPAI_CREDENTIAL;
  const href = isSenpai ? `/senpai/${experts.id}` : `/experts/${experts.id}`;
  // experts.credentialはDB上の識別値（SENPAI_CREDENTIAL）のままなので、
  // 表示文言の「経験者」統一に合わせてここだけ固定文言に出し分ける
  // （2026-11-03、「先輩保護者じゃなく経験者に統一して」との指示）。
  const credentialLabel = isSenpai ? '経験者' : experts.credential;
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        textDecoration: 'none',
        color: 'inherit',
        background: 'var(--sub)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '10px 12px',
      }}
    >
      <ExpertAvatar photoUrl={experts.photo_url} size={56} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span style={{ fontWeight: 700, fontSize: 15 }}>{credentialLabel}・{experts.name}</span>
        {experts.bio && (
          <span className="muted qtext-clamp-2" style={{ fontSize: 12 }}>
            {experts.bio}
          </span>
        )}
        <span style={{ fontSize: 12, color: 'var(--main)', fontWeight: 700 }}>プロフィールを見る →</span>
      </div>
    </Link>
  );
}

// 専門家・経験者の回答がついた（またはつく予定の）相談の、AI回答の下に出す
// 追加セクション。
// 2026-11-01、専門家への質問を「AI回答に加えて、登録している専門家・経験者が
// 任意で回答してくれる」という単一の相談に統合したのに伴い、Stripe決済確認まわり
// （session_id・confirming・!item.paid表示）を撤去した。新しい相談は登録と同時に
// 必ずpaid:trueになるため、決済待ち・未決済の状態は存在しない。
//
// サーバー側は「会員ではない匿名の訪問者」として見えるべき初期状態（initialItem）を
// すでにSSR済み。ここではマウント後に本当のviewer_id（本人／会員かどうか）で
// 再取得し、ロック解除が必要なら表示を差し替える。
// 回答した専門家・経験者にとっては、回答すること自体が自分のプロフィールへの
// 露出・集客になる（2026-11-01、「専門家や保護者にとっては、自分のプロフィールに
// 誘導することが目的」との方針を受けて追加）。オンライン相談リンク（online_consult_url）
// を設定済みならそこへ直接誘導し、未設定なら「もっと相談したい」の意思表示を記録するだけに
// して、専門家側のダッシュボードに件数を表示し設定を促す（メール通知の基盤はまだ無いため）。
function ConsultRequestButton({ expertId, consultationId, onlineConsultUrl }: { expertId: string; consultationId: string; onlineConsultUrl?: string | null }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  if (onlineConsultUrl) {
    return (
      <a
        href={onlineConsultUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="btn-secondary"
        style={{ alignSelf: 'flex-start', fontSize: 13, padding: '6px 14px' }}
      >
        この方に直接相談する →
      </a>
    );
  }

  if (state === 'sent') {
    return <div className="muted" style={{ fontSize: 12 }}>お伝えしました。ありがとうございます。</div>;
  }

  return (
    <button
      type="button"
      className="btn-ghost"
      disabled={state === 'sending'}
      style={{ alignSelf: 'flex-start', fontSize: 13, padding: '4px 10px' }}
      onClick={async () => {
        setState('sending');
        try {
          await fetch('/api/expert/consult-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ expert_id: expertId, consultation_id: consultationId, author_id: getUid() }),
          });
        } finally {
          setState('sent');
        }
      }}
    >
      {state === 'sending' ? '…' : 'この方にもっと相談したい（ご本人に伝わります）'}
    </button>
  );
}

// 主回答（expert_answer）とは別に追加でついた回答（consultation_extra_answers、
// 2026-12-04追加）を表示するカード。「相談は何件でも掲載でいいよ」との指示を
// 受けて導入。見た目・ロック判定は主回答（上の各表示ブロック）と揃えてあるが、
// フィードバックボタン（参考になった／あまり）は主回答のみの機能（表示のみ対応の
// スコープ）のため、ここには出さない。
function ExtraAnswerCard({ item, extra }: { item: Consultation; extra: ConsultationExtraAnswer }) {
  if (extra.locked) {
    return (
      <div className="card" style={{ marginTop: 10 }}>
        <div className="answer-label">
          <Image src="/assets/icon_bulb.png" alt="" width={20} height={20} />
          {extra.experts
            ? `${extra.experts.credential === SENPAI_CREDENTIAL ? '経験者' : extra.experts.credential}・${extra.experts.name}さんの回答`
            : '専門家の回答'}
        </div>
        {extra.answer_snippet && (
          <div className="qtext" style={{ whiteSpace: 'pre-wrap' }}>
            {extra.answer_snippet}
          </div>
        )}
        <div className="blur-lines">
          <div />
          <div />
          <div />
        </div>
        <Link href={`/account/register?next=${encodeURIComponent(`/result/${item.id}`)}&membership=1`} className="btn-primary">
          この回答を読む →
        </Link>
        {EXPERT_VOLUNTEER_MODE ? (
          <div className="muted" style={{ fontSize: 12 }}>
            読むには無料の会員登録が必要です。
          </div>
        ) : (
          <div className="muted" style={{ fontSize: 12 }}>
            読むには読み放題会員の登録が必要です。
          </div>
        )}
        {extra.experts && <AnswererMiniProfile experts={extra.experts} />}
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 10 }}>
      <div className="answer-label">
        <Image src="/assets/icon_bulb.png" alt="" width={20} height={20} />
        {extra.experts
          ? `${extra.experts.credential === SENPAI_CREDENTIAL ? '経験者' : extra.experts.credential}・${extra.experts.name}さんの回答`
          : '専門家の回答'}
      </div>
      <div className="qtext" style={{ whiteSpace: 'pre-wrap' }}>
        {extra.answer}
      </div>
      {extra.experts && <AnswererMiniProfile experts={extra.experts} />}
      {extra.experts?.id && (
        <ConsultRequestButton
          expertId={extra.experts.id}
          consultationId={item.id}
          onlineConsultUrl={extra.experts.online_consult_url}
        />
      )}
      {extra.experts?.credential === SENPAI_CREDENTIAL && (
        <div className="muted" style={{ fontSize: 12 }}>
          ※ あくまでこの方個人の経験・感想です。
        </div>
      )}
    </div>
  );
}

export default function ResultClient({ id, initialItem }: { id: string; initialItem: Consultation }) {
  const [item, setItem] = useState<Consultation>(initialItem);
  const [feedbackSending, setFeedbackSending] = useState(false);

  async function sendFeedback(helpful: boolean) {
    setFeedbackSending(true);
    const res = await fetch('/api/consultations/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, author_id: getUid(), helpful }),
    });
    setFeedbackSending(false);
    if (res.ok) {
      setItem((prev) => ({ ...prev, expert_answer_helpful: helpful }));
    }
  }

  useEffect(() => {
    // 2026-12-06修正：以前は「新着50件」の一覧を取得してその中からこのidを
    // 探していたため、一覧の50件より古い相談だと見つからず、ログイン中の
    // 会員・本人確認済み専門家であってもロックが外れた表示に更新されない
    // 不具合があった（「経験者アカウントなのにみれない」との報告を受けて）。
    // id指定で直接この1件だけを取得するようにした。
    fetch(`/api/consultations?id=${encodeURIComponent(id)}&viewer_id=${getUid()}`)
      .then((r) => r.json())
      .then((data) => {
        const found = (data.consultations || [])[0];
        if (found) setItem(found as Consultation);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <Fragment>
    <div className="card">
      {item.refunded && (
        <div className="muted">
          この相談は、回答のお届けができなかったため運営にて非表示処理をいたしました。ご不便をおかけして申し訳ございません。
        </div>
      )}

      {!item.refunded && item.expert_status !== 'answered' && (
        <>
          <div className="answer-label">
            <Image src="/assets/icon_bulb.png" alt="" width={20} height={20} />
            専門家・経験者から回答コメントが届くことがあります
          </div>
          <div className="muted">
            登録している専門家・経験者が内容を確認し、任意のタイミングでテキストの回答を追加してくれることがあります。回答が届いた場合、このページに表示されます。
          </div>
        </>
      )}

      {!item.refunded && item.expert_status === 'answered' && item.locked && (
        <>
          <div className="answer-label">
            <Image src="/assets/icon_bulb.png" alt="" width={20} height={20} />
            {schoolAwareAnswerSectionLabel(item.question, item.experts?.credential, item.experts?.experienced_school_names)}
          </div>
          {/* 本文は見せないが、最初の1行だけ実際の文面を見せて「続きが気になる」
              感じを出す（2026-10-31、「ボカシは最初の1行だけみせるのどう？」との
              提案を受けて追加）。 */}
          {item.expert_answer_snippet && (
            <div className="qtext" style={{ whiteSpace: 'pre-wrap' }}>
              {item.expert_answer_snippet}
            </div>
          )}
          <div className="blur-lines">
            <div />
            <div />
            <div />
          </div>
          {/* 「今だけ無料」を前面に出した大きなオレンジの告知ボックス＋別建ての
              緑ボタン、という2段構えの見せ方だと、先に売り込まれている感じが
              出て身構えられてしまう（2026-11-21、「今だとかまえちゃいそう」との
              指摘を受けて変更）。「この回答を読む」という素直な行動のボタンを
              先に置き、「読むには登録が必要」という説明はその下に小さく添える
              だけにして、押した結果として登録が必要だと自然に分かる流れにした。
              2026-12-04、「この回答を読むを押すと、ダイレクトに会員登録の画面遷移
              するようにして」「目的は、いかに簡単に会員登録につなげるか」との
              指摘を受けて、遷移先を汎用の/accountから、このページに戻ってくる
              next付き・登録と同時に読み放題会員も有効化するmembership=1付きの
              /account/registerへ変更した（app/account/register/page.tsx参照）。 */}
          <Link href={`/account/register?next=${encodeURIComponent(`/result/${id}`)}&membership=1`} className="btn-primary">
            この回答を読む →
          </Link>
          {EXPERT_VOLUNTEER_MODE ? (
            <div className="muted" style={{ fontSize: 12 }}>
              読むには無料の会員登録が必要です。
            </div>
          ) : (
            <div className="muted" style={{ fontSize: 12 }}>
              読むには読み放題会員の登録が必要です。
            </div>
          )}
          {/* プロフィールカードは会員登録ボタンのあとに置く（2026-11-01、「プロフィールの
              位置は回答テキストのあとがよくない？」→「ぼかしのあとがいいよ」→「それが
              緑ボタンのあと」と3段階で調整した最終形）。 */}
          {item.experts && <AnswererMiniProfile experts={item.experts} />}
        </>
      )}

      {!item.refunded && item.expert_status === 'answered' && !item.locked && (
        <>
          <div className="answer-label">
            <Image src="/assets/icon_bulb.png" alt="" width={20} height={20} />
            {item.experts
              ? `${item.experts.credential === SENPAI_CREDENTIAL ? '経験者' : item.experts.credential}・${item.experts.name}さんの回答`
              : '専門家の回答'}
          </div>
          <div className="qtext" style={{ whiteSpace: 'pre-wrap' }}>
            {item.expert_answer}
          </div>
          {/* プロフィールカードは回答テキストのあとに置く（2026-11-01、「プロフィールの
              位置は回答テキストのあとがよくない？」との指摘を受けて、本文より前だった
              配置から変更）。専門家は/experts/[id]、経験者は/senpai/[id]とページが
              分かれているため、credentialで出し分ける（AnswererMiniProfile内で判定）。 */}
          {item.experts && <AnswererMiniProfile experts={item.experts} />}
          {item.experts?.id && (
            <ConsultRequestButton
              expertId={item.experts.id}
              consultationId={item.id}
              onlineConsultUrl={item.experts.online_consult_url}
            />
          )}
          {/* 経験者の回答は、あくまで一個人の経験・感想であることを明示する免責
              （2026-10-31、「あくまで個人の感想であるっていう免責もかいておきたいね」
              「この保護者の回答のところに」との指摘を受けて追加）。 */}
          {item.experts?.credential === SENPAI_CREDENTIAL && (
            <div className="muted" style={{ fontSize: 12 }}>
              ※ あくまでこの方個人の経験・感想です。
            </div>
          )}

          {item.author_id === getUid() && (
            <div className="card-foot" style={{ marginTop: 4 }}>
              {item.expert_answer_helpful === undefined || item.expert_answer_helpful === null ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="muted" style={{ fontSize: 12 }}>この回答は参考になりましたか？</span>
                  <button
                    className="btn-secondary"
                    disabled={feedbackSending}
                    onClick={() => sendFeedback(true)}
                    style={{ padding: '4px 12px', fontSize: 12 }}
                  >
                    👍 参考になった
                  </button>
                  <button
                    className="btn-secondary"
                    disabled={feedbackSending}
                    onClick={() => sendFeedback(false)}
                    style={{ padding: '4px 12px', fontSize: 12 }}
                  >
                    👎 あまり
                  </button>
                </span>
              ) : (
                <span className="muted" style={{ fontSize: 12 }}>フィードバックありがとうございました。</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
    {/* 主回答に加えて追加でついた回答（2026-12-04追加）。主回答と同じカード形式で
        下に続けて表示する。 */}
    {(item.extra_answers || []).map((extra) => (
      <ExtraAnswerCard key={extra.id} item={item} extra={extra} />
    ))}
    </Fragment>
  );
}
