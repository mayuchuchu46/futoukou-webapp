'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import CrisisModal from '@/components/CrisisModal';
import { getUid } from '@/lib/uid';
import { CRISIS_PRECHECK_WORDS } from '@/lib/kotobaHonyaku';
import { SITE_URL } from '@/lib/site';
import {
  type GohoubiTriedItem,
  clearGohoubiTried,
  getGohoubiTried,
  setGohoubiTried,
  updateGohoubiTriedStatus,
} from '@/lib/gohoubiTried';
import GohoubiProductLinks from '@/components/GohoubiProductLinks';
import { pickShareSuggestion, buildGohoubiShareText, buildGohoubiOgParams } from '@/lib/gohoubiShare';

const EXAMPLES = [
  '子どもと長時間、進路の話をした',
  '仕事と対応で心身ともに限界だった',
  '何もできなかった自分を責めてしまった',
  '小さな前進があった',
];

type Suggestion = {
  title: string;
  category: string;
  reason: string;
  is_product?: boolean;
  shop_keyword?: string;
};

type GohoubiResult = {
  is_fallback: boolean;
  encouragement: string;
  suggestions: Suggestion[];
  // 投稿がgohoubi_postsに保存できた場合のみ入る（2026-11-30追加）。本人が後から
  // 自分の投稿ページ（/gohoubi/voices/[id]）を見たりシェアしたりするのに使う。
  // crisis・fallback・保存失敗時はundefinedのまま（その場合はURLにクエリを
  // 載せる簡易シェアにフォールバックする）。
  post_id?: string;
};

export default function GohoubiClient({ embedded = false }: { embedded?: boolean } = {}) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GohoubiResult | null>(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [triedItem, setTriedItem] = useState<GohoubiTriedItem | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // localStorageはクライアントでしか読めないため、マウント後に読み込む。
  // 前回「これやってみる！」を押した提案が残っていれば、次に来たときに
  // 「できましたか？」と軽く気づかせるきっかけにする。
  useEffect(() => {
    setTriedItem(getGohoubiTried());
  }, []);

  function checkTried(title: string, category: string) {
    setGohoubiTried(title, category);
    setTriedItem(getGohoubiTried());
  }

  function answerTriedCheckIn(status: 'done' | 'skipped') {
    updateGohoubiTriedStatus(status);
    // 答えたら表示自体は消す（「できた」の達成感を残すためだけに一瞬メッセージを
    // 見せたい場合もあるが、まずはシンプルに閉じるだけにする）
    setTimeout(() => {
      clearGohoubiTried();
      setTriedItem(null);
    }, status === 'done' ? 1600 : 0);
    setTriedItem((prev) => (prev ? { ...prev, status } : prev));
  }

  async function analyze() {
    const text = input.trim();
    if (!text) {
      setError('今日あったこと・頑張ったことを入力してください');
      return;
    }
    setError('');

    // /kotobaと同じ、クライアント側での一次チェック。保護者自身の状況説明のため
    // 自己危機的な表現が入る可能性があり、ヒットした場合はAI呼び出し自体を行わず
    // 既存のCrisisModalを即時表示する。
    if (CRISIS_PRECHECK_WORDS.some((w) => text.includes(w))) {
      setResult(null);
      setShowCrisisModal(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/gohoubi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, uid: getUid() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || '通信エラーが発生しました。もう一度お試しください。');
        return;
      }
      if (data.is_crisis) {
        setShowCrisisModal(true);
        return;
      }
      setResult(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    } catch {
      setError('通信エラーが発生しました。もう一度お試しください。');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setInput('');
    setResult(null);
    setError('');
  }

  return (
    <>
      {!embedded && (
        <div style={{ margin: '14px 0 10px' }}>
          <div
            style={{
              display: 'inline-block',
              fontWeight: 800,
              fontSize: 19,
              color: '#fff',
              background: 'var(--main)',
              padding: '3px 12px',
              borderRadius: 8,
              letterSpacing: '0.02em',
            }}
          >
            親のご褒美クラブ
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>今日もがんばった自分に、ご褒美を</div>
          <div className="qtext" style={{ marginTop: 8 }}>
            今日あったこと・頑張ったことを一言書いてみてください。今のあなたに合ったご褒美を提案します。
          </div>
          <Link href="/gohoubi/voices" style={{ display: 'inline-block', marginTop: 8, fontSize: 12.5, color: 'var(--main)', textDecoration: 'underline' }}>
            みんなの投稿を見る →
          </Link>
        </div>
      )}

      {triedItem && triedItem.status === 'pending' && (
        <div className="card" style={{ alignItems: 'flex-start', gap: 8, marginBottom: 10, border: '2px dashed var(--main)' }}>
          <div className="muted" style={{ fontSize: 12 }}>前回チェックしたご褒美</div>
          <div className="qtext-main">「{triedItem.title}」、できましたか？</div>
          <div style={{ display: 'flex', gap: 8, width: '100%' }}>
            <button className="btn-primary" style={{ flex: 1 }} onClick={() => answerTriedCheckIn('done')}>
              できた！
            </button>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => answerTriedCheckIn('skipped')}>
              まだ／今回はいいや
            </button>
          </div>
        </div>
      )}
      {triedItem && triedItem.status === 'done' && (
        <div className="card" style={{ alignItems: 'flex-start', gap: 6, marginBottom: 10, border: '2px solid var(--sub-border)', background: 'var(--sub)' }}>
          <div className="qtext-main">よくできました！🎉</div>
        </div>
      )}

      <div className="card" style={{ alignItems: 'stretch', gap: 10 }}>
        <textarea
          className="input"
          style={{ minHeight: 70, resize: 'none' }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例：子どもと長時間、進路の話をした"
        />
        <div className="muted" style={{ fontSize: 11 }}>
          ※投稿内容は匿名で「みんなのご褒美」ページに公開されます。氏名や学校名など、特定につながる内容は書かないようにしてください。
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="crisis-btn"
              style={{ borderBottom: '1.5px dashed var(--main)', color: 'var(--main)' }}
              onClick={() => setInput(ex)}
            >
              {ex}
            </button>
          ))}
        </div>
        {error && <div style={{ color: 'var(--seal-text)', fontSize: 13 }}>{error}</div>}
        <button className="btn-primary" onClick={analyze} disabled={loading}>
          {loading ? 'ご褒美を考えています…' : 'ご褒美を提案してもらう'}
        </button>
      </div>

      {result && result.is_fallback && (
        <div ref={resultRef} style={{ scrollMarginTop: 16 }}>
          <div className="card" style={{ alignItems: 'flex-start', gap: 8, marginTop: 10 }}>
            <div className="qtext-main">この内容だけでは、まだご褒美を考えられませんでした</div>
            <div className="muted" style={{ fontSize: 13 }}>
              もう少し具体的に（今日どんなことがあったか）教えていただけると、提案しやすくなります。
            </div>
          </div>
          <button className="btn-secondary" style={{ width: '100%' }} onClick={reset}>もう一度入力する</button>
        </div>
      )}

      {result && !result.is_fallback && result.suggestions?.length > 0 && (
        <div ref={resultRef} style={{ scrollMarginTop: 16 }}>
          {result.encouragement && (
            <div className="card" style={{ alignItems: 'flex-start', gap: 6, marginTop: 10, border: '2px solid var(--sub-border)', background: 'var(--sub)' }}>
              <div className="qtext-main">{result.encouragement}</div>
            </div>
          )}
          <div className="muted" style={{ fontSize: 13, margin: '14px 0 8px' }}>
            今のあなたへのご褒美はこちら
          </div>
          {result.suggestions.map((s, i) => {
            const isChecked = triedItem?.title === s.title && triedItem.status !== 'skipped';
            return (
              <div className="card" key={i} style={{ alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
                <span className="cat-badge" style={{ background: 'var(--sub)', color: '#1F4A3C' }}>{s.category}</span>
                <div className="qtext-main">{s.title}</div>
                <div className="muted" style={{ fontSize: 13 }}>{s.reason}</div>
                {s.is_product && s.shop_keyword && <GohoubiProductLinks shopKeyword={s.shop_keyword} />}
                <button
                  type="button"
                  className={isChecked ? 'btn-secondary' : 'btn-primary'}
                  style={{ width: '100%' }}
                  disabled={isChecked}
                  onClick={() => checkTried(s.title, s.category)}
                >
                  {isChecked ? '✓ やってみることにしました' : 'これやってみる！'}
                </button>
              </div>
            );
          })}

          {result.suggestions.some((s) => s.is_product && s.shop_keyword) && (
            <div className="muted" style={{ fontSize: 11, textAlign: 'center', margin: '0 0 10px' }}>
              ※商品の画像・リンクや「楽天市場で探す」「Amazonで見る／探す」は広告（アフィリエイトリンク）です。購入いただくと運営者に紹介料が入る場合があります。価格は変動する場合があるため参考価格としてご覧ください。
            </div>
          )}

          {(() => {
            // シェアするのは「やってみる」を選んだ提案があればそれ、無ければ先頭の提案
            // （従来通り）。is_productな提案の場合は、アフィリエイトリンクをシェア文に
            // （PR）表示付きで添える（lib/gohoubiShare.ts、2026-11-30追加）。
            const sharedSuggestion = pickShareSuggestion(result.suggestions, triedItem?.title);
            const shareText = buildGohoubiShareText(sharedSuggestion, input);
            // 投稿がgohoubi_postsに保存できていれば、その投稿専用ページ
            // （/gohoubi/voices/[id]、OGP画像も内容に応じて自動生成される）を
            // シェア・閲覧用のURLにする。保存できなかった場合（crisis・fallback・
            // 保存失敗）は、従来通り/gohoubiにクエリを載せる簡易フォールバックにする。
            const permalinkUrl = result.post_id ? `${SITE_URL}/gohoubi/voices/${result.post_id}` : null;
            const shareUrl = permalinkUrl || `${SITE_URL}/gohoubi?${buildGohoubiOgParams(sharedSuggestion).toString()}`;
            return (
              <>
                <div className="share-btn-row" style={{ margin: '0 0 10px' }}>
                  <a
                    className="share-btn"
                    href={`https://twitter.com/intent/tweet?${new URLSearchParams({
                      text: shareText,
                      url: shareUrl,
                      hashtags: 'どうする先生,親のご褒美クラブ',
                    })}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="share-btn-icon">𝕏</span>
                    この結果をシェア
                  </a>
                </div>
                {permalinkUrl && (
                  <div style={{ textAlign: 'center', margin: '0 0 10px' }}>
                    <Link href={`/gohoubi/voices/${result.post_id}`} className="backlink" style={{ fontSize: 13 }}>
                      この投稿のページを見る →
                    </Link>
                  </div>
                )}
              </>
            );
          })()}

          <div className="card home-gakko-link" style={{ alignItems: 'stretch', gap: 8, margin: '0 0 10px', border: '2px solid var(--sub-border)', background: 'var(--sub)' }}>
            <Link
              href="/ask"
              style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}
            >
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontWeight: 800, fontSize: 15, color: 'var(--main)' }}>どうする先生に相談する</span>
                <span style={{ display: 'block', fontSize: 12 }}>今日の状況を詳しく書いて相談すると、具体的なアドバイスが受けられます</span>
              </span>
              <span style={{ color: 'var(--main)', fontWeight: 700 }}>›</span>
            </Link>
          </div>
          <button className="btn-secondary" style={{ width: '100%' }} onClick={reset}>もう一度入力する</button>
        </div>
      )}

      <div className="muted" style={{ fontSize: 11.5, textAlign: 'center', margin: '20px 0' }}>
        ここでの提案は診断ではなく、頑張りをねぎらうためのヒントです。つらい気持ちが続く場合は、学校や専門家にご相談ください。
      </div>

      {showCrisisModal && (
        <CrisisModal
          onClose={() => {
            setShowCrisisModal(false);
            reset();
          }}
        />
      )}
    </>
  );
}
