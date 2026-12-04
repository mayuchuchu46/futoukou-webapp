import type { KotobaInterpretation } from './kotobaHonyaku';

export type Consultation = {
  id: string;
  category: 'body' | 'social' | 'school' | 'will' | 'approach' | 'course' | 'dev' | 'home' | 'other';
  question: string;
  answer: string;
  grade: string | null;
  gender: string | null;
  author_id: string;
  member_id?: string | null;
  likes: number;
  liked_by: string[];
  // 定型リアクション（lib/reactions.ts参照）。タイプごとの件数・反応済みuid一覧を
  // それぞれjsonbの1列にまとめて持つ（2026-10-16追加）。likes/liked_byと同じ
  // 「カード側で見せる軽い反応」の仕組みだが、タイプが複数あるためjsonbにした。
  reactions?: Partial<Record<string, number>>;
  reacted_by?: Partial<Record<string, string[]>>;
  views: number;
  reports?: number;
  reported_by?: string[];
  created_at: string;
  request_type: 'ai' | 'expert';
  price_jpy: number | null;
  paid: boolean;
  expert_id: string | null;
  requested_expert_id?: string | null;
  expert_status: 'pending' | 'answered' | null;
  expert_answer: string | null;
  // expert_statusが'answered'になった時刻（2026-12-04追加）。「最新の回答」フィードの
  // 並び替えに使う。導入前に回答済みだった行はnullなので、使う側でcreated_atに
  // フォールバックすること。
  expert_answered_at?: string | null;
  refunded: boolean;
  expert_answer_helpful?: boolean | null;
  experts?: { id?: string; name: string; credential: string; experienced_school_names?: string[]; online_consult_url?: string | null; photo_url?: string | null; bio?: string | null } | null;
  // ロック中でも最初の1行だけは見せるためのスニペット（2026-10-31追加）。
  // answerFirstLineSnippet()でexpert_answerから抽出したもの。locked=falseのときは未使用。
  expert_answer_snippet?: string | null;
  locked?: boolean;
  // 希死念慮・自傷等を検知した安全上書き回答（ホットライン案内のみ）かどうか（2026-10-14追加）。
  crisis_detected?: boolean;
  // この相談が、別の相談（AIの回答）に対する「その場での返信（ラリー）」として
  // 作られたものかどうか。nullなら新規の相談、値があればその相談の続き（2026-10-16追加）。
  // 続きは一覧・テーマ件数には出さず、元の相談の詳細ページの中でだけ表示する。
  parent_id?: string | null;
  // どの子どもについての相談か（任意、2026-10-16追加）。ログイン中の会員が
  // 子どもプロフィール（lib/types.ts Childを参照）を作っている場合に選べる。
  child_id?: string | null;
  // 回答の一言要約（格言シェアカード用、2026-10-17追加）。crisis_detectedな回答や、
  // この機能の追加前に投稿された相談ではnull。
  one_liner?: string | null;
  // 「子供の言葉、ほんとはこう」（/kotoba）由来の投稿にだけ入る構造化解釈データ
  // （2026-11-07追加）。あれば結果ページ・一覧でタグ付きカード表示に切り替える。
  kotoba_interpretations?: KotobaInterpretation[] | null;
  // 主回答（expert_answer）とは別に追加で載る、専門家・経験者の回答（表示のみ対応、
  // 2026-12-04追加）。consultation_extra_answersテーブルから取得。主回答と同じ
  // ロック判定（本人・回答者本人・読み放題会員以外には本文を伏せる）を個別に適用する。
  extra_answers?: ConsultationExtraAnswer[];
};

// consultation_extra_answersの1件（2026-12-04追加、「相談は何件でも掲載でいいよ」
// との指示を受けて導入）。詳しい経緯はsupabase_schema.sqlのコメント参照。
export type ConsultationExtraAnswer = {
  id: string;
  expert_id: string;
  answer: string | null;
  created_at: string;
  experts: { id?: string; name: string; credential: string; experienced_school_names?: string[]; online_consult_url?: string | null; photo_url?: string | null; bio?: string | null } | null;
  locked?: boolean;
  answer_snippet?: string | null;
};

// 子どもプロフィール（2026-10-16追加）。「兄弟で不登校のパターンが多い」ため、
// 1つの会員アカウントで複数の子どもを分けて管理できるようにする機能。
export type Child = {
  id: string;
  name: string;
  grade: string | null;
  gender: string | null;
  created_at: string;
};

export const GRADE_OPTIONS = ['小学1年生','小学2年生','小学3年生','小学4年生','小学5年生','小学6年生','中学1年生','中学2年生','中学3年生','高校1年生','高校2年生','高校3年生','その他'];
export const GENDER_OPTIONS = ['男の子', '女の子', '回答しない'];

export function metaLabel(item: { grade?: string | null; gender?: string | null }) {
  const parts: string[] = [];
  if (item.grade) parts.push(item.grade);
  if (item.gender && item.gender !== '回答しない') parts.push(item.gender);
  return parts.length ? parts.join('・') + 'の保護者' : '';
}
