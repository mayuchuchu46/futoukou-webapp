import { NextRequest, NextResponse } from 'next/server';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { expertPayout } from '@/lib/config';
import { sendEmail } from '@/lib/email';
import { expertDisplayName, answererName } from '@/lib/expertDisplay';
import { SITE_URL, SITE_NAME } from '@/lib/site';

// 審査アクション。approve以外はnoteを本人にダッシュボードで見せる前提
// （2026-10-13、承認だけでなく「差し戻し」「却下」も扱えるように拡張）。
// 後方互換：古い呼び出し（{ expert_id, verified: true/false }）も approve/pendingに戻す
// 扱いとして引き続き受け付ける。
type Action = 'approve' | 'needs_fix' | 'reject';

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }
  const body = await req.json();
  const { expert_id, note } = body as { expert_id?: string; note?: string };
  if (!expert_id) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  // action優先。無ければ旧形式のverifiedから推測する。
  let action: Action | 'pending';
  if (body.action === 'approve' || body.action === 'needs_fix' || body.action === 'reject') {
    action = body.action;
  } else if ('verified' in body) {
    action = body.verified ? 'approve' : 'pending'; // falseに戻す＝審査待ちに戻す（旧UIの「取り消し」用）
  } else {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  // verified_atは登録証（本人確認書類）の保管期限の起点（lib/expertLicenseDoc.ts）。
  // 承認した時刻のみ記録し、それ以外の状態に移るときはクリアする。
  const update =
    action === 'approve'
      ? { verified: true, verified_at: new Date().toISOString(), review_status: 'verified', review_note: null }
      : action === 'needs_fix'
        ? { verified: false, verified_at: null, review_status: 'needs_fix', review_note: note || null }
        : action === 'reject'
          ? { verified: false, verified_at: null, review_status: 'rejected', review_note: note || null }
          : { verified: false, verified_at: null, review_status: 'pending', review_note: null };

  const { error } = await supabase.from('experts').update(update).eq('id', expert_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 承認（approve）の場合、公開側の結果ページでその場で書いてもらった回答
  // （expert_pending_answers）があれば、このタイミングでまとめて公開する
  // （2026-11-07追加。/api/expert/public-answer参照）。承認前に書かれた回答は
  // 本人確認が済むまで非公開のため、ここが唯一の公開タイミングになる。
  if (action === 'approve') {
    // 学校・施設の口コミ（school_reviews）も同じタイミングでまとめて公開する
    // （2026-11-07追加）。回答と違い1施設1行ではなく複数件を持てるテーブルなので、
    // 行を書き換えるだけで済み、expert_pending_answersのような削除・コピーは不要。
    await supabase.from('school_reviews').update({ published: true }).eq('expert_id', expert_id).eq('published', false);

    // 承認完了・回答公開を本人にも知らせる（2026-12-04追加。「連絡あったほうが
    // いいよね」との指摘を受けて。以前は相談者への通知のみで、承認された本人は
    // アカウントページを自分から見に行かないと気づけなかった）。
    const { data: approvedExpert } = await supabase
      .from('experts')
      .select('email, name, display_name, credential')
      .eq('id', expert_id)
      .single();

    // approve時にその場で公開された回答（質問文つき）を集めて、本人への
    // お知らせメールに列挙する。
    const publishedAnswers: { question: string; consultationId: string }[] = [];

    const { data: pendingAnswers } = await supabase
      .from('expert_pending_answers')
      .select('id, consultation_id, answer')
      .eq('expert_id', expert_id);

    for (const pending of pendingAnswers || []) {
      // 承認を待つ間に、別の専門家・経験者が先にこの相談へ回答済みだったり、
      // 相談自体が非表示化されている可能性があるため、公開直前にもう一度状態を確認する。
      const { data: consultation } = await supabase
        .from('consultations')
        .select('id, hidden, expert_status, expert_funding, price_jpy, member_id, question')
        .eq('id', pending.consultation_id)
        .single();

      if (!consultation || consultation.hidden) {
        // 相談自体が非表示化されていた場合は、キューには残さず削除する（本人の
        // ダッシュボードに「公開できませんでした」と出し続けるより、単に消える
        // 方がシンプルなため。該当のケースは稀と想定）。
        await supabase.from('expert_pending_answers').delete().eq('id', pending.id);
        continue;
      }

      // 承認を待つ間に、別の専門家・経験者が先にこの相談へ回答済みになっていた
      // 場合、以前はここで本人の回答を黙って削除していた（2026-12-04、ijdさんの
      // 回答が理由も分からず消えていた不具合）。「相談は何件でも掲載でいいよ」
      // との指示を受けて、主回答を上書きせず追加回答（consultation_extra_answers）
      // として公開するよう変更した。
      if (consultation.expert_status === 'answered') {
        const { error: extraErr } = await supabase
          .from('consultation_extra_answers')
          .insert({ consultation_id: consultation.id, expert_id, answer: pending.answer });
        if (extraErr) {
          // 保存に失敗した場合は、キューに残したまま次回の承認操作で再試行できる
          // ようにする（黙って消さない）。
          continue;
        }
        await supabase.from('expert_pending_answers').delete().eq('id', pending.id);
        publishedAnswers.push({ question: consultation.question, consultationId: consultation.id });
        continue;
      }

      const payout = consultation.expert_funding === 'volunteer' ? 0 : expertPayout(consultation.price_jpy || 0);
      const { error: updateErr } = await supabase
        .from('consultations')
        .update({
          expert_answer: pending.answer,
          expert_status: 'answered',
          expert_answered_at: new Date().toISOString(),
          expert_id,
          expert_payout_jpy: payout,
        })
        .eq('id', pending.consultation_id);
      if (updateErr) {
        // 保存に失敗した場合は、キューに残したまま次回の承認操作で再試行できる
        // ようにする（黙って消さない。以前はここのエラーを確認していなかった）。
        continue;
      }

      await supabase.from('expert_pending_answers').delete().eq('id', pending.id);
      publishedAnswers.push({ question: consultation.question, consultationId: consultation.id });

      // 質問者への回答通知メール（/api/expert/answerと同じ内容）。送信に失敗しても
      // 承認処理自体は完了済みなので、ここでは結果を待たない。
      if (consultation.member_id) {
        const { data: member } = await supabase.from('members').select('email').eq('id', consultation.member_id).single();
        if (member?.email && approvedExpert) {
          const role = answererName(approvedExpert.credential);
          const name = expertDisplayName(approvedExpert);
          sendEmail({
            to: member.email,
            subject: `【${SITE_NAME}】あなたの相談に${role}から回答が届きました`,
            text: `${SITE_NAME}に投稿いただいた相談に、${name}さん（${role}）から回答が届きました。

相談内容：
${consultation.question.length > 60 ? `${consultation.question.slice(0, 60)}…` : consultation.question}

回答を読む（読み放題会員登録が必要です）：
${SITE_URL}/result/${consultation.id}

${SITE_NAME}
${SITE_URL}`,
          }).catch(() => {});
        }
      }
    }

    // approve完了・回答公開を本人へ通知。送信に失敗しても承認処理自体は
    // 完了済みなので、ここでは結果を待たない。
    if (approvedExpert?.email) {
      const answersBlock =
        publishedAnswers.length > 0
          ? `\n\n登録時に書いていただいた以下の回答も、あわせて公開されました：\n${publishedAnswers
              .map(
                (a) =>
                  `・${a.question.length > 60 ? `${a.question.slice(0, 60)}…` : a.question}\n  ${SITE_URL}/result/${a.consultationId}`
              )
              .join('\n')}`
          : '';
      const name = expertDisplayName(approvedExpert);
      sendEmail({
        to: approvedExpert.email,
        subject: `【${SITE_NAME}】本人確認が完了しました`,
        text: `${name}さん

${SITE_NAME}への${approvedExpert.credential}としてのご登録、本人確認が完了しました。これから相談への回答ができます。${answersBlock}

マイページ：
${SITE_URL}/account

${SITE_NAME}
${SITE_URL}`,
      }).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true });
}
