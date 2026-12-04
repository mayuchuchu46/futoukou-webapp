'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Consultation } from '@/lib/types';
import { getUid } from '@/lib/uid';
import { SENPAI_CREDENTIAL } from '@/lib/config';
import { relativeTimeLabel, isRecentPost } from '@/lib/relativeTime';

// TOPページに出す「最新の専門家・経験者の回答」フィード（2026-12-04追加）。
// 「せっかく回答してくれたから、最新をフィードで流せるといいな」との依頼を受けて新設。
// /api/consultations?answered_any=1（lib/consultations.tsのansweredAny、2026-12-04追加）
// で、専門家・経験者を問わず回答済みの相談を「回答がついた時刻」が新しい順に少数件取得する。
// ExpertsTeaser（専門家・経験者"本人"のプロフィールカード一覧）とは別の区画で、
// こちらは実際についた"回答そのもの"を見せる。
//
// 回答本文はロック中（読み放題会員でない・本人でない）でも最初の1行だけはスニペットとして
// 返ってくる仕組み（lib/consultations.ts）をそのまま使い、全文は/result/[id]に遷移してから
// 読んでもらう（他の一覧・バナーと同じ「続きが気になる」導線）。
export default function LatestAnswersTeaser({
  limit = 4,
  className = '',
}: {
  limit?: number;
  className?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Consultation[] | null>(null);

  useEffect(() => {
    fetch(`/api/consultations?answered_any=1&limit=${limit}&viewer_id=${getUid()}`)
      .then((r) => r.json())
      .then((d) => setItems(d.consultations || []))
      .catch(() => setItems([]));
  }, [limit]);

  // 読み込み中、または1件も無い場合は何も出さない（空のセクションを見せても
  // 仕方ないため。NewsTeaser等、他のフィード系誘導バナーと同じ考え方）。
  if (!items || items.length === 0) return null;

  return (
    <div className={`home-experts ${className}`.trim()}>
      <div className="home-experts-title">最新の専門家・経験者の回答</div>
      {items.map((item) => {
        const isSenpai = item.experts?.credential === SENPAI_CREDENTIAL;
        const answeredAt = item.expert_answered_at || item.created_at;
        const bodyPreview = item.locked
          ? item.expert_answer_snippet
          : item.expert_answer
            ? item.expert_answer.split('\n').find((line) => line.trim())?.slice(0, 40)
            : null;
        return (
          <div
            key={item.id}
            className="home-expert-card"
            role="button"
            tabIndex={0}
            onClick={() => router.push(`/result/${item.id}`)}
          >
            <div className="home-expert-body">
              <div className="home-expert-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  className="muted"
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    border: '1px solid var(--border)',
                    borderRadius: 999,
                    padding: '1px 8px',
                    flex: '0 0 auto',
                  }}
                >
                  {isSenpai ? '経験者' : '専門家'}
                </span>
                <span>{item.experts?.name}さんが回答</span>
                {isRecentPost(answeredAt) && <span className="new-badge">NEW</span>}
              </div>
              <div className="home-expert-desc">
                {item.question.length > 44 ? `${item.question.slice(0, 44)}…` : item.question}
              </div>
              {bodyPreview && (
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                  💬 {bodyPreview}
                  {bodyPreview.length >= 40 ? '…' : ''}
                </div>
              )}
              <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                {relativeTimeLabel(answeredAt)}
              </div>
            </div>
            <span className="expertbanner-cta">›</span>
          </div>
        );
      })}
    </div>
  );
}
