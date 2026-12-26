'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CATS } from '@/lib/categories';

export default function Header({
  supervised,
  showBack = true,
}: {
  supervised: boolean;
  // ページ本文側に、行き先が明示された「もどる」リンク（.backlink）が既にある場合はtrue。
  // Header側のrouter.back()な「戻る」とほぼ同じ場所に同じ意味のボタンが2つ並んでしまう
  // UI上の重複があったため、本文にbacklinkがあるページではHeader側を隠せるようにした
  // （2026-10-18、「スマホもっと言い出しかたないかな」等の一連のUXレビューを受けて）。
  // 下部固定ナビ直上の「戻る」（BottomNav、.bottomnav-back）は、長いページでスクロールした
  // 後にも使える位置的な役割が別にあるため、こちらは引き続きどのページでも出す。
  showBack?: boolean;
}) {
  // トップページ以外（伴走ノート・マイページ等）のスマホ表示では、「専門家監修：準備中…」
  // 「不登校のご家庭に、次の一手を。」といったトップページ向けの説明文はもう要らない、
  // という指摘を受けて追加。PC幅では引き続き全ページに表示する（2026-10-12）。
  const pathname = usePathname();
  const isHome = pathname === '/';
  const router = useRouter();
  // 「助成金・支援制度」のようにクエリ文字列（?type=josei）込みのhrefを持つ
  // グローバルメニューのリンクは、usePathname()だけでは現在地と一致判定できない
  // （pathnameにクエリは含まれないため）。そのため現在のURL（パス＋クエリ）も
  // 組み立てて比較に使う（2026-10-18、助成金リンクを独立項目として追加した際に対応）。
  const searchParams = useSearchParams();
  const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  // ヘッダーに常時「ログイン／アカウント」導線を出すための、ログイン状態の軽量チェック。
  // 以前は会員登録・ログインへの入り口がマイページ・伴走ノートの中に埋もれていて、
  // 「今すぐログインしたいだけ」の人にも毎回それらを掘ってもらう必要があったため追加した
  // （2026-10-12）。
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/me')
      .then((r) => r.json())
      .then((d) => setLoggedIn(!!d.loggedIn))
      .catch(() => setLoggedIn(false));
  }, []);

  // 専門家・経験者としてログイン中かどうかの軽量チェック。会員（member）とは
  // 別のログイン・Cookieの仕組みのため、account-tabとは別に判定する
  // （2026-10-31、「TOPのアカウントの箇所くらいにわかりやすく出せるといい」
  // 「何件自分に質問が来てるとかそういうのもすぐチェックできるように」との
  // 依頼を受けて追加）。未ログインの一般利用者には何も出さない。
  const [expertStatus, setExpertStatus] = useState<{ loggedIn: boolean; pendingCount: number } | null>(null);

  useEffect(() => {
    fetch('/api/expert/me')
      .then((r) => r.json())
      .then((d) => setExpertStatus(d.loggedIn ? { loggedIn: true, pendingCount: d.pendingCount || 0 } : null))
      .catch(() => setExpertStatus(null));
  }, []);

  // PC（960px以上）向けのグローバルメニュー。これまで主要ページへの導線は下部固定ナビ
  // （BottomNav、スマホ的なタブバー）に集約していたが、PCではヘッダーに通常のナビゲーション
  // メニューを出した方が自然だとの指摘を受けて追加（2026-10-18）。スマホではCSS側
  // （.header-globalnav）で非表示にし、下部固定ナビをそのまま使う。
  // 「ホーム」「マイページ」「相談する」は下部固定ナビ・PCサイド等に既に導線があるため
  // ここからは外し、「学びの場を探す」「お悩み辞典」はカテゴリ数が増えた
  // （前者5つ・後者10個）ことに合わせてプルダウン式にした（2026-10-18）。
  type NavItem =
    | { type: 'link'; href: string; label: string }
    | {
        type: 'dropdown';
        key: string;
        label: string;
        basePath: string;
        // ラベル文字自体をクリックした時の遷移先。省略時はbasePathと同じ
        // （/theme等は引き続きbasePathのまま）。gakkoだけは、「学びの場を探す」を
        // 押すと特定のカテゴリ（学びの多様化学校／フリースクール等）に決め打ちで
        // 飛んでしまい、別の種類を探している人に合わないとの指摘を受け、6カテゴリを
        // 並べて比較できる独立のまとめページ（/gakko/matome）に変更した（2026-10-21）。
        // プルダウン内の各カテゴリへの導線はitemsにそのまま残っている。
        labelHref?: string;
        items: { href: string; label: string }[];
      };
  const GLOBAL_NAV_ITEMS: NavItem[] = [
    {
      type: 'dropdown',
      key: 'gakko',
      label: '学びの場を探す',
      basePath: '/gakko',
      labelHref: '/gakko/matome',
      items: [
        { href: '/gakko', label: '学びの多様化学校' },
        { href: '/gakko?type=free', label: 'フリースクール（地域）' },
        { href: '/gakko?type=shien', label: '教育支援センター' },
        { href: '/gakko?type=online', label: 'オンラインフリースクール' },
        { href: '/gakko?type=tsushin', label: '通信制高校（広域）' },
        { href: '/gakko?type=teiji', label: '定時制高校' },
      ],
    },
    {
      type: 'dropdown',
      key: 'theme',
      label: '不登校お悩み辞典',
      basePath: '/theme',
      items: [
        { href: '/theme', label: 'テーマ一覧を見る' },
        ...Object.entries(CATS).map(([key, c]) => ({ href: `/dictionary/${key}`, label: c.label })),
      ],
    },
    {
      /* 「学びの場を探す」のプルダウンに入れていたが、「独立してグローバルメニューに
         追加して」との指摘（2026-10-18）を受けて、他と並ぶ単独のリンクに変更した。 */
      type: 'link',
      href: '/gakko?type=josei',
      label: '助成金・支援制度',
    },
    // 「ニュース一覧への導線が弱い」との指摘を受けて追加（2026-10-29）。それまでは
    // ホームのNewsTeaserバナー（showExtras時のみ表示・最新記事1件への直リンク）
    // だけが唯一の入り口で、グローバルナビ・下部固定ナビのどこにも出ていなかった。
    { type: 'link', href: '/news', label: 'ニュース' },
    // 公的統計を紹介する「データで見る不登校」ページへの導線（2026-11-08追加）。
    // ニュースと同じ「公的データの紹介」系コンテンツのため、ニュースの直後に置いた。
    { type: 'link', href: '/data/futoukou', label: 'データで見る不登校' },
    { type: 'link', href: '/notebook', label: '伴走ノート' },
    // 「みんなのデータ」は下部固定ナビを5タブに絞った際（2026-11-09）に外した項目。
    // PC版グローバルメニューも、ロゴと同じ行に収まりきらず折り返す原因の1つだった
    // ため、「位置は元のまま（ロゴの隣）で、代わりに項目を絞る」方針（同日、
    // ユーザーからの指摘）に合わせてここでも外した。/todayページ自体は
    // TodayQuestionTeaser経由で引き続き辿れる。
  ];
  // 開いているプルダウンのkey（同時に1つだけ開く）。ホバーで開き、ホバーが外れたら
  // 閉じる。マウスの無いタッチ操作（スマホ）ではこのメニュー自体を表示しないため
  // （.header-globalnavはCSS側でPC限定）、クリックでの開閉は実装していない。
  const [openNav, setOpenNav] = useState<string | null>(null);

  return (
    <div className={`header${isHome ? '' : ' header-subpage'}`}>
      <div className="header-row">
        <div className="header-left">
          {/* トップページ以外では、ブラウザの戻る導線がわかりにくい人のために、さりげない
              「戻る」をヘッダーに置く。特定のリンク先を決め打ちせずrouter.back()にしている
              のは、ページごとに「もどる」の行き先がバラバラ（既存の.backlinkは各ページの
              文脈に応じた固定リンク）なので、ヘッダー側は汎用的な「直前の画面に戻る」に
              した（2026-10-12）。 */}
          {!isHome && showBack && (
            <button type="button" className="header-back" onClick={() => router.back()} aria-label="前のページに戻る">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              戻る
            </button>
          )}
          {/* ロゴ＋「不登校編」バッジ。直下にhero-catch（「不登校のご家庭に、次の一手を。」）が
              来る配置が良いとのことなので、supervision-noteをこの行に混ぜるのはやめ、
              以前の形（ロゴ→hero-catch→hero-subの並びをそのまま、supervision-noteは
              header-rowの外に単独で配置）に戻した（2026-10-12）。
              ロゴ横に「相談する」タブ（.header-ask-tab）を一度置いたが、
              「上のピンクの相談するボタンはなくして」との指摘を受けて撤去した
              （2026-10-15）。PCでの「相談する」導線はPCサイド（.sidebar-ask-btn相当）に
              集約している。
              PC向けグローバルメニューは、独立した行として下（旧supervision-noteの上）に
              置いたところ「上から吊り下げられてる感」があるとの指摘（2026-10-18）を受け、
              ロゴと同じ行・ロゴの隣（.header-brand-row、PCでのみflex行になる）に移動した。 */}
          <div className="header-brand-row">
            <Link
              href="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 0,
                padding: '10px 10px 10px 0',
                margin: '-10px -10px -10px 0',
              }}
            >
              <Image src="/assets/wordmark_logo.png" className="wordmark" alt="どうする先生" width={220} height={58} priority />
              <span className="badge">不登校編</span>
            </Link>
            {/* PC向けグローバルメニュー。項目数（7個）がロゴと同じ行に収まりきらず折り返すと、
                区切り線のつもりだったborder-leftが宙に浮いて見える「表示が崩れてる」状態に
                なっていた（2026-11-09、スクリーンショット付きの指摘を受けて発覚）。
                一度ロゴ直下の独立行に変更したが、「位置はこれまでと同じ（ロゴの隣）が
                よかった」とのことで元の位置に戻し、代わりに項目を6個に絞り、間隔も詰めて
                1行に収まりやすくした。区切り線（border-left）は、万一収まらず折り返した
                場合にも浮いて見えないよう廃止した（同日）。 */}
            <nav className="header-globalnav">
              {GLOBAL_NAV_ITEMS.map((item) => {
                if (item.type === 'link') {
                  // クエリ文字列を含むhref（例：/gakko?type=josei）は完全一致、
                  // 含まないhref（例：/notebook）は従来通りprefix一致で判定する。
                  const active = item.href.includes('?')
                    ? currentUrl === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link key={item.href} href={item.href} className={active ? 'active' : ''}>
                      {item.label}
                    </Link>
                  );
                }
                const active = pathname.startsWith(item.basePath);
                return (
                  <div
                    key={item.key}
                    className="header-navdropdown"
                    onMouseEnter={() => setOpenNav(item.key)}
                    onMouseLeave={() => setOpenNav((cur) => (cur === item.key ? null : cur))}
                  >
                    {/* ラベル文字自体もリンクにし、プルダウンを開かず直接basePathに
                        遷移できるようにした（2026-10-18、「テキストも押せるといいな」
                        との指摘を受けて）。 */}
                    <Link href={item.labelHref ?? item.basePath} className={active ? 'active' : ''} onClick={() => setOpenNav(null)}>
                      {item.label}
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </Link>
                    {openNav === item.key && (
                      <div className="header-navdropdown-panel">
                        {item.items.map((sub) => (
                          <Link key={sub.href} href={sub.href} onClick={() => setOpenNav(null)}>
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
          {/* 2026-10-14、当時「サイト全体でh1が1つも無かった」ため、このキャッチコピーを
              暫定的にh1にしていた。しかしその後、各ページに.pagetitleのh1昇格（同じ
              2026-10-14の対応）や個別ページ用のsr-only h1が追加され、今は57ページ中
              34ページが自前のh1を持つに至った。このHeaderは全ページ共通で最初に
              レンダリングされるため、ページ固有のh1より常に手前に出てしまい、「本来
              出したいページ固有の見出しの前に、毎回同じ汎用文言のh1が来る」という
              構造になっていた（2026-11-08、「SEO最優先で」との指摘を受けて確認して
              発覚）。見た目・文言は変えず、タグだけpに戻した。h1が無いページ
              （.pagetitle/固有h1を追加していない残り約23ページ）は今後個別に対応する。
              デフォルトのh1マージンを打ち消していた.hero-catchのmargin:0は、pタグの
              デフォルトマージンもどちらも0でないため引き続き必要。 */}
          <p className="hero-catch">不登校のご家庭に、次の一手を。</p>
          {/* 「相談を重ねるほど〜」を一度hero-subに足してみたが、文が長くなりすぎるとの
              指摘を受けて元に戻した（2026-10-15）。この差別化メッセージは結果ページ
              （SaveConsultationPrompt、会員本人向け「伴走ノートに記録されました」表示）
              の方に残している。 */}
          {/* 「伴走ノート」への改名に合わせて、キャッチコピーも「答えて終わり」ではなく
              継続的に寄り添う印象に変更（2026-10-16）。 */}
          <div className="hero-sub">「どうしたらいい？」にAIと専門家が回答＆伴走</div>
          {/* スマホでもPCサイド（.sidebar-ask-btn-pink）と同じ目立つピンクの「相談する」
              ボタンを、画面上部（ロゴ・キャッチコピー直下）に置きたいとの指摘を受けて
              追加（2026-12-26）。以前はロゴ横に.header-ask-tabとして置いていたが
              「上のピンクの相談するボタンはなくして」との指摘で一度撤去した経緯がある
              （2026-10-15、上のコメント参照）。今回はPCサイドと全く同じ役割・色の
              ボタンを、下部固定ナビ（BottomNav）の「相談する」タブとは別に、スクロール
              せず最初に見える位置にも置き直す形で対応した。PC（960px以上）では
              PcSidebar側の.sidebar-ask-btn-pinkと重複するため、CSS側
              （.header-ask-btn-pink）で非表示にする。 */}
          <Link href="/ask" className="btn-primary header-ask-btn-pink" style={{ textDecoration: 'none' }}>
            どうする先生に相談する →
          </Link>
        </div>
        <div className="header-right">
          {/* 「つらいときはこちら」（緊急連絡先モーダル）は2026-12-07に撤去。
              2026-11-09追加のBottomNav「相談窓口」タブ（/support）が、24時間子供
              SOSダイヤル等の同じ連絡先に加えて児童相談所虐待対応ダイヤル「189」も
              含めて先頭に常時表示しており、どのページからも1タップで到達できる
              ため、ここでの入り口は実質的に重複していた（「けっこう色んな箇所に
              置いてるから」との指摘を受けて整理）。緊急時の自動表示（相談内容から
              希死念慮等を検知した際にCrisisModalを出す仕組み、app/kotoba・
              app/gohoubi等）はこのHeaderとは独立しており、今回の変更の影響は
              受けない。 */}
          <Link href="/about" className="aboutlink">
            どうする先生とは？
          </Link>
        </div>
      </div>

      {/* 専門家・経験者向けの入り口（2026-12-06追加）。会員向けの.account-tabは
          画面右上に常時固定表示される一等地だが、専門家は会員に比べて少数派の
          ため、同じ見た目で2つ並べると一般ユーザー（大多数）にとって選択の手間が
          増えてしまう。一方で「専門家が増えてくるので、最初から入り口を見せて
          おいた方がログインの機会につながるのでは」との指摘も踏まえ、見た目は
          控えめなボタンにして追加した。2026-12-07、「ログインのちょうど下になるくらい
          に配置して」との指摘を受けて、.header-right（ロゴ行と同じ場所でラップされる
          通常のflow）から.account-tabと同じposition: fixedに変更し、常にその
          すぐ下に固定表示されるようにした（位置の計算式はglobals.cssの
          .expert-entry-tab参照）。これはあくまで未ログインの専門家・経験者向けの
          「ログイン入り口」なので、すでに専門家としてログイン中はaccount-tab側
          （バッジ付きの「アカウント」）が同じ役割を果たしており二重表示になって
          しまうため、専門家ログイン中は非表示にする（2026-12-07、「経験者でログイン
          してるときもでてくるのはいいのかな？」との指摘を受けて対応）。 */}
      {!expertStatus?.loggedIn && (
        <Link href="/expert/login" className="expert-entry-tab expert-entry-link">
          専門家・経験者はこちら
        </Link>
      )}

      <span className="supervision-note">
        {supervised ? '専門家監修済み' : '専門家監修：準備中・ベータ版・無料でお試しいただけます'}
      </span>

      {/* ログイン／アカウントへの導線。他の情報系リンク（つらいときはこちら／どうする先生とは？）
          と並べて同じ見た目にすると埋もれてしまうため、画面右上の角にタブのようにぶら下げて
          常時固定表示する（position: fixedなのでスクロールしても常に見える）。スマホ幅では
          この固定タブと.header-rightの縦積みリンクが同じ右上の領域で重なるため、
          .header-rightの方をCSS側でタブの高さぶんだけ下に逃がして調整している
          （ヘッダー全体やロゴを動かすと今度はロゴ上に無駄な余白ができてしまったため、
          header-rightだけをずらす方式に戻した。2026-10-12）。 */}
      {loggedIn !== null && (
        <Link href={loggedIn ? '/account' : '/account/login'} className="account-tab">
          {/* 専門家・経験者として未回答の質問がある場合はここにバッジを出す
              （2026-10-31追加、2026-11-01に専門家向け管理内容をアカウントページへ
              統合したのに合わせて、別タブではなくこのアカウントタブ自体にバッジを
              出す形に変更。専門家ログインは会員ログインとは別cookieのため、
              expertStatusはloggedIn判定とは別に取得している）。 */}
          {!!expertStatus?.pendingCount && (
            <span className="expert-tab-badge">{expertStatus.pendingCount}</span>
          )}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20a8 8 0 0 1 16 0z" />
          </svg>
          {/* 未ログイン時は「ログイン」だけでなく新規登録も誘導したいので、ログインページへの
              リンクのまま文言だけ両方を伝える形にする（/account/loginからは
              /account/registerへの導線が既にある）。
              2026-12-07、「ログインの方はマイページの方がいい？」との指摘を受けて、
              ログイン中のラベルを「アカウント」→「マイページ」に変更。コード内の
              コメントでも社内的には今も「マイページ」と呼び続けているくらい馴染みが
              あり、Amazon等でもおなじみの表現で、対象ユーザー（不登校の保護者）に
              とって「アカウント」より直感的に伝わると判断。 */}
          {loggedIn ? 'マイページ' : 'ログイン / 無料登録'}
        </Link>
      )}
    </div>
  );
}
