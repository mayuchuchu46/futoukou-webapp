import type { Metadata } from 'next';
import Link from 'next/link';
import { cacheLife } from 'next/cache';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import { SITE_NAME, SITE_URL } from '@/lib/site';

// 編集方針・情報の正確性についてのページ（2026-12-08追加）。
//
// 背景：もしもアフィリエイトのメディア登録審査で、「人の目で校正・事実確認を
// 行っているかが不明」「運営者自身の考察・実体験が含まれているか判断し難い」
// という理由で登録を削除された（2026-11-24付メール）。実際には、学校データ・
// ニュース・統計データはいずれも文科省等の一次資料を確認した上で掲載しており、
// 「データで見る不登校」には出典・計算根拠を検証するスクリプト（npm run
// verify:futoukou）まで用意しているが、その体制がサイト上のどこにも説明されて
// いなかった。このページは、その確認体制と運営者情報を明文化するもの
// （claude/futoukou-moshimo-affiliate-saishinsei-plan.md参照）。
//
// tokushoho/page.tsxと同じく文言変更がデプロイでしか起きない完全な静的ページ
// のため、同じ'use cache' + cacheLife('max')のキャッシュ方針を踏襲している。
export const metadata: Metadata = {
  title: `編集方針・情報の正確性について | ${SITE_NAME}`,
  description: `${SITE_NAME}の運営者情報と、学校データ・ニュース・統計データの確認方法、AIの回答についての考え方をまとめています。`,
  alternates: { canonical: `${SITE_URL}/editorial-policy` },
};

export default async function EditorialPolicyPage() {
  'use cache';
  cacheLife('max');
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main">
        <div className="card" style={{ gap: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 16 }}>編集方針・情報の正確性について</div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>運営者</div>
            <div className="qtext">
              教育情報メディア「
              <a href="https://manapri.net/" target="_blank" rel="noopener noreferrer">manapri</a>
              」の運営者が個人で企画・開発・運営しています。教育・子育て分野を中心に、複数の仕事を並行して行っています。くわしい経歴は<Link href="/about">「どうする先生とは」ページ</Link>をご覧ください。運営者情報（屋号・所在地・連絡先）は<Link href="/tokushoho">特定商取引法に基づく表記</Link>に記載しています。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>このサイトができた経緯</div>
            <div className="qtext">
              manapriの運営を通じて、不登校に関する保護者の方からのご相談や声に日々接する中で、「今すぐ誰かに話を聞いてほしい」というときに、登録や予約なしですぐに相談できる場所が少ないと感じたことがきっかけです。公認心理師など専門家への相談だけでなく、AIによる一次対応や、同じ悩みを持つ他のご家庭の相談・やり取りを読めることで、一人で抱え込む時間を少しでも減らせればという考えで、個人開発として始めました。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>学校・施設データについて</div>
            <div className="qtext">
              「学びの多様化学校」「フリースクール」「通信制高校」など、サイト内で紹介している学校・施設の情報は、文部科学省の学校基本調査や都道府県・設置者の公式発表、各施設の公式サイトなど、複数の一次資料を確認した上で掲載しています。情報源・所在地の確認が取れていない施設は、ページ自体を検索結果に表示しない設定にしています。学校名・制度改定などにより情報が古くなっている場合は、下記の問い合わせ先までご連絡ください。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>イベント・セミナー情報について</div>
            <div className="qtext">
              学校・居場所をさがすページ内で紹介している不登校関連のイベント・セミナー情報は、自治体・大学などの公式サイトで確認できた内容のみを掲載しています。開催日や申込締切を過ぎた情報は実害になるため、定期的に内容を見直し、過去日になったイベントは自動的に一覧から表示しない仕組みにしています。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>「データで見る不登校」「不登校ニュース」について</div>
            <div className="qtext">
              統計データは、文部科学省・こども家庭庁・総務省統計局など公的機関が公表した一次資料の数値を確認した上で掲載しています。独自に計算（按分・比率など）した数値は、その旨と計算方法をページ上に明記しています。ニュースは、一次情報（省庁・自治体の発表）がある場合はそちらを優先し、無い場合も全国紙・NHK・教育専門メディア・地方紙など、実際にページを確認できた報道機関の記事のみを掲載しています。検索結果のタイトルだけで内容を判断して掲載することはありません。十分な裏付けが取れなかった情報は、無理に掲載せず見送っています。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>AIによる回答について</div>
            <div className="qtext">
              「どうする先生」は実在する人物ではなく、入力された状況をもとにAIが一般的な対応の目安を回答するものです。医療的・心理的な診断は行いません。回答は、運営が整理した対応方針（dos/don&apos;ts・言葉かけ例）をもとに生成しており、公認心理師による監修を順次進めています。緊急性が高い場合や、お子さんの安全に関わる場合は、AIの回答を待たず学校・医療機関・公的な相談窓口にご連絡いただくようご案内しています（<Link href="/support">相談窓口の一覧</Link>）。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>専門家・経験者による回答について</div>
            <div className="qtext">
              AIの自動回答とは別に、公認心理師など資格を持つ専門家本人、または不登校を経験されたご家庭ご自身（経験者）が、相談文を直接読んで回答する機能があります。専門家については、運営が本人確認（登録証の確認、またはオンライン通話での確認）を行った上で、回答できる状態にしています。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>利用者の相談・コメントについて</div>
            <div className="qtext">
              利用者の相談内容やコメントは、運営が管理画面で確認し、不適切な内容や個人を特定できる情報が含まれる場合は非表示にする運用を行っています。通報機能も用意しています。
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>誤りの報告・お問い合わせ</div>
            <div className="qtext">
              掲載内容に誤りや古い情報を見つけた場合は、下記メールアドレスまでご連絡ください。内容を確認の上、修正いたします。
              <br />
              mail.manapri@gmail.com
            </div>
          </div>
        </div>
        <Link href="/about" className="backlink" style={{ margin: '14px 0' }}>「どうする先生とは」ページへ →</Link>
      </div>
      <Footer />
      <BottomNav />
    </div>
  );
}
