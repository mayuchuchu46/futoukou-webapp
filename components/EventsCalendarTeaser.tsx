'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { EVENTS, eventTargetLabel, getCurrentEvents } from '@/lib/data/events';
import { todayJstDateString } from '@/lib/dailyQuestions';

// TOPページ用「イベント・セミナー情報」誘導カレンダー（2026-12-07追加）。
// 「イベントページができたらTOPにも出したい、カレンダー形式で色々参加できる感じに
// したい」との要望を受けて新設。
//
// 月間カレンダーグリッドに、開催日が確定しているイベントがある日を丸バッジで示し、
// 押すと下のリストがその日のイベントにスクロール・ハイライトする。オンデマンド
// （開催日未確定）のイベントはカレンダーには出さず、下の「いつでも参加できる」
// リストに別枠で表示する。
//
// EventExplorer.tsx（/gakko?type=event）と同じgetCurrentEventsで「今申し込める」
// ものだけに絞り込み、過去日のイベントはカレンダー上にも表示されない。
const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

function toDateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function EventsCalendarTeaser({
  hideViewAllLink = false,
  hideSubmitLink = false,
}: { hideViewAllLink?: boolean; hideSubmitLink?: boolean } = {}) {
  const todayJst = todayJstDateString();
  const current = getCurrentEvents(todayJst);
  const dated = current.filter((e) => e.eventDate);
  const ondemand = current.filter((e) => !e.eventDate);

  // 初期表示月は「今日」が属する月。
  const todayDate = new Date(todayJst);
  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  if (current.length === 0) return null;

  const eventsByDate = new Map<string, typeof dated>();
  for (const e of dated) {
    if (!e.eventDate) continue;
    const list = eventsByDate.get(e.eventDate) ?? [];
    list.push(e);
    eventsByDate.set(e.eventDate, list);
  }

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startWeekday = firstOfMonth.getDay(); // 0=Sun

  const cells: (number | null)[] = [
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
  // 選択が無ければ、今月以降で直近のイベントをいくつか見せる（「色々参加できる」感を
  // 一覧性で伝えるため、カレンダーに加えてリストも常設する）。
  const upcomingPreview = [...dated].sort((a, b) => (a.eventDate! < b.eventDate! ? -1 : 1)).slice(0, 4);

  return (
    <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        {/* 2027-01-01、「カレンダーのところも使うならイラスト」との指摘を受けて、
            絵文字📅から、サイト既存の手描き風イラストアイコンと同じ画風
            （白地・太い線画・背景のパステルオレンジの影）で新規生成した
            /assets/icon_calendar.pngに変更。既存セットにカレンダーの
            アイコンが無かったため今回新しく作成した。 */}
        {/* 2027-01-01、「参加できるイベント・セミナー、は、イベント・セミナーだけ
            でいい」との指摘を受けて、見出しを短縮。 */}
        <div className="answer-label" style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 5 }}>
          <Image src="/assets/icon_calendar.png" alt="" width={16} height={16} />
          イベント・セミナー
        </div>
        {/* 2026-12-08、イベント一覧ページ（/gakko?type=event）自体にもこのカレンダーを
            設置したため（「カレンダーのせたい、ここにも」）、そのページ上では
            自分自身へのリンクになってしまう「すべて見る」を隠せるようにした。
            TOPページ（app/HomeClient.tsx、PcSidebar.tsx）側は従来通り表示。 */}
        {!hideViewAllLink && (
          // 2027-01-01、「カレンダーの『すべて見る」が目立ちにくい」「投稿する
          // ボタンより『すべて見る」の方目立たせていいかも」との指摘を受けて、
          // 地味なテキストリンクから、背景色付きの小さなピル型バッジに変更した。
          <Link
            href="/gakko?type=event"
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: 'var(--orange-text)',
              background: 'var(--orange-bg)',
              padding: '4px 10px',
              borderRadius: 999,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            すべて見る ›
          </Link>
        )}
      </div>
      <div className="muted" style={{ fontSize: 12 }}>
        保護者向けの座談会・相談会から、専門職・支援者向けの研修まで。今{current.length}件、参加を受け付けています。
      </div>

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
          {cells.map((d, i) => {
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
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
        {(selectedDate ? selectedEvents : upcomingPreview).length === 0 ? (
          <div className="muted" style={{ fontSize: 12 }}>
            {selectedDate ? 'この日のイベントはありません。' : 'この先のイベントは現在ありません。'}
          </div>
        ) : (
          <>
            <div className="muted" style={{ fontSize: 11 }}>
              {selectedDate ? `${selectedDate}のイベント` : '直近のイベント（いろいろ参加できます）'}
            </div>
            {/* 2026-12-08、以前は一覧ページ（/gakko?type=event）へのリンクだったが、
                個別詳細ページ（/gakko/event/[id]）新設にあわせて内部リンクを修正
                （EventExplorer.tsxのカード側は既に修正済みだった）。イベント一覧
                ページ自体にこのカレンダーを置くようになったことで、自分自身への
                リンクという不自然さも合わせて解消される。 */}
            {(selectedDate ? selectedEvents : upcomingPreview).map((e) => (
              <Link
                key={e.id}
                href={`/gakko/event/${e.id}`}
                style={{
                  display: 'block',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '8px 10px',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: e.target === 'professional' ? 'var(--slate-bg)' : 'var(--teal-bg)',
                      color: e.target === 'professional' ? 'var(--slate-text)' : 'var(--teal-text)',
                    }}
                  >
                    {eventTargetLabel(e.target)}
                  </span>
                  <span className="muted" style={{ fontSize: 11 }}>{e.eventDateLabel}</span>
                </div>
                <div className="qtext" style={{ fontSize: 13, fontWeight: 700 }}>{e.title}</div>
              </Link>
            ))}
          </>
        )}

        {ondemand.length > 0 && (
          <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
            ほかに、オンデマンド配信でいつでも参加できる講座が{ondemand.length}件あります。
          </div>
        )}
      </div>

      {/* 2026-12-13、「トップにも出したいボタン」との指摘を受けて追加。このカレンダーは
          TOPページ（app/HomeClient.tsx）・PC版サイドバー（components/PcSidebar.tsx）・
          イベント一覧ページ（app/gakko/EventExplorer.tsx）の3箇所から呼ばれており、
          ここに置くことで前の2箇所にも自然に投稿ボタンが表示される。イベント一覧
          ページ側は既に専用の投稿ボタンを冒頭・末尾に置いているため、重複しないよう
          hideSubmitLinkで非表示にする。 */}
      {!hideSubmitLink && (
        <Link href="/gakko/event/submit" className="btn-secondary" style={{ textAlign: 'center', width: '100%' }}>
          イベント・セミナーを投稿する
        </Link>
      )}
    </div>
  );
}
