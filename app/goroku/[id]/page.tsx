import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getSupabaseAdmin } from '@/lib/supabase';
import { SITE_URL, SITE_NAME } from '@/lib/site';

// 「どうする先生語録」個別シェアページ（2026-11-29追加）。「サイト内に今日の語録が出て、
// それをシェアできる流れがいい」との要望を受けて新設。仕組みはapp/news/[id]・
// app/data/futoukou/[slug]と同じ（generateMetadata＋動的OGP画像＋Xシェアボタン）。
export const instant = false;

const SLOT_LABEL: Record<string, string> = {
  morning: '朝の語録',
  night: '夜の語録',
};

type GorokuPost = {
  id: string;
  text: string;
  slot: string;
  jst_date: string;
};

async function getGorokuPost(id: string): Promise<GorokuPost | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('goroku_posts')
    .select('id, text, slot, jst_date')
    .eq('id', id)
    .single();
  return data || null;
}

function formatDate(jstDate: string): string {
  const [y, m, d] = jstDate.split('-');
  return `${y}/${m}/${d}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getGorokuPost(id);
  if (!post) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const url = `${SITE_URL}/goroku/${post.id}`;
  const label = SLOT_LABEL[post.slot] || 'どうする先生語録';
  return {
    title: `${post.text}｜どうする先生語録 - ${SITE_NAME}`,
    description: `どうする先生が${formatDate(post.jst_date)}の${label}でつぶやいた、ひとことです。`,
    alternates: { canonical: url },
    openGraph: {
      title: post.text,
      description: 'どうする先生語録',
      url,
      siteName: SITE_NAME,
      type: 'article',
      locale: 'ja_JP',
    },
    twitter: { card: 'summary_large_image', title: post.text, description: 'どうする先生語録' },
  };
}

export default async function GorokuDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getGorokuPost(id);
  if (!post) notFound();

  const url = `${SITE_URL}/goroku/${post.id}`;

  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <Link href="/goroku" className="backlink">← どうする先生語録 一覧に戻る</Link>

          <div
            className="card"
            style={{ alignItems: 'flex-start', gap: 10, background: 'var(--main)', border: 'none' }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255,255,255,0.2)',
                padding: '3px 10px',
                borderRadius: 999,
              }}
            >
              {formatDate(post.jst_date)}・{SLOT_LABEL[post.slot] || 'どうする先生語録'}
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#fff', lineHeight: 1.6 }}>
              {post.text}
            </div>
          </div>

          <a
            className="share-btn"
            style={{ width: '100%' }}
            href={`https://twitter.com/intent/tweet?${new URLSearchParams({
              text: post.text,
              url,
              hashtags: '不登校,どうする先生',
            })}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="share-btn-icon">𝕏</span>
            この語録をシェア
          </a>

          <Link href="/goroku" className="backlink">← どうする先生語録 一覧に戻る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
