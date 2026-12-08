import Link from 'next/link';
import { MANABI_TAYOUKA_GAKKO } from '@/lib/data/manabiTayoukaGakko';
import { FREE_SCHOOLS } from '@/lib/data/freeSchools';
import { EDUCATION_SUPPORT_CENTERS } from '@/lib/data/educationSupportCenters';
import { getNewsByPrefecture } from '@/lib/data/news';

// イベント個別詳細ページ（/gakko/event/[id]）専用の「関連情報」カード（2026-12-08、
// 「福岡のイベントだったら、福岡のスクールだったり、ニュースだったりを掲載したい」
// との要望を受けて追加）。
//
// components/LocalSchoolsCard.tsxと似ているが、あちらはニュース記事の
// relatedMunicipality（都道府県＋市区町村）に合わせて市区町村単位で絞り込む仕組みの
// ため、市区町村データを持たないイベント（lib/data/events.tsのprefectureのみ）には
// そのまま使えない。そのため、都道府県単位でのみ絞り込む別実装にした。市区町村まで
// 絞らない分、都市部では該当件数が多くなりうるので表示件数を3件（各カテゴリ）に
// 絞り、残りは「もっと見る」リンク（/gakko/matome）に委ねる。
// 該当する情報が1件も無い場合は何も表示しない（存在しない情報を匂わせない）。
export default function PrefectureRelatedCard({ prefecture }: { prefecture: string }) {
  const manabiSchools = MANABI_TAYOUKA_GAKKO.filter((s) => s.prefecture === prefecture).slice(0, 3);
  const freeSchools = FREE_SCHOOLS.filter((s) => s.prefecture === prefecture).slice(0, 3);
  const supportCenters = EDUCATION_SUPPORT_CENTERS.filter((s) => s.prefecture === prefecture).slice(0, 3);
  const news = getNewsByPrefecture(prefecture, 3);

  if (
    manabiSchools.length === 0 &&
    freeSchools.length === 0 &&
    supportCenters.length === 0 &&
    news.length === 0
  ) {
    return null;
  }

  return (
    <div className="card" style={{ alignItems: 'flex-start', gap: 10 }}>
      <div className="answer-label" style={{ fontSize: 14 }}>{prefecture}の関連情報</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        {manabiSchools.map((s) => (
          <Link
            key={`manabi-${s.no}`}
            href={`/gakko/school/${s.no}`}
            className="qtext"
            style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}
          >
            🏫 {s.name}（学びの多様化学校）
          </Link>
        ))}
        {freeSchools.map((s) => (
          <Link
            key={`free-${s.no}`}
            href={`/gakko/free/${s.no}`}
            className="qtext"
            style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}
          >
            🏠 {s.name}（フリースクール）
          </Link>
        ))}
        {supportCenters.map((s) => (
          <Link
            key={`shien-${s.no}`}
            href={`/gakko/shien/${s.no}`}
            className="qtext"
            style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}
          >
            🏢 {s.name}（教育支援センター）
          </Link>
        ))}
        {news.map((n) => (
          <Link
            key={`news-${n.id}`}
            href={`/news/${n.id}`}
            className="qtext"
            style={{ display: 'block', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}
          >
            📰 {n.title}
          </Link>
        ))}
      </div>
      <Link href={`/gakko/matome?pref=${encodeURIComponent(prefecture)}`} className="btn-secondary" style={{ width: '100%', textAlign: 'center' }}>
        {prefecture}の学びの場をもっと見る
      </Link>
    </div>
  );
}
