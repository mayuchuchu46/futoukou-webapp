// 不登校関連の「イベント・セミナー情報」。
//
// 2026-12-07追加。助成金・支援制度タブ（josei）と同じ「都道府県選択→一覧表示」の
// パターンを踏襲しつつ、イベント特有の事情（対象が保護者／専門職・支援者で分かれる、
// 開催形式がオンライン・会場・オンデマンドで分かれる、開催日を過ぎたら実害になる）に
// 対応したデータ構造にしている。
//
// 助成金データ（freeschoolSubsidies.ts）と違い、イベントは開催日・申込締切を過ぎたら
// 「申し込めない情報」になってしまうため、このファイルは定期的な手動キュレーションが
// 前提（週1回程度を目安）。表示側（lib/events.ts の isEventCurrent）で、
// eventDate・applicationDeadlineのいずれかが過去日になったものは自動的に一覧から除外する。
//
// 2026-12-07時点でWeb検索・WebFetchにより自治体公式サイト・大学公式サイト等の一次情報で
// 確認した内容のみを掲載。推測による補完はしていない（詳細はプロジェクトの
// futoukou-event-page-content-plan.md参照）。
// イベントタブ（/gakko?type=event）のページタイトル（サイト名の接尾辞を除いた部分）。
// 2026-12-08、「このページのタイトルなんかいれて」との指摘を受け、Xシェア用OGP画像
// （app/api/event-og/route.tsx）の見出しにこのページの実際のタイトルを使うように
// した。app/gakko/page.tsxのmetadata用タイトルとOGP画像の見出しが別々に手打ちされて
// 乖離しないよう、ここに1つだけ定義して両方から参照する。
export const EVENT_PAGE_TITLE = '不登校関連のイベント・セミナー情報';

export type EventTarget = 'parent' | 'professional' | 'both';
export type EventFormat = 'online' | 'venue' | 'ondemand';

export type FutokoEvent = {
  id: string;
  title: string;
  organizer: string;
  target: EventTarget;
  format: EventFormat;
  prefecture: string | null; // 会場開催の場合のみ。オンライン・オンデマンドはnull（全国扱い）
  eventDate: string | null; // 'YYYY-MM-DD'。オンデマンド（期間無制限）はnull
  eventDateLabel: string; // 表示用（日時・曜日・時間帯）
  applicationDeadline: string | null; // 'YYYY-MM-DD'
  // 円。無料は0。一次情報に参加費の記載が一切見当たらない場合はnull
  // （2026-12-29、運用ルール変更。推測で0円＝無料等と入れず、未確認はnullのまま
  // 明示する。feeLabelには「要問い合わせ」等、未確認であること自体を表示する）。
  fee: number | null;
  feeLabel: string; // 表示用（「無料」「5,500円（税込）」「参加費：要問い合わせ（…）」等）
  description: string;
  url: string;
  sourceLabel: string; // 出典（裏取り用）
  // 出典のリンク先（2026-12-13追加、「出典は全部リンクつけたほうが良くない？」との
  // 指摘を受けて）。確認に使った一次情報のURLが明確なものだけ設定し、出典が
  // ユーザー提供のスクリーンショット等でURLが存在しないものは未設定のままにする
  // （推測でURLを作らない）。会員投稿イベント（lib/eventSubmissions.ts）は、
  // sourceLabelが「◯◯による投稿」であり裏取り済みの一次情報URLという性質の
  // ものではないため、常にundefined。
  sourceUrl?: string;
  note?: string;
  // チラシ画像（会員投稿イベントのみ。2026-12-13追加）。静的データ（手動収集分）は
  // 第三者制作のチラシ・バナー画像を無断で使わない方針のため、常にundefined。
  photoUrl?: string | null;
};

export const EVENTS: FutokoEvent[] = [
  // ── 保護者向け ──────────────────────────
  {
    id: 'tokyo-hiroba-2027-01-30',
    title: '不登校の子供を支える保護者のひろば（多摩地域・対面）',
    organizer: '東京都（生活文化局・子供政策連携室）',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-01-30',
    eventDateLabel: '2027年1月30日(土) 13:30〜16:15',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（託児サービスあり・予約制）',
    description:
      '都内在住の不登校または不登校傾向の小中学生の保護者を対象に、公的支援機関・フリースクール等のブースを回って情報収集できるイベント。東京たま未来メッセで開催。',
    url: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
    sourceLabel: '東京都報道発表資料（2026-11-06）',
    sourceUrl: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
  },
  {
    id: 'tokyo-hiroba-2027-02-07',
    title: '不登校の子供を支える保護者のひろば（区部・対面）',
    organizer: '東京都（生活文化局・子供政策連携室）',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-02-07',
    eventDateLabel: '2027年2月7日(日) 13:30〜16:15',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（託児サービスあり・予約制）',
    description:
      '都内在住の不登校または不登校傾向の小中学生の保護者を対象に、公的支援機関・フリースクール等のブースを回って情報収集できるイベント。東京国際フォーラムで開催。',
    url: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
    sourceLabel: '東京都報道発表資料（2026-11-06）',
    sourceUrl: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
  },
  {
    id: 'tokyo-hiroba-2027-02-20',
    title: '不登校の子供を支える保護者のひろば（都内全域・オンライン）',
    organizer: '東京都（生活文化局・子供政策連携室）',
    target: 'parent',
    format: 'online',
    prefecture: null,
    eventDate: '2027-02-20',
    eventDateLabel: '2027年2月20日(土) 13:30〜16:15',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料',
    description:
      '対面開催と同内容を、都内全域を対象にオンラインで実施。公的支援機関・フリースクール等のブースをオンラインで回れる。',
    url: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
    sourceLabel: '東京都報道発表資料（2026-11-06）',
    sourceUrl: 'https://www.metro.tokyo.lg.jp/information/press/2026/11/2026110609',
  },
  {
    id: 'suginami-ibasho-2026-12-20',
    title: '保護者の居場所「#不登校は不幸じゃない in 杉並」(12月)',
    organizer: '杉並区教育委員会後援',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2026-12-20',
    eventDateLabel: '2026年12月20日(日) 10:30〜11:30',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員6名）',
    description:
      'テーマ「2026年、子どもの『できていること』を見つける会」。不登校や行き渋りのある子をもつ保護者同士で話す対話の場。明光フリースクール南阿佐ヶ谷新高円寺校にて。',
    url: 'mailto:futoukouhafukoujanai@gmail.com',
    sourceLabel: '杉並区公式PDF',
    sourceUrl: 'https://www.city.suginami.tokyo.jp/documents/29107/hogosyanoibasyo.pdf',
    note: '電話対応なし。メールでの問合せのみ。',
  },
  {
    id: 'suginami-ibasho-2027-01-17',
    title: '保護者の居場所「#不登校は不幸じゃない in 杉並」(1月)',
    organizer: '杉並区教育委員会後援',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-01-17',
    eventDateLabel: '2027年1月17日(日) 10:30〜11:30',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員6名）',
    description:
      'テーマ「頑張りすぎる親のためのおしゃべり会」。不登校や行き渋りのある子をもつ保護者同士で話す対話の場。',
    url: 'mailto:futoukouhafukoujanai@gmail.com',
    sourceLabel: '杉並区公式PDF',
    sourceUrl: 'https://www.city.suginami.tokyo.jp/documents/29107/hogosyanoibasyo.pdf',
  },
  {
    id: 'suginami-ibasho-2027-02-21',
    title: '保護者の居場所「#不登校は不幸じゃない in 杉並」(2月)',
    organizer: '杉並区教育委員会後援',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-02-21',
    eventDateLabel: '2027年2月21日(日) 10:30〜11:30',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員6名）',
    description: 'テーマ「不登校と進路〜中学卒業後を考える〜」。',
    url: 'mailto:futoukouhafukoujanai@gmail.com',
    sourceLabel: '杉並区公式PDF',
    sourceUrl: 'https://www.city.suginami.tokyo.jp/documents/29107/hogosyanoibasyo.pdf',
  },
  {
    id: 'fukuoka-hanashiai-2026-12-19',
    title: '不登校の悩み語り合いませんか(12月)',
    organizer: '福岡市教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2026-12-19',
    eventDateLabel: '2026年12月19日(土) 10:00〜12:00',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員10名程度・要事前申込）',
    description:
      '不登校で悩む保護者が集まり、わが子との向き合い方を共に考える継続講座。福岡市立健康づくりサポートセンター（あいれふ）にて。毎月第4土曜開催（12月は第3土曜）。',
    url: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20261121hutoukousemina4.pdf',
    sourceLabel: '福岡市教育委員会公式PDF',
    sourceUrl: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20261121hutoukousemina4.pdf',
  },
  {
    id: 'fukuoka-hanashiai-2027-01-23',
    title: '不登校の悩み語り合いませんか(1月)',
    organizer: '福岡市教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2027-01-23',
    eventDateLabel: '2027年1月23日(土) 10:00〜12:00',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員10名程度・要事前申込）',
    description: '前項と同じ継続講座の1月回。',
    url: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20261121hutoukousemina4.pdf',
    sourceLabel: '福岡市教育委員会公式PDF',
    sourceUrl: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20261121hutoukousemina4.pdf',
  },
  {
    id: 'fukuoka-hanashiai-2027-02-27',
    title: '不登校の悩み語り合いませんか(2月)',
    organizer: '福岡市教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2027-02-27',
    eventDateLabel: '2027年2月27日(土) 10:00〜12:00',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員10名程度・要事前申込）',
    description: '前項と同じ継続講座の2月回。',
    url: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20270130hutoukousemina5.pdf',
    sourceLabel: '福岡市教育委員会公式PDF',
    sourceUrl: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20270130hutoukousemina5.pdf',
  },
  {
    id: 'fukuoka-hanashiai-2027-03-20',
    title: '不登校の悩み語り合いませんか(3月)',
    organizer: '福岡市教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2027-03-20',
    eventDateLabel: '2027年3月20日(土) 10:00〜12:00',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料（定員10名程度・要事前申込）',
    description: '前項と同じ継続講座の3月回（通常は第4土曜だが、この回のみ第3土曜開催）。',
    url: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20270130hutoukousemina5.pdf',
    sourceLabel: '福岡市教育委員会公式PDF',
    sourceUrl: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20270130hutoukousemina5.pdf',
  },
  {
    id: 'fukuoka-futoko-seminar-5',
    title: '不登校セミナー（第5回）不登校はピンチ？チャンス？〜親も子も幸せになる方法を見出す〜',
    organizer: '不登校よりそいネット事務局（福岡市教育委員会とNPOによる共働事業）',
    target: 'both',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2027-01-30',
    eventDateLabel: '2027年1月30日(土) 10:00〜12:30',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料',
    description:
      '子どもの行き渋りや不登校に悩む保護者、その支援関係者向け。講師：長阿彌幹生氏（不登校よりそいネット実行委員会委員長）。会場参加（定員50名・先着順）のほか、録画視聴での参加も可能。',
    url: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/documents/20270130hutoukousemina5.pdf',
    sourceLabel: '福岡市教育委員会公式PDF（講座一覧ページ: https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/kouza.html）',
    sourceUrl: 'https://www.city.fukuoka.lg.jp/kyoiku-iinkai/kyoikusodan/ed/kouza.html',
    note: '会場は福岡市立南市民センター。会場参加のほか録画視聴のみの開催になる場合あり。',
  },

  {
    id: 'edogawa-nichiyou-soudan-2027-02-21',
    title: '日曜不登校相談',
    organizer: '江戸川区教育委員会事務局（教育相談センター）',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-02-21',
    eventDateLabel: '2027年2月21日(日) 9:00〜16:00',
    applicationDeadline: '2027-02-18',
    fee: 0,
    feeLabel: '無料',
    description:
      '平日は時間が取りにくい保護者のための日曜不登校相談。区内在住または在学の不登校・不登校傾向の小中学生とその保護者が対象（保護者のみでの相談も可能）。グリーンパレス教育相談室にて。',
    url: 'https://www.city.edogawa.tokyo.jp/event/sodan0221.html',
    sourceLabel: '江戸川区公式サイト（教育委員会事務局教育相談センター）',
    sourceUrl: 'https://www.city.edogawa.tokyo.jp/event/sodan0221.html',
    note: '申込は電話のみ（グリーンパレス教育相談室 03-5662-7204）。申込期間は2027年1月18日〜2月18日。',
  },

  {
    id: 'kawasaki-hogosha-koenkai-2027-01-30',
    title: '不登校の理解を深める 保護者のための講演会・懇談会',
    organizer: '川崎市教育委員会事務局学校教育部支援教育課',
    target: 'parent',
    format: 'venue',
    prefecture: '神奈川県',
    eventDate: '2027-01-30',
    eventDateLabel: '2027年1月30日(土) 13:30〜16:15（受付13:00〜）',
    applicationDeadline: '2027-01-27',
    fee: 0,
    feeLabel: '無料',
    description:
      '学校に行きづらいお子さんの保護者が対象。第1部講演会・第2部懇談会（希望者のみ）の2部構成で、「ひきこもり親の会ネットワーク・川崎不登校」の協力により企画・運営。ゆうゆう広場たかつ（川崎市高津区溝口4-19-2）にて。',
    url: 'https://www.city.kawasaki.jp/880/page/0000190999.html',
    sourceLabel: '川崎市教育委員会報道発表資料（2026-11-25付）',
    sourceUrl: 'https://www.city.kawasaki.jp/templates/prs/880/0000191873.html',
    note: '申込受付：2026年12月15日(火)正午〜2027年1月27日(水)正午、イベントページのオンラインフォームより。定員100名（先着順、定員次第受付終了）。お子さん連れ参加可（保育なし）。',
  },

  {
    id: 'kanagawa-soudankai-2027-02-06',
    title: '不登校相談会（第2回・県西地区）',
    organizer: '神奈川県教育委員会・神奈川県学校・フリースクール等連携協議会',
    target: 'both',
    format: 'venue',
    prefecture: '神奈川県',
    eventDate: '2027-02-06',
    eventDateLabel: '2027年2月6日(土) 受付12:30〜16:00（全体会13:00〜14:30・個別相談14:30〜16:30）',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料',
    description:
      '不登校で悩む児童・生徒や保護者、教職員等を対象にした相談会。不登校経験者や保護者による座談会、フリースクール等の紹介、個別相談会（当日先着順予約）を実施。小田原合同庁舎（神奈川県西地区）にて。事前予約不要、当日会場へ。',
    url: 'https://www.pref.kanagawa.jp/docs/v3p/hutoukou/soudankai.html',
    sourceLabel: '神奈川県教育委員会公式サイト・第2回チラシPDF',
    sourceUrl: 'https://www.pref.kanagawa.jp/docs/v3p/hutoukou/soudankai.html',
    note: '会場：小田原合同庁舎（小田原駅西口より徒歩15分）。個別相談は当日先着順予約。',
  },

  {
    id: 'itabashi-hogosha-koryukai-2027-02-06',
    title: '不登校・不登校傾向の児童・生徒の保護者交流会',
    organizer: '板橋区教育委員会（教育支援センター）',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-02-06',
    eventDateLabel: '2027年2月6日(土) 14:30〜17:00',
    applicationDeadline: '2027-01-31',
    fee: 0,
    feeLabel: '無料（要申込）',
    description:
      '板橋区内在住または区立学校在籍の不登校または不登校傾向の小中学生の保護者を対象にした交流会。板橋区役所南館6階 教育支援センターにて。',
    url: 'https://www.city.itabashi.tokyo.jp/kyoikuiinkai/1055109/1059111.html',
    sourceLabel: '板橋区教育委員会公式サイト・チラシPDF（tirashi0206.pdf）',
    sourceUrl: 'https://www.city.itabashi.tokyo.jp/kyoikuiinkai/1055109/1059111.html',
    note: '申込フォームによる事前申込が必要（定員80名、先着順、キャンセルが出れば期間内は再度受付）。申込期間2027年1月12日〜1月31日。一時保育（小学3年生まで）は別途申込（申込期間1月12日〜1月22日）。',
  },

  // 2026-12-29追加：以下5件は、過去の調査で不登校との関連・日時・会場・申込URL・
  // 運営主体（いずれも自治体）は確認済みだが、参加費のみ一次情報に記載が見当たらず
  // 長期保留になっていた候補。2026-12-29のユーザー了承により運用ルール7を変更し、
  // 参加費が未確認であること自体を正直にfeeLabelへ明記したうえで掲載する
  // （feeはnull。推測で0円＝無料等とはしない）。詳細な確認経緯はプロジェクトドキュメント
  // futoukou-event-page-content-plan.mdの「2026-12-11」〜「2026-12-29」追記を参照。
  {
    id: 'sapporo-hogosha-koryukai-2027-02-04',
    title: '不登校の心配のある児童生徒の保護者交流会（第2回）',
    organizer: '札幌市教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '北海道',
    eventDate: '2027-02-04',
    eventDateLabel: '2027年2月4日(木) 13:30〜15:45',
    applicationDeadline: '2027-01-22',
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '札幌市在住で、不登校またはその心配のある小中学生の保護者を対象にした交流会。ちえりあ6階講堂（札幌市）にて。定員120名。',
    url: 'https://www.city.sapporo.jp/s338/160663.html',
    sourceLabel: '札幌市公式サイト・チラシPDF',
    sourceUrl: 'https://www.city.sapporo.jp/s338/160663.html',
    note: '申込期間：2026年12月9日〜2027年1月22日。参加費の記載は案内ページ・チラシPDFのいずれにも見当たらなかった（駐車場の「2時間無料」の記載とは別）。',
  },
  {
    id: 'setagaya-soudankai-2027-01-21',
    title: '不登校保護者相談会（1月回・北沢区民会館）',
    organizer: '世田谷区教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-01-21',
    eventDateLabel: '2027年1月21日(木)',
    applicationDeadline: '2026-12-31',
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '不登校に悩む保護者を対象にした個別相談会（抽選制）。北沢区民会館（東京都世田谷区）にて。',
    url: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    sourceLabel: '世田谷区公式サイト・チラシPDF',
    sourceUrl: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    note: '申込はオンライン予約フォーム（開催日4週間前午前9時〜3週間前午後5時の抽選制）。参加費の記載は案内ページ・チラシPDFのいずれにも見当たらなかった。',
  },
  {
    id: 'setagaya-soudankai-2027-02-12',
    title: '不登校保護者相談会（2月回・教育総合センター「にじ」）',
    organizer: '世田谷区教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-02-12',
    eventDateLabel: '2027年2月12日(金)',
    applicationDeadline: '2027-01-22',
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '不登校に悩む保護者を対象にした個別相談会（抽選制）。教育総合センター「にじ」（東京都世田谷区）にて。',
    url: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    sourceLabel: '世田谷区公式サイト・チラシPDF',
    sourceUrl: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    note: '申込はオンライン予約フォーム（開催日4週間前午前9時〜3週間前午後5時の抽選制）。参加費の記載は案内ページ・チラシPDFのいずれにも見当たらなかった。',
  },
  {
    id: 'setagaya-soudankai-2027-03-05',
    title: '不登校保護者相談会（3月回・教育総合センター「にじ」）',
    organizer: '世田谷区教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-03-05',
    eventDateLabel: '2027年3月5日(金)',
    applicationDeadline: '2027-02-12',
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '不登校に悩む保護者を対象にした個別相談会（抽選制）。教育総合センター「にじ」（東京都世田谷区）にて。',
    url: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    sourceLabel: '世田谷区公式サイト・チラシPDF',
    sourceUrl: 'https://www.city.setagaya.lg.jp/01300/23742.html',
    note: '申込はオンライン予約フォーム（開催日4週間前午前9時〜3週間前午後5時の抽選制）。参加費の記載は案内ページ・チラシPDFのいずれにも見当たらなかった。',
  },
  {
    id: 'mie-hogosha-soudankai-9',
    title: '不登校の子どもの保護者相談会（第9回）',
    organizer: '三重県教育委員会事務局生徒指導課不登校支援班',
    target: 'parent',
    format: 'venue',
    prefecture: '三重県',
    eventDate: '2027-01-08',
    eventDateLabel: '2027年1月8日(金) 13:00〜16:30',
    applicationDeadline: '2027-01-05',
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '不登校の子どもの保護者等を対象にした相談会。三重県総合教育センター1階・多目的ホール（津市大谷町12番地）にて。',
    url: 'https://www.pref.mie.lg.jp/TOPICS/m0045700159.htm',
    sourceLabel: '三重県教育委員会公式サイト',
    sourceUrl: 'https://www.pref.mie.lg.jp/TOPICS/m0045700159.htm',
    note: '申込はフォーム・電話・メールいずれか。参加費の記載は公式ページ本文に見当たらなかった。',
  },
  {
    id: 'shizuoka-webseminar-2',
    title: '続・不登校のこどもに寄り添うということ〜自己肯定感を育む〜（保護者向けWebセミナー第2回）',
    organizer: '静岡県（不登校支援ポータルサイト）',
    target: 'parent',
    format: 'online',
    prefecture: null,
    eventDate: '2027-01-30',
    eventDateLabel: '2027年1月30日(土)',
    applicationDeadline: null,
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '静岡県内在住の保護者・教育関係者向けオンラインWebセミナー第2回。自己肯定感を育むことをテーマにした、不登校の子どもに寄り添うための講座。',
    url: 'https://www.pref.shizuoka.jp/kodomokyoiku/kyoiku/futokoshien/1063503/1086912.html',
    sourceLabel: '静岡県公式サイト（不登校支援ポータルサイト）',
    sourceUrl: 'https://www.pref.shizuoka.jp/kodomokyoiku/kyoiku/futokoshien/1063503/1086912.html',
    note: '参加費の記載はページ本文・関連チラシPDFのいずれにも見当たらなかった。申込方法の詳細は公式ページを参照。',
  },
  {
    id: 'toshima-tokoshien-gakkyu-setsumeikai',
    title: '登校支援学級説明会',
    organizer: '豊島区教育委員会',
    target: 'parent',
    format: 'venue',
    prefecture: '東京都',
    eventDate: '2027-03-03',
    eventDateLabel: '2027年3月3日(水) 16:00〜17:00',
    applicationDeadline: null,
    fee: null,
    feeLabel: '参加費：要問い合わせ（一次情報に記載なし、申込時にご確認ください）',
    description:
      '子どもの登校しぶりや不登校で悩む保護者を対象とした説明会。区立小中学校に在籍または区内在住の不登校・不登校傾向の児童生徒の保護者が対象。豊島区立教育センター第1研修室にて。申し込み不要。',
    url: 'https://www.city.toshima.lg.jp/documents/55280/20260515162244.pdf',
    sourceLabel: '豊島区教育委員会 令和8年度報告資料（公式PDF）',
    sourceUrl: 'https://www.city.toshima.lg.jp/documents/55280/20260515162244.pdf',
    note: '参加費の記載は本文に見当たらなかった（「申し込み不要」は申込の要否であり参加費とは別）。',
  },

  // ── 専門職・支援者向け ──────────────────────────
  {
    id: 'shinri-office-k-3step',
    title: '3ステップで学ぶ不登校支援 -知っておきたい援助の実際-',
    organizer: '（株）心理オフィスK',
    target: 'professional',
    format: 'ondemand',
    prefecture: null,
    eventDate: null,
    eventDateLabel: 'オンデマンド配信（視聴期間無期限）・視聴時間約5時間',
    applicationDeadline: null,
    fee: 5500,
    feeLabel: '5,500円（税込）',
    description:
      '講師：八巻絢子先生（こころの相談室はたご）、大迫元祐希先生（臨床心理士・公認心理師）。臨床心理士更新ポイント有。',
    url: 'https://s-office-k.com',
    sourceLabel: 'ユーザー提供スクリーンショット（X投稿）',
  },
  {
    id: 'fukuoka-pu-freeschool-kenshu-2',
    title: 'フリースクール職員等研修会（第2回）',
    organizer: '福岡県（福岡県立大学「不登校・ひきこもりサポートセンター」委託）',
    target: 'professional',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2026-12-17',
    eventDateLabel: '2026年12月17日(木) 13:30〜14:30（個別相談会14:40〜15:30）',
    applicationDeadline: '2026-12-15',
    fee: 0,
    feeLabel: '無料',
    description:
      'フリースクール関係者等（開設予定・立ち上げたばかりの団体含む）向け。会場（福岡県立大学）・Zoom選択可。テーマ「フリースクールの役割」。',
    url: 'https://www.pref.fukuoka.lg.jp/press-release/freeschool-kenshu-r8.html',
    sourceLabel: '福岡県公式サイト',
    sourceUrl: 'https://www.pref.fukuoka.lg.jp/press-release/freeschool-kenshu-r8.html',
  },
  {
    id: 'fukuoka-pu-freeschool-kenshu-3',
    title: 'フリースクール職員等研修会（第3回）',
    organizer: '福岡県（福岡県立大学「不登校・ひきこもりサポートセンター」委託）',
    target: 'professional',
    format: 'venue',
    prefecture: '福岡県',
    eventDate: '2027-01-22',
    eventDateLabel: '2027年1月22日(金) 13:30〜14:30（個別相談会14:40〜15:30）',
    applicationDeadline: '2027-01-20',
    fee: 0,
    feeLabel: '無料',
    description: 'テーマ「フリースクールにおける連携支援」。会場（福岡県立大学）・Zoom選択可。',
    url: 'https://www.pref.fukuoka.lg.jp/press-release/freeschool-kenshu-r8.html',
    sourceLabel: '福岡県公式サイト',
    sourceUrl: 'https://www.pref.fukuoka.lg.jp/press-release/freeschool-kenshu-r8.html',
  },
  {
    id: 'aichi-ondemand-training',
    title: '不登校支援オンデマンド研修動画',
    organizer: '愛知県総合教育センター',
    target: 'professional',
    format: 'ondemand',
    prefecture: null,
    eventDate: null,
    eventDateLabel: 'オンデマンド配信（視聴期限なし）・各9〜11分×3本',
    applicationDeadline: null,
    fee: 0,
    feeLabel: '無料',
    description:
      '講師：跡見学園女子大学 小栗貴弘氏。「見守る」と「放置」の違い、ゲーム・ネットとの付き合い方等。教員研修eラーニングとしても利用可能。',
    url: 'https://www.pref.aichi.jp/soshiki/sogokyoiku-c/sr-on-demand.html',
    sourceLabel: '愛知県公式サイト（2026年6月24日更新）',
    sourceUrl: 'https://www.pref.aichi.jp/soshiki/sogokyoiku-c/sr-on-demand.html',
  },
  {
    id: 'ritsumeikan-online-training-2026',
    title: '2026年度オンライン教職員研修講座「学校風土という視点からの不登校予防」ほか',
    organizer: '独立行政法人教職員支援機構 立命館大学センター',
    target: 'professional',
    format: 'ondemand',
    prefecture: null,
    eventDate: null,
    eventDateLabel: '配信期間：2026年6月15日〜2027年2月15日',
    applicationDeadline: '2027-02-01',
    fee: 0,
    feeLabel: '無料（自由に申込可）',
    description:
      '講師：大阪大学大学院 西村倫子准教授。不登校予防を学校風土づくりの視点から考える講座。他8講座と合わせて計9講座をオンデマンド配信。',
    url: 'https://www.ritsumei.ac.jp/kyoken-n/news/detail/?id=38',
    sourceLabel: '立命館大学センター公式サイト',
    sourceUrl: 'https://www.ritsumei.ac.jp/kyoken-n/news/detail/?id=38',
  },
];

const TARGET_LABEL: Record<EventTarget, string> = {
  parent: '保護者向け',
  professional: '専門職・支援者向け',
  both: '保護者・専門職どちらも',
};

const FORMAT_LABEL: Record<EventFormat, string> = {
  online: 'オンライン',
  venue: '会場開催',
  ondemand: 'オンデマンド（いつでも視聴可）',
};

export function eventTargetLabel(target: EventTarget): string {
  return TARGET_LABEL[target];
}

export function eventFormatLabel(format: EventFormat): string {
  return FORMAT_LABEL[format];
}

// 開催日・申込締切のいずれかが過去日（JST基準）になったイベントは一覧から除外する
// （futoukou-event-feature-concept.mdで指摘した「終了済みイベントを載せ続けると実害に
// なる」という課題への対応）。オンデマンド（eventDateがnull）は、申込締切も無ければ
// 常に表示対象とする。
export function isEventCurrent(event: FutokoEvent, todayJst: string): boolean {
  const deadlineOk = !event.applicationDeadline || event.applicationDeadline >= todayJst;
  const dateOk = !event.eventDate || event.eventDate >= todayJst;
  return deadlineOk && dateOk;
}

export function getCurrentEvents(todayJst: string): FutokoEvent[] {
  return EVENTS.filter((e) => isEventCurrent(e, todayJst));
}
