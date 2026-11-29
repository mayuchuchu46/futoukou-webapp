import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { analyzeGohoubi } from '@/lib/gohoubi';
import { CRISIS_PRECHECK_WORDS, CRISIS_FALLBACK_MESSAGE } from '@/lib/kotobaHonyaku';
import { checkGohoubiRateLimit, recordGohoubiRequest, getClientIp } from '@/lib/rateLimit';
import { getSupabaseAdmin } from '@/lib/supabase';

// 「親のご褒美クラブ」機能のAPI（2026-11-10追加）。/kotobaと同じ、ログイン不要の
// ミニツールパターン。レート制限用にuid・IPをgohoubi_logへ記録する。
//
// [2026-11-14更新] 当初は「公開前提にすると書きにくくなる」との考えで本文を一切
// 保存せず、/kotobaのような「みんなの相談」への自動公開も行わない設計だった。
// その後「せっかくの投稿をTOP/別ページで流したい」との方針変更を受け、危険信号の
// 一次フィルタに掛からず・is_fallbackでもない（＝実際に提案が出た）投稿のみ
// gohoubi_postsへ保存し、/gohoubi/voicesで公開する。
// [2026-11-30更新] 保存したidを本人が自分の投稿ページ（/gohoubi/voices/[id]）を
// 見られるようレスポンスに含めたいため、保存をawaitしてidを取得する形に変更
// （以前はfire-and-forgetでidを受け取っていなかった）。保存に失敗してもユーザーへの
// レスポンス自体は妨げない（post_idが無いまま返す）。
export async function POST(req: NextRequest) {
  const { text, uid } = await req.json();

  if (!text || typeof text !== 'string' || !text.trim()) {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY が設定されていません' }, { status: 500 });
  }

  const trimmed = text.trim().slice(0, 300);
  const ip = getClientIp(req);
  const uidStr = typeof uid === 'string' ? uid : null;

  // /kotobaと同じ一次フィルタ。保護者自身の状況説明という入力特性上、「もう無理」
  // 「消えたい」等の自己危機的な表現が入る可能性があるため、AI呼び出し前にここで
  // 弾き、既存のCrisisModal・窓口案内と同じ固定文を返す。
  const precheckHit = CRISIS_PRECHECK_WORDS.some((w) => trimmed.includes(w));
  if (precheckHit) {
    return NextResponse.json({
      is_crisis: true,
      is_fallback: false,
      suggestions: [],
      encouragement: '',
      crisis_message: CRISIS_FALLBACK_MESSAGE,
    });
  }

  const limit = await checkGohoubiRateLimit(uidStr, ip);
  if (!limit.ok) {
    return NextResponse.json({ error: limit.message }, { status: 429 });
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  try {
    const result = await analyzeGohoubi(anthropic, trimmed);
    recordGohoubiRequest(uidStr, ip);

    // 投稿のid（gohoubi_posts.id）を、本人が自分の投稿ページ（/gohoubi/voices/[id]）を
    // 見たりシェアしたりできるようにレスポンスへ含める（2026-11-30追加。従来は
    // fire-and-forgetでinsertしてidを取得していなかったため、投稿後に本人がその
    // ページを見る手段が無かった）。保存自体の体感速度を落とさないよう、
    // selectまで含めても通常数十ms程度のはずだが、万が一失敗・タイムアウトしても
    // ユーザーへのレスポンス自体は妨げない（post_idがundefinedのままクライアント側で
    // フォールバックする）。
    let postId: string | undefined;
    if (!result.is_fallback && result.suggestions?.length > 0) {
      try {
        const supabase = getSupabaseAdmin();
        const { data } = await supabase
          .from('gohoubi_posts')
          .insert({
            text: trimmed,
            encouragement: result.encouragement,
            suggestions: result.suggestions,
            uid: uidStr,
            client_ip: ip,
          })
          .select('id')
          .single();
        postId = data?.id;
      } catch {
        // 保存に失敗しても結果自体は返す（従来のfire-and-forgetと同じ方針）。
      }
    }

    return NextResponse.json({ is_crisis: false, ...result, post_id: postId });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'unknown error';
    return NextResponse.json({ error: '提案の生成に失敗しました: ' + message }, { status: 502 });
  }
}
