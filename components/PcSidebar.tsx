'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import EyeIcon from './EyeIcon';
import TagChips from './TagChips';
import ExpertsTeaser, { ExpertProfile } from './ExpertsTeaser';
import LatestAnswersTeaser from './LatestAnswersTeaser';
import TodayQuestionTeaser from './TodayQuestionTeaser';
import MimamoriShindanTeaser from './MimamoriShindanTeaser';
import FeaturedGakkoRanking from './FeaturedGakkoRanking';
import KotobaTeaser from './KotobaTeaser';
import MyRegionCard from './MyRegionCard';
import EventsCalendarTeaser from './EventsCalendarTeaser';
import { Consultation } from '@/lib/types';
import { getUid } from '@/lib/uid';
import { TOTAL_FACILITY_COUNT, FACILITY_COUNT_BREAKDOWN } from '@/lib/facilityCount';

type SidebarBanner = {
  enabled: boolean;
  image_url: string;
  link_url: string;
  alt_text: string;
} | null;

// ホーム以外のページでも、PCの広い画面では右サイドに
// 「よく読まれている相談」「気になるテーマから探す」「専門家一覧」
// （とサイドバナー）を出す。中身はホームのサイドと同じもので、
// このコンポーネントが自前でAPIから取得する（各ページのサーバー側を
// 変更せずに済むよう、クライアント側で完結させている）。
export default function PcSidebar({
  hideExperts = false,
  hideRanking = false,
  expertCount,
}: { hideExperts?: boolean; hideRanking?: boolean; expertCount?: number } = {}) {
  const router = useRouter();
  const [ranking, setRanking] = useState<Consultation[]>([]);
  const [banner, setBanner] = useState<SidebarBanner>(null);
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [senpai, setSenpai] = useState<ExpertProfile[]>([]);
  // このコンポーネント自体はPC（960px以上）だけ見た目に表示される
  // （app/globals.cssの.pc-sidebar参照）が、以前はスマホでも常にマウントされて
  // 裏でAPIを3つ（ランキング・サイドバナー・専門家一覧。下の<TagChips>内の
  // タグ一覧も含めると4つ）叩いていた。見えないデータのためにスマホの読み込みを
  // 遅くしていたので、matchMediaで実際にPC幅かどうかを判定し、PC幅の時だけ
  // 取得するようにした（2026-10-15、「全体的に動きが遅い」との指摘を受けて修正）。
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 960px)');
    setIsDesktop(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isDesktop || hideRanking) return;
    fetch(`/api/consultations?viewer_id=${encodeURIComponent(getUid())}`)
      .then((r) => r.json())
      .then((d) => {
        const items: Consultation[] = d.consultations || [];
        // 3件固定表示。枠内スクロール廃止（2026-10-21、HomeClient.tsxと合わせた）。
        setRanking([...items].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3));
      })
      .catch(() => {});
  }, [isDesktop, hideRanking]);

  useEffect(() => {
    if (!isDesktop) return;
    fetch('/api/sidebar-banner')
      .then((r) => r.json())
      .then((d) => setBanner(d.banner || null))
      .catch(() => {});

    fetch('/api/experts/list')
      .then((r) => r.json())
      .then((d) => setExperts(d.experts || []))
      .catch(() => {});

    fetch('/api/experts/senpai-list')
      .then((r) => r.json())
      .then((d) => setSenpai(d.senpai || []))
      .catch(() => {});
  }, [isDesktop]);

  const showBanner = !!(banner && banner.enabled && banner.image_url && banner.link_url);

  // 「不登校お悩み辞典」と「学校・フリースクール等を探す」への導線。以前は/gakkoへの
  // 1本のリンクにまとめていたが、/gakkoが「学びの多様化学校／フリースクール／
  // 教育支援センター／オンラインフリースクール／通信制高校」の5カテゴリに増えたため、
  // それぞれへ直接飛べるようにカテゴリ別のリンクに分けた（2026-10-18、「PCはカテゴリ
  // ごとにメニュー出してもいいのでは」との指摘を受けて）。
  // その後、PCではヘッダーのグローバルメニュー（学びの場を探す／お悩み辞典の
  // プルダウン）にも同じ内容を追加したが、「PCのサイドのメニューも残してね」との
  // 指摘を受け、こちらのPCサイド版は削除せず残す（ヘッダーのプルダウンと重複する形に
  // なるが、両方に導線を置く方針）（2026-10-18）。
  // 2027-01-01、「全体のデザイン、もうちょっと洗練したシンプルなデザインに」の
  // 確認中に発見：このメニューだけ絵文字のまま残っていた。不足していた分
  // （学びの多様化学校・教育支援センター・通信制高校・定時制高校・助成金・
  // ニュース・データ）は新規生成し、他で使っているもの（📖→book、🧭→cap、
  // 🏠→house、💻→event_online）は流用して、サイト全体の手描き風イラストに統一。
  const gakkoLinks = (
    <div className="card" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
      <Link
        href="/theme"
        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'var(--text)' }}
      >
        <Image src="/assets/icon_book.png" alt="" width={18} height={18} />
        <span style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>不登校お悩み辞典</span>
        <span className="muted">›</span>
      </Link>
      {/* 「学び場トップ（/gakko/matome、都道府県別に全カテゴリを横断して探せるまとめ
          ページ）」への導線（2026-10-29追加）。このカード自体には元々カテゴリ別の
          個別リンクしか無く、まとめページ自体への行き方が無かった（ホーム側の
          テキストリンクが唯一の入り口だったが、「この二つのテキストリンクは削除で
          いい」との指摘で撤去済み）。「学び場のトップに行く導線も強化してね」との
          指摘を受けて、カテゴリ一覧の一番上にまとめページへの行を追加した。 */}
      <Link
        href="/gakko/matome"
        style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '13px 16px', borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'var(--text)' }}
      >
        <Image src="/assets/icon_cap.png" alt="" width={18} height={18} />
        <span style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>学び場トップ（都道府県から探す）</span>
        <span className="muted">›</span>
      </Link>
      {[
        { href: '/gakko', icon: '/assets/icon_school_building.png', label: '学びの多様化学校' },
        { href: '/gakko?type=free', icon: '/assets/icon_house.png', label: 'フリースクール（地域）' },
        { href: '/gakko?type=shien', icon: '/assets/icon_support_center.png', label: '教育支援センター' },
        { href: '/gakko?type=online', icon: '/assets/icon_event_online.png', label: 'オンラインフリースクール' },
        { href: '/gakko?type=tsushin', icon: '/assets/icon_mailbox.png', label: '通信制高校（広域）' },
        { href: '/gakko?type=teiji', icon: '/assets/icon_moon.png', label: '定時制高校' },
        { href: '/gakko?type=josei', icon: '/assets/icon_yen.png', label: '助成金・支援制度' },
        // 「ニュース一覧への導線が弱い」との指摘を受けて追加（2026-10-29）。
        // このカード（gakkoLinks）はPC右サイド・モバイル本文下の両方、
        // ほぼ全ページに出るため、ホーム限定のNewsTeaserバナーよりも
        // 恒常的な導線になる。
        { href: '/news', icon: '/assets/icon_newspaper.png', label: 'ニュース' },
        // 「データで見る不登校」ページへの導線（2026-11-08追加）。ニュースと同じ
        // 「公的データを紹介する」系のコンテンツのため、ニュースの直後に置いた。
        { href: '/data/futoukou', icon: '/assets/icon_chart.png', label: 'データで見る不登校' },
      ].map((item, i, arr) => (
        <Link
          key={item.href}
          href={item.href}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '13px 16px',
            borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            textDecoration: 'none',
            color: 'var(--text)',
          }}
        >
          <Image src={item.icon} alt="" width={18} height={18} />
          <span style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>{item.label}</span>
          <span className="muted">›</span>
        </Link>
      ))}
    </div>
  );

  return (
    <>
    <div className="pc-sidebar">
      {/* PC（960px以上）の右カラムにも、目立つ「相談する」への導線を置く
          （2026-10-15、「右コラムにも、相談誘導へのボタンを目立つように置きたい」
          との指摘を受けて追加）。サイドの一番上、常にスクロールせず見える位置に
          大きめのボタンとして配置する。 */}
      {/* .btn-primaryはアプリ全体で使う共通の緑ボタンなので、クラスの色自体は
          変えず、ここだけピンクにする専用クラスを重ねた（2026-10-15、「右コラムの
          相談するボタンの緑はピンク色に統一して」との指摘を受けて）。 */}
      <Link href="/ask" className="btn-primary sidebar-ask-btn-pink" style={{ textDecoration: 'none' }}>
        どうする先生に相談する →
      </Link>

      {/* 2026-12-07、「PCのサイドの並び順も改善してくれる？更新性の高いものを
          上の方に持ってきておいてね」との依頼を受けて、以下の並びを全体的に
          更新頻度（新しい中身がどれだけ頻繁に増えるか）順に並び替えた。
          「相談する」ボタン（行動導線）とgakkoLinks（完全に静的なナビゲーション）
          は例外として、それぞれ最上部・最下部に据え置く。それ以外は概ね：
          今日の質問（毎日） → 最新の回答 → 語録・ご褒美の最新投稿プレビュー →
          よく読まれている相談・専門家回答件数・注目の学び場（いずれも閲覧数や
          投稿数に応じて変わる）→ 掲載件数・専門家一覧（たまにしか変わらない）→
          自分の地域登録・各種誘導バナー（中身が変わらない静的なカード）→
          広告バナー・タグ一覧、の順。 */}

      {/* 「今日の質問」。毎日内容が変わる＝最も更新性が高いコンテンツの一つのため、
          最上部に移動した（2026-12-07）。以前はホーム左カラム上部にあったが、
          PC（960px以上）ではこの右コラムに移動していた（2026-10-16、「今日の質問は
          右コラムの中においてみて」との指摘を受けて）。モバイルではHomeClient.tsx
          側に残している。 */}
      {isDesktop && <TodayQuestionTeaser />}

      {/* 掲載件数バッジ（2026-11-08追加）。2026-12-07の並び順見直しでは一度
          「新規掲載があった時だけ変わる＝更新性が低い」として中段に置いたが、
          「この数字のところも変わってくから」との指摘を受けて、今日の質問の
          すぐ下（更新性の高いグループの先頭寄り）に戻した。もとはホーム本文側
          （PC・モバイル共通）に置いていたが、「PCの数おいてるところ、サイドでも
          いいがね」との指摘を受けてPC版はこちらに移設。幅が狭いサイド向けに
          本文版より一回り小さい文字サイズにしている。「この数字おすと、学び場の
          トップ行くといいリンクつけて」との指摘を受けて、カード全体を
          /gakko/matome（学び場トップ）へのリンクにした。2026-11-08、
          HomeClient.tsx側と同じ理由で、内訳をそれぞれの学び場タブへ直接飛べる
          リンクに変更した（件数＋タイトル部分は引き続き/gakko/matomeへの
          リンク）。その後「高さの幅とりすぎ」「もっとセンス良く」との指摘を受けて、
          HomeClient.tsx側と同じ2列のミニ統計リスト（.facility-count-grid、
          app/globals.css）に変更し、さらに「地味すぎる」との指摘を受けて
          種類ごとにアイコン＋パステル背景色を付けた（2026-11-08）。 */}
      <div className="card" style={{ alignItems: 'flex-start', gap: 6 }}>
        {/* 2027-01-01、「2,379件、って出さなくていいかも」との指摘を受けて、
            大きな合計件数の表示を削除（HomeClient.tsx側と同様）。さらに
            「配置デザインもうちょっと改善して〜センスよく」との指摘を受けて、
            muted小見出し＋ボタンの縦積みから、EventsCalendarTeaser.tsxと同じ
            「アイコン付き見出し（左）＋ピル型CTA（右）」のヘッダー構成に
            統一した（HomeClient.tsx側と同様）。 */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div className="answer-label" style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Image src="/assets/icon_cap.png" alt="" width={14} height={14} />
            学び場を探す
          </div>
          <Link
            href="/gakko/matome"
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: 'var(--orange-text)',
              background: 'var(--orange-bg)',
              padding: '3px 9px',
              borderRadius: 999,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            すべて見る ›
          </Link>
        </div>
        <div className="muted" style={{ fontSize: 10 }}>全国の不登校の進路選択肢を掲載</div>
        <div className="facility-count-grid" style={{ fontSize: 10, width: '100%' }}>
          <Link href="/gakko?type=free" className="facility-count-item" style={{ background: 'var(--moss-bg)', color: 'var(--moss-text)' }}>
            <span className="facility-count-item-icon">🏠</span>
            <span className="facility-count-item-label">フリースクール</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.free}</span>
          </Link>
          <Link href="/gakko?type=teiji" className="facility-count-item" style={{ background: 'var(--slate-bg)', color: 'var(--slate-text)' }}>
            <span className="facility-count-item-icon">🌙</span>
            <span className="facility-count-item-label">定時制高校</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.teiji}</span>
          </Link>
          <Link href="/gakko?type=shien" className="facility-count-item" style={{ background: 'var(--teal-bg)', color: 'var(--teal-text)' }}>
            <span className="facility-count-item-icon">🏛️</span>
            <span className="facility-count-item-label">教育支援センター</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.shien}</span>
          </Link>
          <Link href="/gakko?type=tsushin" className="facility-count-item" style={{ background: 'var(--clay-bg)', color: 'var(--clay-text)' }}>
            <span className="facility-count-item-icon">📮</span>
            <span className="facility-count-item-label">通信制高校</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.tsushin}</span>
          </Link>
          <Link href="/gakko" className="facility-count-item" style={{ background: 'var(--orange-bg)', color: 'var(--orange-text)' }}>
            <span className="facility-count-item-icon">🏫</span>
            <span className="facility-count-item-label">学びの多様化学校</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.gakko}</span>
          </Link>
          <Link href="/gakko?type=alternative" className="facility-count-item" style={{ background: 'var(--lilac-bg)', color: 'var(--lilac-text)' }}>
            <span className="facility-count-item-icon">🎨</span>
            <span className="facility-count-item-label">オルタナティブスクール</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.alternative}</span>
          </Link>
          <Link href="/gakko?type=innovative" className="facility-count-item" style={{ background: 'var(--rose-bg)', color: 'var(--rose-text)' }}>
            <span className="facility-count-item-icon">🌱</span>
            <span className="facility-count-item-label">独自教育の私立学校</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.innovative}</span>
          </Link>
          <Link href="/gakko?type=online" className="facility-count-item" style={{ background: 'var(--yellow-bg)', color: 'var(--yellow-text)' }}>
            <span className="facility-count-item-icon">💻</span>
            <span className="facility-count-item-label">オンラインフリースクール</span>
            <span className="facility-count-item-count">{FACILITY_COUNT_BREAKDOWN.online}</span>
          </Link>
        </div>
      </div>

      {/* 「最新の専門家・経験者の回答」フィード（2026-12-04追加、同日中に2回移動：
          サイド最下部→掲載件数カード直後→「相談する」ボタンの直下＝サイド最上部）。
          2026-12-07、「今日の質問」をさらに上に移動したのに伴い2番目に。
          直後のExpertsTeaser（専門家・経験者"本人"のプロフィール紹介）とは
          別物で、実際についた回答そのものを新しい順に見せる。「せっかく回答して
          もらったのに埋もれさせたくない」という目的の機能のため、サイドの上の方
          （常にスクロールせず見える位置）に置いている。モバイル側はHomeClient.tsxに
          同じコンポーネントを設置している。 */}
      {!hideExperts && <LatestAnswersTeaser className="home-experts-side" />}

      {/* 「参加できるイベント・セミナー」カレンダー（2026-12-07追加）。本文側
          （HomeClient.tsx）は「みんなの投稿の下において、スマホの場合」との
          指摘を受けてモバイル専用（.home-events-mobile）にしたため、PC
          （960px以上）ではこちらの右コラムに同じものを表示する。期限や開催日が
          近づくと自動的に表示されなくなる＝中身が定期的に入れ替わるコンテンツ
          のため、語録・ご褒美クラブと同じ「更新性が高い」グループに置いた。
          PC配置はユーザーからの明示的な指定がなかったため、この並び順の方針
          （更新頻度順）に沿って自分で決めた。 */}
      {isDesktop && (
        <div className="home-events-side">
          <EventsCalendarTeaser />
        </div>
      )}

      {/* 2027-01-01、「親のご褒美クラブはイマイチだから、この機能削除していい」
          との指摘を受けて非表示化。/gohoubi関連のページ・API・投稿データ自体は
          残したまま、このサイドバナー（入口）だけを消している。 */}

      {ranking.length >= 3 && (
        <div className="ranking home-ranking">
          {/* 「よく読まれている相談」。閲覧数という日々動く数値に基づくランキングで
              更新性が高いため、2026-12-07に上位へ移動した。
              タイトル文字（緑字）自体も押せるように（2026-10-29、「緑の字おしても
              いけるといいかも」との指摘を受けて）。HomeClient.tsx側と違いこのコンポーネントは
              ホーム以外のページにも出るため、タブ切り替えではなく通常のページ遷移にする。
              2026-11-29、ホームでもこのPcSidebar内蔵版を表示するようにした
              （HomeClient.tsx側のhideRankingを撤去）。 */}
          <Link href="/?sort=views" className="ranking-title" style={{ display: 'block', textDecoration: 'none' }}>
            よく読まれている相談
          </Link>
          <div className="rank-list">
            {ranking.map((item, i) => (
              <div key={item.id} className="rank-item" role="button" tabIndex={0} onClick={() => router.push(`/result/${item.id}`)}>
                <span className="rank-num">{i + 1}</span>
                <span className="rank-q">{item.question.slice(0, 28)}{item.question.length > 28 ? '…' : ''}</span>
                <span className="rank-views"><EyeIcon /> {item.views || 0}</span>
              </div>
            ))}
          </div>
          {/* 「もっと見る」リンク（2026-10-29追加）。このコンポーネントはホーム以外の
              ページにも出るため、HomeClient.tsx側（同一ページ内でタブを直接切り替える）
              とは違い、通常のページ遷移としてホームの閲覧数順タブへ飛ばす。
              2026-12-07、PCサイドバー内の「もっと見る」の位置を右寄せに統一。 */}
          <Link
            href="/?sort=views"
            className="muted"
            style={{ fontSize: 12, textDecoration: 'underline', display: 'block', textAlign: 'right', marginTop: 8 }}
          >
            もっと見る →
          </Link>
        </div>
      )}

      {/* 「専門家が回答した相談」。件数が新しい回答のたびに増える更新性の高い表示
          のため、2026-12-07に上位へ移動した。以前はホーム画面の一番上（2カラムの
          外）に全幅で表示していたが、PC（960px以上）ではこちらの右コラムに出すよう
          変更した（2026-10-15、「専門家が回答した相談の箇所は右コラムに配置して」
          との指摘を受けて）。expertCountはホーム（app/HomeClient.tsx）からのみ
          渡され、他ページのPcSidebarでは渡されない（undefinedなら非表示）。 */}
      {typeof expertCount === 'number' && (
        <div className="expertbanner" role="button" tabIndex={0} onClick={() => router.push('/expertlist')} style={{ cursor: 'pointer' }}>
          <Image src="/assets/icon_lock.png" alt="" className="expertbanner-icon" width={22} height={22} />
          <div className="expertbanner-body">
            <div className="expertbanner-title">専門家が回答した相談{expertCount ? `（${expertCount}件）` : ''}</div>
            <div className="expertbanner-desc">専門家（公認心理師など）本人が直接回答。読み放題会員限定</div>
          </div>
          <span className="expertbanner-cta">›</span>
        </div>
      )}

      {/* 「注目の学び場」ランキング（2026-11-29追加）。直近の相談で話題になった件数
          に基づくため、新しい相談が増えるたびに中身が変わりうる＝更新性が高い
          （2026-12-07、上位へ移動）。以前はHomeClient.tsx本文側（PC・モバイル共通）
          にのみ出していたが、「PCのTOPで注目の学び場と、よく読まれてる相談は、
          サイドに移して」との指摘を受けてこちらに移動。本文側はモバイル専用
          （.home-featuredgakko-mobile）にした。このコンポーネントは自前でAPIから
          取得するため、スマホで裏取得させないようisDesktopでゲートする
          （このファイル内の他のサイド専用コンポーネントと同じ方針）。 */}
      {isDesktop && <FeaturedGakkoRanking />}

      {/* 専門家・経験者一覧。新しい専門家が登録・検証されるたびに増えるが、学校の
          掲載件数と同程度にゆったりした頻度のため、この並びに置く
          （2026-12-07、並び順の全体見直しに伴い移動）。 */}
      {!hideExperts && <ExpertsTeaser experts={experts} senpai={senpai} className="home-experts-side" />}

      {/* 「自分の地域登録」カード。ユーザー自身の設定であり、サイト側のコンテンツが
          更新されるわけではないため、2026-12-07の並び順見直しでは更新性の低い
          グループへ移動した。以前はホーム本文（.home-main-col）にPC・モバイル共通で
          出していたが、PCでは本文の相談一覧を押し下げてしまうとの指摘（2026-11-03）
          を受けて、他の専門家一覧・見守り力診断と同じパターンでこちらの右コラムに
          移動した。本文側（HomeClient.tsx）はモバイル専用（.home-myregion-mobile）
          にしてある。localStorageのみの読み出しでAPIを叩かないため、isDesktopでの
          ゲーティングは必須ではないが、他のサイド専用コンポーネントとの一貫性の
          ため揃えておく。 */}
      {isDesktop && (
        <div className="home-myregion-side">
          <MyRegionCard />
        </div>
      )}

      {/* 「子どもの本音翻訳」の誘導バナー。中身が変わらない静的なCTAバナーのため、
          2026-12-07の並び順見直しで更新性の低いグループへ移動した（最新投稿を
          プレビュー表示するGohoubiTeaserとは異なり、こちらは
          常に同じ説明文）。以前はホーム本文（.home-main-col）にPC・モバイル共通で
          出していたが、「PCはこの２つはサイドにおくのでいいかも」との指摘を受けて
          こちらに移動。本文側（app/HomeClient.tsx）はモバイル専用
          （.home-kotoba-mobile）にした。 */}
      {isDesktop && (
        <div className="home-kotoba-side">
          <KotobaTeaser />
        </div>
      )}

      {/* 「子どもとの関わり方実践プログラム」（3ヶ月プログラム、/oyako-program）への
          誘導バナー（2027-01-01追加、「サイドバナーにも、3ヶ月プログラムのバナー
          出しておきたい」との依頼）。ホームのヒーローカルーセルに既にあるのと同じ
          画像（/assets/home_hero_oyako.jpg）を使い回している。中身が変わらない
          静的なCTAバナーのため、同じく静的なKotobaTeaser・MimamoriShindanTeaser
          と同じグループ（更新性の低いグループ）に置いた。 */}
      {isDesktop && (
        <div className="home-oyako-side">
          <Link href="/oyako-program" className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/home_hero_oyako.jpg"
              alt="公認心理師が伴走　子どもとの関わり方を学ぶ3ヶ月実践プログラム　全6回・個別カウンセリング付き　2027年2月開講・先着6名"
              width={1774}
              height={887}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </Link>
        </div>
      )}

      {/* 拡散をメインに置いた「見守り力タイプ診断」への誘導バナー（2026-11-01追加）。
          静的な画像バナーで中身が変わらないため、2026-12-07の並び順見直しで
          更新性の低いグループへ移動した。以前はHomeClient.tsx本文側（PC・モバイル
          共通）にのみ出していたが、「PCはサイドバナーに置いて」との指摘を受けて
          こちらに移動。本文側はモバイル専用（.home-mimamori-mobile）にした。
          このコンポーネントはホーム以外のページのPcSidebarにも出る（他の導線と
          同様の扱い）。 */}
      {isDesktop && (
        <div className="home-mimamori-side">
          <MimamoriShindanTeaser />
        </div>
      )}

      {showBanner && (
        <a className="home-adbanner" href={banner!.link_url} target="_blank" rel="noopener sponsored">
          {/* これは管理画面から設定する外部URL（Supabaseストレージ等）の画像で、
              next/imageを使うにはnext.config.tsのimages.remotePatternsに
              そのホストを登録する必要がある（未設定だと実行時エラーになる）。
              2026-11-08、他のアイコン（ローカルファイル）をnext/image化した際に、
              設定変更が必要なこの画像だけは安全のため対象外にした。管理画面から
              設定・差し替える頻度もまちまちなため、2026-12-07の並び順見直しでは
              下の方のグループに置いた。 */}
          <img src={banner!.image_url} alt={banner!.alt_text} />
        </a>
      )}

      {/* TagChips自体が内部でAPIを叩くため、isDesktopがtrueになるまで
          マウントしない（スマホで見えないのに裏でfetchするのを防ぐ）。固定の
          テーマ一覧で中身がほぼ変わらないナビゲーションのため、gakkoLinksの
          直前に置く（2026-12-07）。 */}
      {isDesktop && (
        <div className="home-tags">
          <TagChips title="気になるテーマから探す" />
        </div>
      )}

      {gakkoLinks}
    </div>

    {/* スマホ幅では.pc-sidebar自体が非表示になるため、カテゴリ一覧は本文の下に
        別途表示する（2026-10-18）。PCではCSS側（.gakko-links-mobile）で隠す。
        PC側（.pc-sidebar内）にも同じ一覧をそのまま残している（上記、ヘッダーの
        プルダウンと両方に導線を置く方針）。 */}
    <div className="gakko-links-mobile" style={{ marginTop: 4 }}>
      {gakkoLinks}
    </div>
    </>
  );
}
