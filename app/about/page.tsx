import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import PcSidebar from '@/components/PcSidebar';
import { getSupabaseAdmin } from '@/lib/supabase';
import { CATS } from '@/lib/categories';
import { SITE_URL, SITE_NAME } from '@/lib/site';

const CATEGORY_KEYS = Object.keys(CATS);

// ビルド時の静的化はせず、監修状態（guidelines.supervised）を
// リクエストごとにサーバー側で取得して反映する。
export const instant = false;

// 以前はこのページ固有のmetadataが無く、ルートlayout.tsxの汎用title/descriptionが
// そのまま使われていた（検索結果でトップページと同じ見え方になってしまう）ため追加
// （2026-10-14、SEO対策の一環）。
export const metadata: Metadata = {
  title: `どうする先生とは？｜${SITE_NAME}`,
  description: '不登校の悩みにAIと専門家が答える「どうする先生」の使い方・対応するお悩みの種類・ご利用の流れをご紹介します。',
  alternates: { canonical: `${SITE_URL}/about` },
};

async function getGuidelines() {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from('guidelines').select('*').eq('id', 'default').single();
  return data;
}

export default async function AboutPage() {
  const guidelines = await getGuidelines();

  const supervisionText = guidelines?.supervised
    ? `${guidelines.supervised_by ? guidelines.supervised_by + 'さんが監修した' : '公認心理師が監修した'}対応方針をもとに回答しています。`
    : '現在の回答内容は、公認心理師による正式な監修を受けていない下書きの対応方針をもとにしています。順次、専門家の確認を進めています。';

  return (
    <div className="app-shell">
      <Header supervised={false} showBack={false} />
      <div className="main page-with-sidebar">
        <div className="page-main">
        {/* Headerのhero-catchをpに戻した（2026-11-08）ことで、固有のh1を持たない
            ページがh1無しになるため追加。見た目は変えずsr-only。 */}
        <h1 className="sr-only">どうする先生とは？</h1>
        <Link href="/account" className="backlink">← もどる</Link>

        <div className="card" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
          <Image
            src="/assets/sensei_logo.png"
            alt="どうする先生"
            width={88}
            height={88}
            style={{ borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--sub)' }}
          />
          <div style={{ fontFamily: "'M PLUS Rounded 1c', sans-serif", fontSize: 18, fontWeight: 800, color: 'var(--main)' }}>
            どうする先生
          </div>
          <div style={{ fontFamily: "'M PLUS Rounded 1c', sans-serif", fontSize: 13, fontWeight: 700, color: 'var(--main)' }}>
            不登校のご家庭に、次の一手を。
          </div>
          <div className="muted">「今、どうしたらいい？」を、AIと専門家が一緒に考えます。</div>
        </div>

        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>どうする先生とは</div>
          <div className="qtext">
            「どうする先生」は、入力された状況をもとに、今できる具体的な対応を一緒に考えるAIです。実在する人物ではありません。一般的に知られている対応の目安をもとに回答しています。医療的・心理的な診断は行いません。
          </div>
        </div>

        {/* 運営者プロフィール（2026-12-08追加）。もしもアフィリエイトのメディア登録審査で
            「運営者自身の考察・実体験が含まれているか判断し難い」という理由で削除された
            ことを受けて追加（claude/futoukou-moshimo-affiliate-saishinsei-plan.md参照）。
            noteで実名・実体験ベースの発信をしている内容（note.com/manaprimayumin）を
            このサイト向けに要約して掲載している。 */}
        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>運営者について</div>
          <div className="qtext">
            「どうする先生」は、教育情報メディア「
            <a href="https://manapri.net/" target="_blank" rel="noopener noreferrer">manapri</a>
            」の運営者が個人で企画・開発・運営しています。ITベンチャーの創業期にWebデザイナー・クリエイティブディレクターとして携わった後に独立し、manapriの運営をはじめ、教育・子育て分野の仕事を複数並行して続けています。
          </div>
          <div className="qtext">
            manapriの運営を通じて、不登校に関する保護者の方からのご相談や声に日々接する中で、「今すぐ誰かに話を聞いてほしい」というときに、登録や予約なしですぐに相談できる場所が少ないと感じたことがこのサイトを作ったきっかけです。
          </div>
          <Link href="/editorial-policy" className="btn-secondary">運営者情報・情報の確認方法をもっと見る</Link>
        </div>

        {/* 「どうする先生とは」の一文だけではサービス全体像が伝わりにくいとの指摘を
            受けて、できること・対応する悩み・使い方の流れの3点を追加した
            （2026-10-13）。 */}
        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>「どうする先生」でできること</div>
          <div className="qtext">
            <strong>AIへの相談（無料）</strong>：今の状況を入力すると、どうする先生が今日からできる次の一手を提案します。登録不要・匿名で利用できます（1日あたりのご利用回数には上限があります）。
          </div>
          <div className="qtext">
            <strong>専門家・経験者への相談（無料）</strong>：公認心理師など資格を持つ専門家本人、または不登校を経験されたご家庭ご自身（経験者）が、相談文を直接読んで回答します。
          </div>
          <div className="qtext">
            <strong>伴走ノート</strong>：会員登録すると、これまでの相談内容を一つのノートにまとめ、今のお子さんの状況や次にできそうなことを整理します。相談を重ねるほど詳しくなります。
          </div>
          {/* 「みんなのデータ」機能（2026-10-16追加）を、他の機能と同じくここで紹介する。 */}
          <div className="qtext">
            <strong>みんなのデータ</strong>：「今日、学校の話をしたか」など、毎日かわる簡単な質問に答えるだけの機能です（会員登録が必要）。あなたの回答は非公開ですが、答えると同じ日にみんながどう答えているかの集計が見られます。
          </div>
          {/* 自分が相談するだけでなく、他の人の相談・回答も読めることをサービスの特色として
              伝えてほしいとの要望を受けて追加（2026-10-13）。 */}
          <div className="qtext">
            <strong>みんなの相談</strong>：自分の相談だけでなく、同じように悩んでいる他の方の相談とその回答も、登録不要で読めます。自分だけじゃないと感じられたり、参考になるヒントが見つかることもあります。
          </div>
          <Link href="/" className="btn-secondary">みんなの相談を見る</Link>
        </div>

        {/* 「サービス内容の箇所、今の提供内容と整合性あるか確認して」との指摘を受けて
            追加（2026-12-08）。/gakko（学校・居場所データベース）・/data/futoukou
            （データで見る不登校）・/news（不登校ニュース）・/shindan/mimamori
            （見守り力診断）・/kotoba（本音翻訳）・/gohoubi（ご褒美クラブ）・
            /goroku（語録）・/oyako-program（有料の親子プログラム）は、いずれも
            既に公開済みの機能だが、上の「できること」カード（相談・伴走ノート・
            みんなのデータ・みんなの相談のみ）には含まれておらず、/editorial-policy
            側では「学校・施設データ」「データで見る不登校」に言及しているのに
            /about側に対応する説明が無い、という不整合があったため追加した。 */}
        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>その他のコンテンツ</div>
          <div className="qtext">
            <strong>学校・居場所をさがす</strong>：学びの多様化学校・フリースクール・通信制高校・教育支援センターなど、全国の学校や居場所の情報を都道府県から探せます。不登校に関連するイベント・セミナー情報もあわせて探せます。
          </div>
          <Link href="/gakko" className="btn-secondary">学校・居場所をさがす</Link>
          <Link href="/gakko?type=event" className="btn-secondary">イベント・セミナー情報を見る</Link>
          <div className="qtext">
            <strong>データで見る不登校</strong>：文部科学省などの公的統計をもとに、不登校にまつわるデータをグラフでまとめています。
          </div>
          <Link href="/data/futoukou" className="btn-secondary">データで見る不登校を見る</Link>
          <div className="qtext">
            <strong>不登校ニュース</strong>：不登校に関連する国の発表・自治体の取り組み・報道などの最新ニュースをまとめています。
          </div>
          <Link href="/news" className="btn-secondary">不登校ニュースを見る</Link>
          <div className="qtext">
            <strong>見守り力タイプ診断・子どもの本音翻訳・親のご褒美クラブ・どうする先生語録</strong>：気軽に使える診断・翻訳・記録ツールも用意しています。
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Link href="/shindan/mimamori" className="btn-secondary">見守り力タイプ診断</Link>
            <Link href="/kotoba" className="btn-secondary">子どもの本音翻訳</Link>
            <Link href="/gohoubi" className="btn-secondary">親のご褒美クラブ</Link>
            <Link href="/goroku" className="btn-secondary">どうする先生語録</Link>
          </div>
          <div className="qtext">
            <strong>子どもとの関わり方 実践プログラム（有料）</strong>：現役スクールカウンセラーである公認心理師が、オンラインワークショップ・個別カウンセリング・オンラインコミュニティで3ヶ月間伴走する期間限定のプログラムです。くわしくは専用ページをご覧ください。
          </div>
          <Link href="/oyako-program" className="btn-secondary">プログラムの詳細を見る</Link>
        </div>

        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>どんな悩みに対応していますか</div>
          <div className="qtext">
            身体的な不調、友人関係、学校との関係、本人の意思、ご家庭での関わり方、進路・勉強、発達のこと、ご家庭・保護者自身のこと、日常生活のことなど、不登校にまつわる幅広いテーマの相談に対応しています。
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {CATEGORY_KEYS.map((key) => (
              <span key={key} className={`chip ${CATS[key].cls}`} style={{ fontSize: 12 }}>
                {CATS[key].label}
              </span>
            ))}
          </div>
        </div>

        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>使い方の流れ</div>
          <div className="qtext">
            1. 登録不要・匿名のまま「相談する」から今の状況を相談できます。<br />
            2. 会員登録（無料）すると、これまでの相談が「伴走ノート」として整理されるようになります。<br />
            3. さらに詳しく聞きたいときは、専門家・経験者への質問も利用できます（無料）。
          </div>
          <Link href="/ask" className="btn-secondary">相談するページへ</Link>
        </div>

        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>回答の監修について</div>
          <div className="qtext">{supervisionText}</div>
        </div>

        <Link href="/ask" className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>
            <Image src="/assets/icon_lock.png" alt="" width={18} height={18} style={{ objectFit: 'contain', borderRadius: 0, border: 'none' }} />
            専門家による回答について
          </div>
          <div className="qtext">
            AIの自動回答とは別に、公認心理師など資格を持つ専門家本人が相談文を直接読んで回答する機能も用意しています。質問はどなたでも無料です。読み放題会員になると、他の人への専門家回答もすべて読めます。
          </div>
          <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
            相談するページへ ›
          </div>
        </Link>

        <Link href="/experts" className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>どんな専門家が回答していますか？</div>
          <div className="qtext">
            運営の確認が完了した専門家のプロフィールを一覧で紹介しています。
          </div>
          <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
            専門家一覧へ ›
          </div>
        </Link>

        {/* 専門家と経験者は入り口を分ける（2026-10-30、
            「保護者と、専門家の入り口とページは別にしたい」との方針を受けて）。 */}
        <Link href="/expert/recruit" className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>専門家としてご協力いただける方へ</div>
          <div className="qtext">
            公認心理師・臨床心理士・保健師など、不登校のご家庭への対応について専門知識をお持ちの方を募集しています。登録後、運営が内容を確認したうえで、相談への回答をお願いします。
          </div>
          <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
            専門家募集ページへ ›
          </div>
        </Link>

        <Link href="/senpai/recruit" className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>経験者としてご協力いただける方へ</div>
          <div className="qtext">
            資格は不要です。不登校を経験されたご家庭ご自身を募集しています。登録後、運営が内容を確認したうえで、ご自身の体験に基づいた相談への回答をお願いします。
          </div>
          <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
            経験者募集ページへ ›
          </div>
        </Link>
        <Link href="/expert/login" className="backlink" style={{ margin: '-10px 0 4px', fontSize: 13 }}>
          すでに登録済みの方はこちらからログイン →
        </Link>

        {/* 「使い方などのQ&Aいるかな？」との相談を受けて、匿名性・料金・退会など
            「使う前の不安」に答える/faqを別途作成し、ここから導線を張った
            （2026-10-16追加）。 */}
        <Link href="/faq" className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>よくあるご質問</div>
          <div className="qtext">
            匿名で使えるか、料金はどこから有料か、子どものプロフィールとは何か、退会はできるかなど、よくいただくご質問にお答えしています。
          </div>
          <div className="muted" style={{ alignSelf: 'flex-end', fontWeight: 700, color: 'var(--orange-text)' }}>
            よくあるご質問へ ›
          </div>
        </Link>

        <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="answer-label" style={{ fontSize: 14 }}>大切なお願い</div>
          <div className="qtext">
            緊急性が高いと感じるとき、またはお子さんの安全に関わる場合は、AIの回答を待たず、学校や医療機関、公的な相談窓口にご連絡ください。
          </div>
          <Link href="/support" className="btn-secondary">相談窓口の一覧を見る</Link>
        </div>
        </div>
        <PcSidebar />
      </div>
      <Footer />
      <BottomNav />
    </div>
  );
}
