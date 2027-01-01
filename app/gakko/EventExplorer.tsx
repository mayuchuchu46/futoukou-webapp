'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  EVENTS,
  eventFormatLabel,
  eventTargetLabel,
  getCurrentEvents,
  type EventFormat,
  type EventTarget,
  type FutokoEvent,
} from '@/lib/data/events';
import { PREFECTURES } from '@/lib/data/prefectures';
import { todayJstDateString } from '@/lib/dailyQuestions';
import EventsCalendarTeaser from '@/components/EventsCalendarTeaser';

// イベント・セミナー情報タブ（2026-12-07追加）。助成金・支援制度タブ（JoseiExplorer.tsx）
// と同じ都道府県選択パターンを踏襲しつつ、助成金には無い2軸（対象：保護者／専門職、
// 形式：オンライン／会場／オンデマンド）での絞り込みを追加している。
//
// イベントは助成金と違って鮮度要求が高く、開催日・申込締切を過ぎた情報を載せ続けると
// 実害になる（futoukou-event-feature-concept.md参照）。そのため一覧には
// getCurrentEvents（lib/data/events.ts）でフィルタ済みの「今まだ申し込める」ものだけを
// 表示し、過去日になったものは表示側で自動的に除外する。
const TARGET_OPTIONS: { value: EventTarget | 'all'; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'parent', label: '保護者向け' },
  { value: 'professional', label: '専門職・支援者向け' },
];

const FORMAT_OPTIONS: { value: EventFormat | 'all'; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'online', label: 'オンライン' },
  { value: 'venue', label: '会場開催' },
  { value: 'ondemand', label: 'オンデマンド' },
];

function formatDeadlineNote(applicationDeadline: string | null, todayJst: string): string | null {
  if (!applicationDeadline) return null;
  const diffDays = Math.round(
    (new Date(applicationDeadline).getTime() - new Date(todayJst).getTime()) / 86400000
  );
  if (diffDays <= 3) {
    return `申込締切まであと${Math.max(diffDays, 0)}日（${applicationDeadline}まで）`;
  }
  return `申込締切：${applicationDeadline}`;
}

function toDateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

// 2027-01-01追加：一覧カードの1件分の表示を、一覧モード・カレンダーモードの
// どちらからも呼べるよう独立したコンポーネントに切り出した（「一覧表示とは別に
// カレンダー表示モードを作りたい」との依頼。カレンダーモードで日付を選んだ時にも
// 同じ詳しいカード（サムネイル・バッジ・説明文等）を出すため、見た目を二重に
// メンテナンスしなくて済むようにしている）。
// 2027-01-01追加：静的イベント（photoUrlを持たない手動収集分）の一覧サムネイルに
// 表示する、開催形式（オンライン／会場開催／オンデマンド）別のイメージイラスト。
// 「チラシ画像を載せたい」という要望には著作権上の理由で応えられないため、その
// 代替として自作したオリジナル図形（全て自作のSVG図形のみで構成、実在のロゴ・
// イラスト・写真は一切使用していない）。色はブランドカラーの範囲内で使用。
function EventTypeThumbnail({ format }: { format: FutokoEvent['format'] }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: 64,
        height: 64,
        borderRadius: 8,
        flexShrink: 0,
        overflow: 'hidden',
        border: '1px solid var(--border)',
        background: 'var(--card)',
      }}
    >
      <svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        {format === 'online' && (
          <>
            {/* ノートPC風：画面に再生ボタン＝オンライン配信・ビデオ通話のイメージ */}
            <rect x="11" y="15" width="42" height="27" rx="4" fill="var(--teal-bg)" stroke="var(--teal-text)" strokeWidth="2" />
            <circle cx="32" cy="28.5" r="7" fill="var(--teal-text)" />
            <path d="M29.5 25l6 3.5-6 3.5z" fill="var(--card)" />
            <rect x="24" y="46" width="16" height="4" rx="2" fill="var(--teal-text)" />
            <rect x="16" y="51" width="32" height="3" rx="1.5" fill="var(--teal-bg)" stroke="var(--teal-text)" strokeWidth="1" />
          </>
        )}
        {format === 'venue' && (
          <>
            {/* 地図ピン＝会場開催（現地に行く）のイメージ */}
            <path
              d="M32 9c-9 0-16 7-16 16 0 11.5 16 30 16 30s16-18.5 16-30c0-9-7-16-16-16z"
              fill="var(--orange-bg)"
              stroke="var(--orange-text)"
              strokeWidth="2"
            />
            <circle cx="32" cy="25" r="7" fill="var(--orange-text)" />
          </>
        )}
        {format === 'ondemand' && (
          <>
            {/* 角丸スクエア＋再生ボタン＝いつでも見られる録画配信のイメージ */}
            <rect x="10" y="10" width="44" height="44" rx="10" fill="var(--moss-bg)" stroke="var(--moss-text)" strokeWidth="2" />
            <circle cx="32" cy="32" r="13" fill="var(--card)" />
            <path d="M28.5 25.5l11 6.5-11 6.5z" fill="var(--moss-text)" />
          </>
        )}
      </svg>
    </div>
  );
}

function EventListItem({ e, todayJst }: { e: FutokoEvent; todayJst: string }) {
  const deadlineNote = formatDeadlineNote(e.applicationDeadline, todayJst);
  return (
    // 2026-12-08、以前は外部の申込ページ（e.url）に直接飛ぶリンクだったが、
    // SEO対策として個別詳細ページ（/gakko/event/[id]）を新設したのに合わせて
    // 内部リンクに変更した。外部の申込先は詳細ページ側の「申し込み・詳細は
    // こちら」ボタンから開ける（app/gakko/event/[id]/page.tsx参照）。
    <Link
      href={`/gakko/event/${e.id}`}
      // 2027-01-01、UI/UX改善（「見た目・デザインのトーン」「一覧カードの
      // 情報過多・見づらさ」への対応）：他のクリック可能カード（a.card）と
      // 同じホバー演出（浮き上がり＋枠線のアクセントカラー化）を
      // .event-list-rowで付与し、クリックできる見た目を一覧の他要素と
      // 統一した。
      className="event-list-row"
      style={{
        display: 'block',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '12px 14px',
        width: '100%',
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        {/* 一覧にもチラシ画像のサムネイルを表示する（2026-12-13追加、
            「一覧にもアイコン出せるといいよねー」との指摘を受けて）。
            静的データ（手動収集分）は常にphotoUrlが無いため、会員投稿の
            イベントにのみ表示される。

            2027-01-01追加：静的データのイベントにも「そのイベントの一次情報の
            チラシ画像を追加したい」との要望を受けたが、lib/data/events.tsの
            photoUrlコメントにある通り、第三者制作のチラシ・バナー画像を無断で
            使うのは著作権侵害リスクがあるため、画像そのものは複製しない方針とした
            （相談の上で①リンクカード化／②許諾を得た分のみ実画像／③自治体等の
            二次利用規定の確認、の3案のうち①を採用）。
            代わりに、sourceUrl（裏取り済みの一次情報URL）があるイベントには、
            サムネイル枠に「一次情報あり」を示す控えめなアイコンを置く。このカード
            自体が/gakko/event/[id]への内部リンクになっているため、ここに外部リンク
            (<a>)を入れ子にすると不正なHTMLになる。実際の一次情報リンクは詳細ページ
            （「申し込み・詳細はこちら」ボタン）に既にあるため、ここはクリック不可の
            視覚的な目印のみとする。 */}
        {e.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={e.photoUrl}
            alt=""
            style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
          />
        ) : e.sourceUrl ? (
          // 2027-01-01、「カレンダーじゃなくて、なんかイベントのイメージ置けない？
          // タイプ別に」との指摘を受けて、全イベント共通のカレンダーイラストから、
          // 開催形式（オンライン／会場開催／オンデマンド）ごとに絵柄を変える
          // EventTypeThumbnailに差し替えた。いずれも自作のオリジナル図形のみで
          // 構成しており、実物のチラシ画像は使っていない。
          <EventTypeThumbnail format={e.format} />
        ) : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: e.target === 'professional' ? 'var(--slate-bg)' : 'var(--teal-bg)',
                color: e.target === 'professional' ? 'var(--slate-text)' : 'var(--teal-text)',
                whiteSpace: 'nowrap',
              }}
            >
              {eventTargetLabel(e.target)}
            </span>
            <span
              /* 2027-01-01、「この茶色はやめたい」との指摘を受け、開催形式バッジの
                 色をclay（茶系）からlilac（紫系）に変更。対象バッジ（slate/teal）・
                 参加費バッジ（moss/orange）とも被らない色として選んだ。 */
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--lilac-bg)',
                color: 'var(--lilac-text)',
                whiteSpace: 'nowrap',
              }}
            >
              {eventFormatLabel(e.format)}
            </span>
            {e.fee === 0 ? (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--moss-bg)',
                  color: 'var(--moss-text)',
                  whiteSpace: 'nowrap',
                }}
              >
                無料
              </span>
            ) : e.fee === null ? (
              // 2026-12-29追加：一次情報に参加費の記載が見当たらない候補も、
              // 他の要件（不登校との関連・日時・会場・申込URL・運営主体）を
              // 満たしていれば掲載できるようにした（feeがnullの場合）。
              // 「無料」「有料」のどちらかに推測で寄せず、未確認であることが
              // 分かるバッジにする（具体的な案内はカード下部のfeeLabelを参照）。
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--slate-bg)',
                  color: 'var(--slate-text)',
                  whiteSpace: 'nowrap',
                }}
              >
                参加費要確認
              </span>
            ) : (
              // 2026-12-08、UI改善：有料イベントはこれまでバッジが無く、本文末尾の
              // 「参加費：◯◯円」まで読まないと有料だと分からなかった。一覧を
              // ざっと流し見るだけで無料／有料が判別できるよう、金額そのもの
              // （feeLabelは「（税込）」等の注記を含み長いことがあるため）ではなく
              // 「有料」バッジのみ追加（具体額はカード下部のfeeLabelで引き続き表示）。
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: 'var(--orange-bg)',
                  color: 'var(--orange-text)',
                  whiteSpace: 'nowrap',
                }}
              >
                有料
              </span>
            )}
          </div>
          {/* 2027-01-01、「イベントのタイトルがもっと目立った方がいい」との指摘を
              受けて、基準の.qtext（14px）より一回り大きく太くした。直後に大きくした
              開催日時（15px）より少し大きいサイズにして、タイトルが一覧の中で
              一番目立つ要素であることを保っている。 */}
          <div className="qtext" style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.4 }}>{e.title}</div>
          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{e.organizer}</div>
          {/* 2027-01-01、「わかりやすいように、日付だけ大きめに出すとか」との指摘を
              受けて、開催日時だけ他のmuted行より目立つ見た目にした（太字・一回り
              大きいフォント・ブランドカラー）。参加を決める上でまず見るのが
              日時のため、一覧をざっと流し見るだけで拾えるようにする狙い。 */}
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--main)', marginTop: 4 }}>{e.eventDateLabel}</div>
          {deadlineNote && (
            <div
              className="muted"
              style={{
                fontSize: 12,
                marginTop: 2,
                fontWeight: e.applicationDeadline && e.applicationDeadline <= todayJst ? 700 : 400,
                // 2027-01-01、詳細ページの「開催終了」表示と同じ理由（「この使ってる
                // 茶色やめたいなあ」）でclay-textからorange-textに変更。
                color:
                  e.applicationDeadline &&
                  Math.round((new Date(e.applicationDeadline).getTime() - new Date(todayJst).getTime()) / 86400000) <= 3
                    ? 'var(--orange-text)'
                    : undefined,
              }}
            >
              {deadlineNote}
            </div>
          )}
          {/* 2027-01-01、「一覧カードの情報過多・見づらさ」への対応：説明文が
              長いイベントだとカードの縦幅がまちまちになり一覧全体が間延びして
              見えるため、2行でクランプした（詳細は個別ページで読める）。 */}
          <div className="qtext qtext-clamp-2" style={{ fontSize: 13, marginTop: 6 }}>{e.description}</div>
          <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
            参加費：{e.feeLabel}
            {e.prefecture ? `・会場：${e.prefecture}` : ''}
          </div>
          <div style={{ fontSize: 12, marginTop: 6, fontWeight: 700, color: 'var(--orange-text)' }}>
            詳細を見る ›
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function EventExplorer({
  initialPref,
  submittedEvents = [],
}: {
  initialPref: string | null;
  // 会員投稿（event_submissions、承認済み分）。静的なEVENTS配列とは別にapp/gakko/
  // page.tsxがサーバー側で取得して渡す（2026-12-13追加、lib/eventSubmissions.ts参照）。
  submittedEvents?: FutokoEvent[];
}) {
  const [target, setTarget] = useState<EventTarget | 'all'>('all');
  const [format, setFormat] = useState<EventFormat | 'all'>('all');
  const [pref, setPref] = useState<string | null>(initialPref);

  const todayJst = todayJstDateString();

  // 2027-01-01追加：「一覧表示とは別にカレンダー表示モードを作りたい」との依頼。
  // ページ上部の小さな月間カレンダー（EventsCalendarTeaser）は常設の「お知らせ」
  // 的な位置づけのまま残し、こちらは絞り込み結果（filtered）と連動する、一覧の
  // 代わりとなる本格的な表示モードとして分離した。
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const todayDateForCalendar = new Date(todayJst);
  const [viewYear, setViewYear] = useState(todayDateForCalendar.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDateForCalendar.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // submittedEvents（会員投稿の承認済み分）は、渡される時点で既に鮮度フィルタ済み
  // （lib/eventSubmissions.ts の getApprovedEventSubmissions）。
  const current = [...getCurrentEvents(todayJst), ...submittedEvents];

  const filtered = current
    .filter((e) => target === 'all' || e.target === target || e.target === 'both')
    .filter((e) => format === 'all' || e.format === format)
    .filter((e) => !pref || e.prefecture === pref || e.prefecture === null)
    .sort((a, b) => {
      // オンデマンド（eventDate=null）は常に後ろ、日付があるものは開催が近い順
      if (!a.eventDate && !b.eventDate) return 0;
      if (!a.eventDate) return 1;
      if (!b.eventDate) return -1;
      return a.eventDate.localeCompare(b.eventDate);
    });

  const prefCounts = new Map<string, number>();
  for (const e of current) {
    if (e.prefecture) prefCounts.set(e.prefecture, (prefCounts.get(e.prefecture) ?? 0) + 1);
  }

  // カレンダーモード用のデータ組み立て。絞り込み結果（filtered）のうち開催日が
  // 確定しているものだけを日付ごとにまとめる。EventsCalendarTeaser.tsxと同じ
  // グリッド生成ロジックだが、対象はfiltered（対象／開催形式／都道府県の絞り込み
  // 適用後）にしている点が異なる（絞り込んだのにカレンダーだけ全件出ると混乱
  // するため）。
  const filteredDated = filtered.filter((e) => e.eventDate);
  const filteredOndemand = filtered.filter((e) => !e.eventDate);
  const eventsByDate = new Map<string, typeof filteredDated>();
  for (const e of filteredDated) {
    if (!e.eventDate) continue;
    const list = eventsByDate.get(e.eventDate) ?? [];
    list.push(e);
    eventsByDate.set(e.eventDate, list);
  }
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startWeekday = firstOfMonth.getDay(); // 0=Sun
  const calendarCells: (number | null)[] = [
    ...Array.from({ length: startWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  function goMonth(diff: number) {
    let y = viewYear;
    let m = viewMonth + diff;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewYear(y);
    setViewMonth(m);
    setSelectedDate(null);
  }
  const selectedEvents = selectedDate ? eventsByDate.get(selectedDate) ?? [] : [];

  return (
    <>
      {/* 2027-01-01追加：「ここはイベントページだよってのがわかるようにしたい」との
          指摘を受けて設置。このタブにはgakkoタブのような画像ヒーローバナーが無く
          （<h1>もsr-onlyで画面上は見えない）、直後に置いた3ヶ月プログラムの
          誘導バナーが最初に目に入ってしまうため、今どのページを見ているか一目で
          わかる帯を一番上に追加した。フリースクールタブの.free-heroと同じ、
          1行に収まる軽量な構成を踏襲している。 */}
      {/* 2027-01-01、「アイコンはやめたい。載せるならちゃんと作ったイラストがいい」
          との指摘を受けて、絵文字（📅）のアイコンを撤去した。代わりの画像は
          依頼されていないため、現時点ではテキストのみの帯にしている。 */}
      <div className="event-hero">
        <div className="event-hero-title">イベント・セミナー情報</div>
        <div className="event-hero-count">今参加できるもの{current.length}件</div>
      </div>

      {/* 「子どもとの関わり方実践プログラム」（3ヶ月プログラム、/oyako-program）への
          誘導バナー（2027-01-01追加）。PCサイドバー（PcSidebar.tsx、
          .home-oyako-side）に同じバナーを追加したのに続き、「イベントページのTOP
          にも出しておいてもいいかもね」との依頼を受けて、このページ本文側
          （PC・モバイル共通で表示される一覧の冒頭）にも設置した。サイドバナーは
          PC（960px以上）限定でスマホには出ないため、スマホ利用者にも届くよう
          ここでは幅の出し分けをしていない。 */}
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

      {/* 2026-12-08、カレンダー形式の俯瞰表示をこのページ自体にも設置
          （「カレンダーのせたい、ここにも」）。当初はフィルターと一覧の間に置いたが、
          「最初にカレンダー持ってくるのがなんかいい気がした」との指摘を受け、
          ページ冒頭（フィルターより前）に移動した。PC（960px以上）では
          PcSidebar.tsx（.home-events-side）に同じものが既に出ているため、
          .home-events-mobileで重複を避けスマホのみに表示する。 */}
      <div className="home-events-mobile">
        <EventsCalendarTeaser hideViewAllLink hideSubmitLink />
      </div>

      {/* 2026-12-13、「このボタンはもっと最初にもいれたほうがいい？」との指摘を
          受けて、投稿ボタンをページ冒頭にも設置した（一覧末尾のものはそのまま残し、
          一覧を見たあとに投稿したくなった人向けの導線として残す）。 */}
      <Link href="/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center', width: '100%' }}>
        イベント・セミナーを投稿する
      </Link>

      {/* 2026-12-08、UI改善：対象／開催形式／都道府県の3枚に分かれていた絞り込みカードを
          1枚にまとめた。スマホで一覧にたどり着くまでが長いという過去の指摘
          （「スマホさ、下にいくまですごくながいから」）を踏まえ、.cardのpadding×2回分＋
          カード間のgap×2回分を節約し、結果一覧までの距離を縮めている。 */}
      <div className="card" style={{ alignItems: 'flex-start', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, width: '100%' }}>
          <div className="answer-label" style={{ fontSize: 14 }}>対象で絞り込む</div>
          <div className="chip-row chip-row-wrap">
            {TARGET_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTarget(opt.value)}
                className={`chip chip-tag${target === opt.value ? ' active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', width: '100%' }} />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, width: '100%' }}>
          <div className="answer-label" style={{ fontSize: 14 }}>開催形式で絞り込む</div>
          <div className="chip-row chip-row-wrap">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFormat(opt.value)}
                className={`chip chip-tag${format === opt.value ? ' active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', width: '100%' }} />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, width: '100%' }}>
          <div className="answer-label" style={{ fontSize: 14 }}>{pref ? '都道府県を選び直す（会場開催のみ対象）' : '都道府県で絞り込む（会場開催のみ対象）'}</div>
          <select
            className="input"
            value={pref || ''}
            onChange={(e) => setPref(e.target.value || null)}
          >
            <option value="">都道府県を選択…（オンライン・オンデマンドは常に表示）</option>
            {PREFECTURES.map((p) => (
              <option key={p} value={p}>
                {p}
                {prefCounts.has(p) ? `（${prefCounts.get(p)}）` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
        <div className="answer-label" style={{ fontSize: 14 }}>
          今参加できるイベント・セミナー（{filtered.length}件）
        </div>

        {/* 2027-01-01、「カレンダーがあること気付けにくいよね」との指摘を受けて
            改修。最初はchip-tagと同じ小さな見た目で見出しの右に添えていたが、
            他の絞り込みチップに紛れて気付かれにくかった。見出しの下に独立した
            行として、全幅2分割の大きめのセグメントコントロール
            （.event-view-toggle）に変更し、「表示を切り替えられる」こと自体が
            一目で伝わるようにした。 */}
        <div className="event-view-toggle" role="tablist" aria-label="表示方法">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`event-view-toggle-btn${viewMode === 'list' ? ' active' : ''}`}
          >
            一覧
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            className={`event-view-toggle-btn${viewMode === 'calendar' ? ' active' : ''}`}
          >
            カレンダーで見る
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="muted">
            条件に一致するイベントは見つかりませんでした。絞り込みを変えてお試しください。
          </div>
        ) : viewMode === 'list' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            {filtered.map((e) => (
              <EventListItem key={e.id} e={e} todayJst={todayJst} />
            ))}
          </div>
        ) : (
          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <button
                type="button"
                onClick={() => goMonth(-1)}
                aria-label="前の月"
                style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', padding: '2px 8px', color: 'var(--main)' }}
              >
                ‹
              </button>
              <div style={{ fontWeight: 700, fontSize: 13, fontFamily: '"M PLUS Rounded 1c", sans-serif' }}>
                {viewYear}年{viewMonth + 1}月
              </div>
              <button
                type="button"
                onClick={() => goMonth(1)}
                aria-label="次の月"
                style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer', padding: '2px 8px', color: 'var(--main)' }}
              >
                ›
              </button>
            </div>

            <div className="events-calendar-grid">
              {WEEKDAY_LABELS.map((w) => (
                <div key={w} className="events-calendar-weekday">{w}</div>
              ))}
              {calendarCells.map((d, i) => {
                if (d === null) return <div key={`blank-${i}`} />;
                const key = toDateKey(viewYear, viewMonth, d);
                const dayEvents = eventsByDate.get(key);
                const isToday = key === todayJst;
                const isSelected = key === selectedDate;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!dayEvents}
                    onClick={() => setSelectedDate(isSelected ? null : key)}
                    className="events-calendar-day"
                    style={{
                      background: isSelected ? 'var(--main)' : dayEvents ? 'var(--orange-bg)' : 'transparent',
                      color: isSelected ? '#fff' : dayEvents ? 'var(--orange-text)' : isToday ? 'var(--main)' : 'var(--muted)',
                      fontWeight: dayEvents || isToday ? 700 : 400,
                      border: isToday && !isSelected ? '1.5px solid var(--main)' : '1.5px solid transparent',
                      cursor: dayEvents ? 'pointer' : 'default',
                    }}
                  >
                    {d}
                    {dayEvents && <span className="events-calendar-dot" style={{ background: isSelected ? '#fff' : 'var(--orange-text)' }} />}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', marginTop: 12 }}>
              {selectedDate ? (
                selectedEvents.length === 0 ? (
                  <div className="muted" style={{ fontSize: 13 }}>この日のイベントはありません。</div>
                ) : (
                  <>
                    <div className="muted" style={{ fontSize: 12 }}>{selectedDate}のイベント</div>
                    {selectedEvents.map((e) => (
                      <EventListItem key={e.id} e={e} todayJst={todayJst} />
                    ))}
                  </>
                )
              ) : (
                <div className="muted" style={{ fontSize: 13 }}>
                  日付を選ぶと、その日のイベントがここに表示されます（絞り込み条件は一覧と共通です）。
                </div>
              )}

              {/* オンデマンド（開催日未確定）のイベントはカレンダー上に出せないため、
                  日付選択の有無にかかわらず常にここに表示する。 */}
              {filteredOndemand.length > 0 && (
                <>
                  <div style={{ borderTop: '1px solid var(--border)', width: '100%', marginTop: 4 }} />
                  <div className="muted" style={{ fontSize: 12 }}>いつでも参加できる（オンデマンド）</div>
                  {filteredOndemand.map((e) => (
                    <EventListItem key={e.id} e={e} todayJst={todayJst} />
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2026-12-08、UI改善：ページ上部にあった「イベント・セミナー情報とは」カード
          （対象となる情報の種類の説明）をここへ統合し、重複していた注意書きは1つに
          まとめた（「ここもいらなくない？それか下にうつすとか」との指摘を受けて）。 */}
      <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
        <div className="answer-label" style={{ fontSize: 14 }}>このページのイベント情報について</div>
        <div className="qtext">
          不登校の保護者向けの座談会・相談会・交流会や、臨床心理士・教員・フリースクール職員など専門職・支援者向けの研修・セミナー情報をまとめています。全国統一の一覧が存在しないため、自治体・大学・NPO・民間団体等のWeb公開情報をもとに運営が収集しているほか、会員からの投稿も運営が内容を確認したうえで掲載しています。開催日・申込締切を過ぎたものは自動的に一覧から除外していますが、定員に達している場合や、主催者側の都合で内容が変更・中止になる場合があります。参加を検討される際は、必ず各イベントの公式ページで最新情報をご確認ください。
        </div>
        <div className="muted" style={{ fontSize: 12 }}>
          全{EVENTS.length + submittedEvents.length}件のうち、現在申込可能なもの：{current.length}件（最終更新：2026年12月7日）
        </div>
        <Link href="/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center', width: '100%' }}>
          イベント・セミナーを投稿する
        </Link>
      </div>
    </>
  );
}
