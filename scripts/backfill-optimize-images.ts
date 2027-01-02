// 既存アップロード済み画像の一括リサイズ・WebP圧縮スクリプト（2027-01-02追加）。
//
// lib/imageOptimize.ts / PR「アップロード画像をリサイズ・WebP圧縮してCached Egress
// を削減」は今後の新規アップロードにのみ適用される。このスクリプトは、それ以前に
// event-photos / expert-photos / facility-photos の3バケットへ未圧縮のまま保存
// されている既存画像を遡って同じ処理にかけ、対応するDBカラム（photo_url /
// promo_banner_url）のURLも新しいファイル名（拡張子がwebpに変わる）に更新する。
//
// 実行方法:
//   1. .env.local に NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が
//      設定された環境（本番相当）で実行する。このCLIセッションにはSupabaseの
//      認証情報がないため、ここでは実行できず、ユーザー側の環境で実行する前提。
//   2. まずドライラン（デフォルト）で対象件数・削減見込みを確認:
//        npx tsx scripts/backfill-optimize-images.ts
//   3. 問題なければ実際に適用:
//        npx tsx scripts/backfill-optimize-images.ts --apply
//
// 安全のための設計:
//   - デフォルトはドライラン（ファイルのダウンロード・解析はするが、アップロード・
//     削除・DB更新は一切行わない）。--apply を付けた時のみ書き込みを行う。
//   - 既に .webp になっているファイルはスキップ（二重圧縮を避ける）。
//   - 新ファイルのアップロードに成功した後でのみ旧ファイルを削除する。
//   - DBの当該カラムの値が「このバケット・このパスの旧ファイル」を指している
//     場合のみ更新する（すでに他の画像に差し替わっている場合は触らない）。
//   - 1件ごとにtry/catchし、失敗しても全体を止めずに次に進む。最後にエラー
//     件数・詳細をまとめて出力する。
import { getSupabaseAdmin } from '../lib/supabase';
import { optimizeImageForUpload } from '../lib/imageOptimize';

const APPLY = process.argv.includes('--apply');

interface JobConfig {
  bucket: string;
  table: string;
  // ファイル名プレフィックス（photo / banner）→ 対応するDBカラム名とmaxWidth
  kinds: Record<string, { column: string; maxWidth: number }>;
}

const JOBS: JobConfig[] = [
  {
    bucket: 'event-photos',
    table: 'event_submissions',
    kinds: { photo: { column: 'photo_url', maxWidth: 1600 } },
  },
  {
    bucket: 'facility-photos',
    table: 'facility_info_submissions',
    kinds: { photo: { column: 'photo_url', maxWidth: 1600 } },
  },
  {
    bucket: 'expert-photos',
    table: 'experts',
    kinds: {
      photo: { column: 'photo_url', maxWidth: 800 },
      banner: { column: 'promo_banner_url', maxWidth: 1600 },
    },
  },
];

const IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;

async function listAllFolders(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  bucket: string
): Promise<string[]> {
  const folders: string[] = [];
  const pageSize = 1000;
  let offset = 0;
  for (;;) {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list('', { limit: pageSize, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw error;
    if (!data || data.length === 0) break;
    for (const entry of data) {
      // フォルダ（=各レコードのid）はidがnullで返ってくる
      if (entry.id === null) folders.push(entry.name);
    }
    if (data.length < pageSize) break;
    offset += pageSize;
  }
  return folders;
}

async function main() {
  console.log(APPLY ? '=== 適用モード（実際に書き込みます） ===' : '=== ドライラン（書き込みなし） ===');
  const supabase = getSupabaseAdmin();

  let totalFiles = 0;
  let totalSkippedAlreadyWebp = 0;
  let totalOptimized = 0;
  let totalOriginalBytes = 0;
  let totalNewBytes = 0;
  let totalDbUpdated = 0;
  const errors: string[] = [];

  for (const job of JOBS) {
    console.log(`\n--- bucket: ${job.bucket} (table: ${job.table}) ---`);
    let folders: string[];
    try {
      folders = await listAllFolders(supabase, job.bucket);
    } catch (e) {
      errors.push(`[${job.bucket}] フォルダ一覧取得に失敗: ${(e as Error).message}`);
      continue;
    }
    console.log(`対象フォルダ数: ${folders.length}`);

    for (const folderName of folders) {
      let files;
      try {
        const { data, error } = await supabase.storage.from(job.bucket).list(folderName, { limit: 100 });
        if (error) throw error;
        files = data ?? [];
      } catch (e) {
        errors.push(`[${job.bucket}/${folderName}] ファイル一覧取得に失敗: ${(e as Error).message}`);
        continue;
      }

      for (const file of files) {
        if (!IMAGE_EXT_RE.test(file.name)) continue;
        totalFiles += 1;
        const prefix = file.name.split('.')[0]; // 'photo' | 'banner'
        const kindConfig = job.kinds[prefix];
        if (!kindConfig) continue; // 想定外のファイル名は触らない

        if (/\.webp$/i.test(file.name)) {
          totalSkippedAlreadyWebp += 1;
          continue;
        }

        const oldPath = `${folderName}/${file.name}`;
        try {
          const { data: blob, error: downloadError } = await supabase.storage
            .from(job.bucket)
            .download(oldPath);
          if (downloadError || !blob) throw downloadError ?? new Error('empty download');

          const rawBuffer = Buffer.from(await blob.arrayBuffer());
          const originalBytes = rawBuffer.byteLength;
          const { buffer, contentType, ext } = await optimizeImageForUpload(rawBuffer, {
            maxWidth: kindConfig.maxWidth,
          });
          const newBytes = buffer.byteLength;
          const newPath = `${folderName}/${prefix}.${ext}`;

          totalOptimized += 1;
          totalOriginalBytes += originalBytes;
          totalNewBytes += newBytes;
          console.log(
            `${APPLY ? '[適用]' : '[確認]'} ${oldPath} (${(originalBytes / 1024).toFixed(0)}KB) → ` +
              `${newPath} (${(newBytes / 1024).toFixed(0)}KB)`
          );

          if (!APPLY) continue;

          const { error: uploadError } = await supabase.storage
            .from(job.bucket)
            .upload(newPath, buffer, { contentType, upsert: true });
          if (uploadError) throw uploadError;

          if (newPath !== oldPath) {
            const { error: removeError } = await supabase.storage.from(job.bucket).remove([oldPath]);
            if (removeError) {
              // 新ファイルのアップロードは既に成功しているので、旧ファイル削除失敗は
              // 致命的ではない（多少のストレージ残りは許容し、エラーとして記録するのみ）。
              errors.push(`[${job.bucket}/${oldPath}] 旧ファイル削除に失敗: ${removeError.message}`);
            }
          }

          const { data: publicUrlData } = supabase.storage.from(job.bucket).getPublicUrl(newPath);
          const newUrl = `${publicUrlData.publicUrl}?v=${Date.now()}`;

          // DBの当該カラムが「このバケット・この旧パス」を指している行だけを更新する。
          // id（=folderName）で対象行を特定し、現在値に旧ファイル名が含まれているかを確認。
          const { data: rows, error: selectError } = await supabase
            .from(job.table)
            .select('*')
            .eq('id', folderName)
            .limit(1);
          if (selectError) throw selectError;
          const row = rows?.[0] as Record<string, unknown> | undefined;
          const currentUrl = row?.[kindConfig.column] as string | undefined;
          if (currentUrl && currentUrl.includes(`/${oldPath}`)) {
            const { error: updateError } = await supabase
              .from(job.table)
              .update({ [kindConfig.column]: newUrl })
              .eq('id', folderName);
            if (updateError) throw updateError;
            totalDbUpdated += 1;
          } else {
            console.log(
              `  ⚠ ${job.table}.${kindConfig.column} (id=${folderName}) が旧ファイルを指していないためDB更新をスキップ`
            );
          }
        } catch (e) {
          errors.push(`[${job.bucket}/${oldPath}] 処理失敗: ${(e as Error).message}`);
        }
      }
    }
  }

  console.log('\n=== 結果 ===');
  console.log(`対象画像ファイル数: ${totalFiles}`);
  console.log(`既にwebp済みでスキップ: ${totalSkippedAlreadyWebp}`);
  console.log(`${APPLY ? '圧縮・アップロード済み' : '圧縮対象（未適用）'}: ${totalOptimized}`);
  console.log(
    `合計サイズ: ${(totalOriginalBytes / 1024 / 1024).toFixed(1)}MB → ${(totalNewBytes / 1024 / 1024).toFixed(1)}MB ` +
      `(削減率 ${totalOriginalBytes > 0 ? (100 - (totalNewBytes / totalOriginalBytes) * 100).toFixed(0) : 0}%)`
  );
  if (APPLY) console.log(`DB更新件数: ${totalDbUpdated}`);
  if (errors.length > 0) {
    console.log(`\nエラー ${errors.length}件:`);
    for (const err of errors) console.log(`  - ${err}`);
  }
  if (!APPLY) {
    console.log('\n※ドライランのため実際の書き込みは行っていません。内容を確認の上 --apply を付けて再実行してください。');
  }
}

main().catch((e) => {
  console.error('スクリプト実行中に予期しないエラー:', e);
  process.exit(1);
});
