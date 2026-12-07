'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getUid } from '@/lib/uid';

type QuestionChoice = { value: string; label: string };
type Question = { slug: string; text: string; choices: QuestionChoice[] };

// TOPページ（ホーム）に出す「みんなのデータ」の誘導カード（2026-10-16追加）。
// 回答自体は会員登録なしでもできる（/ask同様、ブラウザ単位の匿名ID＝getUid()を使う）。
// 会員登録が必要なのは「本物の集計グラフを見る」ことだけなので、未ログインで答えた
// 後は、ぼかしのグラフ＋会員登録への誘導を出す（2026-10-16、「回答は会員じゃなくても
// できるが、閲覧は会員じゃないと見れない」設計への変更）。
// 未回答時の見た目は、汎用の.card/.chipではなく専用のtoday-teaser-*クラス
// （app/globals.css）で、ブランドカラーのグラデーションラインや丸みのある
// 専用ボタンを使った、このカードだけのデザインにしている（2026-10-16、
// 「もっとスタイリッシュに」との要望）。
//
// 2026-12-07、「ここのみんなのデータのお題、回答したら、まだ回答してないお題が
// でてくるようにしてみて」との要望を受けて、表示中の質問（最初は「今日の質問」）に
// 回答すると、質問バンク（lib/dailyQuestions.ts、全19問）のうちこのビューア
// （会員 or 匿名ID）がまだ回答していないものを/api/daily-question/historyから
// 取得し、1問ずつ続けて出すようにした。既に「今日の質問」に回答済みの状態で
// ページを開いた場合（ローテーションで前に出た質問と同じ日が来た場合など）も、
// 同様に未回答のお題があればそちらを表示する。すべて答え終えたら、従来通り
// /todayへの案内バナーに切り替わる。
export default function TodayQuestionTeaser() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  // 現在カードに表示している質問。最初は「今日の質問」、回答後はまだ回答して
  // いない別の質問に順次差し替わっていく。
  const [question, setQuestion] = useState<Question | null>(null);
  const [myAnswer, setMyAnswer] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // まだ回答していない質問のキュー。nullは「まだ取得していない」、空配列は
  // 「取得済みだが出し切った」を表す。一度取得したら、答えるたびにここから
  // 1件ずつ取り出して使い、再取得はしない。
  const [queue, setQueue] = useState<Question[] | null>(null);
  // キューを出し切った（＝未回答の質問がもう無い）ことを示すフラグ。
  const [exhausted, setExhausted] = useState(false);
  // 今表示している質問が「今日の質問」そのものか、回答後に続けて出した
  // 別のお題かを区別する表示用フラグ（ラベルの文言を変えるために使う）。
  const [isFollowUp, setIsFollowUp] = useState(false);

  useEffect(() => {
    fetch(`/api/daily-question?uid=${encodeURIComponent(getUid())}`)
      .then((r) => r.json())
      .then((d) => {
        setLoggedIn(!!d.loggedIn);
        setQuestion(d.question);
        setMyAnswer(d.myAnswer);
      })
      .catch(() => setLoggedIn(false));
  }, []);

  // 表示中の質問に回答済みになったタイミングで、まだキューを取得していなければ
  // 一度だけ/api/daily-question/historyを呼び、このビューアが未回答の質問一覧を
  // 作る（表示中の質問自体は除く）。
  useEffect(() => {
    if (!myAnswer || loggedIn === null || queue !== null) return;
    fetch(`/api/daily-question/history?uid=${encodeURIComponent(getUid())}`)
      .then((r) => r.json())
      .then((d) => {
        type HistoryQuestion = Question & { myAnswer: string | null };
        const all: HistoryQuestion[] = d.questions || [];
        const unanswered = all
          .filter((q) => !q.myAnswer && q.slug !== question?.slug)
          .map((q) => ({ slug: q.slug, text: q.text, choices: q.choices }));
        setQueue(unanswered);
      })
      .catch(() => setQueue([]));
    // questionは初回に固定したいためdepsに含めない（キュー取得は最初の1回だけでよい）。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myAnswer, loggedIn, queue]);

  // キューの用意ができ、かつ今の質問に回答済みになったら、少し間を置いて次の
  // 未回答質問に自動で切り替える。キューが空なら出し切ったものとして終了扱いにする。
  // 2026-12-07、一度「続けて出すのは1問だけ」に制限したが、「次々出てくるのは
  // 楽しいからそれは残していい」とのことで、連続して出す仕様自体は元に戻した。
  // 問題だったのは「結果がどこで見られるか分からない」点だったので、そちらは
  // 下の途中状態カードに/todayへのリンクを足すことで対応している。
  useEffect(() => {
    if (!myAnswer || queue === null || exhausted) return;
    const timer = setTimeout(() => {
      if (queue.length > 0) {
        const [next, ...rest] = queue;
        setQueue(rest);
        setQuestion(next);
        setMyAnswer(null);
        setIsFollowUp(true);
      } else {
        setExhausted(true);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [myAnswer, queue, exhausted]);

  async function answer(value: string) {
    if (submitting || myAnswer || !question) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/daily-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // slugを常に指定する（今日の質問以外に差し替わっている場合も、その質問に
        // 回答を記録するため）。
        body: JSON.stringify({ value, child_id: null, uid: getUid(), slug: question.slug }),
      });
      const data = await res.json();
      if (res.ok) {
        setMyAnswer(data.myAnswer);
      }
    } catch {
      // TOPの小さい誘導枠でのエラー表示は煩雑になるため、失敗時は黙って何もしない
      // （/todayに行けば改めて答えられる）。
    } finally {
      setSubmitting(false);
    }
  }

  if (!question || loggedIn === null) return null;

  const questionLabel = question.text.length > 30 ? `${question.text.slice(0, 30)}…` : question.text;
  // 2問目以降は「きょうの質問」ではなく「もうひとつ質問」と表示し、今日の
  // 本来の質問ではない続けて出しているお題だと分かるようにする。
  const labelText = isFollowUp ? 'もうひとつ質問' : 'きょうの質問';

  // まだ回答していない場合（未ログイン・ログイン済みどちらも）、その場で選べる
  // 専用デザインのボタンを見せる。未ログインでも実際にその場で回答できる
  // （会員登録不要）。グラフや説明文は置かず、質問文とボタンだけで「回答の
  // しやすさ」を最優先にする（2026-10-16、.cardと.chipの流用から、専用の
  // today-teaser-*デザインに変更）。
  if (!myAnswer) {
    return (
      <div className="today-teaser">
        <div className="today-teaser-label">
          <Image src="/assets/icon_comment.png" alt="" width={11} height={11} />
          {labelText}
        </div>
        <div className="today-teaser-q">{questionLabel}</div>
        <div className="today-teaser-options">
          {question.choices.map((c) => (
            <button
              key={c.value}
              type="button"
              className="today-teaser-option"
              disabled={submitting}
              onClick={() => answer(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 回答済みだが、まだ回答していない次のお題への切り替えを待っている間（最長
  // 900ms）は、選んだことが伝わる短い案内をこのカードのまま表示する。
  // 2026-12-07、「次々でてくるけど、結果どこで見るの？ってなってる」との指摘を
  // 受けて修正。以前はここに/todayへのリンクが無く、全19問を答え終えるまで
  // 集計結果を見る導線が無かった（/todayには今答えた分も含め、これまで回答した
  // 全質問の集計が「過去の質問」セクションに出るため、1問答えるたびに見に
  // 行けるはずだった）。今回、この途中状態のカードにも/todayへのリンクを
  // 常に出すようにした。
  if (!exhausted) {
    return (
      <div className="today-teaser">
        <div className="today-teaser-label">
          <Image src="/assets/icon_comment.png" alt="" width={11} height={11} />
          {labelText}
        </div>
        <div className="today-teaser-q">{questionLabel}</div>
        <div className="muted" style={{ fontSize: 12 }}>
          回答ありがとうございます。次のお題を表示します…{' '}
          <Link href="/today" style={{ textDecoration: 'underline' }}>
            結果を見る →
          </Link>
        </div>
      </div>
    );
  }

  // 未回答のお題を出し切った場合は、従来通り横1行のコンパクトなバナーで/todayへ
  // 誘導する。会員なら本物の集計グラフへ、未ログインならぼかしグラフ＋会員登録
  // への誘導へ（/today側で分岐）。
  return (
    <Link href="/today" className="expertbanner expertbanner-today">
      <Image src="/assets/icon_comment.png" alt="" className="expertbanner-icon" width={22} height={22} />
      <div className="expertbanner-body">
        <div className="expertbanner-title">{questionLabel}</div>
        <div className="expertbanner-desc">{loggedIn ? '回答済み・みんなの集計を見る' : '回答ありがとうございます'}</div>
      </div>
      {/* 実際の集計ではなく、横1行の高さに収まるミニ棒グラフの見本（ぼかし）。
          会員は/todayで本物のグラフが見られる。未ログインは/todayでも引き続き
          ぼかし見本＋会員登録への誘導が出る。 */}
      <div className="expertbanner-today-graph" aria-hidden="true">
        <span style={{ height: '45%' }} />
        <span style={{ height: '85%', background: 'var(--main)' }} />
        <span style={{ height: '60%' }} />
      </div>
      <span className="expertbanner-cta">›</span>
    </Link>
  );
}
