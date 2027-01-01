// manapri（manapri.net、ユーザー自身が運営する姉妹サイト）のコラムへの導線用データ
// （2027-01-01追加）。
//
// 「どうする先生のページに、manapriのコラム乗っけたい」「それぞれのコラムに
// 直接行けるといい」との依頼を受けて、Footer.tsxに新着コラムへの直リンクを
// 設置するために作成。
//
// manapri側には「最新コラム一覧」を自動取得できるAPI・フィードが無いため、
// lib/data/news.tsのrelatedColumn（個別記事の関連コラム）と同じく、手動で
// タイトル・URLを登録・更新する運用にする（2027-01-01時点でmanapri.netの
// トップページに掲載されていた新着3件をWebで確認して設定）。
// 新しいコラムが公開されたら、このファイルの先頭に追加し、古いものを
// 末尾から外す（直近3件を表示する想定）。
export type ManapriColumn = {
  title: string;
  url: string;
  date: string; // 'YYYY-MM-DD'（公開日）
};

export const MANAPRI_COLUMNS: ManapriColumn[] = [
  {
    title: '新しい一年の目標を考える時期に。不登校の「ゴール」は学校に戻ることだけじゃない',
    url: 'https://manapri.net/new-year-goal-futoko-parents/',
    date: '2027-01-01',
  },
  {
    title: '年末年始、不登校の悩みを一人で抱え込んでいませんか。孤立しないために今日からできること',
    url: 'https://manapri.net/parent-not-alone-year-end/',
    date: '2026-12-31',
  },
  {
    title: '年末年始、不登校の子と過ごす中で保護者が「しんどい」と感じたら。今日からできるセルフケア',
    url: 'https://manapri.net/school-refusal-parent-selfcare-year-end/',
    date: '2026-12-30',
  },
];
