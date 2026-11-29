import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { getSupabaseAdmin } from '@/lib/supabase';
import { SITE_URL, SITE_NAME } from '@/lib/site';

// 「どうする先生語録」ページ（2026-11-29追加）。どうする先生が毎日朝・夜にXへ投稿する
// オリジナルの語録（ひとこと）を、投稿された順に一覧表示する。生成・X投稿は
// app/api/cron/post-goroku/route.ts（Vercel Cronから1日2回起動）が行い、ここは
// goroku_postsテーブルを読むだけの公開ページ。
//
// データベースの最新状態を毎回サーバー側で取得するページなので、/expertsと同様
// ビルド時の静的化はせず、リクエストごとに生成する（閲覧者ごとの出し分けは無い）。
export const instant = false;

const TITLE = 'どうする先生語録';
const DESC = 'どうする先生が毎日朝と夜につぶやいている、ひとことの語録をまとめています。';

export const metadata: Metadata = {
  title: `${TITLE} | ${SITE_NAME}`,
  description: DESC,
  alternates: { canonical: `${SITE_URL}/goroku` },
};

type GorokuPost = {
  id: string;
  text: string;
  slot: 'morning' | 'night';
  jst_date: string;
  created_at: string;
};

const SLOT_LABEL: Record<GorokuPost['slot'], string> = {
  morning: '朝の語録',
  night: '夜の語録',
};

async function getGorokuPosts(): Promise<GorokuPost[]> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('goroku_posts')
    .select('id, text, slot, jst_date, created_at')
    .order('created_at', { ascending: false })
    .limit(100);
  return data || [];
}

function formatDate(jstDate: string): string {
  const [y, m, d] = jstDate.split('-');
  return `${y}/${m}/${d}`;
}

export default async function GorokuPage() {
  const posts = await getGorokuPosts();

  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <h1 className="pagetitle">{TITLE}</h1>
          <div className="muted" style={{ marginBottom: 12 }}>
            どうする先生が毎日朝と夜につぶやいている、ひとことをまとめています。
          </div>

          {posts.length === 0 && (
            <div className="card">
              <div className="qtext">まだ語録がありません。はじめての投稿をお待ちください。</div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {posts.map((post) => (
              <div
                key={post.id}
                className="card"
                style={{ alignItems: 'flex-start', gap: 6 }}
              >
                <div className="muted" style={{ fontSize: 12 }}>
                  {formatDate(post.jst_date)}・{SLOT_LABEL[post.slot]}
                </div>
                <div
                  className="answer-label"
                  style={{ fontSize: 16, lineHeight: 1.6, fontWeight: 700 }}
                >
                  {post.text}
                </div>
              </div>
            ))}
          </div>

          <Link href="/" className="backlink">← ホームに戻る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
