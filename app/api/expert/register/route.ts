import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '@/lib/supabase';
import { EXPERT_COOKIE_NAME } from '@/lib/expertAuth';
import { EXPERT_LICENSE_DOC_BUCKET, MAX_LICENSE_DOC_BYTES, isAllowedLicenseDocType } from '@/lib/expertLicenseDoc';
import { MAX_PHOTO_BYTES, isAllowedPhotoType, uploadExpertPhoto } from '@/lib/expertPhoto';
import { CAREER_FIELD_OPTIONS, type CareerField } from '@/lib/careerFields';
import { MEMBER_COOKIE_NAME, MEMBER_COOKIE_MAX_AGE } from '@/lib/memberAuth';

// 経歴確認（2026-11-03追加）：フォームから届いたJSON文字列を検証し、許可された分野
// （CAREER_FIELD_OPTIONS）以外や、不正な形のデータは無視する（運営による裏付け確認は
// 行わないため、ここでは「壊れたデータをDBに入れない」程度の最低限の検証のみ）。
function parseCareerFields(raw: string): CareerField[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CareerField =>
          item &&
          typeof item === 'object' &&
          typeof item.field === 'string' &&
          (CAREER_FIELD_OPTIONS as readonly string[]).includes(item.field) &&
          typeof item.years === 'string'
      )
      .map((item) => ({ field: item.field, years: item.years.trim() }));
  } catch {
    return [];
  }
}

// 専門家登録。資格の登録番号は自己申告の文字列だけでは真偽の確認ができないため
// （公的な番号照会システムが見当たらないことを確認済み）、登録証（画像/PDF）の
// 提出を必須にし、運営が目視で本人確認する。ファイルを含むため multipart/form-data。
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const email = String(form.get('email') || '');
  const password = String(form.get('password') || '');
  const name = String(form.get('name') || '');
  const display_name = String(form.get('display_name') || '');
  const credential = String(form.get('credential') || '');
  const bio = String(form.get('bio') || '');
  const license_number = String(form.get('license_number') || '');
  const link_url = String(form.get('link_url') || '');
  // オンライン通話・チャットリレーの予約ページURL（MOSH等、本人が用意した外部の予約・
  // 決済ページ。2026-11-01追加）。任意項目で、未入力なら「オンラインで相談する」
  // ボタン自体をプロフィールページに出さない。
  const online_consult_url = String(form.get('online_consult_url') || '');
  const licenseDoc = form.get('license_doc');
  const photo = form.get('photo');
  // 本人確認の方法（2026-10-30追加）。'call'（オンライン通話で確認）の場合は
  // 登録証の画像・PDFを一切お預かりしないため、以降のアップロード必須チェックから外す。
  const verificationMethodRaw = String(form.get('verification_method') || 'upload');
  const verification_method: 'upload' | 'call' = verificationMethodRaw === 'call' ? 'call' : 'upload';
  // お悩み辞典の既存カテゴリから、対応できるものを複数（任意）。
  const specialty_categories = form.getAll('specialty_categories').map((v) => String(v)).filter(Boolean);
  // 経験者が「保護者視点で話せる」学校名（複数・任意、2026-10-31追加）。
  // 専門家（資格保有者）側の登録フォームからは送られてこないため、常に空配列になる。
  const experienced_school_names = form.getAll('experienced_school_names').map((v) => String(v)).filter(Boolean);
  // 経歴確認（2026-11-03追加）。経験者側の登録フォームからは送られてこないため、
  // 常に空配列になる。
  const career_fields = parseCareerFields(String(form.get('career_fields') || '[]'));
  // 保有資格（その他・複数可、2026-11-03追加）。「兼任してる人も多そう」との指摘を
  // 受けて追加。経験者側の登録フォームからは送られてこないため、常に空配列になる。
  const other_credentials = form.getAll('other_credentials').map((v) => String(v)).filter(Boolean);

  if (!email || !password || !name) {
    return NextResponse.json({ error: 'メールアドレス・パスワード・名前は必須です' }, { status: 400 });
  }
  // 専門家フォームでは資格の選択が必須（以前は未選択でも'公認心理師'にフォールバック
  // してしまっており、本人が選んでいない資格で登録されてしまう不具合があったため、
  // 2026-11-03に必須チェックへ変更）。経験者フォーム（/senpai/register）は固定で
  // 「先輩保護者（経験者）」を送ってくるため、こちらのチェックには影響しない。
  if (!credential) {
    return NextResponse.json({ error: '資格を選択してください' }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'パスワードは8文字以上にしてください' }, { status: 400 });
  }
  // 資格によっては登録番号制度自体が無いものもあるため、登録番号は任意項目にしている
  // （本人確認は登録証の提出・運営による目視確認で行う。2026-10-13、必須から変更）。
  // verification_methodが'call'の場合は、登録証自体をお預かりしないため、この
  // チェック自体を行わない（2026-10-30追加）。
  if (verification_method === 'upload') {
    if (!(licenseDoc instanceof File) || licenseDoc.size === 0) {
      return NextResponse.json({ error: '登録証（画像またはPDF）を添付してください' }, { status: 400 });
    }
    if (!isAllowedLicenseDocType(licenseDoc.type)) {
      return NextResponse.json({ error: '登録証は画像（jpg/png）またはPDFで添付してください' }, { status: 400 });
    }
    if (licenseDoc.size > MAX_LICENSE_DOC_BYTES) {
      return NextResponse.json({ error: `登録証のファイルサイズは${MAX_LICENSE_DOC_BYTES / 1024 / 1024}MB以内にしてください` }, { status: 400 });
    }
  }
  // プロフィール写真は任意項目（登録後にプロフィール編集からでも追加・変更できる）。
  if (photo instanceof File && photo.size > 0) {
    if (!isAllowedPhotoType(photo.type)) {
      return NextResponse.json({ error: '写真はjpg・png・webpのいずれかで添付してください' }, { status: 400 });
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return NextResponse.json({ error: `写真のファイルサイズは${MAX_PHOTO_BYTES / 1024 / 1024}MB以内にしてください` }, { status: 400 });
    }
  }

  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase.from('experts').select('id').eq('email', email).maybeSingle();
  if (existing) {
    return NextResponse.json({ error: 'このメールアドレスは既に登録されています' }, { status: 409 });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const { data: expert, error } = await supabase
    .from('experts')
    .insert({
      email,
      password_hash,
      name,
      display_name: display_name.trim() || null,
      credential,
      bio: bio || '',
      license_number: license_number.trim(),
      link_url: link_url.trim(),
      online_consult_url: online_consult_url.trim(),
      verification_method,
      specialty_categories,
      experienced_school_names,
      career_fields,
      other_credentials,
      verified: false,
    })
    .select('id')
    .single();

  if (error || !expert) {
    return NextResponse.json({ error: error?.message || '登録に失敗しました' }, { status: 500 });
  }

  // 専門家・経験者として登録すると、同じメールアドレス・パスワードで会員（利用者）
  // アカウントも自動で作る（2026-12-06追加、「どうする先生って2つアカウント作らないと
  // いけないんですね」との指摘を受けて）。会員登録には資格確認等が不要なため、この
  // 向き（専門家→会員）だけ自動作成する。既に同じメールアドレスの会員アカウントが
  // あれば、パスワードが違う可能性があるので上書きはせず何もしない（その場合は
  // /account/link（アカウントページの「アカウントを連携する」）から手動で連携できる）。
  const { data: existingMember } = await supabase.from('members').select('id').ilike('email', email).maybeSingle();
  let linkedMemberId: string | null = existingMember?.id || null;
  if (!existingMember) {
    const { data: newMember } = await supabase
      .from('members')
      .insert({ email, password_hash, name: name || null })
      .select('id')
      .maybeSingle();
    linkedMemberId = newMember?.id || null;
  }

  // プロフィール写真（任意）：失敗しても登録自体は継続する（あとからプロフィール編集で再アップロードできる）。
  if (photo instanceof File && photo.size > 0) {
    try {
      const photoUrl = await uploadExpertPhoto(expert.id, photo);
      await supabase.from('experts').update({ photo_url: photoUrl }).eq('id', expert.id);
    } catch {
      // ここでは無視し、登録証アップロードの処理に進む（登録自体は完了させる）。
    }
  }

  // verification_methodが'call'の場合は登録証をお預かりしないため、アップロード処理自体を
  // 行わない（2026-10-30追加）。この場合は運営が別途オンライン通話で日程調整の連絡をする。
  if (verification_method === 'upload' && licenseDoc instanceof File) {
    const ext = licenseDoc.name.includes('.') ? licenseDoc.name.split('.').pop() : 'bin';
    const path = `${expert.id}/license.${ext}`;
    const buffer = Buffer.from(await licenseDoc.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(EXPERT_LICENSE_DOC_BUCKET)
      .upload(path, buffer, { contentType: licenseDoc.type, upsert: true });

    if (uploadError) {
      // アカウント自体は作成済みなので、ここで失敗してもログインして
      // ダッシュボードから登録証を再アップロードできる（/api/expert/license-doc）。
      const res = NextResponse.json({
        ok: true,
        warning: '登録は完了しましたが、登録証のアップロードに失敗しました。ダッシュボードから再度お試しください：' + uploadError.message,
      });
      res.cookies.set(EXPERT_COOKIE_NAME, expert.id, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 90,
      });
      if (linkedMemberId) {
        res.cookies.set(MEMBER_COOKIE_NAME, linkedMemberId, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          path: '/',
          maxAge: MEMBER_COOKIE_MAX_AGE,
        });
      }
      return res;
    }

    await supabase.from('experts').update({ license_doc_path: path }).eq('id', expert.id);
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(EXPERT_COOKIE_NAME, expert.id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
  if (linkedMemberId) {
    res.cookies.set(MEMBER_COOKIE_NAME, linkedMemberId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: MEMBER_COOKIE_MAX_AGE,
    });
  }
  return res;
}
