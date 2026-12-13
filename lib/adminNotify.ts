import { sendEmail } from './email';
import { SITE_NAME } from './site';

// 「何かユーザーからのアクションがあったら管理者に通知メールを送ってほしい」
// （2026-12-13追加）という要望を受けた、管理者（運営）宛の通知メール共通ヘルパー。
// lib/email.tsのsendEmailをそのまま使い、送信先アドレスだけをここで一元管理する。
//
// 送信失敗（RESEND_API_KEY未設定・Resend側のエラー等）は呼び出し元の処理を止めない
// ——あくまで「気づきやすくする」ための副次的な通知であり、本来の処理（投稿の受理等）
// が通知メールの成否に左右されるべきではないため。
const DEFAULT_ADMIN_EMAIL = 'mail.manapri@gmail.com';

export function adminNotifyEmail(): string {
  return process.env.ADMIN_NOTIFY_EMAIL || DEFAULT_ADMIN_EMAIL;
}

export async function notifyAdmin(subject: string, text: string): Promise<void> {
  try {
    await sendEmail({
      to: adminNotifyEmail(),
      subject: `【${SITE_NAME}】${subject}`,
      text,
    });
  } catch {
    // 通知の失敗は無視する（呼び出し元の処理は継続させる）。
  }
}
