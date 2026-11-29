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
// [2026-11-29更新] 「サイト内に今日の語録が出て、それをシェアできる流れがいい」との
// 要望を受けて、一覧の先頭に「今日の語録」を別枠で目立たせ、各語録にXシェアボタンを
// 直接付ける形に変更した。シェア時のOGP画像・詳細な共有導線は個別ページ
// （/goroku/[id]、app/data/futoukou/[slug]・app/news/[id]と同じパターン）に集約し、
// 一覧側のシェアボタンもその個別ページのURLをシェアする（一覧ページ自体のURLでは
// なく、語録ごとに正しいOGP画像が出るようにするため）。
//
// [2026-11-29 追記] 「タイムラインのデザインも整えて」との指摘を受けて、「これまでの
// 語録」をただのカード積み重ねから、縦線でつながる年表（タイムライン）風の一覧に
// 変更。各行は日付・朝/夜（☀️/🌙）・丸ポイントのみの軽い見た目にし、語録本文は
// GorokuTeaser.tsxと同じくイタリック体＋引用符で表示して統一感を出した。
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

// app/api/cron/post-goroku/route.tsのtodayJstDateString()と同じ考え方
// （Vercel実行環境はUTCのため、+9時間して日付部分だけ取り出す）。
function todayJstDateString(): string {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

function shareUrl(post: GorokuPost): string {
  const detailUrl = `${SITE_URL}/goroku/${post.id}`;
  const params = new URLSearchParams({ text: post.text, url: detailUrl, hashtags: '不登校,どうする先生' });
  return `https://twitter.com/intent/tweet?${params}`;
}

export default async function GorokuPage() {
  const posts = await getGorokuPosts();
  const today = todayJstDateString();
  const todaysPosts = posts.filter((p) => p.jst_date === today);
  const pastPosts = posts.filter((p) => p.jst_date !== today);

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

          {/* 「今日の語録」。朝・夜それぞれ投稿され次第ここに出る（まだ投稿されていない
              スロットは出ない。1日の途中は朝の分だけ、夜になると朝・夜の2件になる）。 */}
          {todaysPosts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--main)', letterSpacing: '0.02em' }}>今日の語録</div>
              {todaysPosts.map((post) => (
                <div
                  key={post.id}
                  className="card"
                  style={{ alignItems: 'flex-start', gap: 12, background: 'var(--main)', border: 'none' }}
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
                    {SLOT_LABEL[post.slot]}
                  </div>
                  <Link
                    href={`/goroku/${post.id}`}
                    style={{ fontSize: 20, fontWeight: 800, color: '#fff', lineHeight: 1.6, textDecoration: 'none' }}
                  >
                    {post.text}
                  </Link>
                  <a
                    className="share-btn"
                    style={{ width: '100%' }}
                    href={shareUrl(post)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="share-btn-icon">𝕏</span>
                    この語録をシェア
                  </a>
                </div>
              ))}
            </div>
          )}

          {pastPosts.length > 0 && (
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--main)', letterSpacing: '0.02em', marginBottom: 12 }}>
                これまでの語録
              </div>
              <div className="goroku-timeline">
                {pastPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/goroku/${post.id}`}
                    style={{ position: 'relative', display: 'block', textDecoration: 'none', color: 'inherit' }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: -18,
                        top: 6,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: 'var(--card)',
                        border: '2px solid var(--main)',
                      }}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                      <span>{formatDate(post.jst_date)}</span>
                      <span aria-hidden="true">{post.slot === 'morning' ? '☀️' : '🌙'}</span>
                      <span style={{ fontWeight: 700, color: 'var(--main)' }}>{SLOT_LABEL[post.slot]}</span>
                    </div>
                    <div
                      className="qtext-clamp-3"
                      style={{ fontSize: 15.5, lineHeight: 1.7, fontWeight: 600, fontStyle: 'italic', color: 'var(--text)' }}
                    >
                      「{post.text}」
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Link href="/" className="backlink">← ホームに戻る</Link>
        </div>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}
