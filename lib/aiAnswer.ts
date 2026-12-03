import Anthropic from '@anthropic-ai/sdk';

// AIの相談回答を生成する共通処理（2026-10-24追加）。
//
// /api/consult・/api/consult-followup・/api/admin/consultations/regenerate-answer の
// 3箇所が同じロジックをそれぞれ持っていたのを1箇所にまとめた。
//
// 【2026-10-21〜10-28：web_search関連の経緯】
// 2026-10-21、「学びの多様化学校」一覧に載っていない学校名（例：「ヒロック初等部」）
// についても個別の学校情報を答えられるよう、web_searchツール（max_uses: 2）を追加した。
// しかしこれにより、検索結果のテキストも入力トークンとして課金対象になり、1件あたりの
// APIコストが大きく増加（Claude Consoleの使用量グラフで10/21〜の急増として確認）。
// ユーザーからの実投稿数はさほど増えていないにもかかわらず月$15〜20規模のコストに
// なっており、この段階ではコストに見合わないと判断し、2026-10-28、web_searchを撤去した。
// 学校の個別情報は引き続きlib/schoolFacts.ts（静的データ）でカバーし、載っていない学校は
// 一般的な回答＋/gakko（学校一覧ページ）への案内にフォールバックする（元々の仕組み）。
// web_search起因だった「検索結果に予算を取られて回答が尻切れになる」不具合も、検索自体を
// やめたことで解消するため、max_tokensは元の600に戻し、リトライ処理も不要になったので削除した。
//
// 【2026-10-28追記】web_search撤去後も「回答が文の途中で切れる」report が別件で発生
// （例：NHK学園高等学校の相談で「問い合わせの際に」で切れて終わる）。原因は、
// lib/schoolFacts.ts・lib/facilityLinkMatch.tsのプロンプトが学校固有の事実を具体的に
// 盛り込むよう強く指示するようになったことで、回答が従来より長くなりやすくなり、
// 600トークンの上限に単純に収まりきらないケースが増えたため（web_searchとは無関係の
// 別原因）。max_tokensを900に引き上げ、かつmax_tokens到達で打ち切られた場合は、
// 文の途中で終わる見た目にならないよう、最後の句点等までに切り詰める防御策を追加した。
const MODEL = 'claude-sonnet-5';
const MAX_TOKENS = 900;

// 「新しくできる学校」「新設予定の学校」等、当サイトの確認済みデータに載りようがない
// （開校前・開校したばかり）学校について尋ねている相談かどうかを判定する
// （2026-12-04追加。lib/prompt.tsのコメント参照）。
// web_searchは2026-10-21に全相談で有効化→コスト急増のため10-28に全面撤去した経緯が
// あるため、再度有効化する範囲は「新設校を尋ねている」ことがキーワードから読み取れる
// 質問に限定し、コストを抑える。呼び出し側で、静的データに該当校が見つからなかった
// （factsBlockが空の）場合にのみこの判定を使うこと。
const NEW_SCHOOL_PATTERN =
  /新しく(でき|出来)|新設|新規開校|開校予定|新しい(学校|フリースクール|スクール|学びの場|教育支援センター)|最近(でき|出来)た(学校|フリースクール|スクール)|今年(でき|出来)た(学校|フリースクール|スクール)|開校(したばかり|して間もない)/;

export function wantsNewSchoolSearch(texts: (string | null | undefined)[]): boolean {
  const joined = texts.filter(Boolean).join(' ');
  return NEW_SCHOOL_PATTERN.test(joined);
}

function extractText(content: Anthropic.Messages.ContentBlock[]): string {
  return content
    .filter((b): b is Extract<typeof b, { type: 'text' }> => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
}

// max_tokensで打ち切られた場合、最後の文が尻切れ（「〜の際に」で終わる等）のまま
// ユーザーに表示されてしまうのを避けるため、最後の文末記号（。！？）までに切り詰める。
// 文末記号が全く見つからない場合（非常に短い応答が丸ごと切れた等）は、見た目を変えずに
// そのまま返す（中身が空になるよりはまし、かつ稀なケースのため）。
function trimToLastSentence(text: string): string {
  const lastEnd = Math.max(text.lastIndexOf('。'), text.lastIndexOf('！'), text.lastIndexOf('？'));
  if (lastEnd === -1) return text;
  return text.slice(0, lastEnd + 1);
}

export async function generateConsultAnswer(
  anthropic: Anthropic,
  prompt: string,
  // 2026-12-04追加。trueの場合のみweb_searchツールを有効化する（wantsNewSchoolSearchで
  // 判定した「新設校を尋ねている」質問限定。コスト対策でmax_usesは2に抑える。
  // $10/1000検索＋検索結果分のトークン課金が発生するため、全相談には絶対に広げないこと
  // —— 2026-10-21に全相談で有効化して月$15〜20規模までコストが跳ね上がった前例がある）。
  opts?: { enableWebSearch?: boolean }
): Promise<string> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    // 2026-11-08、claude-sonnet-5はthinkingパラメータを省略するとデフォルトでadaptive
    // thinkingが有効になり、thinkingトークンもmax_tokensの枠を消費する仕様と判明。本番で
    // 「AI回答の生成に失敗しました: empty response (stop_reason=max_tokens,
    // blocks=thinking)」が発生（thinkingだけでmax_tokensを使い切り、本文が1文字も
    // 生成されなかったケース）。軽量タスク側（schoolFit等）では同様の問題が10/30時点で
    // 判明・対応済みだったが、本回答生成はこの時点で未対応だったため追従した。
    thinking: { type: 'disabled' },
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
    ...(opts?.enableWebSearch
      ? { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 2 }] }
      : {}),
  });

  let answer = extractText(msg.content);

  if (!answer) {
    throw new Error(
      `empty response (stop_reason=${msg.stop_reason}, blocks=${msg.content.map((b) => b.type).join(',')})`
    );
  }

  if (msg.stop_reason === 'max_tokens') {
    answer = trimToLastSentence(answer);
  }

  return answer;
}
