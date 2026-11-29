import type { Category } from './categories';

// 相談への回答（lib/prompt.ts）で、AIが「さりげなく」参考書籍を一冊だけ
// 紹介できるようにするための、人手で選んだ実在書籍リスト（2026-11-30追加）。
//
// 背景：「相談内容に関しても回答でおすすめの参考本とかアイテム紹介するのはどう？」
// との要望を受けたが、AIに本のタイトル・著者を自由に挙げさせると、実在しない本や
// 著者名の誤りが起こりうる（ハルシネーションのリスク）。そのため、ここに列挙した
// 実在の本の中からのみ、関連性が高いときに限って1冊選ばせる方式にしている。
// タイトル・著者・出版社は出版社公式サイト・プレスリリース等の一次情報で確認済み
// （確認日：2026-11-30）。ただし発売日・在庫状況などは変わりうるため、紹介時も
// 断定的な説明は避ける。
//
// 「さりげなく」という要望を踏まえ、gohoubi機能の商品カードのような目立つUIにはせず、
// 回答文中に自然な一文として触れさせ、表示側（app/result/[id]/page.tsx）でも
// 控えめな注記1行（mentionedSchoolの学校公式サイト注記と同じ見せ方）にとどめる。
//
// アフィリエイトリンクは付けない（未検証のリンクを機械的に組み立てるのは「正確な
// 情報だけを述べる」という方針に反するため）。リンクが必要になった場合は、
// 楽天アフィリエイト本体の管理画面で本ごとに手動生成する必要がある
// （lib/rakutenAffiliate.tsの商品リンクと同じ制約）。
export type ConsultBook = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  categories: Category[];
};

export const CONSULT_BOOKS: ConsultBook[] = [
  {
    id: 'ishii-oyako-shiawase',
    title: '小学生不登校 親子の幸せを守る方法',
    author: '石井しこう',
    publisher: 'KADOKAWA',
    categories: ['approach', 'home', 'daily'],
  },
  {
    id: 'ueki-ikishiburi',
    title: '「学校に行きたくない」と言われたときの親のかかわり方',
    author: '植木希恵',
    publisher: 'ディスカヴァー・トゥエンティワン',
    categories: ['approach', 'school', 'body'],
  },
  {
    id: 'shimazawa-jinsei-wo-hiraku',
    title: '不登校から人生を拓く',
    author: '島沢優子',
    publisher: '講談社',
    categories: ['will', 'school', 'social'],
  },
  {
    id: 'fukuda-jishin-no-sodatekata',
    title: '不登校をチャンスに変える一生モノの自信の育て方',
    author: '福田遼',
    publisher: 'KADOKAWA',
    categories: ['will', 'dev', 'daily'],
  },
  {
    id: 'kobayashi-zenbu-notteru',
    title: '子どもの不登校が心配になったら知りたいことが全部のってる本',
    author: '小林正幸（監修）',
    publisher: '主婦の友社',
    categories: ['course', 'other', 'home'],
  },
];

export function getConsultBooksForCategory(category: string): ConsultBook[] {
  return CONSULT_BOOKS.filter((b) => b.categories.includes(category as Category));
}

// 回答文中にこのリストの本のタイトルがそのまま出てきた場合に、表示側で検出するための
// ヘルパー（lib/schoolFacts.tsのfindMentionedSchool等と同じ考え方）。
export function findMentionedConsultBook(texts: (string | null | undefined)[]): ConsultBook | undefined {
  const joined = texts.filter(Boolean).join(' ');
  if (!joined) return undefined;
  return CONSULT_BOOKS.find((b) => joined.includes(b.title));
}
