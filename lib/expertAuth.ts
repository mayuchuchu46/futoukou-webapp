import { cookies } from 'next/headers';
import { getSupabaseAdmin } from './supabase';

const COOKIE_NAME = 'dsk_expert_id';

export async function getCurrentExpert() {
  const cookieStore = await cookies();
  const expertId = cookieStore.get(COOKIE_NAME)?.value;
  if (!expertId) return null;
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('experts')
    // promo_banner_url・promo_link_url: 専門家本人が自分の個別ページ（/experts/[id]）に
    // 貼る案内バナー画像・リンク先（2026-12-13追加）。
    .select('id, email, name, display_name, credential, bio, photo_url, link_url, online_consult_url, promo_banner_url, promo_link_url, license_number, license_doc_path, verification_method, verified, review_status, review_note, created_at, stripe_account_id, stripe_payouts_enabled, career_fields, other_credentials')
    .eq('id', expertId)
    .single();
  return data || null;
}

export const EXPERT_COOKIE_NAME = COOKIE_NAME;
