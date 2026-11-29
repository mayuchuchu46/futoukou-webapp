import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { getSupabaseAdmin } from '@/lib/supabase';
import { generateGoroku, type GorokuSlot } from '@/lib/goroku';

// 「どうする先生語録」の自動生成cron（2026-11-29追加）。
// Vercel Cronから1日2回（朝・夜）起動され、毎回AIでオリジナルの語録を1つ生成して
// goroku_postsテーブルに保存する（/gorokuページで一覧表示する）。
//
// どのスロット（朝/夜）かは、vercel.json側で2つのcronエントリを分け、それぞれ
// ?slot=morning / ?slot=night をpathに付与することで区別する（cron式自体に
// slot情報は持たせられないため）。
//
// 【認証】他のcron（post-to-x等）と同じくCRON_SECRETで認証する。
// 【重複防止】同じ日・同じslotで既に生成済みなら何もしない（Vercel Cronの重複起動や
// 手動での再実行による二重生成を防ぐ）。
//
// [2026-11-29 修正] 当初はここでX（lib/xPost.ts）への自動投稿もまとめて行い、
// 投稿成功後にのみDBへ保存する実装だった。だが「Xへの投稿は自動ではなく、本人が
// ページ上のシェアボタンから手動でやる予定」との指摘を受けて設計変更：自動投稿は
// 行わず、生成した語録をそのままDBへ保存するだけにした（実際、Xアプリ側の
// oauth1権限設定の問題で自動投稿がエラーになり、保存自体がブロックされ、
// ページに何も表示されない不具合も起きていた）。投稿は/gorokuページの
// 「この語録をシェア」ボタン（Xのintent URLを開くだけで、本人がXの画面で最終的に
// 投稿ボタンを押す）が担う。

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

  // 保存（Xへの投稿は行わない。本人が/gorokuページのシェアボタンから手動で行う）。
  const { error: insertError } = await supabase.from('goroku_posts').insert({
    text: goroku,
    slot,
    jst_date: today,
  });

  if (insertError) {
    console.error('[post-goroku] insert failed:', insertError.message);
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    slot,
    text: goroku,
  });
}
