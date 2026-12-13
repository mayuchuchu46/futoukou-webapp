'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PREFECTURES } from '@/lib/data/prefectures';

type Target = 'parent' | 'professional' | 'both';
type Format = 'online' | 'venue' | 'ondemand';
type SubmitterRole = 'professional' | 'experienced' | 'general';

const TARGET_OPTIONS: { value: Target; label: string }[] = [
  { value: 'parent', label: '保護者向け' },
  { value: 'professional', label: '専門職・支援者向け' },
  { value: 'both', label: '保護者・専門職どちらも' },
];

const FORMAT_OPTIONS: { value: Format; label: string }[] = [
  { value: 'online', label: 'オンライン（ライブ配信）' },
  { value: 'venue', label: '会場開催' },
  { value: 'ondemand', label: 'オンデマンド（視聴期限なし）' },
];

const ROLE_OPTIONS: { value: SubmitterRole; label: string }[] = [
  { value: 'professional', label: '専門家として' },
  { value: 'experienced', label: '経験者（先輩保護者）として' },
  { value: 'general', label: '一般の立場として' },
];

// 2026-12-13、「できるだけ簡易化したい」との指摘を受け、「開催日時の表示用テキスト」
// 「参加費の表示用テキスト」を必須の自由記述欄から任意の補足欄に変更し、未入力の
// 場合はここで機械的に組み立てる（時刻等の細かい情報は失われるが、正確な情報のみ
// から組み立てるため「適当な推測はなし」の方針には反しない）。
function formatDateWithWeekday(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getUTCDay()];
  return `${y}年${m}月${d}日(${weekday})`;
}

function buildEventDateLabel(format: Format, eventDate: string, manualLabel: string): string {
  if (manualLabel.trim()) return manualLabel.trim();
  if (format === 'ondemand') return '配信期間については申込・詳細ページをご確認ください';
  if (eventDate) return formatDateWithWeekday(eventDate);
  return '';
}

function buildFeeLabel(fee: string, manualLabel: string): string {
  if (manualLabel.trim()) return manualLabel.trim();
  const n = Number(fee) || 0;
  return n === 0 ? '無料' : `${n.toLocaleString()}円`;
}

// 編集画面（/gakko/event/submit/[id]/edit）用の初期値。lib/eventSubmissions.tsの
// OwnEventSubmissionDetailと同じ形（2026-12-13追加）。
export type EditSubmissionInitial = {
  id: string;
  title: string;
  organizer: string;
  target: Target;
  format: Format;
  prefecture: string | null;
  event_date: string | null;
  event_date_label: string;
  application_deadline: string | null;
  fee: number;
  fee_label: string;
  description: string;
  url: string;
  photo_url: string | null;
  submitter_role: SubmitterRole;
  submitter_contact: string | null;
};

export default function EventSubmitForm({
  defaultRole,
  loggedInAsLabel,
  loggedInAsName,
  editSubmission,
}: {
  defaultRole: SubmitterRole;
  loggedInAsLabel: string;
  loggedInAsName: string;
  editSubmission?: EditSubmissionInitial;
}) {
  const router = useRouter();
  const isEdit = !!editSubmission;
  const [title, setTitle] = useState(editSubmission?.title ?? '');
  const [organizer, setOrganizer] = useState(editSubmission?.organizer ?? '');
  const [target, setTarget] = useState<Target>(editSubmission?.target ?? 'parent');
  // 2026-12-13、「できるだけ簡易化したい」との指摘を受け、デフォルトを
  // オンライン開催にした（会場開催を選んだ場合のみ都道府県の入力が必要になる）。
  const [format, setFormat] = useState<Format>(editSubmission?.format ?? 'online');
  const [prefecture, setPrefecture] = useState(editSubmission?.prefecture ?? '');
  const [eventDate, setEventDate] = useState(editSubmission?.event_date ?? '');
  // 編集時、既存の表示用テキストが「自動組み立てと一致する内容」であっても、そのまま
  // 補足欄に入れてしまうと常に手入力扱いになって自動組み立てが効かなくなる。ただ、
  // どちらだったかを区別する情報をDBに持っていないため、安全側に倒して既存の
  // event_date_label／fee_labelは常に補足欄にそのまま引き継ぐ（空にはしない）。
  const [eventDateLabel, setEventDateLabel] = useState(editSubmission?.event_date_label ?? '');
  const [applicationDeadline, setApplicationDeadline] = useState(editSubmission?.application_deadline ?? '');
  const [fee, setFee] = useState(String(editSubmission?.fee ?? 0));
  const [feeLabel, setFeeLabel] = useState(editSubmission?.fee_label ?? '');
  const [description, setDescription] = useState(editSubmission?.description ?? '');
  const [url, setUrl] = useState(editSubmission?.url ?? '');
  const [submitterRole, setSubmitterRole] = useState<SubmitterRole>(editSubmission?.submitter_role ?? defaultRole);
  const [submitterContact, setSubmitterContact] = useState(editSubmission?.submitter_contact ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // 「URL・チラシ画像から自動入力」機能（2026-12-13追加。「いちいち入力が面倒そう」
  // との指摘を受けて追加）。あくまで下書きを作るだけで、自動で送信はしない
  // （lib/eventExtraction.tsのコメント参照）。
  const [autofillUrl, setAutofillUrl] = useState('');
  const [autofillBusy, setAutofillBusy] = useState(false);
  const [autofillError, setAutofillError] = useState('');
  const [autofillNotice, setAutofillNotice] = useState('');

  // チラシ画像の添付（2026-12-13追加、「画像も添付できるといいよね」との指摘を
  // 受けて追加）。自動入力でアップロードした画像はそのままイベント詳細ページの
  // 掲載用画像としても使う（二度アップロードさせない）。URLからの自動入力を使った
  // 場合や、自動入力を使わない場合のために、ここでも個別にアップロードできるようにする。
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(editSubmission?.photo_url ?? null);
  const [photoError, setPhotoError] = useState('');
  // 編集時、既存の添付画像を「取り消す」が押された場合のフラグ（新しい画像を
  // 選び直さない限り、APIにremove_photo:trueを送って削除する）。
  const [photoRemoved, setPhotoRemoved] = useState(false);

  function setPhoto(file: File | null) {
    setPhotoError('');
    // object URL（blob:）のプレビューだけ解放する。既存添付のリモートURLは解放不要。
    if (photoPreviewUrl && photoPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(photoPreviewUrl);
    if (!file) {
      setPhotoFile(null);
      setPhotoPreviewUrl(null);
      setPhotoRemoved(true);
      return;
    }
    setPhotoRemoved(false);
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setPhotoError('対応していない画像形式です（jpeg/png/webpのみ）');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('画像サイズが大きすぎます（5MB以内にしてください）');
      return;
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  }

  function applyExtracted(extracted: {
    title: string | null;
    organizer: string | null;
    target: Target | null;
    format: Format | null;
    prefecture: string | null;
    event_date: string | null;
    event_date_label: string | null;
    application_deadline: string | null;
    fee: number | null;
    fee_label: string | null;
    description: string | null;
  }) {
    const filledFields: string[] = [];
    if (extracted.title) { setTitle(extracted.title); filledFields.push('イベント名'); }
    if (extracted.organizer) { setOrganizer(extracted.organizer); filledFields.push('主催者'); }
    if (extracted.target) { setTarget(extracted.target); filledFields.push('対象'); }
    if (extracted.format) { setFormat(extracted.format); filledFields.push('開催形式'); }
    if (extracted.prefecture) { setPrefecture(extracted.prefecture); filledFields.push('開催都道府県'); }
    if (extracted.event_date) { setEventDate(extracted.event_date); }
    if (extracted.event_date_label) { setEventDateLabel(extracted.event_date_label); filledFields.push('開催日時'); }
    if (extracted.application_deadline) { setApplicationDeadline(extracted.application_deadline); filledFields.push('申込締切'); }
    if (extracted.fee !== null) { setFee(String(extracted.fee)); }
    if (extracted.fee_label) { setFeeLabel(extracted.fee_label); filledFields.push('参加費'); }
    if (extracted.description) { setDescription(extracted.description); filledFields.push('説明文'); }

    setAutofillNotice(
      filledFields.length > 0
        ? `${filledFields.join('・')}を自動入力しました。内容を確認し、必要に応じて修正してください。`
        : '自動入力できる項目が見つかりませんでした。お手数ですが手入力をお願いします。'
    );
  }

  async function handleUrlAutofill() {
    if (!autofillUrl.trim()) return;
    setAutofillBusy(true);
    setAutofillError('');
    setAutofillNotice('');
    try {
      const res = await fetch('/api/events/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: autofillUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAutofillError(data.error || '自動入力に失敗しました');
        return;
      }
      setUrl(autofillUrl.trim());
      applyExtracted(data.extracted);
    } catch {
      setAutofillError('自動入力に失敗しました。通信環境をご確認ください');
    } finally {
      setAutofillBusy(false);
    }
  }

  function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // data:image/png;base64,xxxxx の先頭部分を取り除く
        resolve(result.slice(result.indexOf(',') + 1));
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleImageAutofill(file: File) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setAutofillError('対応していない画像形式です（jpeg/png/webpのみ）');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAutofillError('画像サイズが大きすぎます（5MB以内にしてください）');
      return;
    }
    setAutofillBusy(true);
    setAutofillError('');
    setAutofillNotice('');
    // アップロードした画像は、イベント詳細ページに掲載するチラシ画像としても使う
    // （同じ画像を二度アップロードさせないため）。
    setPhoto(file);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/events/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_base64: base64, media_type: file.type }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAutofillError(data.error || '自動入力に失敗しました');
        return;
      }
      applyExtracted(data.extracted);
    } catch {
      setAutofillError('自動入力に失敗しました。通信環境をご確認ください');
    } finally {
      setAutofillBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !organizer.trim() || !description.trim() || !url.trim()) {
      setError('必須項目（＊）をすべて入力してください');
      return;
    }
    if (format === 'venue' && !prefecture) {
      setError('会場開催の場合は都道府県を選択してください');
      return;
    }
    const finalEventDateLabel = buildEventDateLabel(format, eventDate, eventDateLabel);
    if (!finalEventDateLabel) {
      setError('開催日を選択するか、開催日時を入力してください');
      return;
    }
    setSubmitting(true);
    const photoBase64 = photoFile ? await fileToBase64(photoFile) : null;
    const res = await fetch(isEdit ? `/api/events/submit/${editSubmission!.id}` : '/api/events/submit', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title.trim(),
        organizer: organizer.trim(),
        target,
        format,
        prefecture: format === 'venue' ? prefecture : null,
        event_date: format === 'ondemand' ? null : eventDate || null,
        event_date_label: finalEventDateLabel,
        application_deadline: applicationDeadline || null,
        fee: Number(fee) || 0,
        fee_label: buildFeeLabel(fee, feeLabel),
        description: description.trim(),
        url: url.trim(),
        submitter_role: submitterRole,
        submitter_contact: submitterContact.trim() || null,
        photo_base64: photoBase64,
        photo_media_type: photoFile?.type || null,
        remove_photo: isEdit && !photoFile && photoRemoved,
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || '送信に失敗しました');
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="card" style={{ gap: 10, alignItems: 'stretch' }}>
        <div style={{ fontWeight: 700 }}>{isEdit ? '更新しました。' : '投稿ありがとうございました。'}</div>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
          {isEdit
            ? '内容を運営が再度確認したうえで、問題なければ公開します（公開中だったものも、確認が終わるまで一時的に非公開になります）。'
            : '内容を運営が確認したうえで、問題なければ「イベント・セミナー情報」一覧に掲載します。確認には数日かかる場合があります。'}
        </div>
        <button className="btn-secondary" onClick={() => router.push('/gakko/event/submit/mine')}>
          自分の投稿一覧にもどる
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ gap: 12, alignItems: 'stretch' }}>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
        {loggedInAsLabel}（{loggedInAsName}）として投稿します。
      </div>

      <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 700 }}>URL・チラシ画像から自動入力（任意）</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
          イベントの告知ページのURL、またはチラシの画像から、下の入力欄をAIが自動で埋めます。内容は自動では送信されません。入力後、必ず内容をご確認・修正してから送信してください。
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            value={autofillUrl}
            onChange={(e) => setAutofillUrl(e.target.value)}
            placeholder="告知ページのURL"
            style={{ flex: '1 1 200px' }}
          />
          <button type="button" className="btn-secondary" disabled={autofillBusy || !autofillUrl.trim()} onClick={handleUrlAutofill}>
            {autofillBusy ? '読み込み中…' : 'このURLから自動入力'}
          </button>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13 }}>またはチラシ画像をアップロード（jpeg/png/webp、5MBまで）</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={autofillBusy}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageAutofill(file);
              e.target.value = '';
            }}
          />
        </label>

        {autofillError && <div style={{ color: '#C0392B', fontSize: 13 }}>{autofillError}</div>}
        {autofillNotice && <div style={{ color: 'var(--moss-text)', fontSize: 13 }}>{autofillNotice}</div>}
      </div>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>どの立場での投稿ですか</span>
        <select value={submitterRole} onChange={(e) => setSubmitterRole(e.target.value as SubmitterRole)}>
          {ROLE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>イベント名＊</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例：不登校の子を持つ保護者のためのセミナー" />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>主催者＊</span>
        <input value={organizer} onChange={(e) => setOrganizer(e.target.value)} placeholder="例：〇〇市教育委員会" />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>対象</span>
        <select value={target} onChange={(e) => setTarget(e.target.value as Target)}>
          {TARGET_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>開催形式</span>
        <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
          {FORMAT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      {format === 'venue' && (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>開催都道府県＊</span>
          <select value={prefecture} onChange={(e) => setPrefecture(e.target.value)}>
            <option value="">選択してください</option>
            {PREFECTURES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      )}

      {format !== 'ondemand' && (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>開催日</span>
          <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
        </label>
      )}

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>時間帯など補足（任意）</span>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          未入力の場合、上の「開催日」からの自動表示（例：2027年3月15日(土)）になります。「13:30〜16:00」等の時間を載せたい場合にご記入ください。
        </span>
        <input
          value={eventDateLabel}
          onChange={(e) => setEventDateLabel(e.target.value)}
          placeholder="例：2027年3月15日(土) 13:30〜16:00"
        />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>申込締切（あれば）</span>
        <input type="date" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>参加費（円。無料は0）</span>
        <input type="number" min={0} value={fee} onChange={(e) => setFee(e.target.value)} />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>参加費の表示テキスト補足（任意）</span>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          未入力の場合、上の金額からの自動表示（例：5,500円）になります。「（税込）」等を載せたい場合にご記入ください。
        </span>
        <input value={feeLabel} onChange={(e) => setFeeLabel(e.target.value)} placeholder="例：5,500円（税込）" />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>説明文＊</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="不登校とどう関連するイベントかが分かるように、具体的に書いてください（運営が確認する際の重要な判断材料になります）。"
        />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>申込・詳細ページURL＊</span>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>チラシ画像（任意、jpeg/png/webp、5MBまで）</span>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
          添付すると、イベント詳細ページに画像が掲載されます。上の自動入力で画像をアップロードした場合は、その画像がすでにここに設定されています。
        </span>
        {photoPreviewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoPreviewUrl} alt="チラシ画像プレビュー" style={{ maxWidth: 240, borderRadius: 8, display: 'block' }} />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            setPhoto(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        {photoFile && (
          <button type="button" className="muted" style={{ fontSize: 12, textAlign: 'left', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }} onClick={() => setPhoto(null)}>
            画像を取り消す
          </button>
        )}
        {photoError && <div style={{ color: '#C0392B', fontSize: 13 }}>{photoError}</div>}
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>運営からの確認連絡先（任意）</span>
        <input
          value={submitterContact}
          onChange={(e) => setSubmitterContact(e.target.value)}
          placeholder="内容確認でご連絡する場合があります（未入力の場合は登録済みのメールアドレス宛）"
        />
      </label>

      {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}

      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? '送信中…' : isEdit ? '更新する（運営の再確認が必要です）' : '投稿する（運営確認後に公開されます）'}
      </button>
    </form>
  );
}
