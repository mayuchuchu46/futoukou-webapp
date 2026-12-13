-- どうする先生（不登校編） Supabase スキーマ
-- Supabaseのプロジェクト作成後、SQL Editorでこのファイルの内容を実行してください。
-- 既に作成済みのDBに対しては、下の create table 文は無視されます（if not exists のため）。
-- その場合は、新しく追加した列を反映するため、次の1行も実行してください（既にある場合はエラーなく無視されます）。
-- alter table consultations add column if not exists views int not null default 0;
-- 相談詳細ページの定型リアクション（lib/reactions.ts）用の列を追加した場合
-- （2026-10-16追加）、既存DBでは次を実行してください。
-- alter table consultations add column if not exists reactions jsonb not null default '{}';
-- alter table consultations add column if not exists reacted_by jsonb not null default '{}';
-- 相談詳細ページでAIの回答に対してその場で返信（ラリー）できる機能用の列を追加した場合
-- （2026-10-16追加）、既存DBでは次を実行してください。
-- alter table consultations add column if not exists parent_id uuid references consultations(id);
-- マイページサマリー（member_summaries）に、直近の相談でセーフティ上書きが発動したかの
-- フラグを追加した場合（2026-10-16追加、「一度希死念慮系の相談をしたら、ずっと同じ内容が
-- 表示されて更新されない」との指摘を受けて）、既存DBでは次を実行してください。
-- alter table member_summaries add column if not exists crisis_override boolean not null default false;
-- 子どもプロフィール機能（兄弟で不登校パターンが多いため、1アカウントで複数の子どもを
-- 分けて管理できるようにする）を追加した場合（2026-10-16追加）、既存DBでは次を実行してください。
-- create table if not exists children (
--   id uuid primary key default gen_random_uuid(),
--   member_id uuid not null references members(id),
--   name text not null,
--   grade text,
--   gender text,
--   created_at timestamptz not null default now()
-- );
-- alter table children enable row level security;
-- create index if not exists children_member_id_idx on children (member_id);
-- alter table consultations add column if not exists child_id uuid references children(id) on delete set null;
-- create index if not exists consultations_child_id_idx on consultations (child_id);
-- create table if not exists child_summaries (
--   child_id uuid primary key references children(id) on delete cascade,
--   status_summary text not null default '',
--   advice text not null default '',
--   phrasing_suggestion text not null default '',
--   environment_suggestion text not null default '',
--   school_fit_points text not null default '',
--   consultation_count int not null default 0,
--   crisis_override boolean not null default false,
--   generated_at timestamptz not null default now()
-- );
-- alter table child_summaries enable row level security;
-- 「みんなのデータ」機能（日替わりの簡単なアンケートに会員が答え、同日の回答者全体の
-- 集計グラフだけを見られる。個別の回答は非公開）を追加した場合（2026-10-16追加）、
-- 既存DBでは次を実行してください。
-- create table if not exists daily_answers (
--   id uuid primary key default gen_random_uuid(),
--   member_id uuid not null references members(id),
--   child_id uuid references children(id) on delete set null,
--   answer_date date not null,
--   question_slug text not null,
--   value text not null,
--   created_at timestamptz not null default now(),
--   unique (member_id, answer_date)
-- );
-- alter table daily_answers enable row level security;
-- create index if not exists daily_answers_date_question_idx on daily_answers (answer_date, question_slug);
-- 伴走ノートのAIサマリーが「みんなのデータ」の回答も材料として読み込むようにした場合
-- （2026-10-16追加、「メモするほど伴走ノートが充実する」を実現するため）、
-- 既存DBでは次を実行してください。
-- alter table member_summaries add column if not exists daily_answer_count int not null default 0;
-- alter table child_summaries add column if not exists daily_answer_count int not null default 0;
-- 「みんなのデータ」（daily_answers）に2つの変更をまとめて行った場合（2026-10-16追加、
-- 下の既存DB向けSQLをまだ実行していなければ、これ1回の実行でまとめて反映されます）。
-- (1) 「兄弟（複数の子どもプロフィール）がいる場合、1人分答えたらもう1人の分が
--     答えられない」不具合の修正。unique(member_id, answer_date)だと子どもを問わず
--     1日1回までに制限されてしまっていたため、子どもごとに1日1回に変更する。child_idは
--     nullable（「全体」選択時）で、Postgresの通常のunique制約はNULL同士を別物として
--     扱うため、そのままでは「全体」を選んだ場合だけ複数回答できてしまう。NULLを
--     ダミーUUIDに正規化したgenerated column（child_key）を間に挟むことで、「全体」も
--     ふくめて確実に1日1回に揃える。
-- (2) 「回答は会員登録なしでもできるが、結果グラフを見るには会員登録が必要」という
--     設計への変更。それまでは会員登録必須だったが、相談（consultations）と同じ、
--     ブラウザ単位の匿名ID（lib/uid.ts、getUid()）でも回答できるようにする。
--     member_idをnullable化し、匿名回答用にanon_uid列を追加。member_id・anon_uidの
--     どちらか一方だけが入っている状態を保証するCHECK制約を付け、匿名回答どうしの
--     重複（1日1回）はunique(anon_uid, answer_date)で防ぐ
--     （member_idがNULLの行同士はこの制約には引っかからず、別途anon_uidの制約で守られる）。
-- 既存DBでは次を実行してください。
-- alter table daily_answers add column if not exists child_key uuid generated always as (coalesce(child_id, '00000000-0000-0000-0000-000000000000'::uuid)) stored;
-- alter table daily_answers drop constraint if exists daily_answers_member_id_answer_date_key;
-- alter table daily_answers add constraint daily_answers_member_date_child_key unique (member_id, answer_date, child_key);
-- alter table daily_answers alter column member_id drop not null;
-- alter table daily_answers add column if not exists anon_uid text;
-- alter table daily_answers add constraint daily_answers_anon_date_key unique (anon_uid, answer_date);
-- alter table daily_answers add constraint daily_answers_member_or_anon_ck check ((member_id is not null) <> (anon_uid is not null));
-- 「過去の質問一覧からも回答できるようにする」変更（2026-10-17追加）。それまでは
-- 「1日1回答（今日の質問だけ）」というunique制約だったが、/todayページの「過去の質問
-- 一覧」からも、過去に出た質問（今日の質問とは別のquestion_slug）に回答できるように
-- したいため、「1日1回」ではなく「同じ質問には1人1回まで（回答し直しは可、同じ行を
-- upsertで上書き）」という制約に変更する。既存DBでは次を実行してください。
-- alter table daily_answers drop constraint if exists daily_answers_member_date_child_key;
-- alter table daily_answers add constraint daily_answers_member_slug_child_key unique (member_id, question_slug, child_key);
-- alter table daily_answers drop constraint if exists daily_answers_anon_date_key;
-- alter table daily_answers add constraint daily_answers_anon_slug_key unique (anon_uid, question_slug);
-- 「みんなのデータ」に任意コメントを添えられるようにする変更（2026-10-17追加）。
-- 既存DBでは次を実行してください。
-- alter table daily_answers add column if not exists comment text;
-- alter table daily_answers add column if not exists comment_reports int not null default 0;
-- alter table daily_answers add column if not exists comment_reported_by text[] not null default '{}';
-- alter table daily_answers add column if not exists comment_hidden boolean not null default false;
-- create index if not exists daily_answers_slug_comment_idx on daily_answers (question_slug) where comment is not null;
-- 専門家の審査状況を pending/verified/needs_fix/rejected で区別できるようにする場合
-- （2026-10-13追加）、既存DBでは次を実行してください。
-- alter table experts add column if not exists review_status text not null default 'pending';
-- alter table experts add column if not exists review_note text;
-- update experts set review_status = 'verified' where verified = true and review_status = 'pending';
-- 専門家の「本名」(name, 本人確認用)と「表示名」(display_name, 相談者への公開用)を
-- 分けられるようにする場合（2026-10-13追加）、既存DBでは次を実行してください。
-- alter table experts add column if not exists display_name text;
-- create table if not exists expert_memberships (
--   author_id text primary key,
--   expires_at timestamptz not null,
--   updated_at timestamptz not null default now()
-- );
-- Supabaseのセキュリティアドバイザーの指摘（全テーブルでRLS未設定のため、外部から直接
-- 読み書き・削除できてしまう状態）を受けて、全テーブルでRLSを有効にした場合
-- （2026-10-14追加）、既存DBでは次を実行してください。アプリは常にservice_roleキー
-- 経由でのみアクセスするため、ポリシーの追加は不要（RLSを有効にするだけでよい）。
-- alter table experts enable row level security;
-- alter table members enable row level security;
-- alter table expert_ticket_purchases enable row level security;
-- alter table consultations enable row level security;
-- alter table member_summaries enable row level security;
-- alter table sidebar_banners enable row level security;
-- alter table consents enable row level security;
-- alter table ai_limit_hits enable row level security;
-- alter table expert_memberships enable row level security;
-- alter table guidelines enable row level security;
-- カテゴリ別の「お悩み辞典」ページ（/dictionary/[category]）用。実際の相談を集約して
-- AIが要約した解説文をキャッシュするテーブル。投稿が少ないうちは検索エンジンに見せない
-- （noindex）運用にするための設計（2026-10-15追加）、既存DBでは次を実行してください。
-- create table if not exists category_summaries (
--   category text primary key,
--   overview text not null default '',
--   consultation_count int not null default 0,
--   generated_at timestamptz not null default now()
-- );
-- alter table category_summaries enable row level security;
-- テーマ（lib/searchTags.tsの候補ワード）別の「不登校お悩み辞典」ページ
-- （/dictionary/theme/[word]）用。category_summariesと同じ仕組みで、テーマ語単位の
-- AI要約解説文をキャッシュするテーブル（2026-10-15追加、「カテゴリーだけじゃなく、
-- テーマも対象にして」との指摘を受けて）、既存DBでは次を実行してください。
-- create table if not exists theme_summaries (
--   word text primary key,
--   overview text not null default '',
--   consultation_count int not null default 0,
--   generated_at timestamptz not null default now()
-- );
-- alter table theme_summaries enable row level security;
-- 希死念慮・自傷等を検知した安全上書き回答（ホットライン案内のみ）かどうかを記録する
-- crisis_detected列を追加した場合（2026-10-14追加）、既存DBでは次を実行してください。
-- alter table consultations add column if not exists crisis_detected boolean not null default false;
-- 回答の一言要約（格言シェア機能）用のone_liner列を追加した場合（2026-10-17追加）、
-- 既存DBでは次を実行してください。
-- alter table consultations add column if not exists one_liner text;
-- 新テーマ「日常生活のこと」(daily) を追加した際、consultationsのcategory CHECK制約に
-- dailyを入れ忘れていた（2026-10-14発覚）。このままではdailyでの投稿が失敗するため、
-- 既存DBでは次を実行してください。
-- alter table consultations drop constraint if exists consultations_category_check;
-- alter table consultations add constraint consultations_category_check check (category in ('body','social','school','will','approach','course','dev','home','daily','other'));
-- 新テーマ「関わり方」(approach) を追加した場合、既存DBでは次の2つも実行してください。
-- alter table consultations drop constraint if exists consultations_category_check;
-- alter table consultations add constraint consultations_category_check check (category in ('body','social','will','approach','course','other'));
-- update guidelines set categories = jsonb_set(categories, '{approach}', '{"dos": [], "donts": [], "samplePhrases": []}'::jsonb) where not (categories ? 'approach');
-- （中身の下書きを入れる場合は、このファイル下部の update guidelines ... の "approach" ブロックをコピーして個別に実行してください）
-- 利用者アカウント（ログイン機能）を追加した場合、既存DBでは次を実行してください。
-- create table if not exists members (
--   id uuid primary key default gen_random_uuid(),
--   email text not null unique,
--   password_hash text not null,
--   name text,
--   created_at timestamptz not null default now()
-- );
-- 読み放題会員（月¥800のStripeサブスクリプション）を追加した場合、既存DBでは次を実行してください。
-- alter table members add column if not exists stripe_customer_id text;
-- alter table members add column if not exists stripe_subscription_id text;
-- alter table members add column if not exists subscription_status text not null default 'inactive';
-- alter table members add column if not exists subscription_current_period_end timestamptz;
-- create index if not exists members_stripe_subscription_id_idx on members (stripe_subscription_id);
-- 専門家登録時の登録証（本人確認書類）アップロードを追加した場合、既存DBでは次を実行してください。
-- alter table experts add column if not exists license_doc_path text;
-- 本人確認完了後に登録証を自動削除する仕組み（lib/expertLicenseDoc.ts）を追加した場合、
-- 既存DBでは次を実行してください。
-- alter table experts add column if not exists verified_at timestamptz;
-- ホーム画面サイドバーの広告・アフィリエイトバナー枠を追加した場合、既存DBでは次を実行してください。
-- create table if not exists sidebar_banners (
--   id text primary key default 'default',
--   enabled boolean not null default false,
--   image_url text not null default '',
--   link_url text not null default '',
--   alt_text text not null default '',
--   updated_at timestamptz not null default now()
-- );
-- insert into storage.buckets (id, name, public) values ('expert-documents', 'expert-documents', false) on conflict (id) do nothing;
-- （このバケットはアプリがservice_roleキー経由でのみ読み書きするため、storage.objectsへの
-- 　RLSポリシーは不要。一般ユーザー・他の専門家・匿名ユーザーからは直接アクセスできない）
-- 利用者への返金と同時に専門家への報酬を無効化する仕組み（payout_status: 'void'）を
-- 追加した場合、既存DBでは次を実行してください。
-- alter table consultations drop constraint if exists consultations_payout_status_check;
-- alter table consultations add constraint consultations_payout_status_check
--   check (payout_status in ('unpaid','paid','void'));
-- 専門家回答への利用者フィードバック（役に立ったか）を追加した場合、
-- 既存DBでは次を実行してください。
-- alter table consultations add column if not exists expert_answer_helpful boolean;
-- 専門家一覧から「この専門家に相談する」を選んで質問できる機能（特定の専門家を
-- 指名した有料相談）を追加した場合、既存DBでは次を実行してください。
-- alter table consultations add column if not exists requested_expert_id uuid references experts(id);
-- 専門家への質問を「月1回無料（会員特典）／チケット（6回¥3000）／都度¥600」の
-- 3通りにした価格体系見直しを追加した場合、既存DBでは次を実行してください。
-- alter table members add column if not exists expert_credits int not null default 0;
-- alter table members add column if not exists last_free_expert_question_period_end timestamptz;
-- alter table consultations add column if not exists expert_funding text check (expert_funding in ('paid','ticket','free_monthly'));
-- create table if not exists expert_ticket_purchases (
--   stripe_session_id text primary key,
--   member_id uuid not null references members(id),
--   credits int not null,
--   created_at timestamptz not null default now()
-- );
-- 会員登録すると、別の端末・ブラウザでも相談履歴が引き継げる（member_idでの紐付け）機能と、
-- 会員の過去の相談内容をAIが踏まえて回答する機能を追加した場合、既存DBでは次を実行してください。
-- alter table consultations add column if not exists member_id uuid references members(id);
-- create index if not exists consultations_member_id_idx on consultations (member_id);
-- マイページの「AIによる状況サマリー」機能（会員の過去相談をまとめて表示）を追加した場合、
-- 既存DBでは次を実行してください。
-- create table if not exists member_summaries (
--   member_id uuid primary key references members(id),
--   status_summary text not null default '',
--   advice text not null default '',
--   consultation_count int not null default 0,
--   generated_at timestamptz not null default now()
-- );
-- 専門家プロフィールへの「プロフィール写真のアップロード」「ご自身のサービス等へのリンク」を
-- 追加した場合、既存DBでは次を実行してください。
-- alter table experts add column if not exists link_url text not null default '';
-- insert into storage.buckets (id, name, public) values ('expert-photos', 'expert-photos', true) on conflict (id) do nothing;
-- （このバケットは一般公開（public: true）。プロフィール写真は専門家一覧などで誰でも閲覧する
-- 　前提のため、登録証（expert-documents、非公開）とは別バケットにしている）
-- 専門家への報酬振込をStripe Connect（Express）経由の自動送金にした場合、
-- 既存DBでは次を実行してください。
-- alter table experts add column if not exists stripe_account_id text;
-- alter table experts add column if not exists stripe_payouts_enabled boolean not null default false;
-- alter table consultations add column if not exists stripe_transfer_id text;
-- alter table consultations add column if not exists paid_at timestamptz;
-- （StripeダッシュボードでConnect機能自体の有効化も別途必要です）
-- 伴走ノートのAIサマリーに「言葉かけの提案」「環境面の工夫の提案」を追加した場合、
-- 既存DBでは次を実行してください。
-- alter table member_summaries add column if not exists phrasing_suggestion text not null default '';
-- alter table member_summaries add column if not exists environment_suggestion text not null default '';
-- 伴走ノートのAIサマリーに「学校・居場所選びの着眼点（簡易版）」を追加した場合、
-- 既存DBでは次を実行してください。実在の学校名は出さない暫定版の着眼点提案です
-- （本格的な学校ごとの相性診断は、実在の学校データが揃うまでのカミングソーン扱い）。
-- alter table member_summaries add column if not exists school_fit_points text not null default '';
-- 会員登録時に「お知らせ・メルマガを受け取る」の同意（デフォルトOFF＝オプトイン）を
-- 追加した場合、既存DBでは次を実行してください。配信自体は別途実装予定で、今回は
-- 同意の記録のみ（2026-10-12）。
-- alter table members add column if not exists newsletter_opt_in boolean not null default false;
-- 相談への「通報する」機能（個人情報の混入・不適切な内容などを閲覧者が運営に知らせる手段。
-- 自動非表示はせず、運営が管理画面で確認するための件数記録のみ）を追加した場合、
-- 既存DBでは次を実行してください（2026-10-12）。
-- alter table consultations add column if not exists reports int not null default 0;
-- alter table consultations add column if not exists reported_by text[] not null default '{}';
-- 無料AI相談の1日10回の上限に実際に当たった人を計測するログテーブルを追加した場合、
-- 既存DBでは次を実行してください（2026-10-13）。
-- create table if not exists ai_limit_hits (
--   id uuid primary key default gen_random_uuid(),
--   author_id text not null,
--   client_ip text,
--   created_at timestamptz not null default now()
-- );
-- 新テーマ「学校との関係」(school)・「発達のこと」(dev)・「家庭・自分のこと」(home) を
-- lib/categories.ts に追加した際、このDB側の制約・ガイドライン初期値への反映が漏れていた
-- （2026-10-13発覚・修正）。既存DBでは次を実行してください。
-- alter table consultations drop constraint if exists consultations_category_check;
-- alter table consultations add constraint consultations_category_check
--   check (category in ('body','social','school','will','approach','course','dev','home','other'));
-- update guidelines set categories = jsonb_set(categories, '{school}', '{"dos": [], "donts": [], "samplePhrases": []}'::jsonb) where not (categories ? 'school');
-- update guidelines set categories = jsonb_set(categories, '{dev}', '{"dos": [], "donts": [], "samplePhrases": []}'::jsonb) where not (categories ? 'dev');
-- update guidelines set categories = jsonb_set(categories, '{home}', '{"dos": [], "donts": [], "samplePhrases": []}'::jsonb) where not (categories ? 'home');
-- （中身の下書きを入れる場合は、このファイル下部の update guidelines ... の "school"/"dev"/"home" ブロックをコピーして個別に実行してください）
-- サンプル相談9件（body/social/will/course/school/approach/dev/home/other）について、
-- 既存DBでは次を実行してください。
-- ※回答の文字数は何度か調整している。最終的に、lib/prompt.tsの実際のAI回答の目標値
--   （専門家の有料回答＝300文字以上を想定に対し、AIは100文字程度に短縮）に合わせて、
--   「①状況の受け止め（一言）」「②今日からできる一手（一言）」の2段落・100文字前後に統一した
--   （2026-10-13）。元の9件は既に本番DBに投入済みのため、INSERTではなく
--   質問文（投入時点のもの）をキーにしたUPDATEで本文を差し替える。
-- update consultations set
--   question = '3週間前、提出物を出し忘れたことを担任の先生にクラス全員の前で注意されました。それ以来、小4の娘は学校に行かなくなり、先生の名前を聞くだけで固まってしまいます。本人の中で何が起きているのか、親としてどう動けばいいのか、整理できずにいます。',
--   answer = '人前で叱られたことが理由そのものです。

-- 担任には経過だけ事実として伝え、保健室登校など出席扱いになる制度を確認してみましょう。'
-- where category = 'school' and author_id = 'seed'
--   and question = '小4の娘が、担任の先生に提出物を忘れたことを強く叱られてから学校に行けなくなりました。先生とどう関わればいいか分かりません。';
--
-- update consultations set
--   question = '毎日つい「学校どうするの」って聞いてしまう自分に、正直疲れてきました。中1の息子が不登校になって、もう3ヶ月。息子も私の顔色をうかがってる気がして、顔を合わせるのも気まずいです。',
--   answer = '毎日その言葉をかけるのは、真剣に考えているからです。

-- 今日から1週間、学校の話題は持ち出さず、朝晩の挨拶だけ続けてみてください。'
-- where category = 'approach' and author_id = 'seed'
--   and question = '中1の息子が不登校になって3ヶ月。毎日「学校どうするの」と聞いてしまい、本人も私もしんどくなっています。';
--
-- update consultations set
--   question = '授業中に席を立つ、忘れ物が多い、宿題も進まない……先生から次々に指摘されるようになったのは、小3の息子です。本人も「どうせできない」と言って学校を渋るようになりました。発達の特性を疑ったほうがいいんでしょうか。',
--   answer = '「どうせできない」は、自信が下がっているサインです。

-- まずはスクールカウンセラーに具体的なエピソードを伝え、今日からできる工夫を一緒に探しましょう。'
-- where category = 'dev' and author_id = 'seed'
--   and question = '小3の息子が、授業中じっとしていられない・忘れ物が多いと先生から度々指摘され、本人も嫌になって行き渋るようになりました。発達障害を疑った方がいいでしょうか。';
--
-- update consultations set
--   question = '正直に言うと、夫と対応方針が合わなくて、話すたびケンカになります。先日はついに子どもの前で怒鳴ってしまって、自分でもまずいと分かってます。でもどう直せばいいのか分かりません。',
--   answer = '子どもの前での言い合いを後悔しているなら変えられます。

-- 話し合いは子どもが見ていない時間に移す、と今日ひとつだけ決めてみてください。'
-- where category = 'home' and author_id = 'seed'
--   and question = '子どもが不登校になってから、夫と対応方針が合わず、話すたびに喧嘩になります。子どもの前でも言い合いをしてしまいました。';
--
-- update consultations set
--   question = '不登校になって半年が経ちます。娘に理由を聞いても「よく分からない」と言うばかりで、どこから手をつければいいのか分かりません。',
--   answer = 'きっかけが分からないのは珍しくありません。

-- まずは1週間、起床・食事・睡眠の時間を記録してみましょう。'
-- where category = 'other' and author_id = 'seed'
--   and question = '小5の娘が不登校になってから半年経ちますが、きっかけが本人にもはっきり分からないと言います。何から手をつければいいでしょうか。';
--
-- update consultations set
--   question = 'ここ2週間、毎朝「お腹痛い」と言って学校に行きたがりません。小児科で検査しても異常なしと言われ、仮病なのか分からず困っています。',
--   answer = '2週間続く腹痛は、体の状態も確認したいサインです。

-- 朝と起立後の脈拍を3日間測り、差が大きければその記録を持って小児科を受診しましょう。'
-- where category = 'body' and author_id = 'seed'
--   and question = '小5の息子が、ここ2週間毎朝「お腹痛い」と言って学校に行きたがりません。小児科で検査しても異常なしと言われました。仮病なんでしょうか。';
--
-- update consultations set
--   question = 'クラスでのトラブルをきっかけに、もう1ヶ月学校に行っていません。本人は「クラスには戻りたくない」の一点張りで、中2の娘とどう話せばいいのか悩んでいます。',
--   answer = 'クラスのトラブルがきっかけなら、戻る以外の道もあります。

-- 別室登校や保健室登校など、選べる選択肢を今週中に書き出してみましょう。'
-- where category = 'social' and author_id = 'seed'
--   and question = '中2の娘がクラスでのトラブルをきっかけに1ヶ月不登校です。本人は「クラスには戻りたくない」と言っています。';
--
-- update consultations set
--   question = '「学校の意味が分からない」と言い出してから、小6の息子は1週間学校を休んでいます。叱っても響かず、どう声をかけたらいいのか分かりません。',
--   answer = '「学校の意味が分からない」は、叱っても響きにくいサインです。

-- まず1週間叱るのをやめて、好きなことを1つ見つけて褒めてみてください。'
-- where category = 'will' and author_id = 'seed'
--   and question = '小6の息子が「学校の意味が分からない」と言い出し、1週間休んでいます。叱っても効果がありません。';
--
-- update consultations set
--   question = '進路を決める時期になりましたが、中3の娘は不登校のまま、高校に行くのか通信制にするのか決められずにいます。',
--   answer = '進路を今すぐ決めなくても大丈夫です。

-- まずは見学だけできる学校を1校、一緒に探してみましょう。'
-- where category = 'course' and author_id = 'seed'
--   and question = '中3の娘が不登校のまま進路を決める時期になりました。高校に行くのか、通信制にするのか、本人も決められずにいます。';
-- 学校ごとの「相性メモ」機能（学校詳細ページで、会員の相談履歴の蓄積から「今のお子さんに
-- 合いそうかどうか」を整理する）を追加した場合（2026-10-22追加）、既存DBでは次を実行して
-- ください。
-- create table if not exists member_school_fit_notes (
--   member_id uuid not null references members(id),
--   school_no int not null,
--   fit_note text not null default '',
--   consultation_count int not null default 0,
--   generated_at timestamptz not null default now(),
--   primary key (member_id, school_no)
-- );
-- alter table member_school_fit_notes enable row level security;
-- create table if not exists child_school_fit_notes (
--   child_id uuid not null references children(id) on delete cascade,
--   school_no int not null,
--   fit_note text not null default '',
--   consultation_count int not null default 0,
--   generated_at timestamptz not null default now(),
--   primary key (child_id, school_no)
-- );
-- alter table child_school_fit_notes enable row level security;
-- 学校詳細ページの「お気に入り保存」機能を、未ログイン時のlocalStorageだけでなく
-- 会員アカウントにも紐づけて他端末でも見られるようにした場合（2026-10-22追加）、
-- 既存DBでは次を実行してください。
-- create table if not exists favorites (
--   id uuid primary key default gen_random_uuid(),
--   member_id uuid not null references members(id) on delete cascade,
--   type text not null,
--   no int not null,
--   name text not null,
--   meta text,
--   created_at timestamptz not null default now(),
--   unique (member_id, type, no)
-- );
-- alter table favorites enable row level security;
-- create index if not exists favorites_member_id_idx on favorites (member_id);

create extension if not exists "pgcrypto";

create table if not exists experts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null, -- 本名（本人確認用。登録証の氏名と照合するため、運営のみが参照する）
  display_name text, -- 相談者に公開される表示名。未設定ならnameをそのまま表示する（2026-10-13追加）
  credential text not null default '公認心理師',
  license_number text not null default '', -- 資格の登録番号など、本人確認用に申告してもらう情報
  license_doc_path text, -- 登録証（画像/PDF）のStorageパス。非公開バケット（expert-documents）に保存し、
                          -- 一般には公開しない。管理画面で署名付きURLを発行して運営のみ確認する。
  bio text not null default '',
  photo_url text,
  link_url text not null default '', -- 専門家ご本人のサービス・サイトなどへの任意リンク（一覧に公開表示）
  stripe_account_id text, -- 報酬振込用のStripe Express（Connect）アカウントID
  stripe_payouts_enabled boolean not null default false, -- Stripe側の本人確認・口座情報登録が完了し、振込を受け取れる状態か
  verified boolean not null default false, -- 運営が資格を確認したらtrueにする。falseの間は回答できない
  verified_at timestamptz, -- 本人確認（verified=true）にした時刻。登録証（license_doc_path）の自動削除の起点に使う
  -- 審査状況の内訳（2026-10-13追加）。verifiedは「回答できるかどうか」の判定に
  -- 引き続き使う（既存コードとの互換のため残す）が、それだけだと「未確認（pending）」
  -- 「差し戻し（needs_fix・本人に直してもらい再提出待ち）」「却下（rejected・登録不可）」
  -- の3つを区別できず、却下した相手が管理画面の「本人確認待ち」に残り続けてしまう。
  -- review_statusでこの3状態＋verifiedを区別し、review_noteに運営からの
  -- コメント（差し戻しの理由・本人向けの一言）を入れる。
  review_status text not null default 'pending', -- 'pending' | 'verified' | 'needs_fix' | 'rejected'
  review_note text, -- 運営から本人向けのコメント（差し戻し理由・却下時の一言など）。ダッシュボードに表示
  -- 本人確認の方法（2026-10-30追加）。登録証の画像・PDFを個人運営のサイトに
  -- アップロードすること自体を専門家側が躊躇する可能性があるため、
  -- 「オンライン通話で画面上に見せてもらい、運営が目視で確認する」方式を選べるように
  -- した。'call'の場合はlicense_doc_pathが空のままでよい（画像自体を保存しないため）。
  verification_method text not null default 'upload', -- 'upload' | 'call'
  -- 対応できる相談カテゴリ（lib/categories.tsのキー）。保健師など資格の分野が
  -- 増えることを見据え、資格種別と1対1対応にせず、専門家本人の判断で複数選んで
  -- もらう（2026-10-30追加）。
  specialty_categories text[] not null default '{}',
  -- 先輩保護者（経験者）が「保護者視点で話せる」学校名（複数可）。以前はbio（自己紹介文）の
  -- 自由記述にお子さんの学校名を書いてもらい、それをilikeでテキスト一致させる方式だったが、
  -- 専用の入力欄が欲しいとの要望を受けて追加（2026-10-31）。bioでのマッチングも引き続き
  -- 残し、こちらは精度を上げるための追加の構造化入力という位置づけ。
  experienced_school_names text[] not null default '{}',
  -- オンライン通話・チャットリレーの予約ページURL（MOSH・ストアカ等、外部サービスで
  -- 専門家・先輩保護者本人が運用する予約・決済ページを想定。2026-11-01追加）。
  -- link_url（ご本人のサービス・サイトへの一般的な任意リンク）とは別に持つ。こちらは
  -- プロフィールページの「オンラインで相談する」ボタンの行き先として使う専用欄。
  -- 顔出し・顔出しなし・声のみ・チャットのみの選択は当日Zoom等の画面上で行うため、
  -- どうする先生側ではモード別にURLを分けない（1つのURLで足りる）。
  online_consult_url text not null default '',
  -- 経歴確認（2026-11-03追加）。田村さんの提案を受けて、資格の確認（登録証アップロード）
  -- とは別に、実務経験の分野・年数を本人の自己申告で入力してもらい、プロフィールに
  -- 経歴として表示する。[{ "field": "児童福祉分野", "years": "5" }, ...] の形のJSON配列。
  -- 分野の選択肢はlib/careerFields.ts（CAREER_FIELD_OPTIONS）で管理。経験者
  -- （先輩保護者）には資格前提の分野選択肢が合わないため、専門家のみが使う想定だが、
  -- カラム自体は共通のexpertsテーブルに置く（空配列のままでよい）。
  career_fields jsonb not null default '[]',
  -- 保有資格（その他・複数可、2026-11-03追加）。creditentialは「専門家か経験者か」の
  -- 判定フラグ（SENPAI_CREDENTIAL）としてもコード全体で使われているため単一値のまま
  -- 残し、兼任資格はこちらの別カラムで表現する（例：公認心理師が主資格で、
  -- スクールカウンセラーも兼任している場合、credential='公認心理師',
  -- other_credentials=['スクールカウンセラー']）。
  other_credentials text[] not null default '{}',
  created_at timestamptz not null default now()
);
-- アプリは常にservice_roleキー経由でのみ読み書きし、anon/authenticatedロールで
-- 直接アクセスすることは無いため、ポリシーは追加せずRLSを有効にするだけでよい
-- （Supabaseのセキュリティアドバイザーの指摘を受けて2026-10-14追加）。
alter table experts enable row level security;

-- 専門家登録証（本人確認書類）用の非公開バケット。
-- アプリは常にservice_roleキー経由でのみ読み書きするため、storage.objectsへの
-- RLSポリシーは不要（一般ユーザー・他の専門家・匿名ユーザーからは直接アクセスできない）。
insert into storage.buckets (id, name, public)
values ('expert-documents', 'expert-documents', false)
on conflict (id) do nothing;

-- 専門家プロフィール写真用の公開バケット（専門家一覧などで誰でも閲覧する前提）。
insert into storage.buckets (id, name, public)
values ('expert-photos', 'expert-photos', true)
on conflict (id) do nothing;

-- 利用者（保護者）アカウント。メール／パスワードでの登録・ログイン・ログアウトに加え、
-- 読み放題会員（月¥800のStripeサブスクリプション）の状態もこのテーブルで管理する。
-- consultations テーブルが member_id で参照するため、consultations より先に作成する。
create table if not exists members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text,
  created_at timestamptz not null default now(),
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text not null default 'inactive', -- inactive / active / past_due / canceled 等（Stripeのsubscription.statusをほぼそのまま記録）
  subscription_current_period_end timestamptz,
  expert_credits int not null default 0, -- 専門家への質問チケット残数（6回¥3000パック購入分）
  last_free_expert_question_period_end timestamptz, -- 直近で「月1回無料」枠を使った時点のsubscription_current_period_end。
                                                     -- 現在のsubscription_current_period_endより古ければ、新しい周期＝無料枠が復活している。
  newsletter_opt_in boolean not null default false -- 「お知らせ・メルマガを受け取る」への同意。特定電子メール法のオプトイン
                                                     -- 要件に合わせ、登録時チェックボックスのデフォルトはOFF。配信機能自体は未実装で、
                                                     -- 今は同意の記録のみ（2026-10-12）。
);
alter table members enable row level security;

create index if not exists members_stripe_subscription_id_idx on members (stripe_subscription_id);

-- 子どもプロフィール（2026-10-16追加）。「兄弟で不登校のパターンが多い」ため、
-- 1つの会員アカウントで複数の子ども（例：息子・娘）を分けて管理できるようにする。
-- 相談するとき（任意）にどの子についての相談か選べるようになり（consultations.child_id）、
-- 伴走ノート（member_summaries→子ども単位ではchild_summaries）もこの子ども単位で分かれる。
-- 子どもプロフィールを1人も作っていない会員は、従来通り「アカウント全体で1つのノート」
-- という今までの挙動のまま変わらない（lib/memberSummary.ts参照）。
create table if not exists children (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id),
  name text not null, -- 「息子」「娘」「◯◯（ニックネーム）」等、自由入力
  grade text, -- 相談する画面での学年の初期値に使う（毎回選び直せる）
  gender text,
  created_at timestamptz not null default now()
);
alter table children enable row level security;

create index if not exists children_member_id_idx on children (member_id);

-- 学校詳細ページ（学びの多様化学校・フリースクール・通信制高校・オンライン
-- フリースクール）の「お気に入り保存」機能（2026-10-22追加）。未ログイン時は
-- ブラウザのlocalStorage（dsk_favorites、lib/favorites.ts）だけに保存されるが、
-- 会員登録・ログイン時にこのテーブルへ引き継ぎ、他の端末でも見られるようにする
-- （app/api/favorites/route.ts参照）。type+noは学校の種類（school/free/tsushin/online）
-- と各データ内の番号の組で、1件の学校・施設を指す。
create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references members(id) on delete cascade,
  type text not null,
  no int not null,
  name text not null, -- 一覧表示用に保存時点の学校名をそのまま持たせる（データ側の名称が変わっても表示は保存時点のまま）
  meta text, -- 一覧表示用の補足（都道府県+市区町村等、カテゴリごとに内容が変わる）
  created_at timestamptz not null default now(),
  unique (member_id, type, no)
);
alter table favorites enable row level security;

create index if not exists favorites_member_id_idx on favorites (member_id);

-- 「みんなのデータ」機能（2026-10-16追加）。日替わりの簡単なアンケート（起床時間・
-- 朝ごはん等、lib/dailyQuestions.ts参照）に答える。answer_dateは「最後に答えた（更新
-- した）日付」の記録用で、一意制約には使わない（下記参照）。
-- 個別の回答は本人専用（伴走ノートの材料にする想定）で、他の人には公開しない。
-- 公開するのは「この質問にみんなはどう答えているか」という同じ質問の累計集計のみ
-- （app/api/daily-question/route.ts参照）。
-- 一意制約は「同じ質問には1人（子どもプロフィールごと）1回まで、回答し直しは
-- upsertで上書き」。当初は「1日1回答（今日の質問だけ）」で answer_date を一意制約に
-- 含めていたが、/todayページの「過去の質問一覧」からも、今日の質問とは別の過去の
-- question_slugに回答できるようにしたため、answer_dateではなくquestion_slugを
-- 一意制約のキーにする方式に変更した（2026-10-17）。
-- 子どもプロフィール（兄弟）ごとに別々に答えられるようにするため、会員の一意制約は
-- member_id・question_slugだけでなくchild_idも含める。child_idはnullable（「全体」選択時）
-- で、通常のunique制約はNULL同士を別物として扱ってしまう（＝「全体」を選んだ場合だけ
-- 同じ質問に何回でも答えられてしまう）ため、NULLをダミーUUIDに正規化したgenerated
-- column（child_key）を間に挟み、「全体」もふくめて確実に質問ごと1回に揃える
-- （2026-10-16、「兄弟の場合、1人分答えたらもう1人の分が答えられない」不具合の修正）。
-- 「回答は会員登録なしでもできるが、結果グラフを見るには会員登録が必要」という設計
-- （2026-10-16変更）のため、member_idはnullableにし、匿名の場合はconsultationsと同じ
-- ブラウザ単位の匿名ID（lib/uid.ts、getUid()）をanon_uidに入れる。member_id・anon_uidの
-- どちらか一方だけが入っていることをCHECK制約で保証し、匿名回答の質問ごと1回は
-- unique(anon_uid, question_slug)で防ぐ（member_idがNULLの行同士は会員側のunique制約
-- には引っかからないため、別立てのこの制約が必要）。
create table if not exists daily_answers (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references members(id),
  anon_uid text,
  child_id uuid references children(id) on delete set null,
  child_key uuid generated always as (coalesce(child_id, '00000000-0000-0000-0000-000000000000'::uuid)) stored,
  answer_date date not null,
  question_slug text not null,
  value text not null,
  created_at timestamptz not null default now(),
  constraint daily_answers_member_or_anon_ck check ((member_id is not null) <> (anon_uid is not null)),
  unique (member_id, question_slug, child_key),
  unique (anon_uid, question_slug),

  -- 「みんなのデータ」に任意コメントを添えられるようにする機能（2026-10-17追加）。
  -- 「同じように悩んでいる人がいるんだ」という実感を持ちやすくする狙い。自由記述の
  -- コメントはモデレーション手段が無いとリスクが高い（過去にconsultationsへの
  -- コメント機能を同じ理由で一度削除した経緯がある）ため、consultationsの通報機能
  -- （reports/reported_by）と同じ考え方で、コメント単位の通報・非表示の仕組みを
  -- 最初から用意している。
  comment text,
  comment_reports int not null default 0,
  comment_reported_by text[] not null default '{}',
  comment_hidden boolean not null default false
);
alter table daily_answers enable row level security;

create index if not exists daily_answers_date_question_idx on daily_answers (answer_date, question_slug);
create index if not exists daily_answers_slug_comment_idx on daily_answers (question_slug) where comment is not null;

-- 専門家への質問チケットパック（¥3000で6回分）の購入履歴。Stripeチェックアウトの
-- session_idを主キーにすることで、確認エンドポイントが何度呼ばれてもチケットが
-- 二重に付与されないようにする（insertが1回しか成功しない）。
create table if not exists expert_ticket_purchases (
  stripe_session_id text primary key,
  member_id uuid not null references members(id),
  credits int not null,
  created_at timestamptz not null default now()
);
alter table expert_ticket_purchases enable row level security;

create table if not exists consultations (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('body','social','school','will','approach','course','dev','home','daily','other')),
  question text not null,
  answer text not null default '',
  grade text,
  gender text,
  author_id text not null,
  member_id uuid references members(id), -- 投稿時にログイン中だった会員。別端末・別ブラウザでも履歴を追えるようにするための紐付け
  client_ip text,
  likes int not null default 0,
  liked_by text[] not null default '{}',
  reactions jsonb not null default '{}', -- 定型リアクション（lib/reactions.ts）のタイプ別件数。例: {"empathy": 3, "same": 1}
  reacted_by jsonb not null default '{}', -- 同上、タイプ別の反応済みuid一覧（同じ人の多重カウント防止・トグル用）。例: {"empathy": ["u_xxx"]}
  views int not null default 0,
  reports int not null default 0, -- 「通報する」が押された件数（自動非表示はせず、運営が管理画面で確認するための記録）
  reported_by text[] not null default '{}', -- 通報済みのuid一覧（同じ人の多重通報で件数が膨らまないようにするため）
  created_at timestamptz not null default now(),
  hidden boolean not null default false, -- 運営が非表示にした相談

  -- 公認心理師への有料相談
  request_type text not null default 'ai' check (request_type in ('ai','expert')),
  price_jpy int,                       -- 利用者が支払った金額
  paid boolean not null default false, -- Stripe決済が完了したか
  stripe_session_id text,
  expert_id uuid references experts(id),
  requested_expert_id uuid references experts(id), -- 利用者が専門家一覧から指名した相談先（未指名ならnull＝誰でも回答可）
  expert_status text check (expert_status in ('pending','answered')),
  expert_answer text,
  -- expert_statusが'answered'になった時刻（2026-12-04追加）。TOPページの「最新の
  -- 専門家・経験者の回答」フィード（components/LatestAnswersTeaser.tsx）で、
  -- 元の相談の投稿日時（created_at）ではなく実際に回答がついた時刻で新しい順に
  -- 並べるために必要。回答元が3箇所（app/api/expert/answer、
  -- app/api/expert/public-answer、app/api/admin/experts/verify）あり、
  -- いずれもexpert_status: 'answered'をセットする箇所で合わせて記録する。
  -- 導入前に既に回答済みだった行はnullのまま（フィード側ではcreated_atに
  -- フォールバックするが、本来の回答時刻より古く出る可能性がある）。
  expert_answered_at timestamptz,
  expert_payout_jpy int,               -- 専門家への報酬額（振込管理用）
  payout_status text not null default 'unpaid' check (payout_status in ('unpaid','paid','void')), -- void: 返金により報酬を無効化
  stripe_transfer_id text, -- 報酬をStripe Connect経由で振込済みの場合、その送金（Transfer）ID
  paid_at timestamptz, -- 報酬を振込済みにした時刻
  refunded boolean not null default false, -- 期限超過等でStripe側を返金した場合にtrue
  expert_answer_helpful boolean, -- 専門家回答への利用者フィードバック（null=未評価, true=役に立った, false=役に立たなかった）
  -- 専門家質問の財源（都度払い／チケット消費／月1回無料枠／ボランティア協力期間中の無償）。
  -- request_type='expert'のみ使用。'volunteer'は2026-10-31追加：決済代行会社の乗り換え
  -- 作業中、利用者には無料で開放しつつ、専門家・先輩保護者にはボランティアで協力してもらう
  -- 期間の記録用（lib/config.tsのEXPERT_VOLUNTEER_MODE参照）。
  expert_funding text check (expert_funding in ('paid','ticket','free_monthly','volunteer')),

  -- 希死念慮・自傷等を検知し、lib/prompt.tsの安全上書き（ホットライン案内のみを返す）が
  -- 発動したAI回答かどうか。従来はこの判定結果がどこにも保存されておらず、結果ページ側は
  -- 小さな注意書き1行のみで、専門家・公的支援への導線が目立たなかった。「隠すのではなく、
  -- しっかりした流れを作りたい」との要望を受け、app/api/consult/route.ts側で
  -- answer.includes('0120-0-78310')によりこの列に記録し、結果ページで目立つ専用の
  -- 案内カードを出すために使う（2026-10-14）。
  crisis_detected boolean not null default false,

  -- 相談詳細ページで、AIの回答に対してその場で返信（ラリー）できる機能用（2026-10-16追加）。
  -- nullなら新規の相談。値があれば、その相談（元の質問・回答）への続きとして作られたもの。
  -- 続きは一覧・テーマ別件数には出さず、元の相談の詳細ページの中でだけ表示する
  -- （lib/consultations.ts・tag-counts・themeSummary・sitemapで parent_id is null を条件に追加）。
  parent_id uuid references consultations(id),

  -- どの子どもについての相談か（任意、2026-10-16追加）。ログイン中の会員が子どもプロフィール
  -- （childrenテーブル）を作っている場合、相談する画面で選べる。選ばなければnullのまま
  -- （兄弟での使い分けをしていない会員は今まで通り気にしなくてよい）。
  child_id uuid references children(id) on delete set null,

  -- 回答を一言に要約した「格言」（20字程度）。相談直後に本回答とは別の軽量なAI呼び出しで
  -- 生成し、結果ページのシェアカード画像・Xシェア文に使う（2026-10-17追加）。
  -- crisis_detectedな回答（安全上書き）では生成しない＝nullのまま
  -- （命に関わる場面でシェア導線を出さない方針、isCrisis分岐と同じ考え方）。
  -- 生成に失敗してもnullのままにして本回答の保存は妨げない（app/api/consult/route.ts参照）。
  one_liner text,

  -- 「子供の言葉、ほんとはこう」（/kotoba）由来の投稿にだけ入る、構造化された解釈データ
  -- （2026-11-07追加）。answer列には従来通り一覧プレビュー・SEO用にプレーンテキストの
  -- 全文を入れておくが、結果ページ（app/result/[id]/page.tsx）はこの列があれば
  -- タグ・見分けるヒント・返し方を分けたカード表示に切り替える（「テキストが長すぎる」
  -- との指摘を受けて、/kotobaの入力画面と同じ整理された見た目にするため）。
  -- 通常の相談（/ask経由）ではnullのまま。
  kotoba_interpretations jsonb
);
alter table consultations enable row level security;

create index if not exists consultations_member_id_idx on consultations (member_id);
create index if not exists consultations_parent_id_idx on consultations (parent_id);
create index if not exists consultations_child_id_idx on consultations (child_id);
-- 「最新の専門家・経験者の回答」フィード用（2026-12-04追加）。
create index if not exists consultations_expert_answered_at_idx on consultations (expert_answered_at desc);

-- 専門家・先輩保護者がオンライン相談リンク（online_consult_url）を未設定の場合に、
-- 回答を読んだ利用者が「直接相談をリクエストする」ボタンを押すと1件ここに記録される
-- （2026-11-01追加。「専門家にその機会を促す」との依頼を受けて、リンクを設定済みなら
-- そこへ直接案内し、未設定ならリクエストとして記録して専門家側のダッシュボードに
-- 件数を表示する方式にした。メール等の通知基盤はまだ無いため、in-app表示で代替）。
create table if not exists consult_requests (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references experts(id),
  consultation_id uuid references consultations(id),
  author_id text,
  created_at timestamptz not null default now()
);
alter table consult_requests enable row level security;
create index if not exists consult_requests_expert_id_idx on consult_requests (expert_id);

-- マイページに表示する「今のお子さんの状況」のAIサマリー。会員の過去の相談をまとめて
-- 生成し、ここにキャッシュする（毎回のページ表示でAIを呼び直さないようにするため）。
-- consultation_count は生成時点でのその会員の相談件数。マイページ表示時にこの値と
-- 実際の件数を比較し、増えていれば再生成する（lib/memberSummary.ts）。
-- crisis_override は、生成時点で直近3件以内にcrisis_detectedな相談があったか
-- （＝セーフティ上書き文面として生成したか）のフラグ。件数が変わっていなくても、
-- このフラグが現在の状態と変わっていれば再生成する（2026-10-16追加。「一度希死念慮系の
-- 相談をしたら、ずっと同じ内容が表示されて更新されない」との指摘を受けて）。
create table if not exists member_summaries (
  member_id uuid primary key references members(id),
  status_summary text not null default '',
  advice text not null default '',
  phrasing_suggestion text not null default '',
  environment_suggestion text not null default '',
  school_fit_points text not null default '',
  consultation_count int not null default 0,
  crisis_override boolean not null default false,
  -- 「みんなのデータ」（daily_answers）の回答件数も、相談件数と同じ仕組みでサマリーの
  -- 再生成トリガーに使う（2026-10-16追加。メモするほど伴走ノートが充実する、という
  -- 狙いを実現するため）。生成時点での件数を記録し、増えていれば再生成する。
  daily_answer_count int not null default 0,
  generated_at timestamptz not null default now()
);
alter table member_summaries enable row level security;

-- 子どもごとの伴走ノート（2026-10-16追加）。member_summariesと全く同じ形だが、
-- 子どもプロフィール（children）単位でキャッシュする。子どもプロフィールを作っている
-- 会員が、相談する画面でどの子の相談か選んでいた場合、その子のノートはここに生成される
-- （lib/memberSummary.ts参照）。子どもプロフィールを作っていない会員は、今まで通り
-- member_summaries（アカウント全体で1つのノート）のまま。
create table if not exists child_summaries (
  child_id uuid primary key references children(id) on delete cascade,
  status_summary text not null default '',
  advice text not null default '',
  phrasing_suggestion text not null default '',
  environment_suggestion text not null default '',
  school_fit_points text not null default '',
  consultation_count int not null default 0,
  crisis_override boolean not null default false,
  daily_answer_count int not null default 0,
  generated_at timestamptz not null default now()
);
alter table child_summaries enable row level security;

-- 学校ごとの「相性メモ」（2026-10-22追加）。「この学校がうちの子に合うか合わないかって、
-- 相談するごとにわかってくると良くない？」との要望を受けて追加。member_summaries/
-- child_summariesと同じキャッシュの考え方で、見ている学校（school_no、lib/data/
-- manabiTayoukaGakko.tsのno）ごとに相性メモを分けて持てるようにしたもの。会員登録済みの
-- 人のみ対象（lib/schoolFit.ts参照）。
create table if not exists member_school_fit_notes (
  member_id uuid not null references members(id),
  school_no int not null,
  fit_note text not null default '',
  consultation_count int not null default 0,
  generated_at timestamptz not null default now(),
  primary key (member_id, school_no)
);
alter table member_school_fit_notes enable row level security;

create table if not exists child_school_fit_notes (
  child_id uuid not null references children(id) on delete cascade,
  school_no int not null,
  fit_note text not null default '',
  consultation_count int not null default 0,
  generated_at timestamptz not null default now(),
  primary key (child_id, school_no)
);
alter table child_school_fit_notes enable row level security;

-- カテゴリ別「お悩み辞典」ページ（/dictionary/[category]）のAI解説文キャッシュ。
-- 投稿が少ない段階で薄い内容のままインデックスされないよう、ページ側で
-- consultation_count が一定件数（lib/categorySummary.tsのDICTIONARY_INDEX_THRESHOLD）
-- を超えるまではnoindexにする（2026-10-15追加）。
create table if not exists category_summaries (
  category text primary key,
  overview text not null default '',
  consultation_count int not null default 0,
  generated_at timestamptz not null default now()
);
alter table category_summaries enable row level security;

-- テーマ（lib/searchTags.tsの候補ワード）別の「不登校お悩み辞典」ページ
-- （/dictionary/theme/[word]）用。category_summariesと同じ仕組みで、テーマ語単位の
-- AI要約解説文をキャッシュする（2026-10-15追加、「カテゴリーだけじゃなく、テーマも
-- 対象にして」との指摘を受けて）。
create table if not exists theme_summaries (
  word text primary key,
  overview text not null default '',
  consultation_count int not null default 0,
  generated_at timestamptz not null default now()
);
alter table theme_summaries enable row level security;

-- ホーム画面（PCの広い画面のみ）のサイドバーに表示する、差し替え可能な広告・アフィリエイト
-- バナー枠。管理画面（/admin）から画像URL・リンク先・代替テキスト・表示ON/OFFを編集する。
-- 1行だけの設定（id='default'）で、バナー枠は今のところ1つのみ。
create table if not exists sidebar_banners (
  id text primary key default 'default',
  enabled boolean not null default false,
  image_url text not null default '',
  link_url text not null default '',
  alt_text text not null default '',
  updated_at timestamptz not null default now()
);
alter table sidebar_banners enable row level security;

create table if not exists consents (
  id uuid primary key default gen_random_uuid(),
  author_id text not null,
  client_ip text,
  agreed_at timestamptz not null default now()
);
alter table consents enable row level security;

-- 無料AI相談の1日あたり上限（1人10回）に実際に当たった人がどれくらいいるかを
-- 計測するためのログ。「10回を超えてもっと使いたい人」向けの有料プランを
-- 本格的に作るかどうかを、ここの件数を見てから判断する（2026-10-13追加）。
-- 同一IP・全体の上限（20回/300回）に当たったケースはここには記録しない
-- （知りたいのはあくまで「個人単位で10回を使い切る人がどれだけいるか」のため）。
create table if not exists ai_limit_hits (
  id uuid primary key default gen_random_uuid(),
  author_id text not null,
  client_ip text,
  created_at timestamptz not null default now()
);
alter table ai_limit_hits enable row level security;

-- 「子供の言葉、ほんとはこう」機能（トップの入口ミニツール、2026-11-06追加）専用の
-- レート制限用ログ。ログイン不要で使える想定のため author_id ではなく、
-- lib/uid.ts の匿名ブラウザID（uid）とIPの両方で数える。危険信号（自殺念慮等）の
-- 一次フィルタに当たった場合はAI呼び出し自体を行わないため、ここには記録しない
-- （実際にAPIコストが発生したリクエストだけを数える）。
create table if not exists kotoba_honyaku_log (
  id uuid primary key default gen_random_uuid(),
  uid text,
  client_ip text,
  created_at timestamptz not null default now()
);
alter table kotoba_honyaku_log enable row level security;

-- 「親のご褒美クラブ」機能（トップの入口ミニツール、2026-11-10追加）専用のレート制限用
-- ログ。kotoba_honyaku_logと同じ考え方で、ログイン不要のため author_id ではなく
-- lib/uid.ts の匿名ブラウザID（uid）とIPの両方で数える。危険信号（自殺念慮等）の
-- 一次フィルタに当たった場合はAI呼び出し自体を行わないため、ここには記録しない。
create table if not exists gohoubi_log (
  id uuid primary key default gen_random_uuid(),
  uid text,
  client_ip text,
  created_at timestamptz not null default now()
);
alter table gohoubi_log enable row level security;

-- [旧モデル・現在は未使用] かつては専門家への都度質問（¥500）を一度払うと、その日から
-- 30日間、他の人の専門家回答も読み放題になる特典を、匿名のブラウザID（author_id）単位で
-- このテーブルに記録していた。2026-10-10 決定の価格体系（月¥800の会員登録／都度¥500の
-- 専門家質問の2階建て）への移行により、読み放題の判定は members テーブルの
-- subscription_status（アカウント単位）に一本化したため、このテーブルはもう参照されない。
-- 既存データが残っていても実害はないため、削除せずそのまま残している。
create table if not exists expert_memberships (
  author_id text primary key,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);
alter table expert_memberships enable row level security;

create table if not exists guidelines (
  id text primary key default 'default',
  supervised boolean not null default false, -- true になるのは、公認心理師が内容を確認・承認した後のみ
  supervised_by text,
  last_reviewed timestamptz,
  categories jsonb not null default '{
    "body":    {"dos": [], "donts": [], "samplePhrases": []},
    "social":  {"dos": [], "donts": [], "samplePhrases": []},
    "school":  {"dos": [], "donts": [], "samplePhrases": []},
    "will":    {"dos": [], "donts": [], "samplePhrases": []},
    "approach":{"dos": [], "donts": [], "samplePhrases": []},
    "course":  {"dos": [], "donts": [], "samplePhrases": []},
    "dev":     {"dos": [], "donts": [], "samplePhrases": []},
    "home":    {"dos": [], "donts": [], "samplePhrases": []},
    "other":   {"dos": [], "donts": [], "samplePhrases": []}
  }'::jsonb
);
alter table guidelines enable row level security;

insert into guidelines (id) values ('default') on conflict (id) do nothing;

-- 下書きの対応方針（未監修）。supervised は false のまま。
-- 公認心理師が内容を確認し、問題なければ supervised を true・supervised_by を名前にしてください。
-- アプリ側は supervised が false の間、「監修済み」とは表示せず、AIへの指示も「下書き」扱いにしています。
update guidelines set categories = '{
  "body": {
    "dos": [
      "起立性調節障害など身体的な要因の可能性を考え、小児科や起立性調節障害外来での検査を勧める",
      "起床時と起立時の脈拍など、具体的な記録をとってから受診すると診断の助けになることを伝える",
      "怠けているとは決めつけず、身体症状として受け止める姿勢を保つ",
      "無理に登校させず、本人の体調に合わせて生活リズムを一緒に整える"
    ],
    "donts": [
      "気合が足りない、甘えているといった精神論で片付けない",
      "検査で異常なしと言われただけで終わらせず、心理的要因や学校環境の確認も並行して行う",
      "本人の前でどうしてできないのと問い詰めない"
    ],
    "samplePhrases": [
      "お腹が痛いの、つらいね。まずは体のことを一緒に調べてみよう",
      "学校に行けなくても、あなたのせいじゃないよ"
    ]
  },
  "social": {
    "dos": [
      "クラスに戻る以外の選択肢（別室登校、保健室登校、オンライン授業など）を一緒に整理する",
      "戻りたくないという気持ちをまず受け止め、理由を急かさずに聞く",
      "学校側に、トラブルの経緯や現在の対応状況を確認する"
    ],
    "donts": [
      "気にしすぎ、そんなことでと本人の感じ方を否定しない",
      "本人の同意なしに、相手の子やクラス全体に事情を広めない",
      "無理に仲直りしなさいと対面を迫らない"
    ],
    "samplePhrases": [
      "クラスに戻る以外にも、できることはいろいろあるよ",
      "何があったか、話せるところだけ教えてくれる？"
    ]
  },
  "school": {
    "dos": [
      "担任やスクールカウンセラーと、無理のない範囲で早めに情報共有し、連携の窓口をつくる",
      "出席の扱いについて、保健室登校・別室登校・オンライン出席など、学校ごとの制度を確認する",
      "学校に相談する際は、本人の気持ちを代弁しすぎず、先に本人の意向を確認する"
    ],
    "donts": [
      "学校との連絡を本人に任せきりにしない（保護者が窓口になる）",
      "一度の対応がうまくいかなかったからと、学校を頼ること自体をやめない",
      "先生の対応への不満を、本人の前で感情的に話さない"
    ],
    "samplePhrases": [
      "学校の先生と少し話してみようと思うけど、いい？",
      "行けるときだけでも、先生に顔を見せられる方法を一緒に考えてみようか"
    ]
  },
  "will": {
    "dos": [
      "叱る・説得するのを一旦やめて、学校以外で学んでいること・興味を持っていることを認める",
      "学校の意味が分からないという言葉の背景にある気持ちを聞く",
      "小さなできたを一緒に見つけて言葉にする"
    ],
    "donts": [
      "将来どうするのといった不安を煽る言葉で追い詰めない",
      "他の子と比較しない",
      "登校を条件にした交換条件を出さない"
    ],
    "samplePhrases": [
      "今、学校に行く意味が見えなくなってるんだね",
      "それ、すごく詳しいね"
    ]
  },
  "approach": {
    "dos": [
      "「学校に行く・行かない」の話題を毎日は持ち出さず、まずは安心して過ごせる家庭の雰囲気を優先する",
      "話したくなった時にいつでも聞く姿勢を示し、話してくれたこと自体を認める",
      "生活リズム（食事・睡眠・外出）など、学校以外の小さな土台から一緒に整える"
    ],
    "donts": [
      "いつになったら行くのと期限を迫るような聞き方をしない",
      "他のきょうだいや周りの子と比べない",
      "不安な気持ちをぶつけるように叱ったり、態度で責めたりしない"
    ],
    "samplePhrases": [
      "今日は何も聞かないから、ゆっくりしてていいよ",
      "話したくなったらいつでも聞くからね"
    ]
  },
  "course": {
    "dos": [
      "今すぐ決めなくていいという前提を、本人と共有する",
      "見学だけできる学校やオンライン説明会など、負担の少ない情報収集から始める",
      "通信制高校・フリースクール・高卒認定など、複数の選択肢があることを伝える"
    ],
    "donts": [
      "普通の高校に行かないと将来が、という決めつけをしない",
      "本人の意思を確認せずに願書や申込みを進めない"
    ],
    "samplePhrases": [
      "高校に行く・行かないを、今すぐ決めなくて大丈夫だよ",
      "見るだけ、話を聞くだけでもいいところを探そう"
    ]
  },
  "dev": {
    "dos": [
      "気になる様子があれば、スクールカウンセラーや発達外来など専門機関への相談を選択肢として伝える",
      "診断の有無にかかわらず、本人が実際に困っていることに目を向けて対応を考える",
      "得意・不得意の差が大きいことを、わがままではなく特性として理解する姿勢を持つ"
    ],
    "donts": [
      "保護者の判断だけで診断名を決めつけない",
      "診断がついていない段階で、発達障害だからと本人に伝えない",
      "他の子どもと比べて能力を評価しない"
    ],
    "samplePhrases": [
      "得意なことと苦手なこと、両方あっていいんだよ",
      "困っていること、一緒に整理してみようか"
    ]
  },
  "home": {
    "dos": [
      "保護者自身が一人で抱え込まず、自治体の相談窓口や家族内での役割分担を検討する",
      "夫婦間で対応方針に差がある場合は、子どもの前で対立を見せないようにしつつ、二人で話す時間を持つ",
      "保護者自身の心身の余裕を保つことも、子どもへの対応の土台になると伝える"
    ],
    "donts": [
      "保護者自身を責めすぎない（原因探しより、今できることに目を向ける）",
      "家庭内の対立を子どもに仲裁させない",
      "一人で全てを背負おうとしない"
    ],
    "samplePhrases": [
      "あなた一人で頑張らなくていいんですよ",
      "ご夫婦で少し役割分担してみるのはどうでしょう"
    ]
  },
  "other": {
    "dos": [
      "相談内容の背景（きっかけ、期間、変化）を整理する",
      "他のテーマ（身体的要因・友人関係・学校との関係・本人の意思・関わり方・進路・発達のこと・家庭のこと）に近い部分があれば、それぞれの対応方針も参考にする"
    ],
    "donts": [
      "情報が少ない段階で、断定的な原因を決めつけない"
    ],
    "samplePhrases": [
      "まずは状況を一緒に整理してみよう"
    ]
  }
}'::jsonb
where id = 'default';

-- サンプルデータ（デザインプロトタイプと同じ3件）
-- 2026-10-13: 9件のサンプル相談の出だしが「〇年生の〇〇が」という同じ型に
-- 偏っているとの指摘を受け、この4件（新規DB向け初期データ）も出だしを変えた。
-- 本番DBには元の文言で投入済みのため、下の「新規DB向け初期データここまで」の
-- 後ろにある migration コメント（UPDATE）で本番側も揃える。
insert into consultations (category, question, answer, author_id, likes) values
('body', 'ここ2週間、毎朝「お腹痛い」と言って学校に行きたがりません。小児科で検査しても異常なしと言われ、仮病なのか分からず困っています。',
 '2週間続く腹痛は、体の状態も確認したいサインです。

朝と起立後の脈拍を3日間測り、差が大きければその記録を持って小児科を受診しましょう。',
 'seed', 12),
('social', 'クラスでのトラブルをきっかけに、もう1ヶ月学校に行っていません。本人は「クラスには戻りたくない」の一点張りで、中2の娘とどう話せばいいのか悩んでいます。',
 'クラスのトラブルがきっかけなら、戻る以外の道もあります。

別室登校や保健室登校など、選べる選択肢を今週中に書き出してみましょう。',
 'seed', 8),
('will', '「学校の意味が分からない」と言い出してから、小6の息子は1週間学校を休んでいます。叱っても響かず、どう声をかけたらいいのか分かりません。',
 '「学校の意味が分からない」は、叱っても響きにくいサインです。

まず1週間叱るのをやめて、好きなことを1つ見つけて褒めてみてください。',
 'seed', 15),
('course', '進路を決める時期になりましたが、中3の娘は不登校のまま、高校に行くのか通信制にするのか決められずにいます。',
 '進路を今すぐ決めなくても大丈夫です。

まずは見学だけできる学校を1校、一緒に探してみましょう。',
 'seed', 61)
on conflict do nothing;
-- 新規DB向け初期データここまで

-- 2026-10-30: 外部リンク（/out 経由）のクリック計測。
-- 記録するのは「どのリンク(link_id)を・どの画面から(src)・いつ・どのホストへ」だけ。
-- IPアドレス・User-Agent・ユーザーIDなど個人を特定しうる情報は保存しない。
-- RLSを有効にしてポリシーを作らない＝service_role（サーバー側）だけが読み書きできる。
create table if not exists outbound_clicks (
  id bigint generated always as identity primary key,
  link_id text not null,
  src text,
  target_host text not null,
  created_at timestamptz not null default now()
);
create index if not exists outbound_clicks_link_idx on outbound_clicks (link_id, created_at desc);
alter table outbound_clicks enable row level security;

-- 専門家の本人確認方法（オンライン通話で確認／登録証アップロード）と、対応できる
-- 相談カテゴリを追加した場合（2026-10-30追加）、既存DBでは次を実行してください。
-- alter table experts add column if not exists verification_method text not null default 'upload';
-- alter table experts add column if not exists specialty_categories text[] not null default '{}';

-- 先輩保護者が「保護者視点で話せる学校名」を専用欄で入力できるようにした場合
-- （2026-10-31追加）、既存DBでは次を実行してください。
-- alter table experts add column if not exists experienced_school_names text[] not null default '{}';

-- 専門家質問の財源にボランティア協力期間中の'volunteer'を追加した場合（2026-10-31追加、
-- 決済代行会社の乗り換え作業中、無償ボランティアとして利用者に無料開放する対応）、
-- 既存DBでは次を実行してください。
-- alter table consultations drop constraint if exists consultations_expert_funding_check;
-- alter table consultations add constraint consultations_expert_funding_check
--   check (expert_funding in ('paid','ticket','free_monthly','volunteer'));

-- 専門家・先輩保護者のプロフィールページに「オンラインで相談する」ボタンを追加した場合
-- （2026-11-01追加。MOSH等の外部予約・決済ページへのリンクを専門家本人に設定してもらう。
-- 予約・決済・通話システム自体は自前で作らず、本人が用意した外部サービスにリンクするだけ
-- にする方針）、既存DBでは次を実行してください。
-- alter table experts add column if not exists online_consult_url text not null default '';

-- 専門家の「経歴確認」（実務分野・年数の自己申告、2026-11-03追加）を追加した場合、
-- 既存DBでは次を実行してください。
-- alter table experts add column if not exists career_fields jsonb not null default '[]';

-- 専門家の「保有資格（その他・複数可）」を追加した場合（2026-11-03追加、兼任資格を
-- 持つ方が多いとの指摘を受けて）、既存DBでは次を実行してください。
-- alter table experts add column if not exists other_credentials text[] not null default '{}';

-- kotoba（/kotoba）由来の投稿を、結果ページでタグ・見分けるヒント・返し方に分けた
-- カード表示にするための構造化データ列を追加した場合（2026-11-07追加、「テキストの
-- 返事が長すぎる」との指摘を受けて）、既存DBでは次を実行してください。
-- alter table consultations add column if not exists kotoba_interpretations jsonb;

-- 専門家・先輩保護者が、共有の回答待ちキューにある相談を「あとで見る」として一旦
-- 除外できる仕組み（2026-11-07追加）。「数字がずっと残っているより、一度確認した
-- ものは確認済みとして扱い、バッジの件数は未確認のものだけにしたい」との要望を
-- 受けて追加。共有キュー（誰でも拾える）なので、誰か1人が「あとで見る」にしても
-- 他の専門家・先輩保護者のキューからは消えない＝本人ごとの状態として持つ。
create table if not exists expert_consultation_reviews (
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null references consultations(id) on delete cascade,
  expert_id uuid not null references experts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (consultation_id, expert_id)
);
alter table expert_consultation_reviews enable row level security;

-- 施設・学校の「費用」「特徴タグ」の自己申告（2026-11-07追加）。競合の不登校支援
-- ポータル（CoCon等）には費用・特徴タグがあるが、どうする先生には無かった。運営が
-- Web調査で全施設分を埋めるのは非現実的なため、施設・学校の関係者・利用経験者本人に
-- 申告してもらい、運営が内容を確認（承認）したものだけをページに表示する
-- （lib/facilityInfo.ts, lib/data/facilityFeatures.ts参照）。expertsのreview_status
-- と同じ考え方で3状態（pending/approved/rejected）を持つ。1つの施設に複数回
-- 提案されることもあるため、施設単位でユニーク制約は設けず、表示側（getApprovedFacilityInfo）
-- で最新の承認済み1件だけを採用する。
create table if not exists facility_info_submissions (
  id uuid primary key default gen_random_uuid(),
  facility_type text not null, -- 'free' | 'alternative' | 'online'
  facility_no int not null, -- 各lib/data/*.tsのno（FREE_SCHOOLS等）
  facility_name text not null default '', -- 表示用に保存（データ更新で名称が変わった場合の手掛かり）
  fee text, -- 費用（自由記述。例：「月額20,000円〜」）
  features text[] not null default '{}', -- lib/data/facilityFeatures.tsの固定語彙のみ
  submitter_role text not null default 'parent', -- 'staff'（運営関係者）| 'parent'（利用者・保護者）
  submitter_contact text, -- 確認が必要な場合のみ運営が利用。一般には公開しない
  note text, -- 自由記述の補足
  -- 施設自身が提供する写真（2026-11-07追加、「スクールの写真イメージを入れたい」との
  -- 要望を受けて）。施設・学校自体の写真は、公式サイト等からの無断転載も、AI生成による
  -- 実在校の見た目の再現もできない（app/gakko/school/[no]/page.tsx等のコメント参照）
  -- ため、唯一正確に出せる方法として、施設自身にこの提案フォームからアップロードして
  -- もらい、運営の承認を経て公開する。facility-photos（公開バケット）に保存し、
  -- 公開URLをそのまま入れる。
  photo_url text,
  status text not null default 'pending', -- 'pending' | 'approved' | 'rejected'
  -- 学校側課金プランの土台（2026-11-07追加）。承認済み（approved）の提案に対して
  -- 運営が手動でON/OFFする「優先掲載」フラグ。決済の自動化はまだ行わず、運営の
  -- 判断で手動運用する（/admin）。trueの施設は一覧で上位表示・バッジ表示になる
  -- （lib/facilityInfo.ts の getFeaturedFacilityNos 参照）。
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists facility_info_submissions_lookup_idx
  on facility_info_submissions (facility_type, facility_no, status);
alter table facility_info_submissions enable row level security;

-- 施設提供の写真用の公開バケット（施設ページで誰でも閲覧する前提）。
insert into storage.buckets (id, name, public)
values ('facility-photos', 'facility-photos', true)
on conflict (id) do nothing;
create index if not exists expert_consultation_reviews_expert_id_idx on expert_consultation_reviews (expert_id);

-- 公開側の結果ページから、まだ登録していない専門家・経験者がその場で回答を書き、
-- その場で簡易登録（先輩保護者は資格・登録証不要）もできるようにする機能（2026-11-07
-- 追加）。「これを読んだ経験者や専門家がコメント入れるみたいな、その流れで登録する
-- みたいな」との要望を受けて追加。「登録のハードルが高い」という懸念に対しては、
-- 書く行為自体は登録前でもできるようにしつつ、本人確認（verified化）が済むまでは
-- 内容を公開しない設計にすることで対応した（運営の確認を経ないまま、不特定多数が
-- 書いた回答が保護者の目に触れることを避ける）。運営が本人確認を承認した時点で、
-- この行の内容をconsultations.expert_answerへ反映し、この行は削除する
-- （app/api/admin/experts/verify/route.ts参照）。
create table if not exists expert_pending_answers (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references experts(id) on delete cascade,
  consultation_id uuid not null references consultations(id) on delete cascade,
  answer text not null,
  created_at timestamptz not null default now(),
  unique (expert_id, consultation_id)
);
alter table expert_pending_answers enable row level security;
create index if not exists expert_pending_answers_consultation_id_idx on expert_pending_answers (consultation_id);

-- 各学校・施設の詳細ページに、その施設について気軽に書ける「口コミ」機能（2026-11-07
-- 追加）。「この学校の口コミを書く、みたいな流れにして気軽にかける動線作れると
-- いいのかな」との提案を受けて追加。既存の経験者プロフィール（experts.bio・
-- experienced_school_names）に学校名を書いてもらう仕組みとは別に、施設ごとに
-- 書き込める口コミを独立したデータとして持つ（1人のbioは1つしかないため、複数の
-- 施設について別々の内容を書きたい場合に対応できない）。学校の種類（school・
-- alternative・free・teiji・tsushin・online）ごとにデータセット（no）が分かれている
-- ため、facility_type・facility_noの組で特定の1件を指す。facility_nameは投稿時点の
-- 施設名のスナップショット（一覧データの名称が変わっても口コミ自体の文脈が
-- 分かるように保持する）。
-- 公開側の結果ページの回答（expert_pending_answers）と同じ理由で、未登録のまま
-- 書いた口コミも、運営の本人確認（verified化）が完了するまではpublished=falseの
-- まま非公開にしておく（app/api/expert/public-review/route.ts参照）。本人確認済みの
-- 専門家・経験者が書いた場合はpublished=trueで即時公開する。運営が承認した時点で、
-- その人のpublished=falseの行をまとめてtrueにする（app/api/admin/experts/verify/route.ts参照）。
create table if not exists school_reviews (
  id uuid primary key default gen_random_uuid(),
  expert_id uuid not null references experts(id) on delete cascade,
  facility_type text not null,
  facility_no text not null,
  facility_name text not null,
  body text not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  unique (expert_id, facility_type, facility_no)
);
alter table school_reviews enable row level security;
create index if not exists school_reviews_facility_idx on school_reviews (facility_type, facility_no);
create index if not exists school_reviews_expert_id_idx on school_reviews (expert_id);

-- 学校ページの口コミに表示する名前を、経験者プロフィール（experts.name/display_name）
-- とは別に持てるようにする（2026-11-08追加）。「口コミに実名・プロフィールと同じ
-- 名前が出ると、学校名（そのページ自体が特定の学校のページ）と組み合わさって
-- 子どもが特定されるのが嫌」との指摘を受けて追加。未入力ならこれまでどおり
-- プロフィールの表示名にフォールバックする（既存の投稿にも影響しない）。
alter table school_reviews add column if not exists author_label text;

-- 「親のご褒美クラブ」の投稿をTOP/専用ページで公開する「みんなのご褒美」機能
-- （2026-11-14追加）。gohoubi_log（レート制限用、本文を保存しない）とは別に、
-- 公開表示用にここへ本文・AIの労いコメント・提案をまとめて保存する。
-- 2026-11-10の実装時点では「公開前提にすると書きにくくなる」との考えで非公開運用
-- だったが、「せっかくだから投稿をTOPで流したい」との方針変更を受けて新設した。
-- ログイン不要の匿名投稿のため、通報（reports/reported_by）とhidden（運営による
-- 非表示）で最低限のモデレーションのみ行う（consultationsと同じ考え方）。
create table if not exists gohoubi_posts (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  encouragement text not null default '',
  suggestions jsonb not null default '[]',
  uid text,
  client_ip text,
  reports int not null default 0,
  reported_by text[] not null default '{}',
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table gohoubi_posts enable row level security;
create index if not exists gohoubi_posts_created_at_idx on gohoubi_posts (created_at desc);

-- 「みんなのご褒美」投稿への「褒めワードのスタンプ」機能（2026-11-14追加）。
-- consultationsのreactions/reacted_by（lib/reactions.ts、定型リアクション）と
-- 同じ仕組みをgohoubi_posts向けに追加する。既存のempathy/same/cheer
-- （共感・連帯用）とは別の、ご褒美投稿向けの「褒める」用の語彙
-- （lib/gohoubiReactions.ts）を使う。
alter table gohoubi_posts add column if not exists reactions jsonb not null default '{}';
alter table gohoubi_posts add column if not exists reacted_by jsonb not null default '{}';

-- 会員（members）・専門家/経験者（experts）どちらのログインにも「パスワードを
-- 忘れた方」の再設定フローが一切存在しなかったため追加（2026-11-21、「会員登録の
-- 時さ、パスワード忘れた場合どうするんだっけ？」との指摘を受けて）。メール宛に
-- 送る使い捨てトークン（crypto.randomBytesで生成した64文字のランダム文字列）と
-- その有効期限を保存する。有効なトークンでパスワードを更新したら、再利用され
-- ないようこの2カラムはNULLに戻す（app/api/account/reset-password、
-- app/api/expert/reset-passwordで実施）。
alter table members add column if not exists reset_token text;
alter table members add column if not exists reset_token_expires_at timestamptz;
create index if not exists members_reset_token_idx on members (reset_token);

alter table experts add column if not exists reset_token text;
alter table experts add column if not exists reset_token_expires_at timestamptz;
create index if not exists experts_reset_token_idx on experts (reset_token);

-- 「どうする先生語録」機能（2026-11-29追加）。どうする先生が毎日朝・夜にXへ投稿する
-- オリジナルの語録（ひとこと）を保存し、/gorokuページで一覧公開する。
-- lib/goroku.ts（AI生成）・app/api/cron/post-goroku/route.ts（Vercel Cronから
-- 1日2回起動し、生成→X投稿→ここへ保存までを行う）を参照。
-- [2026-12-13] どうする先生語録（goroku_posts）機能は「イマイチ」との指摘を受けて
-- 削除した。このファイルへのテーブル定義も合わせて削除。本番Supabase側のテーブル
-- 自体は手動管理のため残っている可能性があり、不要なら本人がSupabase側で
-- `drop table if exists goroku_posts;` を実行して削除すること。

-- 1つの相談に対して、専門家・経験者の回答を複数件（表示のみ）載せられるようにする
-- 追加テーブル（2026-12-04追加）。「相談は何件でも掲載でいいよ」との指示を受けて導入。
-- これまでconsultations.expert_answer（1件のみ）が「主回答」で、既に主回答が
-- ついた相談に別の専門家・経験者が回答した場合、承認処理（app/api/admin/experts/
-- verify/route.ts）が黙ってその回答を削除していた（ijdさんの回答が消えた不具合）。
-- 今後は主回答が既についている相談への新しい回答はこちらのテーブルへ保存し、
-- 相談詳細ページ（/result/[id]）で主回答の下に追加で表示する。
-- 今回は「表示だけ複数対応」（推奨案）のスコープのため、報酬計算（expert_payout_jpy）・
-- 振込集計（/api/admin/payout/run）・参考になった評価（expert_answer_helpful）・
-- 「稼働状況」の主集計は、引き続きconsultations側の主回答のみを対象とする
-- （このテーブルの行は対象外）。
create table if not exists consultation_extra_answers (
  id uuid primary key default gen_random_uuid(),
  consultation_id uuid not null references consultations(id) on delete cascade,
  expert_id uuid not null references experts(id) on delete cascade,
  answer text not null,
  created_at timestamptz not null default now()
);
alter table consultation_extra_answers enable row level security;
create index if not exists consultation_extra_answers_consultation_id_idx on consultation_extra_answers (consultation_id);
create index if not exists consultation_extra_answers_expert_id_idx on consultation_extra_answers (expert_id);

-- イベント・セミナー情報（/gakko?type=event）に、会員（専門家・経験者・一般会員）が
-- 自分でイベントを投稿できるようにする機能（2026-12-13追加）。facility_info_submissions
-- と同じ「投稿→pending→運営がapprove/reject」のパターンを踏襲。
--
-- 2026-12-08〜09に、ユーザー提供情報をもとに掲載した「APCA西澤哲先生特別セミナー」が
-- 実際には不登校と無関係な内容だったことが判明し削除する事態になった。この教訓から、
-- イベントは誰でも即時に一覧へ反映されるのではなく、運営が内容（不登校との関連・
-- 開催日等）を確認してから公開する設計にしている（即時公開にはしない）。
--
-- 承認後の表示は lib/eventSubmissions.ts の getApprovedEventSubmissions() が
-- status='approved' の行を lib/data/events.ts の FutokoEvent 互換の形に変換して返し、
-- 既存の静的EVENTS配列とマージして一覧・個別ページに出す。
create table if not exists event_submissions (
  id uuid primary key default gen_random_uuid(),

  -- イベント本体の情報（lib/data/events.tsのFutokoEvent型と同じ項目構成）
  title text not null,
  organizer text not null,
  target text not null, -- 'parent' | 'professional' | 'both'
  format text not null, -- 'online' | 'venue' | 'ondemand'
  prefecture text, -- 会場開催の場合のみ
  event_date date, -- オンデマンド（視聴期限なし）はnull
  event_date_label text not null,
  application_deadline date,
  fee integer not null default 0,
  fee_label text not null,
  description text not null,
  url text not null,
  photo_url text, -- チラシ画像（任意、lib/eventPhoto.ts参照）

  -- 投稿者情報（運営の確認・連絡用。既存のexperts／membersアカウントでログインした
  -- 人だけが投稿できるため、どちらか一方のIDが入る）
  submitter_expert_id uuid references experts(id),
  submitter_member_id uuid references members(id),
  -- 投稿者が選んだ「どの立場での投稿か」の表示ラベル。ログイン種別
  -- （experts/membersのどちらでログインしたか）から機械的に決まるものとは別に、
  -- 本人の選択を尊重して保持する（専門家が個人の立場で一般イベントを投稿する
  -- 場合等を考慮）。
  submitter_role text not null default 'general', -- 'professional' | 'experienced' | 'general'
  submitter_name text not null,
  submitter_contact text, -- 運営からの確認連絡用（メールアドレス等）

  -- 審査状況
  status text not null default 'pending', -- 'pending' | 'approved' | 'rejected'
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists event_submissions_status_idx on event_submissions (status);
alter table event_submissions enable row level security;

-- イベント投稿にチラシ画像を添付できるようにする変更（2026-12-13追加）。
-- 既存DBでは次を実行してください。
-- alter table event_submissions add column if not exists photo_url text;
insert into storage.buckets (id, name, public)
values ('event-photos', 'event-photos', true)
on conflict (id) do nothing;
