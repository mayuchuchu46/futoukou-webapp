import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getSupabaseAdmin } from '@/lib/supabase';
import { postTweet } from '@/lib/xPost';
import { generateGoroku, type GorokuSlot } from '@/lib/goroku';
import { SITE_URL } from '@/lib/site';

// 「どうする先生語録」の自動生成・自動投稿cron（2026-11-29追加）。
// Vercel Cronから1日2回（朝・夜）起動され、毎回AIでオリジナルの語録を1つ生成し、
// Xへ投稿した上でgoroku_postsテーブルに保存する（/gorokuページで一覧表示する）。
//
// どのスロット（朝/夜）かは、vercel.json側で2つのcronエントリを分け、それぞれ
// ?slot=morning / ?slot=night をpathに付与することで区別する（cron式自体に
// slot情報は持たせられないため）。
//
// 【認証】他のcron（post-to-x等）と同じくCRON_SECRETで認証する。
// 【重複防止】同じ日・同じslotで既に投稿済みなら何もしない（Vercel Cronの重複起動や
// 手動での再実行による二重投稿を防ぐ）。

const HASHTAGS = '#不登校 #どうする先生';
const MAX_TWEET_LENGTH = 280;

function todayJstDateString(): string {
  // JSTでの「今日」の日付（YYYY-MM-DD）。Vercelの実行環境はUTCのため、+9時間して
  // 日付部分だけ取り出す。
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  // 認証チェック
  const expected = process.env.CRON_SECRET;
  if (!expected) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 500 });
  }
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const slotParam = req.nextUrl.searchParams.get('slot');
  if (slotParam !== 'morning' && slotParam !== 'night') {
    return NextResponse.json({ error: 'slot must be "morning" or "night"' }, { status: 400 });
  }
  const slot: GorokuSlot = slotParam;

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY が設定されていません' }, { status: 500 });
  }

  const supabase = getSupabaseAdmin();
  const today = todayJstDateString();

  // 重複防止：同じ日・同じslotで既に投稿済みならスキップ（jst_date列で判定）。
  const { data: existing, error: existingError } = await supabase
    .from('goroku_posts')
    .select('id')
    .eq('jst_date', today)
    .eq('slot', slot)
    .limit(1);

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }
  if (existing && existing.length > 0) {
    return NextResponse.json({ message: `already posted for ${today} (${slot})` });
  }

  // 直近の語録（重複した言い回し・切り口を避けるための参考）を取得。
  const { data: recent, error: recentError } = await supabase
    .from('goroku_posts')
    .select('text')
    .order('created_at', { ascending: false })
    .limit(10);

  if (recentError) {
    return NextResponse.json({ error: recentError.message }, { status: 500 });
  }
  const recentTexts = (recent || []).map((r) => r.text as string);

  // 語録を生成
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  let goroku: string;
  try {
    goroku = await generateGoroku(anthropic, slot, recentTexts);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[post-goroku] generateGoroku failed:', message);
    return NextResponse.json({ error: message }, { status: 502 });
  }

  const gorokuUrl = `${SITE_URL}/goroku`;
  const reservedLen = 23 + 2 + HASHTAGS.length + 2;
  const maxGorokuLen = MAX_TWEET_LENGTH - reservedLen;
  let gorokuText = goroku;
  if (gorokuText.length > maxGorokuLen) {
    gorokuText = gorokuText.slice(0, maxGorokuLen - 1) + '…';
  }
  const tweetText = `${gorokuText}\n\n${HASHTAGS}\n${gorokuUrl}`;

  // 投稿
  let tweetId: string;
  try {
    const result = await postTweet(tweetText);
    tweetId = result.id;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[post-goroku] postTweet failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }

  // 保存（投稿自体は成功済みなので、保存に失敗してもエラーにはしない）
  const { error: insertError } = await supabase.from('goroku_posts').insert({
    text: goroku,
    slot,
    jst_date: today,
    tweet_id: tweetId,
    posted_to_x: new Date().toISOString(),
  });

  if (insertError) {
    console.error('[post-goroku] insert failed:', insertError.message);
  }

  return NextResponse.json({
    ok: true,
    slot,
    tweetId,
    tweetText,
  });
}
