// 会員投稿イベントのチラシ画像管理（2026-12-13追加）。lib/facilityPhoto.tsと
// 同じ考え方：投稿者（専門家・経験者・一般会員）自身がアップロードし、運営の承認を
// 経て公開した画像のみを表示する。公開バケット（event-photos）に保存。
import { getSupabaseAdmin } from '@/lib/supabase';

export const EVENT_PHOTO_BUCKET = 'event-photos';

export const MAX_EVENT_PHOTO_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function isAllowedEventPhotoType(type: string): type is keyof typeof ALLOWED_TYPES {
  return type in ALLOWED_TYPES;
}

// submissionId（event_submissionsの行id）ごとにパスを固定し、公開URLを返す。
export async function uploadEventPhoto(
  submissionId: string,
  base64Data: string,
  mediaType: keyof typeof ALLOWED_TYPES
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const ext = ALLOWED_TYPES[mediaType];
  const path = `${submissionId}/photo.${ext}`;
  const buffer = Buffer.from(base64Data, 'base64');

  const { error } = await supabase.storage
    .from(EVENT_PHOTO_BUCKET)
    .upload(path, buffer, { contentType: mediaType, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(EVENT_PHOTO_BUCKET).getPublicUrl(path);
  return `${data.publicUrl}?v=${Date.now()}`;
}
