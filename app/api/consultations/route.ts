import { NextRequest, NextResponse } from 'next/server';
import { ConsultationSort, getConsultationsList } from '@/lib/consultations';
import { getCurrentMember } from '@/lib/memberAuth';
import { isSubscriptionActive } from '@/lib/membership';
import { getCurrentExpert } from '@/lib/expertAuth';

// この route はクライアント側からの fetch 経由でのみ呼ばれる動的な Route Handler
// （ページのSSRシェルとして共有キャッシュに乗ることはない）ため、ここでログイン中の
// 会員のサブスク状態をCookieから判定して良い（lib/consultations.ts のコメント参照）。
export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get('category');
  const q = req.nextUrl.searchParams.get('q');
  // 相談詳細ページでの単発再取得用（2026-12-06追加、lib/consultations.tsのid
  // パラメータの説明参照）。
  const id = req.nextUrl.searchParams.get('id');
  const viewerId = req.nextUrl.searchParams.get('viewer_id');
  const authorId = req.nextUrl.searchParams.get('author_id');
  const expertAnswered = req.nextUrl.searchParams.get('expert_answered') === '1';
  // /senpailist用（2026-11-02追加）。expert_answeredの経験者版。
  const senpaiAnswered = req.nextUrl.searchParams.get('senpai_answered') === '1';
  // TOPページ「最新の専門家・経験者の回答」フィード用（2026-12-04追加）。
  // expert_answered・senpai_answeredと違い資格で絞らず、両方まとめて返す。
  const answeredAny = req.nextUrl.searchParams.get('answered_any') === '1';
  const childId = req.nextUrl.searchParams.get('child_id');
  // 並び替え（2026-10-15追加）。不正な値が来た場合は既定の新着順にフォールバックする。
  const sortParam = req.nextUrl.searchParams.get('sort');
  const sort: ConsultationSort = sortParam === 'views' || sortParam === 'likes' ? sortParam : 'new';
  // 任意の件数上限（2026-12-04追加、フィードのような少数だけ欲しい呼び出し向け）。
  // 不正値・未指定時はgetConsultationsList側の既定値（50）に任せる。
  const limitParam = req.nextUrl.searchParams.get('limit');
  const parsedLimit = limitParam ? parseInt(limitParam, 10) : NaN;
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : undefined;

  const member = await getCurrentMember();
  const memberActive = isSubscriptionActive(member);
  // ログイン中の専門家・経験者本人なら、自分の回答のロックを外すために渡す
  // （2026-12-04追加。「経験者回答したけど自分がみれない」との報告を受けた修正）。
  const expert = await getCurrentExpert();
  // 本人確認済み（verified）の専門家・経験者なら、読み放題会員でなくても他の
  // 専門家・経験者の回答も読めるようにする（2026-12-04追加。「経験者として登録済み
  // なのに、他の経験者の回答読めない」との報告を受けた修正）。
  const expertActive = Boolean(expert?.verified);

  const consultations = await getConsultationsList({
    category,
    q,
    id,
    viewerId,
    authorId,
    expertAnswered,
    senpaiAnswered,
    answeredAny,
    expertViewerId: expert?.id || null,
    expertActive,
    memberActive,
    memberId: member?.id || null,
    childId,
    sort,
    ...(limit ? { limit } : {}),
  });

  return NextResponse.json({ consultations });
}
