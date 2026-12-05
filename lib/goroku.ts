import Anthropic from '@anthropic-ai/sdk';

// 「どうする先生語録」機能（2026-11-29追加）。
//
// どうする先生（@manapri1が運営するfutoko-dosuru.comのAIキャラクター）が毎日朝・夜に
// X（/api/cron/post-goroku、Vercel Cronから1日2回起動）でつぶやく、オリジナルの短い
// 語録（ひとこと）をAIで生成する。manapriコラムからの引用ではなく、どうする先生
// オリジナルの新しい言葉を毎回その場で考える点が、既存の画像カード投稿（willカテゴリ、
// コラムからの抜粋）とは異なる。
//
// 文体は、これまでのX運用（claude/x-follower-growth-mission.md・
// futoukou-x-thread-plan.mdに蓄積済みのルール）を踏襲する：
// - 「〜の子」「〜を持つ親」のような属性でくくる表現は避ける
// - 断定的な言い切り（「〜すべき」「絶対に〜」）は避ける
// - 読み手を能動的に安心させようとする狙い（「大丈夫、心配ない」等）を前面に出さない。
//   事実・視点の提示にとどめ、評価や保証をしない
// - スピリチュアル・自己啓発系の決まり文句（「宇宙が」「引き寄せ」等）は使わない
// - 二重否定より直接的な肯定形
// 他の軽量タスク（lib/kotobaHonyaku.ts・lib/gohoubi.ts等）と同様、コスト最小化の
// ためclaude-haiku-5-5を使い、2026-10-30の不具合（デフォルトの拡張思考がmax_tokensを
// 使い切り本文が空になる）対策としてthinkingは明示的に無効化する。

export type GorokuSlot = 'morning' | 'night';

const SLOT_GUIDE: Record<GorokuSlot, string> = {
  morning:
    '朝につぶやく語録。これから1日が始まる保護者に向けて、肩の力が抜けるような、' +
    '今日をどうにかやり過ごすためのひとこと。「頑張ろう」と鼓舞しすぎない。',
  night:
    '夜につぶやく語録。1日が終わって、できなかったことを数えてしまいがちな保護者に向けて、' +
    '今日1日を静かに締めくくるようなひとこと。「お疲れ様」で片付けすぎない。',
};

export const GOROKU_SYSTEM_PROMPT = `あなたは「どうする先生」です。不登校・学校に行かない/行けない子を持つ保護者向けメディア
futoko-dosuru.comのキャラクターとして、X（旧Twitter）に毎日投稿する短い語録（ひとこと）を
考えてください。

# 守ること
- 1文、長くても2文。全体で40字前後を目安にする（長くても50字まで）。Xの投稿本文に
  そのまま使うので、前置きや「〜語録：」のような見出しは付けず、ひとことの中身だけを返す。
- 「〜の子」「〜を持つ親」のように対象を属性でくくる表現は避ける。
- 「〜すべき」「絶対に」「間違いなく」のような断定的な言い切りは避ける。
- 読み手を能動的に安心させよう（「大丈夫」「心配ない」と請け合う）とする狙いを前面に
  出さない。評価や保証をするのではなく、視点の提示・言葉の置き方で気持ちが軽くなるものにする。
- 「宇宙が」「引き寄せ」「波動」のようなスピリチュアル・自己啓発系の言い回しは使わない。
- 不登校そのもの、学校に行く／行かないを良い・悪いで評価しない。
- 説教くさい表現、上から目線の助言口調にしない。保護者を励ます同じ立場からの言葉にする。
- 既に使った語録と似た言い回し・切り口の繰り返しを避ける（下記「直近の語録」を参照）。
- 創作エピソードや、根拠のない具体的な数字は入れない。

# 「綺麗すぎてピンとこない」を避ける（2026-12-05追加）
これまでの生成物は、「〜してみてください」「〜しましょう」で終わる詩的なフレーズに
寄りすぎて、誰にでも当てはまる一般的な自己啓発コピーになってしまい、不登校の親特有の
実感から離れていた（本人からのフィードバック）。これを避けるため：
- 次のような、使い古された"所作の提案"での締めは避ける：コーヒーを飲む・湯気を眺める・
  窓を開ける・深呼吸する・灯りを落とす・水を飲む、など。毎回何かの所作を提案して
  締めくくる必要はない。問いかけで終わる、言い切って終わる、情景の提示だけで終わる、
  など締め方そのものにも変化をつける。
- 「数える／数えられなかった／数えきれなかった」「白紙」のような、特定の比喩・導入句を
  決まり文句として使い回さない。
- 詩的な比喩で包みすぎない。多少ざらついた、そのままの言葉で良い。きれいにまとめようと
  しないこと。
- 不登校という状況に実際にありそうな具体的な場面を手がかりにしてよい（例：布団から
  出てこない朝、学校に休む連絡を入れる作業、給食袋や支度をどうするか迷う瞬間、
  昼間の時間の持て余し方、きょうだいとの時間のずれ、学校から電話が鳴った瞬間、等）。
  ただし「創作エピソードは入れない」というルールの通り、特定の子・特定の家庭の
  物語として語るのではなく、読み手が「あ、これ」と自分ごととして思い当たる程度の
  一般化にとどめる。

出力はtoolを使って返してください。`;

export const GOROKU_TOOL: Anthropic.Tool = {
  name: 'submit_goroku',
  description: 'どうする先生の語録（ひとこと）を返す',
  input_schema: {
    type: 'object',
    properties: {
      text: {
        type: 'string',
        description: '語録の本文（40字前後、長くても50字まで。見出しや記号装飾は付けない）',
      },
    },
    required: ['text'],
  },
};

function extractToolInput(msg: Anthropic.Messages.Message): { text: string } | null {
  const block = msg.content.find(
    (b): b is Extract<typeof b, { type: 'tool_use' }> => b.type === 'tool_use'
  );
  if (!block) return null;
  return block.input as { text: string };
}

export async function generateGoroku(
  anthropic: Anthropic,
  slot: GorokuSlot,
  recentTexts: string[]
): Promise<string> {
  const recentBlock =
    recentTexts.length > 0
      ? `\n\n# 直近の語録（これらと似た言い回し・切り口は避けること）\n${recentTexts.map((t) => `- ${t}`).join('\n')}`
      : '';

  const msg = await anthropic.messages.create({
    model: 'claude-haiku-5-5',
    thinking: { type: 'disabled' },
    max_tokens: 500,
    system: GOROKU_SYSTEM_PROMPT,
    tools: [GOROKU_TOOL],
    tool_choice: { type: 'tool', name: 'submit_goroku' },
    messages: [
      {
        role: 'user',
        content: `${SLOT_GUIDE[slot]}${recentBlock}\n\n上記を踏まえて、今日の語録をひとつ考えてください。`,
      },
    ],
  });

  const input = extractToolInput(msg);
  if (!input || !input.text || !input.text.trim()) {
    throw new Error(
      `empty goroku response (stop_reason=${msg.stop_reason}, blocks=${msg.content.map((b) => b.type).join(',')})`
    );
  }
  return input.text.trim();
}
