// 画像アップロード時のリサイズ・圧縮処理（2027-01-02追加）。
//
// これまでlib/eventPhoto.ts・lib/expertPhoto.ts・lib/facilityPhoto.tsは、
// ユーザーがアップロードした画像（最大5MB、JPEG/PNG/WebP）をそのままSupabase
// Storageの公開バケットに保存し、ページ側ではnext/imageを使わずplain <img>で
// 配信していた（Supabase側の外部ホストをnext.config.tsのimages.remotePatterns
// に登録していないため）。そのため、スマホで撮った数MBの写真がそのままの解像度・
// 画質で毎回配信されており、アクセスが増えるとCached Egress（Supabase無料枠
// 5GB/月）をすぐに超えてしまう状態だった。
//
// next/image側の設定変更やSupabaseの有料の画像変換機能に頼らず、アップロード
// 時点でサーバー側（sharp）にリサイズ・WebP圧縮させることで、配信バイト数を
// 根本的に減らす。表示用途（プロフィール写真・バナー・施設写真）はどれも
// フルサイズの元画像が必要なケースではないため、妥当な上限サイズに縮小する。
import sharp from 'sharp';

export interface OptimizedImage {
  buffer: Buffer;
  contentType: 'image/webp';
  ext: 'webp';
}

// maxWidth: 用途ごとに呼び出し側で指定する（例: プロフィール写真は800px、
// バナー・施設写真は1600px程度で十分）。withoutEnlargement: true により、
// 元画像がそれより小さい場合に拡大して劣化させることはしない。
// quality: 78はWebPとして見た目の劣化がほぼ分からない範囲で、JPEG換算より
// かなり軽くなる経験的な値。
export async function optimizeImageForUpload(
  input: Buffer,
  { maxWidth, quality = 78 }: { maxWidth: number; quality?: number }
): Promise<OptimizedImage> {
  const buffer = await sharp(input)
    .rotate() // スマホ写真のEXIF Orientationを反映してから正しい向きで保存
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  return { buffer, contentType: 'image/webp', ext: 'webp' };
}
