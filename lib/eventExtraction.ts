import Anthropic from '@anthropic-ai/sdk';
import type { EventTarget, EventFormat } from './data/events';

// イベント投稿フォーム（/gakko/event/submit）の「チラシ画像・URLから自動入力」機能
// （2026-12-13追加）。「いちいち入力が面倒そう」との指摘を受けて追加。
//
// 重要：ここはあくまで「下書きを作る」機能であり、投稿自体はAPIが受け取った値を
// そのままDBに入れるだけ（app/api/events/submit/route.tsのバリデーションのみ）。
// AI抽出結果は投稿フォームの入力欄に反映されるだけで、ユーザーが内容を確認・修正した
// 上であらためて送信ボタンを押す必要がある（ユーザーの「適当な推測はなし、正確な情報
// だけを述べる」という方針、およびAPCA西澤哲先生セミナーの件の教訓を踏まえ、AIの
// 抽出結果を無確認でそのまま公開することは絶対にしない設計）。
// 不明な項目はnull（空欄）で返すようプロンプトで明示的に指示し、AIが埋める必要が
// ないようにしている。

const MODEL = 'claude-sonnet-5';

export type ExtractedEvent = {
  title: string | null;
  organizer: string | null;
  target: EventTarget | null;
  format: EventFormat | null;
  prefecture: string | null;
  event_date: string | null; // YYYY-MM-DD
  event_date_label: string | null;
  application_deadline: string | null; // YYYY-MM-DD
  fee: number | null;
  fee_label: string | null;
  description: string | null;
};

const EMPTY: ExtractedEvent = {
  title: null,
  organizer: null,
  target: null,
  format: null,
  prefecture: null,
  event_date: null,
  event_date_label: null,
  application_deadline: null,
  fee: null,
  fee_label: null,
  description: null,
};

const INSTRUCTIONS = `あなたは、不登校の子を持つ保護者向けサイト「どうする先生」のイベント投稿フォームの入力補助です。
与えられた内容（Webページの文章、またはチラシ画像）から、以下の項目をJSON形式のみで抽出してください。

- title: イベント・セミナー名
- organizer: 主催者名
- target: "parent"（保護者向け）"professional"（専門職・支援者向け）"both"（両方向け）のいずれか。判断できない場合はnull
- format: "online"（オンライン配信）"venue"（会場開催）"ondemand"（オンデマンド配信・視聴期限なし）のいずれか。判断できない場合はnull
- prefecture: 会場開催の場合の開催都道府県（例："東京都"）。オンライン・オンデマンドの場合や不明な場合はnull
- event_date: 開催日が1日に特定できる場合のみ "YYYY-MM-DD" 形式。期間がある・特定できない場合はnull
- event_date_label: 開催日時を人が読む形で（例："2027年3月15日(土) 13:30〜16:00"）。わからない場合はnull
- application_deadline: 申込締切日が明記されている場合のみ "YYYY-MM-DD" 形式。なければnull
- fee: 参加費（数値、円）。無料なら0。不明ならnull
- fee_label: 参加費の表示用テキスト（例："無料" "5,500円（税込）"）。不明ならnull
- description: イベントの内容説明（100〜200字程度）。特に「不登校とどう関連するか」が本文からわかる場合は必ず含めること

絶対に守ること：
- 書かれていない情報を推測・創作しないこと。読み取れない項目は必ずnullにすること（空文字列ではなくnull）。
- 日付は西暦に変換すること（令和表記等の場合は西暀に変換）。
- JSON以外の文字列（説明文・前置き・コードブロックのバッククォート等）は一切出力しないこと。`;

function tryParseJson(raw: string): Partial<ExtractedEvent> | null {
  const trimmed = raw.trim();
  const jsonText = trimmed.startsWith('{') ? trimmed : trimmed.slice(trimmed.indexOf('{'), trimmed.lastIndexOf('}') + 1);
  try {
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

function normalize(parsed: Partial<ExtractedEvent> | null): ExtractedEvent {
  if (!parsed) return { ...EMPTY };
  const targets: EventTarget[] = ['parent', 'professional', 'both'];
  const formats: EventFormat[] = ['online', 'venue', 'ondemand'];
  return {
    title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : null,
    organizer: typeof parsed.organizer === 'string' && parsed.organizer.trim() ? parsed.organizer.trim() : null,
    target: targets.includes(parsed.target as EventTarget) ? (parsed.target as EventTarget) : null,
    format: formats.includes(parsed.format as EventFormat) ? (parsed.format as EventFormat) : null,
    prefecture: typeof parsed.prefecture === 'string' && parsed.prefecture.trim() ? parsed.prefecture.trim() : null,
    event_date: typeof parsed.event_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.event_date) ? parsed.event_date : null,
    event_date_label: typeof parsed.event_date_label === 'string' && parsed.event_date_label.trim() ? parsed.event_date_label.trim() : null,
    application_deadline:
      typeof parsed.application_deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.application_deadline)
        ? parsed.application_deadline
        : null,
    fee: typeof parsed.fee === 'number' && Number.isFinite(parsed.fee) && parsed.fee >= 0 ? parsed.fee : null,
    fee_label: typeof parsed.fee_label === 'string' && parsed.fee_label.trim() ? parsed.fee_label.trim() : null,
    description: typeof parsed.description === 'string' && parsed.description.trim() ? parsed.description.trim() : null,
  };
}

async function callClaude(content: Anthropic.MessageParam['content']): Promise<ExtractedEvent> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY が設定されていません');
  }
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  // lib/aiAnswer.tsと同じ理由（claude-sonnet-5はthinking省略時にデフォルトで
  // 拡張思考が有効になり、max_tokensの枠をthinkingだけで使い切って本文が空になる
  // 不具合があるため、明示的に無効化する）。
  const msg = await anthropic.messages.create({
    model: MODEL,
    thinking: { type: 'disabled' },
    max_tokens: 1000,
    messages: [{ role: 'user', content }],
  });
  const textBlock = msg.content.find((b): b is Extract<typeof b, { type: 'text' }> => b.type === 'text');
  const raw = textBlock ? textBlock.text : '';
  if (!raw) {
    throw new Error(`抽出に失敗しました (stop_reason=${msg.stop_reason})`);
  }
  return normalize(tryParseJson(raw));
}

// URLで渡されたページのHTMLから抽出する。ページ全体を読ませるとコストが大きいため、
// 先頭の一定文字数に切り詰める（イベント詳細ページは通常ここで十分な情報が収まる）。
const MAX_HTML_CHARS = 20000;

export async function extractEventFromHtml(html: string, sourceUrl: string): Promise<ExtractedEvent> {
  const truncated = html.slice(0, MAX_HTML_CHARS);
  return callClaude([
    {
      type: 'text',
      text: `${INSTRUCTIONS}\n\n以下は ${sourceUrl} のページのHTMLです。\n\n${truncated}`,
    },
  ]);
}

export async function extractEventFromImage(base64: string, mediaType: 'image/jpeg' | 'image/png' | 'image/webp'): Promise<ExtractedEvent> {
  return callClaude([
    { type: 'text', text: INSTRUCTIONS },
    { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
  ]);
}
