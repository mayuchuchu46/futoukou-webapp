import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getSupabaseAdmin } from '@/lib/supabase';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import { pickShareSuggestion, buildGohoubiOgParams } from '@/lib/gohoubiShare';
import VoiceDetailClient from './VoiceDetailClient';

// 「親のご褒美クラブ」個別投稿ページ（2026-11-30追加）。仕組みはapp/result/[id]/
// page.tsxと同じ（generateMetadata＋動的OGP画像＋Xシェアボタン）。
// 「人の投稿もシェアできるようにしたい」「自分が投稿した内容を後から見たい」との
// 要望を受けて新設。hidden=trueの投稿・存在しないidは404にする
// （app/api/gohoubi-voices/route.tsxの一覧取得と同じ基準）。

// 動的データ（Supabaseから取得する投稿内容）に依存するルートのため、他の動的ページ
// （app/result/[id]/page.tsx等）と同じくinstant=falseでinstant navigation
// validationの対象外にする。
export const instant = false;

type Suggestion = { title: string; category: string; reason: string; is_product?: boolean; shop_keyword?: string };
type GohoubiPost = {
  id: string;
  text: string;
  encouragement: string;
  suggestions: Suggestion[];
  reactions: Partial<Record<string, number>>;
  reacted_by: Partial<Record<string, string[]>>;
  created_at: string;
};

async function getGohoubiPost(id: string): Promise<GohoubiPost | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('gohoubi_posts')
    .select('id, text, encouragement, suggestions, reactions, reacted_by, created_at')
    .eq('id', id)
    .eq('hidden', false)
    .single();
  return data || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getGohoubiPost(id);
  if (!post) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const url = `${SITE_URL}/gohoubi/voices/${post.id}`;
  const sharedSuggestion = pickShareSuggestion(post.suggestions);
  const title = `今日のご褒美は「${sharedSuggestion?.title || post.text}」でした｜親のご褒美クラブ - ${SITE_NAME}`;
  const ogImageUrl = `${SITE_URL}/api/gohoubi-og?${buildGohoubiOgParams(sharedSuggestion).toString()}`;

  return {
    title,
    description: post.text,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: post.text,
      url,
      siteName: SITE_NAME,
      type: 'article',
      locale: 'ja_JP',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description: post.text, images: [ogImageUrl] },
  };
}

export default async function GohoubiVoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getGohoubiPost(id);
  if (!post) notFound();

  const url = `${SITE_URL}/gohoubi/voices/${post.id}`;

  return (
    <div className="app-shell">
      <Header supervised={false} showBack />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <Link href="/gohoubi/voices" className="backlink">← みんなのご褒美 一覧に戻る</Link>

          <div style={{ margin: '10px 0' }}>
            <VoiceDetailClient post={post} shareUrl={url} />
          </div>

          <Link href="/gohoubi/voices" className="backlink">← みんなのご褒美 一覧に戻る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
