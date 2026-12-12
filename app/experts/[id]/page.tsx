import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import ConsultationCard from '@/components/ConsultationCard';
import ExpertAvatar from '@/components/ExpertAvatar';
import { getSupabaseAdmin } from '@/lib/supabase';
import { getConsultationsList } from '@/lib/consultations';
import { expertDisplayName } from '@/lib/expertDisplay';
import { SENPAI_CREDENTIAL } from '@/lib/config';
import type { CareerField } from '@/lib/careerFields';
import { SITE_NAME, SITE_URL } from '@/lib/site';

// 専門家一覧（/experts）は専門家全員をまとめて表示するだけで、「この専門家が
// 今までどう回答してきたか」を見られる個別ページが無かったため追加（2026-10-12、
// 「この人の回答みたいな（ページ）」という要望を受けて）。
// データベースの最新状態を毎回サーバー側で取得するページなので、ビルド時の
// 静的化はせず、リクエストごとに生成する。
export const instant = false;

type ExpertProfile = {
  id: string;
  name: string;
  credential: string;
  bio: string;
  photo_url: string | null;
  link_url: string | null;
  online_consult_url: string | null;
  verified: boolean;
  career_fields: CareerField[] | null;
  other_credentials: string[] | null;
  show_oyako_banner: boolean;
};

async function getVerifiedExpert(id: string): Promise<ExpertProfile | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('experts')
    // show_oyako_banner: 「子どもとの関わり方3ヶ月実践プログラム」の案内バナーを
    // この専門家のページに出すかどうか（2026-12-13追加、管理画面でON/OFFする。
    // app/api/admin/experts/oyako-banner/route.ts参照）。
    .select('id, name, display_name, credential, bio, photo_url, link_url, online_consult_url, verified, career_fields, other_credentials, show_oyako_banner')
    .eq('id', id)
    .eq('verified', true)
    // 経験者はこの専門家向け個別ページの対象外（2026-10-31追加）。
    .neq('credential', SENPAI_CREDENTIAL)
    .single();
  // 本名（name）は本人確認用のため、公開ページに渡す前に表示名へ置き換える
  // （2026-10-13、本名と表示名を分離）。
  return data ? { ...data, name: expertDisplayName(data) } : null;
}

// linkUrlは専門家本人の入力値なので、http(s)で始まる値のみリンクとして表示する
// （javascript: などの危険なスキームをそのまま出さないための簡易チェック。/experts/page.tsxと同じ）。
function safeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

// 2026-11-08、「SEO最優先で」との指摘を受けて追加。従来このページにはmetadataが
// 無く、全ページ共通のレイアウトのtitle（layout.tsxのdefault）がそのまま使われて
// いたため、専門家ごとに固有のtitle・descriptionが出ない状態だった。
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const expert = await getVerifiedExpert(id);
  if (!expert) {
    return { title: `ページが見つかりません | ${SITE_NAME}` };
  }
  const title = `${expert.credential}・${expert.name}さんのプロフィール | ${SITE_NAME}`;
  const description = expert.bio
    ? expert.bio.slice(0, 120)
    : `${expert.credential}として登録している${expert.name}さんのプロフィールです。`;
  const url = `${SITE_URL}/experts/${id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: 'summary', title, description },
  };
}

export default async function ExpertProfilePublicPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const expert = await getVerifiedExpert(id);

  // 本人確認が完了していない・存在しないidは、一覧ページにまだ出ていない
  // 専門家の内部情報を推測されないよう、通常の404として扱う。
  if (!expert) {
    notFound();
  }

  // このページはログイン状態に関わらず誰が見ても同じ内容（匿名扱い）。本人・会員向けの
  // ロック解除は一覧カード側では行わず、一覧ページ（/expertlist）や詳細ページ
  // （/result/[id]）に遷移してから会員判定される（lib/consultations.tsのコメント参照）。
  const answeredItems = await getConsultationsList({ expertId: expert.id, expertAnswered: true, limit: 30 });

  const link = safeHttpUrl(expert.link_url);
  // オンライン通話・チャットリレーの予約・決済は自前で作らず、専門家本人が用意した
  // 外部サービス（MOSH等）のページへリンクするだけにする（2026-11-01追加。顔出し・
  // 顔出しなし・チャットのみの選択は当日その予約先の通話内で行うため、ここでは
  // モードを分けず1つのリンクのみ用意する）。
  const onlineConsultLink = safeHttpUrl(expert.online_consult_url);

  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
          <Link href="/experts" className="backlink" style={{ margin: '14px 0' }}>← もどる</Link>

          <div className="card" style={{ gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
              <ExpertAvatar photoUrl={expert.photo_url} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <h1 style={{ fontWeight: 700, fontSize: 16, margin: 0 }}>{expert.credential}・{expert.name}</h1>
                {/* 保有資格（その他・複数可、2026-11-03追加）。主な資格（上の肩書き）
                    以外に兼任している資格があれば併記する。 */}
                {!!expert.other_credentials?.length && (
                  <div className="muted" style={{ fontSize: 13 }}>
                    保有資格：{expert.other_credentials.join('、')}
                  </div>
                )}
                {expert.bio && (
                  <div className="qtext" style={{ whiteSpace: 'pre-wrap' }}>
                    {expert.bio}
                  </div>
                )}
                {/* 経歴確認（2026-11-03追加）。本人の自己申告（運営による裏付け確認は
                    行わない）の実務分野・年数をそのまま経歴として表示する。 */}
                {!!expert.career_fields?.length && (
                  <div className="muted" style={{ fontSize: 13 }}>
                    経歴：
                    {expert.career_fields
                      .map((c) => (c.years ? `${c.field}（${c.years}年）` : c.field))
                      .join('、')}
                  </div>
                )}
                {link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="backlink"
                    style={{ fontSize: 13, margin: 0 }}
                  >
                    ご本人のサイト・SNSはこちら →
                  </a>
                )}
              </div>
            </div>
            {/* 2026-11-01、指名機能を撤去したため、ここから送った質問が必ずこの専門家に
                届く・回答される保証はない（登録している専門家・経験者が任意で拾って
                回答するボランティアの仕組みのため）。誤解されないよう一言添える。 */}
            <div className="muted" style={{ fontSize: 12 }}>
              質問はどうする先生に送られ、登録している専門家・経験者が任意で回答します（この方が必ず回答するとは限りません）。
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link href={'/ask'} className="btn-secondary" style={{ alignSelf: 'flex-start' }}>
                どうする先生で質問する
              </Link>
              {onlineConsultLink && (
                <a
                  href={onlineConsultLink}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="btn-primary"
                  style={{ alignSelf: 'flex-start' }}
                >
                  直接相談する →
                </a>
              )}
            </div>
            {onlineConsultLink && (
              <div className="muted" style={{ fontSize: 12 }}>
                どうする先生とは別の、ご本人が設定した外部ページへ移動します（内容・料金はご本人の設定によります。対面・オンラインのどちらかはご本人のページでご確認ください）。オンライン通話の場合、顔出し・顔出しなし・チャットのみは通話開始後にその場で選べます。
              </div>
            )}
          </div>

          {/* 「子どもとの関わり方3ヶ月実践プログラム」案内バナー（2026-12-13追加）。
              田村さんのページにこのプログラムのリンクとバナーを貼りたいという依頼を
              受けて追加。専門家ごとにON/OFFできる運営側フラグ（show_oyako_banner、
              /admin「確認済みの専門家」カードから設定）が立っている場合のみ表示する。
              画像はTOPの自動スライドバナーと同じ素材（home_hero_oyako.jpg／
              home_hero_pc_oyako.jpg）を使い回し、960px以上ではPC向けの横長版に
              切り替える。 */}
          {expert.show_oyako_banner && (
            <div style={{ margin: '14px 0' }}>
              <Link href="/oyako-program" className="backlink" style={{ fontSize: 13, display: 'inline-block', marginBottom: 6 }}>
                {expert.name}さんが伴走する「子どもとの関わり方3ヶ月実践プログラム」はこちら →
              </Link>
              <Link href="/oyako-program" style={{ display: 'block' }}>
                <picture>
                  <source media="(min-width: 960px)" srcSet="/assets/home_hero_pc_oyako.jpg" />
                  <img
                    src="/assets/home_hero_oyako.jpg"
                    alt="公認心理師が伴走する、子どもとの関わり方3ヶ月実践プログラム。全6回・個別カウンセリング付き。2027年2月開講、先着6名。詳しくはこちら。"
                    style={{ width: '100%', height: 'auto', borderRadius: 12, display: 'block' }}
                  />
                </picture>
              </Link>
            </div>
          )}

          <div className="muted" style={{ margin: '14px 0 6px', fontWeight: 700 }}>
            {expert.name}さんの回答（{answeredItems.length}件）
          </div>
          {answeredItems.length === 0 ? (
            <div className="empty">まだこの専門家が回答した相談がありません。</div>
          ) : (
            answeredItems.map((item) => <ConsultationCard key={item.id} item={item} />)
          )}
        </div>
        <PcSidebar hideExperts />
      </div>
      <BottomNav />
    </div>
  );
}
