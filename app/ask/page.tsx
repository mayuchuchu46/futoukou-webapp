'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import PcSidebar from '@/components/PcSidebar';
import { CATS, Category, CATEGORY_EXAMPLES } from '@/lib/categories';
import { GRADE_OPTIONS, GENDER_OPTIONS, Child } from '@/lib/types';
import { getUid, hasAgreedTerms, setAgreedTerms, getAskDraft, setAskDraft, clearAskDraft } from '@/lib/uid';
import { trackEvent } from '@/lib/gtag';

const CATEGORY_KEYS = Object.keys(CATS) as Category[];

// カテゴリごとの入力例（CATEGORY_EXAMPLES）は、自動投稿機能と共有するため
// lib/categories.tsに移動した（2026-10-14）。以前は全カテゴリ共通で1つの例文
// （身体的要因向け）しか出ていなかったため、カテゴリと合わない例文が
// 「何を書けばいいか分からない」の原因になっていた。カテゴリ選択に応じて
// 切り替える（2026-10-12、新規ユーザーの離脱対策として追加）。
const DEFAULT_PLACEHOLDER = CATEGORY_EXAMPLES.body;

// 相談送信（AI回答生成）のタイムアウト。画面上は「通常20〜30秒ほど」と案内しているため、
// それより十分長い時間を確保しつつ、ハングしたままボタンが永久に押せなくなる事態を防ぐ
// （2026-10-18、「たまにボタンが押せなくなる。戻ってくると直る」との報告を受けて追加）。
const ASK_TIMEOUT_MS = 55000;

// useSearchParams()はレンダリング時点でしか値が確定しないため、
// プリレンダーをブロックしないようにSuspenseで囲む。
// ただし、以前はHeader・PcSidebar・BottomNav（ページ全体の外枠）までこのSuspenseの
// 内側に含めてしまっていたため、再サスペンド時にfallback（何も表示しない）へ
// 一瞬切り替わると、ヘッダーごと画面から消える現象が起きていた（2026-10-18、
// トップページで起きていたのと同じ原因。「別ページに移動するとヘッダーが消える」
// との報告を受けて、ここも外枠をSuspenseの外に出し、影響範囲を本文だけに絞った）。
export default function AskPage() {
  return (
    <div className="app-shell">
      <Header supervised={false} />
      <div className="main page-with-sidebar">
        <Suspense fallback={null}>
          <AskPageContent />
        </Suspense>
        <PcSidebar />
      </div>
      <BottomNav />
    </div>
  );
}

function AskPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // 伴走ノート（/notebook）の子ども切り替えや、お子さんのプロフィール画面から
  // 「この子について相談する」で来た場合に、あらかじめ選択済みにする（2026-10-16追加）。
  const childIdParam = searchParams.get('child');
  // 学校紹介ページ（/gakko/school/[no]）の「相談する」ボタンから来た場合に、
  // 学校名を相談文にあらかじめ入れておく（2026-10-18、「相談するに遷移したら
  // 学校名のテキスト入ってる状態が良くない？」との指摘を受けて追加）。
  // 下書き（getAskDraft）に既に文章がある場合は上書きしない。
  const prefillParam = searchParams.get('prefill');
  // AskSimilarBlock（相談詳細ページの「自分の状況で相談してみる」）から来た場合の、
  // 元の相談の質問文（2026-12-04追加）。以前はprefillと同じ仕組みでtextareaに
  // そのまま流し込んでいたが、「自分の状況で、と言いつつ他人の質問文が最初から
  // 入っている」のが分かりにくい（送信ボタンを押すたびに誰かのために書いたはずの
  // 内容を上書きしている感覚になる、本当は自分では何も書いていないのにそのまま
  // 送られてしまうリスクもある）との報告を受けて、textareaには入れず「参考」として
  // 欄外に表示するだけにした。
  const refQuestionParam = searchParams.get('refQuestion');
  // 「うちの子に合うか確かめる」等のボタンから来た場合の目印（2026-10-28追加）。
  // 以前はprefillのテキスト自体に「子どもの特徴：（性格・好き嫌い・困りごとなど、
  // 思いつくまま書いてください）」という案内文を混ぜ込んでいたが、これだと編集可能な
  // 本文の一部になってしまい、「そのまま（案内文のまま）投稿されてしまう」「書く人も
  // わざわざ案内文を消してから書く手間がかかる」という指摘を受けた。案内はプレース
  // ホルダーのような、本文に含まれない形で見せたいが、通常のtextareaのplaceholderは
  // 値が空の時しか出せない（intro文自体はprefillしたいため、textareaは空にならない）。
  // そこでintro文だけをprefillし、案内文は本文の外（textareaの下）に別途表示する方式に
  // 変更し、このフラグで案内文の表示要否を判定する。
  const childHintParam = searchParams.get('childHint') === '1';
  // 伴走ノート（/notebook）の「専門家・経験者にも回答してもらって相談する」ボタン等から
  // 来た場合に、下の「専門家・経験者にも回答してもらう」チェックを最初からON にする
  // （2026-11-03追加、「伴走ノートを読んで専門家や経験者への相談への誘導ができると
  // いいかも」との指摘を受けて、ノート側から押しやすくするために追加）。
  const expertParam = searchParams.get('expert') === '1';
  // 以前はCATEGORY_KEYS[0]（＝オブジェクトの先頭に書かれているだけの「身体的要因」）が
  // 何もしなくても選択済みになっていた。意図した選択ではないのに、選ばずに送信すると
  // 違うカテゴリで投稿・回答生成されてしまうため、未選択（''）を初期値にし、
  // 選ぶまで送信できないようにした（2026-10-12）。
  const [category, setCategory] = useState<Category | ''>('');
  const [text, setText] = useState('');
  const [grade, setGrade] = useState('');
  const [gender, setGender] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [expertAvailable, setExpertAvailable] = useState(false);
  // 「専門家・経験者からの回答もほしい」チェックボックス（2026-11-01追加）。
  // 以前は専門家への質問を別の相談として送る専用の「専門家に相談する」ボタンが
  // あったが、「専門家が答えたい質問に勝手に答えてくる仕組みにしたい。質問者は
  // 専門家からの回答してほしいボタンを押しておく」との方針を受けて、通常の相談
  // 送信時にチェックするだけの単一フローに統合した。
  const [wantExpertAnswer, setWantExpertAnswer] = useState(() => searchParams.get('expert') === '1');
  const [draftLoaded, setDraftLoaded] = useState(false);
  // 子どもプロフィール機能（2026-10-16追加）。ログインしていない、またはお子さんの
  // プロフィールを1人も登録していない会員には今まで通り何も表示されない
  // （childrenListが空配列のまま）。
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [childParamApplied, setChildParamApplied] = useState(false);
  // テーマ選択の手間を省くため、相談文の入力に合わせてAIが自動でテーマを判定する
  // （2026-10-13追加）。一度でも自分でテーマを選び直した場合は、それ以降は自動判定で
  // 上書きしない。非同期処理の完了を待つ間に手動で選び直される可能性があるため、
  // 判定中かどうかに関わらず常に最新の値を読めるようref（コールバック内から参照しても
  // 古い値を見てしまわない）で管理する。
  const categoryTouchedRef = useRef(false);
  const [classifying, setClassifying] = useState(false);
  // 今回表示に使ったprefillの値（無ければundefined）。下書き保存時に一緒に
  // 保存しておき、次回「draft.text === draft.prefillText」かどうかで、
  // 「ボタンから入れただけでまだ手を加えていない状態」か「ユーザーが実際に書いた
  // 下書き」かを区別する（2026-10-18追加、下のeffect内コメント参照）。
  const prefillTextRef = useRef<string | undefined>(undefined);
  // 直近に適用したprefillParamの値（まだ何も適用していない最初のレンダリングでの値で
  // 初期化する。useRefの初期値はマウント時の1回しか使われないため、これだけで
  // 「初回マウント時のprefillParam」を安全に固定できる）。
  const lastSeenPrefillRef = useRef<string | null>(prefillParam);

  // 離脱してタブを閉じても、書いた内容が消えないようにする下書き保存。
  // マウント時に一度だけ復元し（draftLoadedが立つまでは保存側のeffectを動かさない
  // ことで、復元前の空の状態で上書きしてしまうのを防ぐ）、以後は入力内容の変化に
  // 合わせて自動保存する（2026-10-12、新規ユーザーの離脱対策として追加）。
  useEffect(() => {
    const draft = getAskDraft();
    if (draft) {
      // 復元した下書きに既にテーマがあれば、それは過去に選ばれた（または自動判定済みの）
      // ものなので、再入力のたびに自動判定で上書きしないよう「選択済み」扱いにする。
      if (draft.category) {
        setCategory(draft.category as Category);
        categoryTouchedRef.current = true;
      }
      setGrade(draft.grade || '');
      setGender(draft.gender || '');
      if (draft.child_id) setSelectedChildId(draft.child_id);
      // 「全部リリーベールのテキスト入ってる」との報告を受けて修正（2026-10-18）。
      // 以前はdraft.textが空でない限りprefillParamを無視していたため、一度どこかの
      // 学校のprefillで下書きが保存されると、別の学校のボタンを押しても古い学校名の
      // ままになってしまっていた。「下書きが無い」か「前回もprefillのまま手を加えて
      // いない」場合は、新しいprefillParamを優先する。ユーザーが実際に書いた下書きは
      // （prefillTextと異なる＝手を加えた状態として）引き続き保護する。
      //
      // 2026-10-26、上記の修正後も「リリーベール小学校（リリーガーデン）について
      // 相談したいです。」が出続けるとの報告を受けて実機で再現・調査したところ、
      // prefillTextを記録する仕組み自体を追加した2026-10-18より前に保存された
      // 下書き（この端末に残っていた古いデータ）はprefillTextフィールドが無く、
      // draft.text === draft.prefillText（undefined）が常にfalseになるため、
      // 本当は「一度も手を加えていないprefillの残骸」であっても「ユーザーが実際に
      // 書いた下書き」として永久に保護されてしまっていた（本来のバグ原因はここで、
      // 2026-10-22の修正はこのケースをカバーしていなかった）。prefillTextが無い
      // 古い形式の下書きは、当時の全ページ共通のprefill文言（「○○について相談
      // したいです。」、1行・短文）と一致する場合に限り、同じく「手を加えていない
      // prefillの残骸」として扱う。実際に長文で書かれた本物の下書きまで誤って
      // 消してしまわないよう、条件はできるだけ絞っている。
      const LEGACY_PREFILL_PATTERN = /^[^\n]{1,60}について相談したいです。$/;
      const draftIsUntouchedPrefill =
        !!draft.text &&
        (draft.text === draft.prefillText || (draft.prefillText === undefined && LEGACY_PREFILL_PATTERN.test(draft.text)));
      if (prefillParam && (!draft.text || draftIsUntouchedPrefill)) {
        setText(prefillParam);
        prefillTextRef.current = prefillParam;
      } else if (!prefillParam && draftIsUntouchedPrefill) {
        // 学校紹介ページ等のprefillを一度も手を加えずに離脱した場合、その下書きは
        // 「ユーザーが書いた内容」ではないため、普通に（prefillなしで）/askに来た
        // 時にまで復元してしまうと、ボトムナビの「相談する」を押すたびに前回見た
        // 学校名が入ったままになってしまう（2026-10-22、「普通に相談するボタン押すと
        // これ出る」との報告を受けて修正）。この場合は空欄から始める。
        setText('');
        prefillTextRef.current = undefined;
      } else {
        setText(draft.text || '');
        prefillTextRef.current = draft.prefillText;
      }
    } else if (prefillParam) {
      setText(prefillParam);
      prefillTextRef.current = prefillParam;
    }
    setDraftLoaded(true);
  }, []);

  // 上のeffectは「マウント時に1回だけ」しか実行されない。しかし、ある学校の紹介
  // ページから「相談する」で/askに来たあと、別の学校の紹介ページに移動してまた
  // 「相談する」を押した場合、Next.jsのルーターキャッシュにより/askページの
  // コンポーネント自体は再マウントされず、useSearchParams()から読んだprefillParamの
  // 値だけが新しくなる（prefillParam自体は再計算されるため、このeffectの依存配列には
  // 載せられる）。そのため、prefillParamの値が変わるたびに動く別のeffectを用意し、
  // 「前回のprefillのまま手を加えていない」場合にだけ新しいprefillで上書きする
  // （2026-10-21、「東京みらい中学校のページから相談するを押したら、別の学校（リリー
  // ベール小学校）のテキストが出てきた」との報告を受けて追加。他の学校・フリースクール
  // でも同様に起きるとのこと）。
  //
  // 同じ理由で、「学校ページ→相談する」の後にボトムナビの「相談する」（prefillなし）を
  // 押した場合も、/askページ自体は再マウントされずprefillParamだけがnullに変わる。
  // 上のマウント時だけのeffect（prefillParamが無い場合に未入力の下書きを空へ戻す処理）が
  // この遷移では動かないため、ここでも同じ判定を行う（2026-10-26、「リリーベール小学校
  // について相談したいです。がまだ出てくる」との報告を受けて追加。前回の修正
  // （2026-10-22）はマウント時のケースしか直していなかった）。
  useEffect(() => {
    if (!draftLoaded) return;
    if (!prefillParam) {
      if (lastSeenPrefillRef.current && text === prefillTextRef.current) {
        setText('');
        prefillTextRef.current = undefined;
      }
      lastSeenPrefillRef.current = null;
      return;
    }
    if (lastSeenPrefillRef.current === prefillParam) return;
    if (!text || text === prefillTextRef.current) {
      setText(prefillParam);
      prefillTextRef.current = prefillParam;
    }
    lastSeenPrefillRef.current = prefillParam;
  }, [draftLoaded, prefillParam]);

  useEffect(() => {
    if (!draftLoaded) return;
    setAskDraft({ category, text, grade, gender, child_id: selectedChildId || undefined, prefillText: prefillTextRef.current });
  }, [draftLoaded, category, text, grade, gender, selectedChildId]);

  // 相談文の入力が一区切りついたタイミング（1.2秒操作がない）で、AIにテーマを
  // 判定してもらい、自動で選んでおく。手動で選び直された後は呼ばない。
  useEffect(() => {
    if (!draftLoaded || categoryTouchedRef.current) return;
    if (text.trim().length < 10) return;
    const timer = setTimeout(async () => {
      setClassifying(true);
      try {
        const res = await fetch('/api/classify-category', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: text.trim(), author_id: getUid() }),
        });
        const data = await res.json();
        // 応答が返ってくるまでの間に手動で選び直された場合は、上書きしない
        // （refなので、このコールバックの中でも常に最新の値を見られる）。
        if (res.ok && data.category && !categoryTouchedRef.current) {
          setCategory(data.category as Category);
        }
      } catch {
        // 自動判定に失敗しても、下の選択欄から手動で選べるので致命的ではない。
      } finally {
        setClassifying(false);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [text, draftLoaded]);

  // 学校ページのprefillと同じ理由（上のuseEffectのコメント参照）で、Next.jsのルーター
  // キャッシュによりページ自体が再マウントされずexpertParamだけが変わるケースにも
  // 対応する（2026-11-03追加）。一度ONにした後に自分でOFFへ戻した場合まで強制的に
  // 再ONにしてしまわないよう、trueになる方向にだけ反映する。
  useEffect(() => {
    if (expertParam) setWantExpertAnswer(true);
  }, [expertParam]);

  useEffect(() => {
    fetch('/api/experts/available')
      .then((r) => r.json())
      .then((d) => setExpertAvailable(!!d.available))
      .catch(() => setExpertAvailable(false));
    // 専門家への質問が恒久的に無料になった（2026-11-01）ため、以前ここにあった
    // /api/me経由の会員状態・無料枠・チケット残数・価格の取得は不要になった。
    // 子どもプロフィール（2026-10-16追加）。ログインしていない場合はAPI側が
    // {children: []}を返すだけで、他の表示には影響しない。
    fetch('/api/children')
      .then((r) => r.json())
      .then((d) => setChildrenList(d.children || []))
      .catch(() => setChildrenList([]));
  }, []);

  // ?child=IDで来た場合、下書き復元で既に選ばれていなければ、一覧取得後に反映する
  // （一覧が空のうちに即座に当ててしまうと、実在しないIDでも選択扱いになってしまうため、
  // 実際にそのIDの子どもが一覧にあることを確認してから選ぶ）。
  useEffect(() => {
    if (!draftLoaded || childParamApplied) return;
    if (!childIdParam) {
      setChildParamApplied(true);
      return;
    }
    if (!selectedChildId && childrenList.some((c) => c.id === childIdParam)) {
      setSelectedChildId(childIdParam);
    }
    if (childrenList.length > 0) setChildParamApplied(true);
  }, [draftLoaded, childParamApplied, childIdParam, childrenList, selectedChildId]);

  // 以前は相談を書き始める前に「ご利用前の確認」という独立した画面を必ず一度表示し、
  // 「同意して相談をはじめる」を押すまで入力欄自体を出さない作りだった。この画面が
  // 離脱の原因になっているとの判断で廃止し（2026-10-26）、免責文は下の送信ボタン
  // 付近に表示するだけにした。一方、利用規約・プライバシーポリシーへの同意を取得
  // した記録（consentsテーブル、/api/consent）自体は残す方針のため、「実際に送信した
  // 時点で同意したとみなす」（/account/registerの「ご登録により…同意したものと
  // みなします」と同じ考え方）形に変え、まだ記録していなければ送信のたびに記録する。
  function ensureConsentRecorded() {
    if (hasAgreedTerms()) return;
    setAgreedTerms();
    fetch('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author_id: getUid() }),
    }).catch(() => {});
  }

  // テーマは「毎回AIが勝手に選ぶ」ものにしたいとの要望を受けて追加（2026-10-28）。
  // 以前は、入力が落ち着いてから1.2秒後に自動判定するuseEffect頼みだったため、
  // 相談文を書き終えてすぐ送信ボタンを押すと判定が間に合わず、category===''のまま
  // 送信ボタンがdisabledになり、結局ユーザー自身がテーマを手動選択する必要があった
  // （「毎回勝手に選んでほしい」＝手動選択を要求したくない、という趣旨）。
  // 送信時点でまだテーマが決まっていなければ、ここで直接判定APIを呼んで確定させる。
  // 判定自体に失敗した場合（レート制限・AI側エラー等）も、相談の送信自体は止めたくない
  // ため、「その他」にフォールバックする。
  async function resolveCategory(): Promise<Category> {
    if (category) return category;
    try {
      const res = await fetch('/api/classify-category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), author_id: getUid() }),
      });
      const data = await res.json();
      if (res.ok && data.category) {
        setCategory(data.category as Category);
        return data.category as Category;
      }
    } catch {
      // 失敗時は下のフォールバックへ。
    }
    setCategory('other');
    return 'other';
  }

  async function submit() {
    if (!text.trim()) return;
    ensureConsentRecorded();
    setSubmitting(true);
    setError('');
    const resolvedCategory = await resolveCategory();
    // AIの回答生成が通常より時間がかかった場合（AI側の混雑・サーバー関数のタイムアウト等）に、
    // fetchがエラーにも成功にもならずハングし続け、送信ボタンがグレーアウトしたまま
    // 押せなくなる不具合への対応（2026-10-18、「たまに押せなくなる。戻ってくると
    // 押せた」との報告を受けて追加）。ページを離れて戻ってくると直るのは、
    // コンポーネントが再マウントされてsubmittingが初期値に戻るため。
    // 一定時間で明示的にリクエストを中断し、必ずエラー状態に戻してボタンを再度押せるようにする。
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ASK_TIMEOUT_MS);
    try {
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: resolvedCategory,
          text,
          author_id: getUid(),
          grade: grade || null,
          gender: gender || null,
          child_id: selectedChildId || null,
          // 「専門家・経験者からの回答もほしい」チェック（2026-11-01追加）。
          want_expert: wantExpertAnswer,
        }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '失敗しました');
      // GA4の拡張計測機能（form_submit）は実際の<form>要素のsubmitイベントでしか
      // 発火しないため、<form>を使わずfetchで送信しているこの画面の相談投稿は
      // 自動計測の対象外になっている。相談送信というもっとも重要なコンバージョンが
      // GA4上で一切計測できていなかったため、送信成功のタイミングで明示的に
      // カスタムイベントを送る（2026-11-06追加）。相談本文はGA4に送らない
      // （個人情報を含みうるため、またGA4のイベントパラメータに適さないため）。
      trackEvent('ask_submit', {
        category: resolvedCategory,
        want_expert: wantExpertAnswer,
      });
      clearAskDraft();
      // 「もう一度相談する」で/askに戻ってきたとき、Next.jsのルーターキャッシュにより
      // このページのコンポーネント自体が再マウントされず（マウント時のuseEffectが
      // 再実行されず）、入力欄のReact state（text等）がそのまま残ってしまうことがある。
      // localStorageの下書きを消すだけでは不十分なため、ここでstateも明示的に空にする
      // （2026-10-16、「前回入れたテキストがそのまま入ってる」との指摘を受けて）。
      setText('');
      setCategory('');
      setGrade('');
      setGender('');
      categoryTouchedRef.current = false;
      router.push(`/result/${data.consultation.id}`);
    } catch (e: unknown) {
      setError(
        e instanceof Error && e.name === 'AbortError'
          ? '回答の生成に時間がかかりすぎたため中断しました。お手数ですが、もう一度お試しください。'
          : e instanceof Error
          ? e.message
          : 'エラーが発生しました'
      );
    } finally {
      clearTimeout(timeoutId);
      // setSubmitting(false)をcatchではなくfinallyに移動（2026-10-22）。
      // 以前はcatchにしか書いていなかったため、router.push()後に何らかの例外が
      // 起きるなど想定外のパスを通った場合にfinallyしか実行されず、
      // submittingがtrueのまま固まる（ボタンが永久に押せない）症状の原因になっていた。
      setSubmitting(false);
    }
  }


  return (
        <div className="page-main">
        <h1 className="pagetitle">相談する</h1>
        {/* 「書く前にどんな回答が返ってくるか見せる」ための「こんな回答が届きます
            （みんなの相談を見る）」リンクは、2026-11-07に「いらないかも」との指摘を
            受けて削除。下のkotobaバナーがこのページの実例代わりの入口を兼ねている
            ため、削っても導線としての役割が失われないと判断した。 */}
        {/* 登録不要・匿名で相談できることを、書き始める前に安心材料として一文に
            含めて伝える（2026-10-13、独立した行だと座りが悪かったため統合した）。 */}
        <div className="muted" style={{ marginBottom: 6 }}>
          状況をくわしく教えてください（登録不要・匿名のまま相談できます）
        </div>
        {/* 「公開されます」の注意書きは、以前は入力欄の後ろにあり、書き終えてから
            初めて気づく流れになっていた（個人情報を書いてしまってからでは遅い）。
            書き始める前に目に入るよう入力欄の上に移動し、見た目も他の案内文と
            同じ薄い緑から、注意を引くオレンジ系＋アイコン付きに強化した
            （2026-10-12、「もっと目立たせた方がいい？」との指摘を受けて）。 */}
        <div className="privacy-notice">
          <span className="privacy-notice-icon">⚠️</span>
          <span>
            入力いただいた内容はそのまま「みんなの相談」に公開されます。お名前・住所・学校名など個人を特定できる情報は書かないでください。
          </span>
        </div>
        {/* 状況を書くほどの余裕がなく、子供が言った一言だけをまず知りたい人向けの入口
            （2026-11-07追加、「子供の言葉、ほんとはこう」からこのページへの誘導と対になる
            導線として、こちら側にも設置）。当初は下線付きの地味なテキストリンクのみ
            だったが、「相談するページからも気軽にこの流れいけるといいけど」との指摘を
            受けて、TOPのkotobaバナーと揃えた軽量なカード型バナーに変更し、目に留まり
            やすくした（ただし/askの入力フォームに主役を譲る形で、TOP版よりさらに
            コンパクトな1行サイズに抑えている）。同日、機能名「子どもの本音翻訳」の
            導入に合わせてリンク文言もそれに差し替えた。さらに「もっと目立つように」
            との指摘を受け、名称が長い文中に埋もれていたのを改め、TOPバナーと同じ
            塗りつぶしバッジで名称だけ独立させ、その下に説明文を添える2行構成にした。 */}
        <Link
          href="/kotoba"
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 10,
            padding: '8px 12px',
            border: '1.5px solid var(--main)',
            background: 'var(--sub)',
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <span style={{ flex: '0 0 auto', fontSize: 16, lineHeight: 1 }}>💬</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: 'inline-block',
                fontWeight: 800,
                fontSize: 13,
                color: '#fff',
                background: 'var(--main)',
                padding: '1px 8px',
                borderRadius: 6,
                letterSpacing: '0.02em',
              }}
            >
              子どもの本音翻訳
            </span>
            <span style={{ display: 'block', fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>
              状況を書くのが大変な方へ：子供の一言だけで気持ちを読みます
            </span>
          </span>
          <span style={{ flex: '0 0 auto', color: 'var(--main)', fontWeight: 700 }}>›</span>
        </Link>
        {refQuestionParam && (
          <div
            className="muted"
            style={{
              fontSize: 12,
              background: 'var(--sub)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: '8px 10px',
              marginBottom: 6,
              whiteSpace: 'pre-wrap',
            }}
          >
            参考：似たお悩みの相談文
            <br />
            「{refQuestionParam}」
          </div>
        )}
        <textarea
          className="input"
          rows={8}
          placeholder={category ? CATEGORY_EXAMPLES[category] : DEFAULT_PLACEHOLDER}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {/* 「うちの子に合うか確かめる」等のボタンから来た場合の案内（上のchildHintParamの
            コメント参照）。本文の外に出したことで、何も書かずに送信してもこの文言が
            投稿内容に混ざらない。 */}
        {childHintParam && (
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
            お子さんの性格・好き嫌い・困りごとなど、特徴を書き足すとより具体的な回答になります。
          </div>
        )}

        {/* 入力欄のすぐ下に送信ボタンを複製（2026-11-30追加、「相談する、のところで、
            かいたあとに緑のボタン押したいのにいつもこん感じでどのこー？ってなる」との
            指摘を受けて）。本来の送信ボタンは入力欄のあと、お子さんの選択・テーマ・
            学年・性別・免責文・専門家チェックを挟んでかなり下にあり、キーボードを
            開いたまま書き終えた直後は画面外で見つけにくかった。テーマ・学年・性別・
            専門家への追加回答リクエストはすべて任意（テーマは空のまま送信すれば
            resolveCategory()がAIで自動判定、他も未選択のままで送信できる）ため、
            「書いたらすぐ送れる」動線として入力欄の直後にも同じ送信処理
            （onClick={submit}）を呼ぶボタンを置く。何も書いていない間は表示せず
            （textareaのplaceholderと紛れないように）、文字が入った時点で現れる。
            下の本来のボタンは、お子さん選択・テーマ変更・学年・性別・専門家への
            追加回答リクエストまで入力してから送りたい人のために残してある。 */}
        {text.trim() && (
          <button
            className="btn-primary"
            disabled={submitting}
            onClick={submit}
            style={{ marginTop: 10 }}
          >
            {submitting ? 'どうする先生が考えています…' : 'この内容で相談する →'}
          </button>
        )}

        {/* 子どもプロフィール（2026-10-16追加）。お子さんのプロフィールを1人も登録していない
            会員・未ログインの人には表示されず、今まで通りの画面のまま（childrenListが
            空配列）。2人以上いる場合に「どの子のことか」を選べるようにし、選んだ内容は
            伴走ノート側の同じ子のノートに積み上がる。 */}
        {childrenList.length > 0 && (
          <>
            <div className="muted" style={{ margin: '14px 0 2px' }}>どのお子さんのことですか？</div>
            {/* 「ここも名前は公開されないことを書いておきたい」との要望を受けて追加
                （2026-10-16）。/account/childrenの説明と同じ文言。 */}
            <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>
              お子さんの名前は、ここ（ご自身の画面）にのみ表示され、「みんなの相談」など公開ページには表示されません。
            </div>
            <div className="chip-row chip-row-wrap">
              {childrenList.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`chip chip-tag${selectedChildId === c.id ? ' active' : ''}`}
                  onClick={() => setSelectedChildId(selectedChildId === c.id ? '' : c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </>
        )}

        {/* テーマは、以前は書く前に手動で選んでもらっていたが、相談文を書き終えた
            タイミングでAIが自動判定して選んでおく方式に変更（2026-10-13、
            「選ぶ手間を省きたい」との要望を受けて）。判定結果はガイドラインの
            dos/dontsの選択に関わる重要な項目のため、間違っていたら選び直せるよう
            選択欄自体は残している。 */}
        <div className="muted" style={{ margin: '14px 0 6px' }}>
          テーマ
          {classifying
            ? '（AIが判定中…）'
            : category
            ? '（AIが自動で選びました。違う場合はこちらで選び直してください）'
            : '（相談文を入力すると自動で選ばれます。先に選んでもかまいません）'}
        </div>
        <select
          className="input"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as Category);
            categoryTouchedRef.current = true;
          }}
        >
          <option value="" disabled>選択してください</option>
          {CATEGORY_KEYS.map((key) => (
            <option key={key} value={key}>{CATS[key].label}</option>
          ))}
        </select>

        <div className="muted" style={{ margin: '14px 0 6px' }}>お子さんの学年（任意）</div>
        <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">選択しない</option>
          {GRADE_OPTIONS.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <div className="muted" style={{ margin: '14px 0 6px' }}>性別（任意）</div>
        <div className="genderrow">
          {GENDER_OPTIONS.map((g) => (
            <button
              key={g}
              type="button"
              className={`genderbtn ${gender === g ? 'selected' : ''}`}
              onClick={() => setGender(g)}
            >
              {g}
            </button>
          ))}
        </div>

        {error && <div style={{ color: '#C0392B', fontSize: 13 }}>{error}</div>}

        {/* 以前はここに来る前に「ご利用前の確認」という別画面を必ず表示し、同意しないと
            入力欄自体を出さない作りだったが、離脱の原因になるとの判断で廃止した
            （2026-10-26）。免責文はここに縮小して残し、同意の記録（consentsテーブル）は
            実際に送信した時点でensureConsentRecorded()が取るようにした
            （/account/registerの「ご登録により…同意したものとみなします」と同じ考え方）。 */}
        <div className="muted" style={{ fontSize: 12 }}>
          回答はAIによる一般的な情報提供で、医療的・心理的な診断ではありません。重大な判断の際は専門機関にご相談ください。送信により
          <a href="/terms" style={{ color: 'var(--main)', textDecoration: 'underline' }}>利用規約</a>
          ・
          <a href="/privacy" style={{ color: 'var(--main)', textDecoration: 'underline' }}>プライバシーポリシー</a>
          に同意したものとみなします（
          <a href="/support" style={{ color: 'var(--main)', textDecoration: 'underline' }}>相談窓口の一覧</a>
          ）。
        </div>

        {/* 「専門家からの回答もほしい」チェック（2026-11-01追加）。以前は「専門家に
            相談する」という別の送信ボタンを分けていたが、「専門家が答えたい質問に
            勝手に答えてくる仕組みにしたい。質問者は専門家からの回答してほしいボタンを
            押しておく」との方針を受けて、質問を送るときにチェックするだけの単一の
            フローに統合した。チェックしても、AIの回答はこれまでどおりすぐに届く。
            登録している専門家・経験者がこの質問を見て、任意のタイミングで
            追加で回答してくれる（本人確認済みがまだ誰もいない間はチェック自体を
            出さない）。 */}
        {expertAvailable && (
          <label className="card" style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={wantExpertAnswer}
              onChange={(e) => setWantExpertAnswer(e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span>
              <span style={{ fontWeight: 700 }}>専門家・経験者にも回答をリクエストする（無料）</span>
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                登録している専門家・経験者がこの質問を見て、テキストで回答を追加してくれることがあります。回答を読むには会員登録が必要です。
              </div>
              <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                <a href="/experts">どんな専門家が回答していますか？</a>
              </div>
            </span>
          </label>
        )}

        <button className="btn-primary" disabled={!text.trim() || submitting} onClick={submit}>
          {submitting ? 'どうする先生が考えています…' : 'どうする先生に相談する（無料・AIが回答）'}
        </button>
        {/* 待ち時間の目安を出すことで、「固まった？」と思ってタブを閉じる離脱を防ぐ
            （2026-10-12、新規ユーザーの離脱対策として追加）。 */}
        {submitting && (
          <div className="muted" style={{ fontSize: 12, textAlign: 'center' }}>
            通常20〜30秒ほどで回答が出ます。このままお待ちください。
          </div>
        )}
        </div>
  );
}
