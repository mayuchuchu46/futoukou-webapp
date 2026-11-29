import { getShareAffiliateLink } from './rakutenAffiliate';

// Xシェア文・OGP画像クエリの組み立てを一箇所にまとめたもの（2026-11-30追加）。
// GohoubiClient.tsx（本体の結果）・VoicesClient.tsx（みんなのご褒美一覧）・
// app/gohoubi/voices/[id]/page.tsx（個別投稿ページ）の3箇所で同じロジックが
// 必要になったため切り出した。

export type ShareableSuggestion = {
  title: string;
  is_product?: boolean;
  shop_keyword?: string;
};

// シェア対象の提案を選ぶ。preferredTitleに一致する提案があればそれ（「やってみる」を
// 選んだ提案を優先したい場合）、無ければ先頭の提案。
export function pickShareSuggestion(
  suggestions: ShareableSuggestion[],
  preferredTitle?: string | null
): ShareableSuggestion | undefined {
  if (preferredTitle) {
    const found = suggestions.find((s) => s.title === preferredTitle);
    if (found) return found;
  }
  return suggestions[0];
}

const SHARE_INPUT_TEXT_MAX = 80;

// Xシェア文。「今日のご褒美は〇〇にしました」という定型文だけでなく、本人が実際に
// 書いた「今日あったこと・頑張ったこと」を先頭に載せ、その下で「どうする先生からの
// ご褒美の提案」として提案を紹介する形にした（2026-11-30、「がんばったことを書いて、
// どうする先生からのご褒美の提案これでした、みたいな感じで出したい」との要望を
// 受けて変更）。inputTextが無い場合（古いデータ・取得できない場合）は提案部分だけの
// 従来通りの文になる。商品提案（is_product）の場合は、楽天アフィリエイトリンクを
// 景品表示法のステマ規制対応として「（PR）」表示付きで添える。
export function buildGohoubiShareText(
  suggestion: ShareableSuggestion | undefined,
  inputText?: string | null
): string {
  if (!suggestion) return '';

  const lines: string[] = [];
  if (inputText && inputText.trim()) {
    const trimmed = inputText.trim();
    const shown = trimmed.length > SHARE_INPUT_TEXT_MAX
      ? `${trimmed.slice(0, SHARE_INPUT_TEXT_MAX)}…`
      : trimmed;
    lines.push(shown, '');
  }
  lines.push(`どうする先生からのご褒美の提案は「${suggestion.title}」でした！笑`);

  if (suggestion.is_product && suggestion.shop_keyword) {
    const link = getShareAffiliateLink(suggestion.shop_keyword);
    lines.push(`気になった方はこちら（PR）→ ${link}`);
  }

  return lines.join('\n');
}

// app/api/gohoubi-og/route.tsxに渡すクエリ（シェア内容を反映したOGP画像用）。
export function buildGohoubiOgParams(suggestion: ShareableSuggestion | undefined): URLSearchParams {
  const params = new URLSearchParams({ st: suggestion?.title || '' });
  if (suggestion?.is_product && suggestion.shop_keyword) {
    params.set('si', suggestion.shop_keyword);
  }
  return params;
}
