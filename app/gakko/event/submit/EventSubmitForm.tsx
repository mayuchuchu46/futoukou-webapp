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

export default function EventSubmitForm({
  defaultRole,
  loggedInAsLabel,
  loggedInAsName,
}: {
  defaultRole: SubmitterRole;
  loggedInAsLabel: string;
  loggedInAsName: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [target, setTarget] = useState<Target>('parent');
  const [format, setFormat] = useState<Format>('venue');
  const [prefecture, setPrefecture] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventDateLabel, setEventDateLabel] = useState('');
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [fee, setFee] = useState('0');
  const [feeLabel, setFeeLabel] = useState('無料');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [submitterRole, setSubmitterRole] = useState<SubmitterRole>(defaultRole);
  const [submitterContact, setSubmitterContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !organizer.trim() || !eventDateLabel.trim() || !feeLabel.trim() || !description.trim() || !url.trim()) {
      setError('必須項目（＊）をすべて入力してください');
      return;
    }
    if (format === 'venue' && !prefecture) {
      setError('会場開催の場合は都道府県を選択してください');
      return;
    }
    setSubmitting(true);
    const res = await fetch('/api/events/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title.trim(),
        organizer: organizer.trim(),
        target,
        format,
        prefecture: format === 'venue' ? prefecture : null,
        event_date: format === 'ondemand' ? null : eventDate || null,
        event_date_label: eventDateLabel.trim(),
        application_deadline: applicationDeadline || null,
        fee: Number(fee) || 0,
        fee_label: feeLabel.trim(),
        description: description.trim(),
        url: url.trim(),
        submitter_role: submitterRole,
        submitter_contact: submitterContact.trim() || null,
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
        <div style={{ fontWeight: 700 }}>投稿ありがとうございました。</div>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
          内容を運営が確認したうえで、問題なければ「イベント・セミナー情報」一覧に掲載します。確認には数日かかる場合があります。
        </div>
        <button className="btn-secondary" onClick={() => router.push('/gakko?type=event')}>
          イベント一覧にもどる
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ gap: 12, alignItems: 'stretch' }}>
      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
        {loggedInAsLabel}（{loggedInAsName}）として投稿します。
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
        <span style={{ fontSize: 13, fontWeight: 700 }}>開催日時の表示用テキスト＊</span>
        <input
          value={eventDateLabel}
          onChange={(e) => setEventDateLabel(e.target.value)}
          placeholder="例：2027年3月15日(土) 13:30〜16:00　／　配信期間：〜2027年3月末"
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
        <span style={{ fontSize: 13, fontWeight: 700 }}>参加費の表示用テキスト＊</span>
        <input value={feeLabel} onChange={(e) => setFeeLabel(e.target.value)} placeholder="例：無料／5,500円（税込）" />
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
        <span style={{ fontSize: 13, fontWeight: 700 }}>運営からの確認連絡先（任意）</span>
        <input
          value={submitterContact}
          onChange={(e) => setSubmitterContact(e.target.value)}
          placeholder="内容確認でご連絡する場合があります（未入力の場合は登録済みのメールアドレス宛）"
        />
      </label>

      {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}

      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? '送信中…' : '投稿する（運営確認後に公開されます）'}
      </button>
    </form>
  );
}
