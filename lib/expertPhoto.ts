// 専門家プロフィール写真（アイコン用）のファイル管理設定。
//
// 登録証（expert-documents）とは異なり、プロフィール写真は専門家一覧などで
// 誰でも閲覧できる前提の情報なので、公開バケット（expert-photos、public: true）に保存し、
// Supabaseの公開URL（getPublicUrl）をそのまま experts.photo_url に入れる。
import { getSupabaseAdmin } from '@/lib/supabase';
import { optimizeImageForUpload } from '@/lib/imageOptimize';

export const EXPERT_PHOTO_BUCKET = 'expert-photos';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function isAllowedPhotoType(type: string): boolean {
  return ALLOWED_TYPES.has(type);
}

// 画像をアップロードし、公開URLを返す共通処理。パスは専門家IDごとに固定（upsert）に
// することで、差し替え時に古いファイルが残り続けないようにしている。
// kindでファイル名を分け、同じバケット内でプロフィール写真（photo）と、
// 2026-12-13追加の個別ページ用バナー（banner、専門家本人が自分のリンク先に
// 誘導するために設定する画像）を共存させている。
async function uploadExpertImage(expertId: string, file: File, kind: 'photo' | 'banner'): Promise<string> {
  const supabase = getSupabaseAdmin();
  const rawBuffer = Buffer.from(await file.arrayBuffer());
  // プロフィール写真（アイコン）は800pxもあれば一覧・詳細どちらでも十分な解像度。
  // バナーはリンク誘導用の横長画像なので、もう少し余裕を持たせて1600px。
  const { buffer, contentType, ext } = await optimizeImageForUpload(rawBuffer, {
    maxWidth: kind === 'banner' ? 1600 : 800,
  });
  const path = `${expertId}/${kind}.${ext}`;

  const { error } = await supabase.storage
    .from(EXPERT_PHOTO_BUCKET)
    .upload(path, buffer, { contentType, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(EXPERT_PHOTO_BUCKET).getPublicUrl(path);
  // ファイルパスが専門家IDごとに固定（上書き保存）のため、差し替えても公開URLの
  // 見た目は同じで、ブラウザ・CDN側にキャッシュされた古い画像がそのまま表示され
  // 続けてしまう（2026-10-31、「写真をアップロードし直したのに変更されてるか
  // わからない」との報告を受けて発覚）。アップロード時刻をクエリパラメータとして
  // 付け、差し替えるたびにURL自体が変わるようにしてキャッシュを回避する。
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function uploadExpertPhoto(expertId: string, file: File): Promise<string> {
  return uploadExpertImage(expertId, file, 'photo');
}

// 専門家本人が自分の個別ページ（/experts/[id]）に、自分で用意したバナー画像と
// リンク先を設定できるようにするためのアップロード関数（2026-12-13追加）。
// 「専門家が自分でリンク貼ったり、バナー貼ったりもできるようにしたい」との
// 依頼を受けて、運営のみが設定できたexperts.show_oyako_banner方式に加えて、
// 本人が任意の画像・リンク先を自分で設定できる汎用の仕組みにした。
export async function uploadExpertBanner(expertId: string, file: File): Promise<string> {
  return uploadExpertImage(expertId, file, 'banner');
}
