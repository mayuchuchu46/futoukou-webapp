'use client';

import { relativeTimeLabel } from '@/lib/relativeTime';
import ReportButton from '@/components/ReportButton';
import ReactionIcons from '@/components/ReactionIcons';
import { GOHOUBI_REACTION_TYPES } from '@/lib/gohoubiReactions';
import GohoubiProductLinks from '@/components/GohoubiProductLinks';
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

// 「親のご褒美クラブ」個別投稿ページ（2026-11-30追加）。「人の投稿もシェアできる
// ようにしたい」「自分の投稿したページを後から見たい」という要望を受けて新設。
// 表示内容自体はVoicesClient.tsxの一覧カードとほぼ同じだが、こちらはその投稿1件に
// 絞った詳細表示＋Xシェアボタンを持つ（シェア文・OGP画像はlib/gohoubiShare.ts、
// app/api/gohoubi-og/route.tsxと共通の仕組み）。
export default function VoiceDetailClient({ post, shareUrl }: { post: Post; shareUrl: string }) {
  const sharedSuggestion = pickShareSuggestion(post.suggestions);
  const shareText = buildGohoubiShareText(sharedSuggestion, post.text);

  return (
    <div className="card" style={{ alignItems: 'flex-start', gap: 8 }}>
      <div className="muted" style={{ fontSize: 11 }}>{relativeTimeLabel(post.created_at)}</div>
      <div className="qtext">{post.text}</div>
      {post.encouragement && (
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
          {post.encouragement}
        </div>
      )}

      {post.suggestions?.map((s, i) => (
        <div key={i} style={{ width: '100%' }}>
          <span className="cat-badge" style={{ background: 'var(--sub)', color: '#1F4A3C' }}>{s.category}</span>
          <div className="qtext-main" style={{ marginTop: 4 }}>{s.title}</div>
          <div className="muted" style={{ fontSize: 13 }}>{s.reason}</div>
          {s.is_product && s.shop_keyword && (
            <div style={{ marginTop: 6 }}>
              <GohoubiProductLinks shopKeyword={s.shop_keyword} />
            </div>
          )}
        </div>
      ))}

      {post.suggestions?.some((s) => s.is_product && s.shop_keyword) && (
        <div className="muted" style={{ fontSize: 11 }}>
          ※商品の画像・リンクや「楽天市場で探す」「Amazonで見る／探す」は広告（アフィリエイトリンク）です。購入いただくと運営者に紹介料が入る場合があります。価格は変動する場合があるため参考価格としてご覧ください。
        </div>
      )}

      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <ReactionIcons
            id={post.id}
            initialReactions={post.reactions}
            initialReactedBy={post.reacted_by}
            types={GOHOUBI_REACTION_TYPES}
            endpoint="/api/gohoubi-voices/react"
          />
        </div>
        <ReportButton id={post.id} endpoint="/api/gohoubi-voices/report" />
      </div>

      <a
        className="share-btn"
        style={{ width: '100%', justifyContent: 'center' }}
        href={`https://twitter.com/intent/tweet?${new URLSearchParams({
          text: shareText,
          url: shareUrl,
          hashtags: 'どうする先生,親のご褒美クラブ',
        })}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="share-btn-icon">𝕏</span>
        この投稿をシェア
      </a>
    </div>
  );
}
