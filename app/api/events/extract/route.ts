import { NextRequest, NextResponse } from 'next/server';
import { getCurrentExpert } from '@/lib/expertAuth';
import { getCurrentMember } from '@/lib/memberAuth';
import { extractEventFromHtml, extractEventFromImage } from '@/lib/eventExtraction';

// イベント投稿フォームの「URL・チラシ画像から自動入力」用エンドポイント
// （2026-12-13追加）。AI呼び出しでコストが発生するため、投稿フォーム自体と同じく
// ログイン（専門家・経験者・一般会員のいずれか）を必須にして乱用を防ぐ。
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB（lib/facilityPhoto.tsと同じ上限）
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const FETCH_TIMEOUT_MS = 10000;

export async function POST(req: NextRequest) {
  const [expert, member] = await Promise.all([getCurrentExpert(), getCurrentMember()]);
  if (!expert && !member) {
    return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid request' }, { status: 400 });
  }

  try {
    if (typeof body.url === 'string' && body.url.trim()) {
      const url = body.url.trim();
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        return NextResponse.json({ error: 'URLの形式が正しくありません' }, { status: 400 });
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return NextResponse.json({ error: 'URLの形式が正しくありません' }, { status: 400 });
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      let html: string;
      try {
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; futoko-dosuru-bot/1.0)' },
        });
        if (!res.ok) {
          return NextResponse.json({ error: `ページの取得に失敗しました（status: ${res.status}）` }, { status: 502 });
        }
        html = await res.text();
      } catch {
        return NextResponse.json({ error: 'ページの取得に失敗しました。URLをご確認ください' }, { status: 502 });
      } finally {
        clearTimeout(timeout);
      }

      const extracted = await extractEventFromHtml(html, url);
      return NextResponse.json({ extracted });
    }

    if (typeof body.image_base64 === 'string' && body.image_base64.trim()) {
      const mediaType = body.media_type;
      if (typeof mediaType !== 'string' || !ALLOWED_IMAGE_TYPES.has(mediaType)) {
        return NextResponse.json({ error: '対応していない画像形式です（jpeg/png/webpのみ）' }, { status: 400 });
      }
      // base64は元データの約4/3倍のサイズになるため、その分を見込んで上限を設定
      if (body.image_base64.length > (MAX_IMAGE_BYTES * 4) / 3) {
        return NextResponse.json({ error: '画像サイズが大きすぎます（5MB以内にしてください）' }, { status: 400 });
      }
      const extracted = await extractEventFromImage(body.image_base64, mediaType as 'image/jpeg' | 'image/png' | 'image/webp');
      return NextResponse.json({ extracted });
    }

    return NextResponse.json({ error: 'URLまたは画像のいずれかを指定してください' }, { status: 400 });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'unknown error';
    return NextResponse.json({ error: '自動入力に失敗しました: ' + message }, { status: 502 });
  }
}
