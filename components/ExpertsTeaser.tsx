'use client';

import { useRouter } from 'next/navigation';
import ExpertAvatar from './ExpertAvatar';

// ホーム画面に置く「専門家一覧」の導線。/expertsページの簡易版で、
// 運営が確認済みの専門家を数件（なければ募集中カードを1件）表示する。
// もともとPcSidebar.tsxの中にだけ実装されていて、PC（960px以上）の
// 右カラムでしか見えていなかった（スマホでは.pc-sidebar自体が非表示）。
// 「専門家の紹介カードをTOPにも出したい」という依頼を受けて、同じ内容を
// 共通コンポーネントに切り出し、HomeClient.tsx（スマホを含む本流）にも
// 設置できるようにした（2026-10-18）。
//
// 専門家がまだ0人（verified: true が1件もない）の間は、実在しない専門家を
// でっち上げて見せるのではなく、募集中である旨を正直に表示する
// （既存のこの空状態の文言をそのまま踏襲）。
export type ExpertProfile = {
  id: string;
  name: string;
  credential: string;
  bio: string;
  photo_url: string | null;
};

export default function ExpertsTeaser({
  experts,
  senpai = [],
  title = '専門家一覧',
  className = '',
  compact = false,
}: {
  experts: ExpertProfile[];
  // 経験者は専門家とは表示・ブランディングを分けているため、カードは
  // 出しても遷移先はプロフィール閲覧用の
  // /senpai/[id]にする（質問自体はそのプロフィールページ内のボタンから可能。
  // 2026-10-31、本人確認済みの経験者をトップに出したいとの依頼を受けて追加）。
  senpai?: ExpertProfile[];
  title?: string;
  className?: string;
  // trueのとき、アイコンを小さく・行間を詰めたコンパクト表示にする
  // （2026-10-31、「もうちょいコンパクトで」との指摘を受けて追加）。
  compact?: boolean;
}) {
  const router = useRouter();
  const avatarSize = compact ? 32 : 44;

  return (
    <div className={`home-experts ${className}`.trim()}>
      <div className="home-experts-title">{title}</div>
      {/* 専門家と経験者は募集・表示の入り口を分けているため（2026-10-30、
          「保護者と、専門家の入り口とページは別にしたい」との方針）、それぞれ
          0人なら募集中カード、1人以上いれば実際のプロフィールカードを、別々に出す
          （2026-10-31、「トップには、保護者向けと専門家向け二つ別にだして」
          「私の情報トップにだして」との指摘を受けて）。 */}
      {experts.length === 0 ? (
        <div
          className="home-expert-card home-expert-card--empty"
          role="button"
          tabIndex={0}
          onClick={() => router.push('/expert/recruit')}
        >
          <ExpertAvatar photoUrl={null} size={avatarSize} />
          <div className="home-expert-body">
            <div className="home-expert-name">現在、専門家を募集中です</div>
            <div className="home-expert-desc">公認心理師・臨床心理士など、回答を担当いただける方を募集しています</div>
          </div>
          <span className="expertbanner-cta">›</span>
        </div>
      ) : (
        <>
          {experts.map((e) => (
            <div
              key={e.id}
              className="home-expert-card"
              role="button"
              tabIndex={0}
              onClick={() => router.push(`/experts/${e.id}`)}
            >
              <ExpertAvatar photoUrl={e.photo_url} size={avatarSize} />
              <div className="home-expert-body">
                <div className="home-expert-name">{e.credential}・{e.name}</div>
                {e.bio && <div className="home-expert-desc">{e.bio}</div>}
              </div>
              <span className="expertbanner-cta">›</span>
            </div>
          ))}
          {/* 1人以上いても「この人だけ」で終わって見えないよう、引き続き募集中である
              ことが伝わる軽い導線を添える（2026-10-31、「これからもたくさん来る予感を
              出したい」との依頼を受けて追加）。 */}
          <div
            className="home-expert-card home-expert-card--recruiting"
            role="button"
            tabIndex={0}
            onClick={() => router.push('/expert/recruit')}
          >
            <div className="home-expert-body">
              <div className="home-expert-desc">他の専門家も引き続き募集中です →</div>
            </div>
          </div>
        </>
      )}
      {senpai.length === 0 ? (
        <div
          className="home-expert-card home-expert-card--empty"
          role="button"
          tabIndex={0}
          onClick={() => router.push('/senpai/recruit')}
        >
          <ExpertAvatar photoUrl={null} size={avatarSize} />
          <div className="home-expert-body">
            <div className="home-expert-name">経験者も募集中です</div>
            <div className="home-expert-desc">資格は不要です。不登校を経験されたご家庭ご自身を募集しています</div>
          </div>
          <span className="expertbanner-cta">›</span>
        </div>
      ) : (
        <>
          {senpai.map((e) => (
            <div
              key={e.id}
              className="home-expert-card"
              role="button"
              tabIndex={0}
              onClick={() => router.push(`/senpai/${e.id}`)}
            >
              <ExpertAvatar photoUrl={e.photo_url} size={avatarSize} />
              <div className="home-expert-body">
                {/* senpaiに入っている時点でcredentialはSENPAI_CREDENTIAL固定のDB値
                    （「先輩保護者（経験者）」）なので、表示文言の「経験者」統一に合わせて
                    固定文言で出す（2026-11-03、「先輩保護者じゃなく経験者に統一して」との指示）。 */}
                <div className="home-expert-name">経験者・{e.name}</div>
                {e.bio && <div className="home-expert-desc">{e.bio}</div>}
              </div>
              <span className="expertbanner-cta">›</span>
            </div>
          ))}
          <div
            className="home-expert-card home-expert-card--recruiting"
            role="button"
            tabIndex={0}
            onClick={() => router.push('/senpai/recruit')}
          >
            <div className="home-expert-body">
              <div className="home-expert-desc">他の経験者も引き続き募集中です →</div>
            </div>
          </div>
        </>
      )}
      {/* 以前はこのリンク1本だけで、クリック先は専門家一覧（/experts）固定だった。
          上に経験者のカードも並べて出している以上、「一覧をすべて見る」の遷移先も
          専門家・経験者それぞれに分けないと、経験者のカードから専門家一覧に
          連れて行かれてしまう（2026-11-07、「専門家と経験者それぞれの一覧が出てきて、
          そこから直接選ぶ」との指摘を受けて、/senpai一覧ページの新設に合わせて修正）。 */}
      {/* 2027-01-01、「UIUX改善した方がいいところある？」との指摘を受けて見つけた
          不統一点（学び場・イベントセミナーの見出しは今回ピル型バッジに統一したのに、
          ここだけ地味なテキストリンク「→」のままだった）を解消。backlinkの
          地味なテキストから、同じオレンジのピル型バッジに変更した。 */}
      <div style={{ display: 'flex', gap: 8, margin: '2px 0 0', flexWrap: 'wrap' }}>
        <a
          href="/experts"
          onClick={(e) => {
            e.preventDefault();
            router.push('/experts');
          }}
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
          専門家一覧を見る ›
        </a>
        <a
          href="/senpai"
          onClick={(e) => {
            e.preventDefault();
            router.push('/senpai');
          }}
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
          経験者一覧を見る ›
        </a>
      </div>
    </div>
  );
}
