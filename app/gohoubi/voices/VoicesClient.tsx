'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { relativeTimeLabel } from '@/lib/relativeTime';
import ReportButton from '@/components/ReportButton';
import ReactionIcons from '@/components/ReactionIcons';
import { GOHOUBI_REACTION_TYPES } from '@/lib/gohoubiReactions';
import GohoubiClient from '@/app/gohoubi/GohoubiClient';
import GohoubiProductLinks from '@/components/GohoubiProductLinks';
import { SITE_URL } from '@/lib/site';
import { pickShareSuggestion, buildGohoubiShareText } from '@/lib/gohoubiShare';

type Suggestion = { title: string; category: string; reason: string; is_product?: boolean; shop_keyword?: string };
type Post = {
  id: string;
  text: string;
  encouragement: string;
  suggestions: Suggestion[];
  reactions: Partial<Record<string, number>>;
  reacted_by: Partial<Record<string, string[]>>;
  created_at: string;
};

// 「みんなのご褒美」一覧ページ（2026-11-14追加）。/gohoubiへの投稿（gohoubi_posts）を
// 新しい順に流す、別枠の専用ページ。本体（/gohoubi）の入力フローとは分け、
// 「せっかくの投稿をTOP/別ページで流したい」という要望を満たしつつ、本体の
// 入力画面自体は従来どおりシンプルに保つ。
export default function VoicesClient() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/gohoubi-voices')
      .then((res) => res.json())
      .then((data) => setPosts(data.posts || []))
      .catch(() => setError('読み込みに失敗しました'));
  }, []);

  return (
    <>
      <div style={{ margin: '14px 0 10px' }}>
        <div
          style={{
            display: 'inline-block',
            fontWeight: 800,
            fontSize: 19,
            color: '#fff',
            background: 'var(--main)',
            padding: '3px 12px',
            borderRadius: 8,
            letterSpacing: '0.02em',
          }}
        >
          みんなのご褒美
        </div>
        <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
          同じように頑張っている人の投稿と、AIからの一言です
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <GohoubiClient embedded />
      </div>

      {error && <div style={{ color: 'var(--seal-text)', fontSize: 13 }}>{error}</div>}
      {posts === null && !error && <div className="muted" style={{ fontSize: 13 }}>読み込み中…</div>}
      {posts !== null && posts.length === 0 && (
        <div className="muted" style={{ fontSize: 13 }}>まだ投稿がありません。</div>
      )}

      {posts?.map((p) => (
        <div className="card" key={p.id} style={{ alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
          <Link href={`/gohoubi/voices/${p.id}`} className="muted" style={{ fontSize: 11 }}>
            {relativeTimeLabel(p.created_at)}
          </Link>
          <div className="qtext">{p.text}</div>
          {p.encouragement && (
            <div
              style={{
                width: '100%',
                boxSizing: 'border-box',
                border: '2px solid var(--main)',
                background: 'var(--sub)',
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              {p.encouragement}
            </div>
          )}
          {p.suggestions?.length > 0 && (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {p.suggestions.map((s, i) => (
                <div key={i} style={{ width: '100%' }}>
                  <span className="cat-badge" style={{ background: 'var(--sub)', color: '#1F4A3C' }}>
                    {s.title}
                  </span>
                  {s.is_product && s.shop_keyword && (
                    <div style={{ marginTop: 6 }}>
                      <GohoubiProductLinks shopKeyword={s.shop_keyword} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {p.suggestions?.some((s) => s.is_product && s.shop_keyword) && (
            <div className="muted" style={{ fontSize: 11, margin: '0 0 2px' }}>
              ※商品の画像・リンクや「楽天市場で探す」「Amazonで見る／探す」は広告（アフィリエイトリンク）です。購入いただくと運営者に紹介料が入る場合があります。価格は変動する場合があるため参考価格としてご覧ください。
            </div>
          )}
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <ReactionIcons
                id={p.id}
                initialReactions={p.reactions}
                initialReactedBy={p.reacted_by}
                types={GOHOUBI_REACTION_TYPES}
                endpoint="/api/gohoubi-voices/react"
              />
            </div>
            <ReportButton id={p.id} endpoint="/api/gohoubi-voices/report" />
          </div>
          {/* 他の人の投稿もシェアできるように（2026-11-30追加）。シェア文・OGP画像は
              その投稿専用ページ（/gohoubi/voices/[id]）を指すので、シェア先では
              投稿内容を反映したカードが出る。 */}
          <a
            className="share-btn"
            style={{ width: '100%', justifyContent: 'center' }}
            href={`https://twitter.com/intent/tweet?${new URLSearchParams({
              text: buildGohoubiShareText(pickShareSuggestion(p.suggestions), p.text),
              url: `${SITE_URL}/gohoubi/voices/${p.id}`,
              hashtags: 'どうする先生,親のご褒美クラブ',
            })}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="share-btn-icon">𝕏</span>
            この投稿をシェア
          </a>
        </div>
      ))}

      <div className="muted" style={{ fontSize: 11.5, textAlign: 'center', margin: '20px 0' }}>
        投稿は匿名で表示されます。不適切な内容は「通報する」からお知らせください。
      </div>
    </>
  );
}
