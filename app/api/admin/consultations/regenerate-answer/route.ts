import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { isAdmin } from '@/lib/adminAuth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { buildPrompt, buildFollowupPrompt } from '@/lib/prompt';
import { generateConsultAnswer, wantsNewSchoolSearch } from '@/lib/aiAnswer';
import { findMentionedSchool, buildSchoolFactsBlock } from '@/lib/schoolFacts';
import { findMentionedInstitutions, buildInstitutionFactsBlock } from '@/lib/institutionFacts';
import {
  findMentionedCorrespondenceSchool,
  buildCorrespondenceSchoolFactsBlock,
  findMentionedFreeSchool,
  buildFreeSchoolFactsBlock,
  findMentionedOnlineFreeSchool,
  buildAlternativeFactsBlockFor,
  buildOnlineFreeSchoolFactsBlock,
  buildTeijiFactsBlockFor,
} from '@/lib/facilityLinkMatch';

// 無料AI相談（request_type='ai'）のAI回答を、現在のプロンプト設定（文字数の目安など）で
// 作り直すための管理者向けエンドポイント。プロンプトを調整したあと、既存の投稿
// （特にサンプル相談）を新しい文字数感に合わせ直したいケースのために追加（2026-10-13）。
// 専門家が回答した相談（request_type='expert'）は対象外。
export async function POST(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '管理者ログインが必要です' }, { status: 401 });
  }
  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY が設定されていません' }, { status: 500 });
  }

  const supabase = getSupabaseAdmin();
  const { data: row, error: fetchErr } = await supabase
    .from('consultations')
    .select('id, category, question, grade, gender, request_type, parent_id')
    .eq('id', id)
    .single();

  if (fetchErr || !row) {
    return NextResponse.json({ error: '相談が見つかりません' }, { status: 404 });
  }
  if (row.request_type !== 'ai') {
    return NextResponse.json({ error: '無料AI相談のみ再生成できます（専門家回答は対象外）' }, { status: 400 });
  }

  const { data: guidelines } = await supabase.from('guidelines').select('*').eq('id', 'default').single();
  const guideCat = guidelines?.categories?.[row.category];

  // この行が返信（ラリー、parent_idあり）の場合、元の相談（親）の質問・回答を
  // 渡さずbuildPrompt（新規相談用）でこの行の質問文単体だけを再生成すると、
  // 会話の前提（例：親の質問で話題になっていた学校種別）が失われ、AIが
  // 「何との違いか」等を文脈なしで当てずっぽうに補ってしまう不具合があった
  // （2026-10-21、「フリースクールとどう違う？」という返信を再生成したら、
  // 元の質問が「学びの多様化学校」についてだったのに、全く無関係な
  // 「教育支援センター」との比較に化けてしまった事例で発覚）。
  // parent_idがあれば親を取得し、buildFollowupPromptで会話の続きとして再生成する。
  let prompt: string;
  // 2026-12-04追加。両分岐（返信/新規）でそれぞれ設定し、generateConsultAnswer呼び出し時に使う。
  let allowWebSearch = false;
  if (row.parent_id) {
    const { data: parent, error: parentErr } = await supabase
      .from('consultations')
      .select('id, category, question, answer, grade, gender')
      .eq('id', row.parent_id)
      .single();
    if (parentErr || !parent) {
      return NextResponse.json({ error: '元の相談（親）が見つかりませんでした' }, { status: 404 });
    }
    const mentionedSchool = findMentionedSchool([parent.question, row.question]);
    const schoolFactsBlock = mentionedSchool ? buildSchoolFactsBlock(mentionedSchool) : undefined;
    const mentionedCorrespondenceSchool = findMentionedCorrespondenceSchool([parent.question, row.question]);
    const correspondenceSchoolFactsBlock = mentionedCorrespondenceSchool
      ? buildCorrespondenceSchoolFactsBlock(mentionedCorrespondenceSchool)
      : undefined;
    const mentionedFreeSchool = findMentionedFreeSchool([parent.question, row.question]);
    const freeSchoolFactsBlock = mentionedFreeSchool ? buildFreeSchoolFactsBlock(mentionedFreeSchool) : undefined;
    const mentionedOnlineFreeSchool = findMentionedOnlineFreeSchool([parent.question, row.question]);
    const onlineFreeSchoolFactsBlock = mentionedOnlineFreeSchool
      ? buildOnlineFreeSchoolFactsBlock(mentionedOnlineFreeSchool)
      : undefined;
    const mentionedInstitutions = findMentionedInstitutions([parent.question, parent.answer, row.question]);
    const institutionFactsBlock = buildInstitutionFactsBlock(mentionedInstitutions);
    // 個別学校の確認済み情報と制度の一般論を分けて持つ（2026-12-04追加、理由は
    // lib/prompt.tsのbuildPromptのコメント参照）。
    const specificSchoolFactsBlock = [
      schoolFactsBlock,
      correspondenceSchoolFactsBlock,
      freeSchoolFactsBlock,
      onlineFreeSchoolFactsBlock,
      buildAlternativeFactsBlockFor([parent.question, row.question]),
      buildTeijiFactsBlockFor([parent.question, row.question]),
    ]
      .filter(Boolean)
      .join('\n');
    const factsBlock = [specificSchoolFactsBlock, institutionFactsBlock].filter(Boolean).join('\n');
    // 2026-12-04追加（他2ルートと同じ判定、lib/aiAnswer.tsのコメント参照）。
    allowWebSearch = !specificSchoolFactsBlock && wantsNewSchoolSearch([parent.question, row.question]);
    prompt = buildFollowupPrompt(
      row.category,
      parent.question,
      parent.answer,
      row.question,
      guideCat,
      row.grade || null,
      row.gender || null,
      !!guidelines?.supervised,
      factsBlock || undefined,
      allowWebSearch
    );
  } else {
    // 既存の相談文に学校名が含まれていれば、再生成時もサイト側の確認済み情報を渡す
    // （lib/schoolFacts.ts参照、2026-10-18追加）。制度・施設レベルの言及も同様に渡す
    // （lib/institutionFacts.ts参照、2026-10-21追加）。
    const mentionedSchool = findMentionedSchool([row.question]);
    const schoolFactsBlock = mentionedSchool ? buildSchoolFactsBlock(mentionedSchool) : undefined;
    const mentionedCorrespondenceSchool = findMentionedCorrespondenceSchool([row.question]);
    const correspondenceSchoolFactsBlock = mentionedCorrespondenceSchool
      ? buildCorrespondenceSchoolFactsBlock(mentionedCorrespondenceSchool)
      : undefined;
    const mentionedFreeSchool = findMentionedFreeSchool([row.question]);
    const freeSchoolFactsBlock = mentionedFreeSchool ? buildFreeSchoolFactsBlock(mentionedFreeSchool) : undefined;
    const mentionedOnlineFreeSchool = findMentionedOnlineFreeSchool([row.question]);
    const onlineFreeSchoolFactsBlock = mentionedOnlineFreeSchool
      ? buildOnlineFreeSchoolFactsBlock(mentionedOnlineFreeSchool)
      : undefined;
    const mentionedInstitutions = findMentionedInstitutions([row.question]);
    const institutionFactsBlock = buildInstitutionFactsBlock(mentionedInstitutions);
    const specificSchoolFactsBlock = [
      schoolFactsBlock,
      correspondenceSchoolFactsBlock,
      freeSchoolFactsBlock,
      onlineFreeSchoolFactsBlock,
      buildAlternativeFactsBlockFor([row.question]),
      buildTeijiFactsBlockFor([row.question]),
    ]
      .filter(Boolean)
      .join('\n');
    const factsBlock = [specificSchoolFactsBlock, institutionFactsBlock].filter(Boolean).join('\n');
    allowWebSearch = !specificSchoolFactsBlock && wantsNewSchoolSearch([row.question]);
    prompt = buildPrompt(
      row.category,
      row.question,
      guideCat,
      row.grade || null,
      row.gender || null,
      !!guidelines?.supervised,
      undefined,
      undefined,
      factsBlock || undefined,
      allowWebSearch
    );
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  let answer: string;
  try {
    // app/api/consult/route.tsと同じlib/aiAnswer.tsを使う（検索結果にトークン予算を
    // 奪われて回答本文が尻切れになる不具合への対策を含む、2026-10-24。web_searchの
    // 限定復活については2026-12-04、lib/aiAnswer.tsのコメント参照）。
    answer = await generateConsultAnswer(anthropic, prompt, { enableWebSearch: allowWebSearch });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'unknown error';
    return NextResponse.json({ error: 'AI回答の生成に失敗しました: ' + message }, { status: 502 });
  }

  // one_liner（Xシェア用の一言カード、app/api/consultations/[id]/one-liner/route.ts参照）は
  // 古いanswerから生成されキャッシュされたままだと、answerを作り直しても反映されず
  // 古い要約のまま残ってしまう（2026-12-04追加。「回答は詳しくなったのにシェアすると
  // 古い当たり障りのない一言のまま」との指摘で発覚）。answerの作り直し時はnullに戻し、
  // 次に「シェア画像を作る」が押されたタイミングで新しいanswerから生成し直させる。
  const { error: updateErr } = await supabase
    .from('consultations')
    .update({ answer, one_liner: null })
    .eq('id', id);
  if (updateErr) return NextResponse.json({ error: updateErr.message }, { status: 500 });

  return NextResponse.json({ ok: true, answer });
}
