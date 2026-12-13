'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// 自分の投稿一覧ページの「削除する」ボタン（2026-12-13追加）。
export default function DeleteSubmissionButton({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    if (!window.confirm(`「${title}」を削除します。この操作は取り消せません。よろしいですか？`)) return;
    setBusy(true);
    setError('');
    const res = await fetch(`/api/events/submit/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || '削除に失敗しました');
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <button type="button" className="btn-secondary" disabled={busy} onClick={handleDelete}>
        {busy ? '削除中…' : '削除する'}
      </button>
      {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}
    </div>
  );
}
