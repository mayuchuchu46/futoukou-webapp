// 定時制高校（全日制高校に併設された夜間部・昼間部等を含む）の全国データ。
//
// 文部科学省は定時制高校の学校数・生徒数等の統計は公表しているが（2024年時点で全国613校、
// うち約90%が公立。2013年は669校で減少傾向。出典: マネーポストWEB
// https://www.moneypost.jp/1295666 ）、学校名を含む全国一覧を一本で公表してはいない。
// 全国高等学校定時制通信制教育振興会等の加盟校一覧も確認できなかった（2026-10-28時点）。
// そのため、各都道府県教育委員会が公開している定時制高校一覧・入学者選抜実施要項・
// 学校要覧等のPDF/Webページを一次資料として、都道府県ごとに調査して収集している。
//
// 「パレットスクール」（埼玉県）・「チャレンジスクール」（東京都）・「クリエイティブスクール」
// （神奈川県）等、都道府県ごとに異なる名称を持つ多部制（昼間部・夜間部・三部制等）・単位制の
// 定時制高校（不登校経験者・中途退学者等を主な対象とすることが多い）も、通常の定時制課程
// （全日制高校に併設された夜間部など）も、ともにこのデータに含める。schoolCategoryフィールドで
// 区別する。
//
// 推測によるデータ追加は行わない（市区町村・部制・支援体制等を資料で確認できない場合は
// フィールドを省略する）。確認できた事実には出典を明記する。
export type TeijiseiHighSchool = {
  no: number;
  prefecture: string;
  municipality?: string; // 資料で確認できた場合のみ
  name: string;
  publicPrivate: '公立' | '私立' | '国立';
  // 設置者（教育委員会名・学校法人名等）。確認できた場合のみ。
  operator?: string;
  // 全日制高校に併設された定時制課程か、定時制単独校（多部制等）か。
  // 'attached' = 全日制高校等に併設された定時制課程
  // 'standalone' = 定時制単独校（多部制・単位制の独立校など）
  schoolCategory?: 'attached' | 'standalone';
  // 部制（確認できた場合のみ。例: '夜間部のみ', '三部制（午前部・午後部・夜間部）'）
  parts?: string;
  // 課程の仕組み（確認できた場合のみ。例: '単位制', '学年制'）
  curriculumType?: string;
  // 都道府県・学校独自の通称（例: 埼玉県の「パレットスクール」、東京都の「チャレンジスクール」）
  nickname?: string;
  officialUrl?: string;
  // 支援体制・入学条件等、資料で確認できた固有情報（無ければ省略）
  note?: string;
};

export const teijiseiHighSchools: TeijiseiHighSchool[] = [
  // ===== 埼玉県（23校） =====
  // 出典: 令和9年度入学者選抜 課程別・学科別募集校一覧 https://www.pref.saitama.lg.jp/documents/282982/93beppyo_r09.pdf
  //       志願者数資料 https://www.pref.saitama.lg.jp/documents/268192/r802101430shigansha.pdf
  //       戸田翔陽 部制詳細 https://www.pref.saitama.lg.jp/documents/277139/110_todashouyou_r9.pdf
  //       吉川美南 部制詳細 https://www.pref.saitama.lg.jp/documents/277139/144_yoshikawaminami_tei_r9.pdf
  //       パレットスクールの呼称・経緯 https://namiki-masatoshi.com/03/0331/619_1.html https://www.juku-coaching01.com/others/pallet/
  { no: 1, prefecture: '埼玉県', name: '埼玉県立上尾高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://ageo-h.spec.ed.jp/', note: '夜間定時制で、4年間での卒業を目指す課程。普通科・商業科各1クラスずつ4学年合計8クラス編成。給食16:55〜17:35のあと17:45〜21:00に4時限（45分授業）を実施し、21:00〜22:00に部活動を行う日課。部活動は運動部（バドミントン・軟式野球・バスケットボール・ダンス）と文化部（軽音楽・商業研究・漫画研究・ベジタブル）があり、近年の進路実績では就職8社（センコー、ALSOK埼玉等）、進学は放送大学・埼玉大学（夜間主コース）等の大学短大6校、専門学校3校の例がある。' },
  { no: 2, prefecture: '埼玉県', name: '埼玉県立朝霞高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.asaka-h.spec.ed.jp/tei/', note: '埼玉県教育委員会公表の「活性化・特色化方針（スクール・ポリシー）」によれば、生徒数は84人（男61・女23、令和8年5月1日現在）。アクセスは東武東上線朝霞駅より徒歩20分、または西武バス「幸町三丁目交差点」下車徒歩3分。目指す学校像は「勤労を愛し、誠実で、他の人権を尊重し、協力し合える社会性のある生徒を育成する」。国語・数学・英語の必履修科目を2年間に分けて分割履修するなど基礎学力の定着を重視し、1・2年次に簿記を開設して資格取得を支援する。部活動は陸上競技部・バスケットボール部・バドミントン部・軟式野球部・写真映像部の5部で、授業終了後の午後9時から10時まで活動し、活動日は週1〜3回。定時制通信制の地区・県・全国大会に出場でき、令和元年度に軟式野球部が21年ぶりに県大会優勝・全国大会出場、令和7年度にはバスケットボール部が県大会3位、陸上部が走幅跳で全国大会に出場、バドミントン部がダブルスで県大会3位となった。朝霞・新座地区唯一の定時制高校として開設された学校で、令和3年度時点の資料では開設から54年を経過していた（全日制の朝霞高等学校自体は昭和38年創立）。' },
  { no: 3, prefecture: '埼玉県', name: '埼玉県立浦和高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://urawa-h.spec.ed.jp/', note: '定時制（普通科、男子）で、給食は全員給食制。アクセスはJR京浜東北線「北浦和」駅東口より徒歩10分（東武バス「浦高前」下車も可、駐車スペースなし）。部活動は全日制とは別に定時制独自で運営されており、サッカー部（部員7名、全国大会予選・関東予選等に出場）、バスケットボール部、定時制唯一の文化部であるメディア研究部（全日制文化祭にも出展歴あり）、硬式テニス部などがある。' },
  { no: 4, prefecture: '埼玉県', name: '埼玉県立浦和第一女子高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://urawaichijo-h.spec.ed.jp/', note: '定時制（普通科、女子）。部活動にダンス部・漫画研究部・バスケットボール部がある。文化祭は例年11月に実施（第70回は令和8年11月13日開催、会場は2号館2階）され、在校生家族や卒業生、招待を受けた中学生とその保護者等が来場できる。' },
  { no: 5, prefecture: '埼玉県', name: '埼玉県立大宮商業高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://omiyasyogyo-ch.spec.ed.jp/', note: '定時制の前身は1948年設立の「埼玉県大宮高等学校定時制」で、同年372名が入学。1952年に全日制商業科設置とともに現校名に改称し、1956年に県立移管、2004年に創立60周年記念式典を実施した。近年の定時制入学者数は令和7年度8名、令和8年度12名で推移。部活動では定時制生徒が花や野菜を育てる園芸部「宮商ガーデン」があり、商品開発「みそぽてとチュィール」にも定時制生徒会が参加した実績がある。' },
  { no: 6, prefecture: '埼玉県', name: '埼玉県立大宮中央高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.ohmiyachuo-h.spec.ed.jp/', note: '定時制（普通科）を併置' },
  { no: 7, prefecture: '埼玉県', name: '埼玉県立小川高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://ogawa-h.spec.ed.jp/', note: '定時制（普通科）を併置' },
  { no: 8, prefecture: '埼玉県', name: '埼玉県立春日部高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kasukabe1899.spec.ed.jp/', note: '定時制（普通科）を併置' },
  { no: 9, prefecture: '埼玉県', name: '埼玉県立川越工業高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://kawagoe-th.spec.ed.jp/comm2/', note: '単位制による定時制課程（公式サイトに明記）。所在地は埼玉県川越市西小仙波町2丁目28番地1（TEL 049-222-0206）。工業祭（文化祭）を10月に実施するほか、卓球部や書道展での表彰実績がある。' },
  { no: 10, prefecture: '埼玉県', name: '埼玉県立久喜高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kuki-h.spec.ed.jp/comm3/', note: '1948年9月に杉戸農業高校定時制課程の久喜分校として設置されたのが始まりで、1949年に久喜女子高等学校内に定時制課程を設置して現校名に改称し、2019年11月に創立100周年記念式典を行った。陸上競技部が定通県民総合スポーツ大会に出場するなど、公式サイトでは「約70年の伝統」を持つ課程として紹介されている。' },
  { no: 11, prefecture: '埼玉県', name: '埼玉県立所沢高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://tokorozawa-h.spec.ed.jp/', note: '埼玉県教育委員会公表の「活性化・特色化方針（スクール・ポリシー）」（R5.5.1時点）によれば、生徒数は68人（男38・女30）。アクセスは西武池袋線・西武狭山線「西所沢駅」より徒歩8分、西武池袋線・西武新宿線「所沢駅」より徒歩15分。目指す学校像は「多様な生徒一人一人に相応し、社会的自立を促す親身あふれる温かい教育」。英語は全学年、数学は1・2年、理科は1年でティームティーチングを実施し、日本語を母語としない生徒には日本語支援員や地域ボランティアによる補講・個別支援を行う。部活動は実施しておらず、「総合的な探究の時間」で文化的活動やスポーツ活動を選んで取り組む仕組みがある。学校行事は新入生歓迎会・ボウリング大会・遠足・体育祭・文化祭・修学旅行（3年次、少人数ならではの行程）・二十歳を祝う会などを実施。進路面では、担任面談やスクールカウンセラー・スクールソーシャルワーカー・行政機関・日本語支援員等と連携した支援体制があり、令和5年度卒業生は四年制大学3人・専門学校2人・就職5人という実績がある。' },
  { no: 12, prefecture: '埼玉県', name: '埼玉県立秩父農工科学高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://chichibunoko-bh.spec.ed.jp/', note: '「働きながら学べる定時制課程普通科高校」を掲げる。所在地は埼玉県秩父市大野原2000番地（TEL 0494-22-3017）。学校公開では授業見学・給食見学・部活動見学・個人相談を行っており、地元企業でつくる「事業主連絡会（ETA）」や「定時制を支援する会」による支援を受けている。' },
  { no: 13, prefecture: '埼玉県', name: '埼玉県立越ヶ谷高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://koshigaya-h.spec.ed.jp/', note: '定時制（普通科）を併置' },
  { no: 14, prefecture: '埼玉県', name: '埼玉県立熊谷高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kumagaya-h.spec.ed.jp/tei/', note: '1948年4月に定時制課程（普通科・夜間）を設置し、熊谷中心校のほか寄居・妻沼・深谷・吉岡に分校を置いた歴史を持つ。スクールスローガンは「社会で『はたらく』生徒を育てる学校」。陸上競技部が定通総合陸上競技大会・全国高等学校定通陸上競技大会等に出場するほか、生徒が全国高等学校定時制通信制生徒生活体験発表大会に埼玉県代表として出場・受賞した実績がある。' },
  { no: 15, prefecture: '埼玉県', name: '埼玉県立羽生高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', parts: '昼間・夜間', officialUrl: 'https://hanyu-h.spec.ed.jp/', note: '定時制（普通科）を併置。資料に「昼間、夜間」の区分記載あり' },
  { no: 16, prefecture: '埼玉県', name: '埼玉県立飯能高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://hanno-h.spec.ed.jp/tei/', note: '生徒数は25名（男子15・女子10、令和8年5月1日現在、1〜4年合計）。日課は17:20〜21:00の4校時制。1948年4月に定時制課程普通科を新設し、令和5年4月に飯能高校と飯能南高校の統合で現校名となった。学芸祭・修学旅行（京都・大阪）・秋季遠足等の行事があり、授業料は年額32,400円、給食費を含む諸会費は月額9,500円程度。' },
  { no: 17, prefecture: '埼玉県', name: '埼玉県立本庄高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://honjo-h.spec.ed.jp/teiji', note: '所在地は埼玉県本庄市柏1-4-1（JR高崎線「本庄駅」徒歩約15分）。定時制教頭への連絡は平日13:00〜18:00の電話対応のほか、休日はメール（honjotei1@gmail.com）で受け付けている。' },
  { no: 18, prefecture: '埼玉県', name: '埼玉県立大宮科学技術高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', officialUrl: 'https://ost-h.spec.ed.jp/tei/', note: '令和8年4月開校。定時制課程は文化祭・体育祭（10月）・学校説明会等の行事があり、ハンドメイド部が文化祭に向けた創作活動を行っている。1年次には校外行事で東京ディズニーシーを訪れる。' },
  { no: 19, prefecture: '埼玉県', name: '埼玉県立川口工業高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://kawaguchi-th.spec.ed.jp/', note: '夜間開講の単位制による定時制課程の工業高校で、卒業要件は修得単位74単位以上。バドミントン部は県民総合スポーツ大会で2年連続準優勝し全国大会に出場した実績がある。小学生向け講座「こども大学かわぐち」を開催するなど地域連携の取り組みもある。' },
  { no: 20, prefecture: '埼玉県', name: '埼玉県立狭山緑陽高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部（総合学科）', nickname: 'パレットスクール', officialUrl: 'http://www.sr-h.spec.ed.jp/', note: '不登校経験者・中退者・学び直したい社会人が対象。Ⅱ部制の定時制で、給食があるのはⅡ部のみ。生徒が自分で時間割を編成する総合学科の教育課程を特徴とし、学年ごとの遠足・緑陽祭（文化祭）・体育祭等の行事があるほか、定期考査前に利用できる「緑陽テスト勉強室」を設けている。' },
  { no: 21, prefecture: '埼玉県', name: '埼玉県立戸田翔陽高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部・Ⅲ部（総合学科、三部制）', nickname: 'パレットスクール', officialUrl: 'https://shoyo-h.spec.ed.jp/', note: '不登校経験者・中退者・学び直したい社会人が対象。2011年開校' },
  { no: 22, prefecture: '埼玉県', name: '埼玉県立吹上秋桜高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部（総合学科）', nickname: 'パレットスクール', officialUrl: 'https://shuo-h.spec.ed.jp/', note: '不登校経験者・中退者・学び直したい社会人が対象' },
  { no: 23, prefecture: '埼玉県', name: '埼玉県立吉川美南高等学校', publicPrivate: '公立', operator: '埼玉県教育委員会', parts: 'Ⅰ部・Ⅱ部（総合学科、Ⅱ部は夜間と確認）', note: '定時制の課程として総合学科Ⅰ部と総合学科Ⅱ部（夜間）の2つが設置されている。Ⅱ部向けの受入れ方針として、特色を理解し真面目に登校する努力を継続できる生徒、卒業する意欲の高い生徒を求めている。', officialUrl: 'https://yoshikawaminami-h.spec.ed.jp/' },

  // ===== 東京都（53校） =====
  // 出典: 令和9年度 東京都立高等学校 定時制課程・チャレンジスクール等 入学者選抜案内
  //       https://www.kyoiku.metro.tokyo.lg.jp/documents/d/kyoiku/r9_admission_pt_cs
  //       チャレンジスクール名称確認: https://www.kyoiku.metro.tokyo.lg.jp/admission/high_school/archives/exam/files/pamphlet2023_japanese/10.8.pdf
  { no: 24, prefecture: '東京都', name: '東京都立一橋高等学校', municipality: '千代田区', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', note: '単位制三部制の定時制と通信制を併せ持つ学校で、令和7年度からダイバーシティ推進校に指定。4年卒業と、他部授業を受講して74単位以上を修得する3年卒業（三修制）の両方を選べる。', officialUrl: 'https://www.metro.ed.jp/hitotsubashi-he/' },
  { no: 25, prefecture: '東京都', name: '東京都立浅草高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', note: '普通科で、基本3年、最短4年〜最長6年で卒業可能。学び直し科目と発展科目を組み合わせた「トライゼミ」があり、Ⅲ部生徒は給食（都費負担）を利用できる。', officialUrl: 'https://www.metro.ed.jp/asakusa-he/' },
  { no: 26, prefecture: '東京都', name: '東京都立荻窪高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', note: '昼夜間定時制（三部制）・普通科で、令和7年度よりダイバーシティ推進校。国語・数学・英語は少人数制、私立文系大学一般入試向けの「大学受験対応科目」や演劇・アニメーション・茶道等の特別専門講師授業がある。', officialUrl: 'https://www.metro.ed.jp/ogikubo-he/' },
  { no: 27, prefecture: '東京都', name: '東京都立八王子拓真高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', note: '学び直しと居場所づくりに重点を置く昼夜間定時制で、入試時に「一般枠」と「チャレンジ枠」を選択できる。チャレンジ枠は小中学校で不登校を経験した生徒などを対象に、4年間クラス替えのない「チャレンジクラス」に在籍する。', officialUrl: 'https://www.metro.ed.jp/hachiojitakushin-he/' },
  { no: 28, prefecture: '東京都', name: '東京都立砂川高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', note: '普通科で、令和7年度にダイバーシティ推進校・DXハイスクールに採択。国語・数学・英語は約20名の少人数で習熟度別授業を実施し、3年間での卒業を推奨している。', officialUrl: 'https://www.metro.ed.jp/sunagawa-he/' },
  { no: 29, prefecture: '東京都', name: '東京都立新宿山吹高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '四部制', curriculumType: '単位制', officialUrl: 'https://www.metro.ed.jp/shinjukuyamabuki-h/', note: '総合学科・情報科' },
  { no: 30, prefecture: '東京都', name: '東京都立六本木高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '能力や適性を十分に生かせなかった生徒を対象とするチャレンジスクール。ユネスコスクールとしてESD（持続可能な開発のための教育）を取り入れ、校内に天文観測室を持つ。', officialUrl: 'https://www.metro.ed.jp/roppongi-he/' },
  { no: 31, prefecture: '東京都', name: '東京都立大江戸高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '総合学科で「情報・ビジネス」「生活・福祉」「伝統・文化」の3系列を持つ。不登校や中途退学を経験した生徒も意欲があれば受け入れる方針で、1年次は二人担任制をとる。', officialUrl: 'https://www.metro.ed.jp/oedo-he/' },
  { no: 32, prefecture: '東京都', name: '東京都立世田谷泉高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '2001年度に開校したチャレンジスクールで、昼夜間三部制の総合学科・単位制を併せ持ち、入試に学力検査がなく調査書も不要。教育目標は「であう・みがく・いきる」で、多様な出会いを大切にし、他者と協働しながら社会貢献できる人、自立を保ち将来に希望を持ち続ける人を目指す。', officialUrl: 'https://www.metro.ed.jp/setagayaizumi-he/' },
  { no: 33, prefecture: '東京都', name: '東京都立稔ヶ丘高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '単位制総合学科のチャレンジスクールで、Ⅰ部・Ⅱ部・Ⅲ部のいずれかに所属し自部の授業を中心に学校生活を送り、他部の授業も選択できる。授業以外の学習や体験を単位として認定する「マイレージ」制度があり、検定や技能審査資格など40以上が対象。', officialUrl: 'https://www.metro.ed.jp/minorigaoka-he/' },
  { no: 34, prefecture: '東京都', name: '東京都立桐ヶ丘高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '東京都で最初に設置されたチャレンジスクールで、福祉・教養、情報・ビジネス、アート・デザインの三つの系列から専門科目を選べる。生徒にとって「落ち着ける場所」「元気になれる場所」「夢を描ける場所」を目指し、アットホームで居心地のよい学校だが楽な学校ではないとしている。', officialUrl: 'https://www.metro.ed.jp/kirigaoka-he/' },
  { no: 35, prefecture: '東京都', name: '東京都立小台橋高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', nickname: 'チャレンジスクール', note: '不登校や中途退学などで力を発揮しきれなかった生徒が安心して学べる時と場を提供し、多様で柔軟な教育を実施して「起業家精神をもった人材」の育成を行う。', officialUrl: 'https://www.metro.ed.jp/odaibashi-he/' },
  { no: 36, prefecture: '東京都', municipality: '大田区', name: '東京都立六郷工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', curriculumType: '単位制', officialUrl: 'https://rokugokoka-h.metro.ed.jp/', note: '住所：大田区東六郷2-18-2' },
  { no: 37, prefecture: '東京都', municipality: '北区', name: '東京都立飛鳥高等学校', publicPrivate: '公立', operator: '東京都教育委員会', curriculumType: '単位制', officialUrl: 'https://www.metro.ed.jp/asuka-he/', note: '住所：北区王子6-8-8' },
  { no: 38, prefecture: '東京都', municipality: '板橋区', name: '東京都立板橋有徳高等学校', publicPrivate: '公立', operator: '東京都教育委員会', curriculumType: '単位制', officialUrl: 'https://www.metro.ed.jp/itabashiyutoku-he/', note: '住所：板橋区徳丸2-17-1' },
  { no: 39, prefecture: '東京都', name: '東京都立青梅総合高等学校', publicPrivate: '公立', operator: '東京都教育委員会', curriculumType: '単位制', note: '全日制と同じ青梅市勝沼の校地にあり、総合学科の定時制課程。教育目標は「自主・創造」「探求・開拓」「貢献」で、全日制・定時制の枠を超えた相互授業見学を行っている。令和7年度一次募集の受検生は39名（前年度47名）で、全員が本校を第一志望で受検した。', officialUrl: 'https://www.metro.ed.jp/ome-sogo-he/' },
  { no: 40, prefecture: '東京都', name: '東京都立東久留米総合高等学校', publicPrivate: '公立', operator: '東京都教育委員会', curriculumType: '単位制', note: '学校案内によれば、西武池袋線「清瀬駅」南口からバス（武13）で約7分、「東久留米総合高校」下車徒歩5分、または徒歩15分で通学できる。総合学科として「キャリア教育を通した良き社会人の育成」を掲げ、基本的な生活習慣の確立、基礎学力の定着と向上、生徒一人ひとりのキャリアデザインの支援を柱とする。4年間で卒業する通常課程と3年間で卒業する三修制があり、「産業社会と人間」「総合的な探究の時間」「情報Ⅰ」などを共通科目とする。1限は17:25開始、給食は19:00頃。部活動はサッカー・バドミントン・バスケットボール・テニス・ダンス・茶道・演劇の各部があり、少人数で活動している。', officialUrl: 'https://www.metro.ed.jp/higashikurumesogo-he/' },
  { no: 41, prefecture: '東京都', name: '東京都立瑞穂農芸高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '昼夜間', officialUrl: 'https://www.metro.ed.jp/mizuhonogei-he/', note: '併合科' },
  { no: 42, prefecture: '東京都', name: '東京都立橘高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '昼夜間', officialUrl: 'https://www.metro.ed.jp/tachibana-he/', note: '産業科' },
  { no: 43, prefecture: '東京都', municipality: '品川区', name: '東京都立大崎高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/osaki-he/', note: '住所：品川区豊町2-1-7' },
  { no: 44, prefecture: '東京都', municipality: '大田区', name: '東京都立大森高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/omori-he/', note: '住所：大田区西蒲田2-2-1' },
  { no: 45, prefecture: '東京都', municipality: '世田谷区', name: '東京都立松原高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/matsubara-he/', note: '住所：世田谷区桜上水4-3-5' },
  { no: 46, prefecture: '東京都', municipality: '豊島区', name: '東京都立豊島高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/toshima-he/', note: '住所：豊島区千早4-9-21' },
  { no: 47, prefecture: '東京都', municipality: '足立区', name: '東京都立足立高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/adachi-he/', note: '住所：足立区中央本町1-3-9' },
  { no: 48, prefecture: '東京都', municipality: '葛飾区', name: '東京都立南葛飾高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/minamikatsushika-he/', note: '住所：葛飾区立石6-4-1' },
  { no: 49, prefecture: '東京都', municipality: '江戸川区', name: '東京都立江戸川高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/edogawa-he/', note: '住所：江戸川区松島2-38-1' },
  { no: 50, prefecture: '東京都', municipality: '江戸川区', name: '東京都立葛西南高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/kasaiminami-he/', note: '住所：江戸川区南葛西1-11-1' },
  { no: 51, prefecture: '東京都', municipality: '調布市', name: '東京都立神代高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/jindai-he/', note: '住所：調布市若葉町1-46-1' },
  { no: 52, prefecture: '東京都', municipality: '町田市', name: '東京都立町田高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/machida-he/', note: '住所：町田市中町4-25-3' },
  { no: 53, prefecture: '東京都', municipality: '福生市', name: '東京都立福生高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/fussa-he/', note: '住所：福生市北田園2-11-3' },
  { no: 54, prefecture: '東京都', municipality: 'あきる野市', name: '東京都立五日市高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://itsukaichi-h.metro.ed.jp/', note: '住所：あきる野市五日市894' },
  { no: 55, prefecture: '東京都', municipality: '大島町', name: '東京都立大島高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/oshima-he/', note: '住所：大島町元町字八重の水127' },
  { no: 56, prefecture: '東京都', municipality: '八丈町', name: '東京都立八丈高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/hachijo-he/', note: '住所：八丈町大賀郷3020' },
  { no: 57, prefecture: '東京都', municipality: '府中市', name: '東京都立農業高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/nogyo-he/', note: '住所：府中市寿町1-10-2' },
  { no: 58, prefecture: '東京都', municipality: '世田谷区', name: '東京都立園芸高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/engei-he/', note: '住所：世田谷区深沢5-38-1' },
  { no: 59, prefecture: '東京都', municipality: '杉並区', name: '東京都立農芸高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/nogei-he/', note: '住所：杉並区今川3-25-1' },
  { no: 60, prefecture: '東京都', municipality: '葛飾区', name: '東京都立農産高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', officialUrl: 'https://www.metro.ed.jp/nosan-he/', note: '住所：葛飾区西亀有1-28-1' },
  { no: 61, prefecture: '東京都', name: '東京都立小山台高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/koyamadai-h/', note: '普通科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 62, prefecture: '東京都', name: '東京都立桜町高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/sakuramachi-he/', note: '普通科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 63, prefecture: '東京都', name: '東京都立大山高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/ohyama-he/', note: '普通科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 64, prefecture: '東京都', name: '東京都立立川高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/tachikawa-he/', note: '普通科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 65, prefecture: '東京都', name: '東京都立工芸高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/kogei-he/', note: '工業科' },
  { no: 66, prefecture: '東京都', name: '東京都立蔵前工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/kuramaekoka-he/', note: '工業科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 67, prefecture: '東京都', name: '東京都立墨田工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/sumidakoka-he/', note: '工業科' },
  { no: 68, prefecture: '東京都', name: '東京都立総合工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/sogokoka-he/', note: '工業科' },
  { no: 69, prefecture: '東京都', name: '東京都立中野工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/nakanokoka-h/', note: '工業科' },
  { no: 70, prefecture: '東京都', name: '東京都立荒川工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/arakawakoka-he/', note: '工業科' },
  { no: 71, prefecture: '東京都', name: '東京都立北豊島工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/kitatoshimakoka-h/', note: '工業科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 72, prefecture: '東京都', name: '東京都立本所工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/honjokoka-he/', note: '工業科' },
  { no: 73, prefecture: '東京都', name: '東京都立小金井工科高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/koganeikoka-he/', note: '工業科' },
  { no: 74, prefecture: '東京都', name: '東京都立第三商業高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/daisansyogyo-he/', note: '商業科' },
  { no: 75, prefecture: '東京都', name: '東京都立葛飾商業高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/katsushikasyogyo-he/', note: '商業科。令和9年度第1学年募集なしの予定（資料に★表記）' },
  { no: 76, prefecture: '東京都', name: '東京都立第五商業高等学校', publicPrivate: '公立', operator: '東京都教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.metro.ed.jp/daigosyogyo-h/', note: '商業科' },

  // ===== 神奈川県（20校） =====
  // 出典: 「はいすくーる・わんだーらんど」定時制一覧ページ https://www.pref.kanagawa.jp/docs/dc4/tokushoku/hsw/teiji.html
  //       相模向陽館 https://pen-kanagawa.ed.jp/sagamikoyokan-h/nyugaku/documents/leaflet2024.pdf
  //       湘南 https://www.pen-kanagawa.ed.jp/shonan-h/teiji/nyugaku/documents/school-guider8.pdf
  //       高浜 https://pen-kanagawa.ed.jp/takahama-h/teiji/nyugaku/documents/r8gakkouannnai.pdf
  //       厚木清南 https://pen-kanagawa.ed.jp/atsugiseinan-h/tokushoku/documents/r7_pamphlet.pdf
  //       神奈川総合産業 https://pen-kanagawa.ed.jp/kanagawasogosangyo-h/teiji/gaiyou/documents/educationplan.pdf
  { no: 77, prefecture: '神奈川県', municipality: '横浜市', name: '神奈川県立横浜翠嵐高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '定時制は1964年（昭和39年）に設置され、これまでの卒業生は約2,600名。所在地は横浜市神奈川区三ツ沢南町1-1で、横浜駅西口より徒歩約20分、または市営バス（6番のりば34系統「沢渡経由」、翠嵐高校前下車）で約10分。2学期制を導入し、一部を除き2時限続きの90分授業を行う。0時限の自由選択を利用すれば3年間での卒業が可能で、卒業には74単位以上が必要。校外の資格検定（漢字検定、英語検定、高卒認定など）、インターンシップ、ボランティア活動が単位として認められる。外国につながる生徒が多く在籍し、制服はない。部活動は運動部にバレーボール・バスケットボール・バドミントン・陸上競技、文化部に軽音楽部・多文化共生研究会・茶道・イラスト・写真がある。', officialUrl: 'https://www.pen-kanagawa.ed.jp/yokohamasuiran-h/' },
  { no: 78, prefecture: '神奈川県', municipality: '横浜市', name: '神奈川県立希望ケ丘高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '定時制（夜間）が併置されている普通科の学校。必修共通科目を中心に、学び直しや仲間と学ぶ活動を取り入れ、「総合的な探究の時間」を通じて進路計画を考える教育課程となっている。', officialUrl: 'https://www.pen-kanagawa.ed.jp/kibogaoka-h/index.html' },
  { no: 79, prefecture: '神奈川県', municipality: '横須賀市', name: '神奈川県立横須賀高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: 'JR横須賀線「衣笠駅」から徒歩12分。働きながら学ぶ生徒や学校生活から離れていた生徒など多様な生徒を受け入れ、個別支援授業・習熟度別学習・三修制授業を実施。部活動は卓球・バドミントン・バスケットボール等の運動部と美術文芸・音楽・eスポーツ・書道・天文等の文化部がある。', officialUrl: 'https://www.pen-kanagawa.ed.jp/yokosuka-h/teiji/' },
  { no: 80, prefecture: '神奈川県', municipality: '横須賀市', name: '神奈川県立追浜高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '愛称は「追定」。1〜4年生合わせて約60名の少人数で、10代から成年者まで幅広い生徒が在籍する。基本は4年間でゆっくり学び直す課程で、多くの授業が2人の教員による指導体制をとる。部活動は陸上競技・バドミントン・軟式野球・卓球・バレーボールの5部がある。', officialUrl: 'https://www.pen-kanagawa.ed.jp/oppama-h/teiji/' },
  { no: 81, prefecture: '神奈川県', municipality: '茅ヶ崎市', name: '神奈川県立茅ケ崎高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '夜間の定時制課程で1クラス10名以下の少人数制、制服はなく一足制。「定通併修制度」により横浜修悠館高校の通信制科目を履修し3年間での卒業を目指す生徒もいる。令和8年度から定時制の新入生募集を停止している。', officialUrl: 'https://www.pen-kanagawa.ed.jp/chigasaki-h/' },
  { no: 82, prefecture: '神奈川県', municipality: '伊勢原市', name: '神奈川県立伊勢原高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '授業は0時限16:40〜、1〜4時限17:40〜21:00で行われ、部活動はバドミントン・バスケットボール・軽音楽・ボードゲームの4部。標準は4年間での卒業だが三修制を選べば3年間での卒業も可能。令和8年度から定時制の新入生募集を停止している。', officialUrl: 'https://www.pen-kanagawa.ed.jp/isehara-h/' },
  { no: 83, prefecture: '神奈川県', municipality: '相模原市', name: '神奈川県立津久井高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '就労しながら学ぶ生徒を主な対象とし、「ゆっくり、じっくり、学びなおし」を掲げる家庭的な雰囲気の学校。部活動はバドミントン部・陶芸部などがあり、食堂では1食200円の夕定食を利用できる。三修制を選択すれば3年間での卒業が可能。', officialUrl: 'https://www.pen-kanagawa.ed.jp/tsukui-h/' },
  { no: 84, prefecture: '神奈川県', municipality: '小田原市', name: '神奈川県立小田原北高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '工業科（機械・電気）', officialUrl: 'https://www.pen-kanagawa.ed.jp/odawarakita-h/teiji/index.html' },
  { no: 85, prefecture: '神奈川県', municipality: '横浜市', name: '神奈川県立神奈川工業高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '普通科（単位制）。別に機械・電気・建設の工業科（学年制）も設置', officialUrl: 'https://www.pen-kanagawa.ed.jp/kanagawa-th/' },
  { no: 86, prefecture: '神奈川県', municipality: '横浜市', name: '神奈川県立横浜明朋高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '2014年（平成26年）に県内2校目の「フロンティアスクール」として開校した多部制（午前部・午後部）の定時制高校。外国人生徒対象の特別募集があり、外国につながる生徒が多く在籍する。標準の卒業は4年間だが、「部間併修」制度で午前部・午後部をまたいで単位を取得すれば3年間での卒業も可能。', officialUrl: 'https://www.pen-kanagawa.ed.jp/y-meiho-h/' },
  { no: 87, prefecture: '神奈川県', municipality: '川崎市', name: '神奈川県立川崎高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '単位制のフレキシブルスクール「タイプA」で、生徒自身が時間割を組み立てる。約80科目から選択でき、大学・専門学校講義の受講やインターンシップなども卒業単位として認められる。部活動は運動部にバスケットボール・バドミントン・テニス・サッカー・陸上競技、文化部に写真・多文化クラブ・軽音楽・将棋・イラスト研究があり、全日制・定時制合同で活動する部もある。', officialUrl: 'https://www.pen-kanagawa.ed.jp/kawasaki-h/index.html' },
  { no: 88, prefecture: '神奈川県', municipality: '平塚市', name: '神奈川県立高浜高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '入学時に「プログレスコース」「スタンダードコース」を選択（部制表記はなし）', officialUrl: 'https://www.pen-kanagawa.ed.jp/takahama-h/' },
  { no: 89, prefecture: '神奈川県', municipality: '藤沢市', name: '神奈川県立湘南高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', parts: '夜間定時制（学年の区分を設けない単位制）', note: '原則4年間、計画次第で3年卒業も可能。約7万5千冊の蔵書の図書館、2つの体育館、夜間照明付きグラウンド・テニスコートを備え、運動部10・文化部7が活動している。', officialUrl: 'https://www.pen-kanagawa.ed.jp/shonan-h/index.html' },
  { no: 90, prefecture: '神奈川県', municipality: '小田原市', name: '神奈川県立小田原高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '少人数制で「基礎の基礎からゆっくり」学ぶ方針。1・2校時に版画・クラフトデザイン・テーマ学習等の自由選択科目があり、テーマ学習では介護・調理・eスポーツなど多彩な講座を外部講師から学べる。部活動はバドミントン・バスケットボール・アート部。', officialUrl: 'https://www.pen-kanagawa.ed.jp/odawara-h/' },
  { no: 91, prefecture: '神奈川県', municipality: '厚木市', name: '神奈川県立厚木清南高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', nickname: 'フレキシブルスクール（学校全体の通称。定時制独自の通称ではない）', note: '全日制・定時制等3課程一体の「単位制普通科高校フレキシブルスクール」', officialUrl: 'https://www.pen-kanagawa.ed.jp/atsugiseinan-h/index.html' },
  { no: 92, prefecture: '神奈川県', municipality: '座間市', name: '神奈川県立相模向陽館高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', parts: '二部制（午前部8:50-14:15、午後部14:20-17:45）', note: '座間支援学校の分教室を併設。1年次「ステップ」で基礎学力定着、「すこやか」で人間関係づくりを学ぶなど独自カリキュラムを持つ。', officialUrl: 'https://www.pen-kanagawa.ed.jp/sagamikoyokan-h/' },
  { no: 93, prefecture: '神奈川県', municipality: '横浜市', name: '神奈川県立磯子工業高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '総合学科（定時制）', officialUrl: 'https://www.pen-kanagawa.ed.jp/isogo-th/' },
  { no: 94, prefecture: '神奈川県', municipality: '川崎市', name: '神奈川県立向の岡工業高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '総合学科（定時制）', officialUrl: 'https://www.pen-kanagawa.ed.jp/mukainooka-th/' },
  { no: 95, prefecture: '神奈川県', municipality: '秦野市', name: '神奈川県立秦野総合高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '総合学科（定時制）', officialUrl: 'https://www.pen-kanagawa.ed.jp/hadanosogo-ih/' },
  { no: 96, prefecture: '神奈川県', municipality: '相模原市', name: '神奈川県立神奈川総合産業高等学校', publicPrivate: '公立', operator: '神奈川県教育委員会', curriculumType: '単位制', note: '総合学科（定時制、課程単位制総合学科）', officialUrl: 'https://www.pen-kanagawa.ed.jp/kanagawasogosangyo-h/' },

  // ===== 茨城県（13校） =====
  // 出典: https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf（県立高校一覧）
  //       https://www.kashimanada-h.ibk.ed.jp/wysiwyg/file/download/8/766（鹿島灘高等学校）
  { no: 97, prefecture: '茨城県', municipality: '高萩市', name: '高萩高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 98, prefecture: '茨城県', municipality: '日立市', name: '日立工業高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は総合学科' },
  { no: 99, prefecture: '茨城県', municipality: '常陸太田市', name: '太田第一高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 100, prefecture: '茨城県', municipality: '那珂市', name: '水戸農業高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は農業科' },
  { no: 101, prefecture: '茨城県', municipality: '水戸市', name: '水戸南高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制（普通科）に加え通信制課程も併設' },
  { no: 102, prefecture: '茨城県', municipality: '笠間市', name: 'IT未来高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は情報（IT科）' },
  { no: 103, prefecture: '茨城県', municipality: '鹿嶋市', name: '鹿島灘高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'standalone', parts: '午前部・午後部・夜間部（三部制）', curriculumType: '単位制', nickname: 'フレックススクール', officialUrl: 'https://www.kashimanada-h.ibk.ed.jp/wysiwyg/file/download/8/766', note: '鹿行地区唯一のフレックススクール（定時制・普通科）' },
  { no: 104, prefecture: '茨城県', municipality: '土浦市', name: '土浦第一高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 105, prefecture: '茨城県', municipality: '石岡市', name: '石岡第一高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 106, prefecture: '茨城県', municipality: '龍ケ崎市', name: '竜ヶ崎第一高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '学校名は出典PDF表記ママ（「竜ヶ崎」）' },
  { no: 107, prefecture: '茨城県', municipality: 'つくば市', name: '茎崎高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 108, prefecture: '茨城県', municipality: '結城市', name: '結城第二高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },
  { no: 109, prefecture: '茨城県', municipality: '古河市', name: '古河第一高等学校', publicPrivate: '公立', operator: '茨城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kyoiku.pref.ibaraki.jp/wp-content/uploads/2023/09/school-list.pdf', note: '定時制課程は普通科' },

  // ===== 栃木県（7校） =====
  // 出典: https://www.pref.tochigi.lg.jp/m04/r4boshuusuruseitozou.html（設置校一覧）
  //       各校個別の定時制課程案内PDF（pref.tochigi.lg.jp/m04/documents/63〜69番）
  { no: 110, prefecture: '栃木県', municipality: '宇都宮市', name: '宇都宮清陵高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/63_utsunomiyashougyou_teiji.pdf', note: '単位制夜間定時制高校（旧・宇都宮商業高等学校）' },
  { no: 111, prefecture: '栃木県', municipality: '鹿沼市', name: '鹿沼華陵高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', parts: '夕間部・夜間部', curriculumType: '単位制', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/64_kanumashoukou_teiji.pdf', note: '平成17年に単位制へ移行（旧・鹿沼商工高等学校）' },
  { no: 112, prefecture: '栃木県', municipality: '栃木市', name: '学悠館高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部（午前）・Ⅱ部（午後）・Ⅲ部（夜間）の三部制', curriculumType: '単位制', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/65_gakuyukan_teiji.pdf', note: '前期・後期の2学期制、最短3年・74単位で卒業可。少人数制、スクールカウンセラー対応あり' },
  { no: 113, prefecture: '栃木県', municipality: '足利市', name: '足利工業高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/66_ashikagakougyou_teiji.pdf', note: '学習時間帯は夕方/夜間/夕夜の選択制。三年次編入制度あり' },
  { no: 114, prefecture: '栃木県', municipality: '真岡市', name: '真岡高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/67_moka_teiji.pdf', note: '学習時間帯は夕方/夜間/夕夜の選択制' },
  { no: 115, prefecture: '栃木県', municipality: '大田原市', name: '大田原東高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/68_otawarahigashi_teiji.pdf', note: '卒業に74単位の修得が必要' },
  { no: 116, prefecture: '栃木県', municipality: '矢板市', name: '矢板東高等学校', publicPrivate: '公立', operator: '栃木県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', note: '通信制との併修・高卒認定試験・インターンシップ・資格取得・ボランティアによる単位修得が可能。商業科目も開設し実務系資格取得を目指せる。部活動はバドミントン・陸上競技・卓球部。', officialUrl: 'https://www.pref.tochigi.lg.jp/m04/documents/69_yaitahigashi_teiji.pdf' },

  // ===== 群馬県（14校） =====
  // 出典: https://www.pref.gunma.jp/uploaded/attachment/643992.pdf（定員一覧PDF）
  //       https://www.pref.gunma.jp/uploaded/attachment/13649.pdf（前橋清陵高等学校）
  //       https://www.pref.gunma.jp/uploaded/attachment/695130.pdf（太田フレックス高等学校）
  { no: 117, prefecture: '群馬県', municipality: '前橋市', name: '前橋工業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は機械・建築' },
  { no: 118, prefecture: '群馬県', municipality: '前橋市', name: '前橋清陵高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'standalone', parts: '昼間部・夜間部（各普通科2学級）', curriculumType: '単位制（無学年制）', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/13649.pdf', note: '2学期制、定通併修・科目履修生受入れ・技能連携を実施' },
  { no: 119, prefecture: '群馬県', municipality: '高崎市', name: '高崎工業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は工業技術' },
  { no: 120, prefecture: '群馬県', municipality: '高崎市', name: '高崎商業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は商業' },
  { no: 121, prefecture: '群馬県', municipality: '桐生市', name: '桐生工業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は工業技術' },
  { no: 122, prefecture: '群馬県', municipality: '伊勢崎市', name: '伊勢崎工業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は工業技術' },
  { no: 123, prefecture: '群馬県', municipality: '渋川市', name: '渋川工業高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は工業技術' },
  { no: 124, prefecture: '群馬県', municipality: '藤岡市', name: '藤岡中央高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は普通科' },
  { no: 125, prefecture: '群馬県', municipality: '富岡市', name: '富岡高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は普通科' },
  { no: 126, prefecture: '群馬県', municipality: '安中市', name: '安中総合学園高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は普通科' },
  { no: 127, prefecture: '群馬県', municipality: '館林市', name: '館林高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は普通科' },
  { no: 128, prefecture: '群馬県', municipality: '沼田市', name: '沼田高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '定時制課程は普通科（出典PDF上は「沼田（新設）」と表記）' },
  { no: 129, prefecture: '群馬県', municipality: '桐生市', name: '桐生市立商業高等学校', publicPrivate: '公立', operator: '桐生市教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/643992.pdf', note: '県立ではなく市立。定時制課程は商業' },
  { no: 130, prefecture: '群馬県', municipality: '太田市', name: '太田フレックス高等学校', publicPrivate: '公立', operator: '群馬県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部（午前）・Ⅱ部（午後）・Ⅲ部（夜間）', curriculumType: '単位制', officialUrl: 'https://www.pref.gunma.jp/uploaded/attachment/695130.pdf', note: '2004年創立。通信制課程も併設。2024年度から日本語基礎・日本語Ⅰを開講し日本語指導支援員を配置' },

  // ===== 千葉県（16校） =====
  // 出典: https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html
  //       （出典ページに「県立高校の定時制はすべて単位制」と明記。市区町村の記載はなく、ここでは省略している）
  { no: 131, prefecture: '千葉県', name: '千葉商業高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は商業' },
  { no: 132, prefecture: '千葉県', name: '千葉工業高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は工業' },
  { no: 133, prefecture: '千葉県', name: '生浜高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'standalone', parts: '三部制（普通科）', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '千葉県内の多部制（三部制）定時制3校のうちの1校' },
  { no: 134, prefecture: '千葉県', name: '船橋高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は総合学科（令和4年度から）' },
  { no: 135, prefecture: '千葉県', name: '市川工業高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は工業' },
  { no: 136, prefecture: '千葉県', name: '松戸南高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'standalone', parts: '三部制（普通科）', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '千葉県内の多部制（三部制）定時制3校のうちの1校' },
  { no: 137, prefecture: '千葉県', name: '東葛飾高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 138, prefecture: '千葉県', name: '佐倉南高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'standalone', parts: '三部制（普通科）', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '令和4年度から設置。千葉県内3校のうちの1校' },
  { no: 139, prefecture: '千葉県', name: '佐原高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 140, prefecture: '千葉県', name: '銚子商業高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は商業' },
  { no: 141, prefecture: '千葉県', name: '匝瑳高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 142, prefecture: '千葉県', name: '東金高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 143, prefecture: '千葉県', name: '長生高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 144, prefecture: '千葉県', name: '長狭高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 145, prefecture: '千葉県', name: '館山総合高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },
  { no: 146, prefecture: '千葉県', name: '木更津東高等学校', publicPrivate: '公立', operator: '千葉県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.pref.chiba.lg.jp/kyouiku/jisei/seitoshidou/kousoku/ichiran.html', note: '定時制課程は普通科' },

  // ===== 秋田県（4校） =====
  // 出典: https://www.pref.akita.lg.jp/uploads/public/archive_0000049957_00/秋田県高等学校一覧.pdf（秋田県教育委員会）
  // 2回の調査でこの4校以外の定時制設置校は確認できなかった。部制・単位制/学年制・通称・公式URLは
  // 出典資料に記載がなく、各校公式サイトも検索で特定できなかったため省略している。
  { no: 147, prefecture: '秋田県', municipality: '大館市', name: '大館鳳鳴高等学校', publicPrivate: '公立', operator: '秋田県教育委員会', schoolCategory: 'attached', note: '定時制課程を併設', officialUrl: 'http://www.homei-h.akita-pref.ed.jp/' },
  { no: 148, prefecture: '秋田県', municipality: '能代市', name: '能代高等学校', publicPrivate: '公立', operator: '秋田県教育委員会', schoolCategory: 'attached', note: '定時制課程を併設', officialUrl: 'http://www.noshiro-h.akita-pref.ed.jp/' },
  { no: 149, prefecture: '秋田県', municipality: '仙北市', name: '角館高等学校', publicPrivate: '公立', operator: '秋田県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kakunodate-hs.jp/', note: '定時制課程を併設' },
  { no: 150, prefecture: '秋田県', municipality: '横手市', name: '横手高等学校', publicPrivate: '公立', operator: '秋田県教育委員会', schoolCategory: 'attached', officialUrl: 'https://yokote-h.info', note: '定時制課程を併設' },

  // ===== 福島県（6校） =====
  // 出典: https://www.pref.fukushima.lg.jp/uploaded/attachment/600080.pdf（福島県教育委員会、入学者選抜関連資料）
  //       各校公式サイト（fcs.ed.jp ドメイン）の募集要項・学校案内
  { no: 151, prefecture: '福島県', municipality: '福島市', name: 'ふくしま新世高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'standalone', parts: '夕間部・夜間部', officialUrl: 'https://fukushimashinsei-h.fcs.ed.jp/', note: '定時制普通科。夕間部は15:40〜19:25、夜間部は17:25〜21:05。夕間部は3年間での卒業も選択可能。所在地（福島市渡利七社宮17）はベネッセ提供データのみでの確認で、県教委・学校公式資料による独立した裏付けは取れていない。' },
  { no: 152, prefecture: '福島県', municipality: '郡山市', name: '郡山萌世高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'standalone', parts: '昼間主コース（募集120名）・夜間主コース（募集40名）', officialUrl: 'https://housei-h.fcs.ed.jp/', note: '定時制普通科。通信制課程も併設。' },
  { no: 153, prefecture: '福島県', municipality: '白河市', name: '白河第二高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'standalone', parts: '夜間', officialUrl: 'https://shirakawa2-h.fcs.ed.jp/', note: '夜間定時制普通科。1学年1クラスでクラス替えなし、1日4校時、卒業まで4年。' },
  { no: 154, prefecture: '福島県', municipality: '会津若松市', name: '会津第二高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'standalone', parts: '夜間', officialUrl: 'https://aizu2-h.fcs.ed.jp/', note: '定時制普通科（夜間）。在籍校での修得単位数に応じた編入学年の募集あり。' },
  { no: 155, prefecture: '福島県', municipality: 'いわき市', name: 'いわき翠の杜高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'standalone', parts: '夜間主コース・昼間主コース', curriculumType: '単位制', officialUrl: 'https://iwakimidorinomori-h.fcs.ed.jp/', note: '定時制普通科。募集要項に「単位制による」と明記。' },
  { no: 156, prefecture: '福島県', municipality: '福島市', name: '福島工業高等学校', publicPrivate: '公立', operator: '福島県教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://fukushima-th.fcs.ed.jp/', note: '定時制（夜間）工業科。修業年限4年だが3年修了制を選択可能。2年次から機械コース・建築コースに分かれる。' },

  // ===== 岩手県（9校） =====
  // 出典: 令和7年度岩手県立高等学校入学者選抜実施一覧表 https://www.pref.iwate.jp/_res/projects/default_project/_page_/001/069/076/ichiranhyou.pdf
  //       各校公式サイト（www2.iwate-ed.jp ドメイン）の募集要項PDF
  { no: 157, prefecture: '岩手県', municipality: '盛岡市', name: '岩手県立杜陵高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'standalone', parts: '3部制（1部・2部・3部）', officialUrl: 'https://www2.iwate-ed.jp/tor-h/', note: '定時制専門校（通信制も併置）' },
  { no: 158, prefecture: '岩手県', municipality: '奥州市', name: '岩手県立杜陵高等学校奥州校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', parts: '2部制（昼間部・夜間部）', curriculumType: '単位制（年次制）', officialUrl: 'https://www2.iwate-ed.jp/osh-h/', note: '岩手県立杜陵高等学校の校舎（分校）' },
  { no: 159, prefecture: '岩手県', municipality: '盛岡市', name: '岩手県立盛岡工業高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www2.iwate-ed.jp/mot-h/', note: '定時制課程（工業科）に「4年卒業コース」「3年卒業コース」の記載あり' },
  { no: 160, prefecture: '岩手県', municipality: '一関市', name: '岩手県立一関第一高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www2.iwate-ed.jp/ic1-h/', note: '定時制課程は4年制' },
  { no: 161, prefecture: '岩手県', municipality: '大船渡市', name: '岩手県立大船渡高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', note: '4年制・3年制の両コースがあり、ユニバーサルデザインに配慮した学習環境を整えている。部活動はバドミントン部と卓球部。進路は就職・進学がほぼ半数ずつ。', officialUrl: 'https://www2.iwate-ed.jp/ofu-h/' },
  { no: 162, prefecture: '岩手県', municipality: '釜石市', name: '岩手県立釜石高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', note: '基礎学力の定着を重視した授業と、復興担い手育成事業を活用した体験学習が特色。アルバイトやインターンシップの支援、防災教育にも力を入れている。', officialUrl: 'https://www2.iwate-ed.jp/kas-h/' },
  { no: 163, prefecture: '岩手県', municipality: '宮古市', name: '岩手県立宮古高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', note: '定時制普通科は4年学年制の夜間課程で、全校生徒29人（令和5年5月現在）。授業は16:20〜20:35の1日4時間制で、定通併修により3年卒業も可能。部活動は「総合運動部」「総合文化部」があり、三陸うみねこ法律事務所や三陸鉄道など地域機関と連携した「生きる力」学習を実施。', officialUrl: 'https://www2.iwate-ed.jp/myh-h/' },
  { no: 164, prefecture: '岩手県', municipality: '久慈市', name: '岩手県立久慈高等学校長内校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', parts: '2部制（昼間部・夜間部）', officialUrl: 'https://www2.iwate-ed.jp/kuo-h/', note: '入学者選抜一覧表では「久慈長内」と表記' },
  { no: 165, prefecture: '岩手県', municipality: '二戸市', name: '岩手県立福岡高等学校', publicPrivate: '公立', operator: '岩手県教育委員会', schoolCategory: 'attached', note: '定時制普通科（1学級）は全校生徒26人（令和6年5月現在）で、3年で卒業する三修制と4年で卒業する四修制を選択可能。文化祭「福陵祭」や生活体験発表大会、そば打ち体験、カーリング体験教室など地域と連携した行事が特色。', officialUrl: 'https://www2.iwate-ed.jp/fuk-h/' },

  // ===== 宮城県（12校） =====
  // 出典: https://www.pref.miyagi.jp/site/kyouiku/koukou.html（県立・市立高校一覧）
  //       県立各校「スクール・ポリシー」PDF（pref.miyagi.jp/documents/65121/b01〜b11.pdf）
  //       仙台市立「スクール・ポリシー」PDF（city.sendai.jp）
  { no: 166, prefecture: '宮城県', municipality: '刈田郡七ヶ宿町', name: '宮城県白石高等学校　七ケ宿校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sitika.myswan.ed.jp/', note: '昼間定時制。普通科。3年で卒業できる「3修制」。小規模校、習熟度別学習・学び直し支援あり。' },
  { no: 167, prefecture: '宮城県', municipality: '仙台市青葉区', name: '宮城県第二工業高等学校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://m2k.myswan.ed.jp/', note: '4年間の夜間定時制課程。電子機械科・電気科。電気科は第三種電気主任技術者認定校。' },
  { no: 168, prefecture: '宮城県', municipality: '岩沼市', name: '宮城県名取高等学校　定時制', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://natori-2h.myswan.ed.jp/', note: '夜間4年制の普通科。組織的な教育相談、完全給食制あり。' },
  { no: 169, prefecture: '宮城県', municipality: '多賀城市', name: '宮城県貞山高等学校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'standalone', parts: '昼間部・夜間部（二部制）', curriculumType: '単位制', officialUrl: 'https://teizan.myswan.ed.jp/', note: '昼夜間二部制・単位制の普通科。昼間部・夜間部間の併修課程あり。3年での卒業可能。' },
  { no: 170, prefecture: '宮城県', municipality: '大崎市', name: '宮城県古川工業高等学校　定時制', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://furuk2-h.myswan.ed.jp/', note: '夜間定時制。機械科・電気科。4年間で80単位修得、4年次に課題研究。' },
  { no: 171, prefecture: '宮城県', municipality: '大崎市', name: '宮城県田尻さくら高等学校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部', curriculumType: '単位制の多部制定時制', officialUrl: 'https://tajiri-hs.myswan.ed.jp/', note: '普通科にⅠ部・Ⅱ部。選択履修制度による「自分の時間割」。少人数授業によるきめ細かな支援。' },
  { no: 172, prefecture: '宮城県', municipality: '登米市', name: '宮城県佐沼高等学校　定時制', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sanuma-teiji.myswan.ed.jp/', note: '普通科。「働きながら学ぶ定時制」。' },
  { no: 173, prefecture: '宮城県', municipality: '東松島市', name: '宮城県東松島高等学校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部・Ⅲ部（各部定員40人）', curriculumType: '三部制・単位制', officialUrl: 'https://higashi-matsushima.myswan.ed.jp/', note: '普通科。200を超える授業講座、習熟度別・少人数授業、ICT活用、芸術・福祉科目重視。' },
  { no: 174, prefecture: '宮城県', municipality: '石巻市', name: '宮城県石巻北高等学校　飯野川校', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://i13-hama.myswan.ed.jp/', note: '普通科。各年次1クラス計4クラスの小規模校。国語・数学・英語で習熟度別授業、学び直し担当教員配置。' },
  { no: 175, prefecture: '宮城県', municipality: '気仙沼市', name: '宮城県気仙沼高等学校　定時制', publicPrivate: '公立', operator: '宮城県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kesennuma-teiji.myswan.ed.jp/', note: '普通科。三年修業制・定通併修制あり。「学び直し」授業、ICT活用。' },
  { no: 176, prefecture: '宮城県', municipality: '仙台市宮城野区', name: '仙台市立仙台工業高等学校（定時制課程）', publicPrivate: '公立', operator: '仙台市教育委員会', schoolCategory: 'attached', officialUrl: 'https://sendai-c.ed.jp/~sen2kou/', note: '建築土木科・機械システム科。全日制課程と施設・設備を共用。' },
  { no: 177, prefecture: '宮城県', municipality: '仙台市宮城野区', name: '仙台市立仙台大志高等学校', publicPrivate: '公立', operator: '仙台市教育委員会', schoolCategory: 'standalone', officialUrl: 'https://www.sendai-c.ed.jp/~taishi/', note: '普通科。進路目標や生活スタイルに応じて生徒自身が時間割を作成する制度あり。習熟度別授業あり。' },

  // ===== 北海道（40校） =====
  // 出典: 北海道教育委員会「定時制・通信制課程のある高校」一覧 https://www.dokyoi.pref.hokkaido.lg.jp/hk/kki/teiji.html（全道一覧の一次ソース）
  //       各校公式サイト
  // 大半の校で部制・単位制/学年制は公式サイトから確認できず省略している。市区町村は校名に地名を
  // 含むもの・公式サイトの住所記載があるものに限り記載（校名からの推測であることをnoteに明記したものを含む）。
  { no: 178, prefecture: '北海道', municipality: '岩見沢市', name: '北海道岩見沢東高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '2026年度は東山校舎を定時制のみが使用し、登校は原則16時30分以降というルールがある。', officialUrl: 'http://www.iwamizawahigashi.hokkaido-c.ed.jp/' },
  { no: 179, prefecture: '北海道', municipality: '滝川市', name: '北海道滝川高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '令和8年度一般入学者選抜の募集人員は40名で、定時制のため学力検査は実施せず面接のみで選抜される。', officialUrl: 'http://www.takikawa.hokkaido-c.ed.jp/' },
  { no: 180, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌東高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '令和8年度一般入学者選抜の募集人員は40名（2次募集は20名）で、学力検査は行わず面接のみで選抜される。', officialUrl: 'http://www.sapporohigashi.hokkaido-c.ed.jp/teiji' },
  { no: 181, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌南高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '地下鉄・市電・JRバスが使え「公共交通機関からのアクセスが札幌近郊の定時制でNo.1」とされる。修業年限4年だが近年は3年卒業者の割合が増加（令和6年度58%）。野球部（全国大会出場実績あり）やバドミントン部・卓球部・バレーボール部などが活動し、1食200円の給食も利用できる。', officialUrl: 'http://www.sapporominami.hokkaido-c.ed.jp/' },
  { no: 182, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌月寒高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '4年制で、授業は1〜4校時とLHRで構成される夜間課程。2年・3年の体育で地域に根ざしたカーリング授業を実施しているほか、各学年の進学就職報告会や予餞会などの行事がある。', officialUrl: 'http://www.sapporotsukisamu.hokkaido-c.ed.jp/' },
  { no: 183, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌琴似工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制課程は夜間に授業を行い、4〜11月は1校時17:25から4校時21:00まで、12〜3月は4校時20:40までで、下校はいずれも22:00。卒業には25単位以上の修得が必要で、電子機械科・電気科を設置し、両科とも4年次に「課題研究」（3単位）で興味のあるテーマの調査・実験・製作を行う。', officialUrl: 'http://www.sapporokotonikougyou.hokkaido-c.ed.jp/' },
  { no: 184, prefecture: '北海道', municipality: '江別市', name: '北海道江別高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.ebetsu.hokkaido-c.ed.jp', note: '北海道江別市にある道立高校「北海道江別高等学校」（通称「江高」）の夜間定時制課程（普通科、募集人員40名・1学級）。1929年に公立江別実科高等女学校として創立し、1948年の学制改革で現校名に改称、同時に定時制課程も設置された。地域における体験的な学習活動を通じて望ましい勤労観・職業観を身に付け、自己実現のために努力する生徒の育成を教育目標の一つとしている。' },
  { no: 185, prefecture: '北海道', municipality: '恵庭市', name: '北海道恵庭南高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'http://www.eniwaminami.hokkaido-c.ed.jp/', note: '定時制課程（夜間）普通科' },
  { no: 186, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌西高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制課程普通科（募集人員40名）を設置し、推薦入学では定員のおよそ30％程度を募集する。体育系部活動はバドミントン部の1つのみで、ほかに陸上同好会とICT探究同好会がある。', officialUrl: 'http://www.sapporonishi.hokkaido-c.ed.jp/' },
  { no: 187, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌北高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', parts: '夜間定時制', nickname: '北定（キタテイ）', officialUrl: 'http://www.sapporokita.hokkaido-c.ed.jp/teiji/', note: '修業年限4年' },
  { no: 188, prefecture: '北海道', municipality: '札幌市', name: '北海道札幌工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.sakko.hokkaido-c.ed.jp/parttime/pindex.html', note: '北海道札幌市にある道立の工業高校「北海道札幌工業高等学校」の定時制課程。機械科・電気科・建築科の3学科を設置し、各40名・計120名を募集する。' },
  { no: 189, prefecture: '北海道', municipality: '札幌市', name: '北海道有朋高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'standalone', parts: '3部制（Ⅰ部・Ⅱ部・Ⅲ部）', curriculumType: '単位制（完全単位制・無学年制）', officialUrl: 'http://www.yuho.hokkaido-c.ed.jp/', note: '定時制と通信制の両課程を設置' },
  { no: 190, prefecture: '北海道', municipality: '千歳市', name: '北海道千歳高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.chitose.hokkaido-c.ed.jp/menu/teiji/teiji1.html', note: '定時制課程普通科、募集40名（令和8年度）' },
  { no: 191, prefecture: '北海道', municipality: '札幌市', name: '市立札幌大通高等学校', publicPrivate: '公立', operator: '札幌市教育委員会', schoolCategory: 'standalone', parts: '3部制（午前部・午後部・夜間部）', curriculumType: '単位制', note: '修業年限は基本4年だが、自分の所属部以外の授業も受けることで3年での卒業も可能（単位制のため留年はなく、在籍は最長6年）。授業時間は午前部8:35〜11:55、午後部13:30〜16:50、夜間部17:50〜21:10の3部制で1コマ90分。3部合同の部活動やメディア局・図書局のほか、ユネスコスクールとしてのESD学習や、生産から販売までを体験する「ミツバチプロジェクト」といった特色あるカリキュラムがある。令和6年度卒業生248名の進路は大学・短大38%、専門学校22%、就職17%、その他22%。', officialUrl: 'http://www.odori-h.sapporo-c.ed.jp/index.html' },
  { no: 192, prefecture: '北海道', municipality: '小樽市', name: '北海道小樽潮陵高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.otaruchouryou.hokkaido-c.ed.jp/?page_id=18', note: '普通科定時制課程' },
  { no: 193, prefecture: '北海道', municipality: 'ニセコ町', name: '北海道ニセコ高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'https://niseko-highschool.jp/', note: '市区町村は校名からの判断（公式サイト本文での住所の直接確認はできていない）' },
  { no: 194, prefecture: '北海道', municipality: '留寿都村', name: '北海道留寿都高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.phoenix-c.or.jp/~rusutu1/', note: '市区町村は校名からの判断（公式サイト本文での住所の直接確認はできていない）' },
  { no: 195, prefecture: '北海道', municipality: '小樽市', name: '北海道小樽未来創造高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'http://www.miraisouzou.hokkaido-c.ed.jp/', note: '公式サイトに「道内唯一の単位制専門高校」と記載' },
  { no: 196, prefecture: '北海道', municipality: '真狩村', name: '北海道真狩高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.makkari-koukou.server-shared.com/', note: '市区町村は校名からの判断（公式サイト本文での住所の直接確認はできていない）' },
  { no: 197, prefecture: '北海道', municipality: '室蘭市', name: '北海道室蘭栄高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.muroransakae.hokkaido-c.ed.jp/bank/page/top0.html', note: '大正6年（1917年）創立、北海道有数の進学校として知られる道立高校「室蘭栄高等学校」（通称「室蘭栄」）に設置されている夜間定時制課程。全日制は普通科・理数科を置き、文部科学省からスーパーサイエンスハイスクールの指定を受けている。' },
  { no: 198, prefecture: '北海道', municipality: '苫小牧市', name: '北海道苫小牧工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制には「全道唯一の工業技術科」という1学科を設置している。定時制課程は2023年に70周年を迎えた。', officialUrl: 'http://www.tomakou.hokkaido-c.ed.jp/' },
  { no: 199, prefecture: '北海道', municipality: '苫小牧市', name: '北海道苫小牧東高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.tomahigashi.hokkaido-c.ed.jp/teiji/index02.html', note: '北海道苫小牧市にある道立高校「北海道苫小牧東高等学校」の定時制課程。令和6年度は定時制生徒50名（休学・長期欠席者を除く）が在籍し、校風・伝統を継承しつつ胆振東部地域の中心校として生徒・保護者・地域の期待に応える教育を目指している。' },
  { no: 200, prefecture: '北海道', name: '北海道日高高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.hokkaido-hidaka-hs.jp/htdocs/', note: '所在市町村は公式ソースで確認できず省略' },
  { no: 201, prefecture: '北海道', municipality: '函館市', name: '北海道函館中部高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.kanchu.hokkaido-c.ed.jp/', note: '北海道函館市にある道立高校「北海道函館中部高等学校」の定時制課程（普通科、募集人員40名）。全日制は普通科160名・理数科40名を置き、函館地区を代表する進学校として知られている。' },
  { no: 202, prefecture: '北海道', municipality: '函館市', name: '北海道函館工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制には全道で唯一の工業技術科を設置しており、定時制課程は創立70周年を迎えている。地域の企業・団体との連携による体験的な学びの拡充や、ICTを活用した基礎重視の授業、4年間を見据えたキャリア教育（生徒・保護者・教員の三者面談、就職前の企業見学の推奨など）に取り組んでいる。', officialUrl: 'http://www.kanko.hokkaido-c.ed.jp/' },
  { no: 203, prefecture: '北海道', municipality: '函館市', name: '北海道函館商業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制課程事務情報科の修業年限は4年。', officialUrl: 'http://www.hakodateshougyou.hokkaido-c.ed.jp/' },
  { no: 204, prefecture: '北海道', municipality: '旭川市', name: '北海道旭川東高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.ah.hokkaido-c.ed.jp/teiji/', note: '定時制課程' },
  { no: 205, prefecture: '北海道', municipality: '旭川市', name: '北海道旭川商業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.kyokusyo.hokkaido-c.ed.jp/teijihp/top/top_school.html', note: '北海道旭川市にある道立の商業高校「北海道旭川商業高等学校」（通称「旭商」、1922年創立）の定時制課程（商業科）。全日制は流通ビジネス科・国際ビジネス科・会計科・情報処理科の4学科で商業教育を行っている。' },
  { no: 206, prefecture: '北海道', municipality: '士別市', name: '北海道士別東高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://academic1.plala.or.jp/seh/', note: '市区町村は校名からの判断（公式サイト本文での住所の直接確認はできていない）' },
  { no: 207, prefecture: '北海道', municipality: '旭川市', name: '北海道旭川北高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.asahikawakita.hokkaido-c.ed.jp/kitapage/kitateijihomepage1/framepage.htm', note: '全日制の普通科に夜間定時制（普通科）を併設する道立高校「北海道旭川北高等学校」。個々の事情に配慮したきめ細かな生徒支援を進めている。' },
  { no: 208, prefecture: '北海道', municipality: '旭川市', name: '北海道旭川工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://kyokko.ed.jp/', note: '北海道旭川市にある道立の工業高校「北海道旭川工業高等学校」（通称「旭工」）の定時制課程。1941年に北海道庁立旭川工業学校として設立認可され、1949年に旭川市立工業高等学校（夜間部）を統合して定時制課程となった。1950年に現校名に改称された。' },
  { no: 209, prefecture: '北海道', municipality: '幌加内町', name: '北海道幌加内高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.infosnow.ne.jp/horokanai/', note: '市区町村は校名からの判断（公式サイト本文での住所の直接確認はできていない）' },
  { no: 210, prefecture: '北海道', name: '北海道天売高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.teuri.ed.jp/index.html', note: '天売島に所在するが行政区分（市町村）は公式ソースで確認できず省略' },
  { no: 211, prefecture: '北海道', municipality: '稚内市', name: '北海道稚内高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.chikou.hokkaido-c.ed.jp/', note: '定時制課程' },
  { no: 212, prefecture: '北海道', municipality: '北見市', name: '北海道北見北斗高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.kitamihokuto.hokkaido-c.ed.jp/', note: '北海道北見市にある道立高校「北海道北見北斗高等学校」の定時制課程（通称「北定」）。建学の精神に「文武両道」「質実剛健」を掲げ、多様な生活歴・学習歴を持つ生徒が共に学び合う協働的な学びを重視している。' },
  { no: 213, prefecture: '北海道', municipality: '遠軽町', name: '北海道遠軽高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '遠紋地区で唯一の定時制課程で、少人数で落ち着いた環境の中で自分のペースで学べる学校と案内されている。地域の行事やボランティアへの参加など地域密着の取組があり、ポートフォリオ等を使った振り返りや「3S」（支援・ステップアップ・体験の場）による生徒支援を行っている。', officialUrl: 'http://www.engaru.hokkaido-c.ed.jp/' },
  { no: 214, prefecture: '北海道', municipality: '網走市', name: '北海道網走南ケ丘高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', note: '定時制にバドミントン部があり、2025年度の支部大会で男子団体が優勝、全道大会では男子団体がベスト8・女子団体がベスト4に入った。', officialUrl: 'http://www.abanan.hokkaido-c.ed.jp/' },
  { no: 215, prefecture: '北海道', municipality: '帯広市', name: '北海道帯広柏葉高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.obihirohakuyou.hokkaido-c.ed.jp/', note: '北海道帯広市にある道立高校「北海道帯広柏葉高等学校」に設置されている定時制課程。全日制は道内屈指の進学校として知られ、ミュージシャンの中島みゆきやアナウンサーの安住紳一郎などの出身校である。' },
  { no: 216, prefecture: '北海道', municipality: '釧路市', name: '北海道釧路湖陵高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.koryo946.hokkaido-c.ed.jp/?page_id=22', note: '普通科' },
  { no: 217, prefecture: '北海道', municipality: '釧路市', name: '北海道釧路工業高等学校', publicPrivate: '公立', operator: '北海道教育委員会', schoolCategory: 'attached', officialUrl: 'http://www.kushiro-th.hokkaido-c.ed.jp/', note: '北海道釧路市にある道立工業高校「北海道釧路工業高等学校」に設置されている定時制課程。全日制は電子機械科・電気科・建築科・土木科・工業化学科の5学科（各40名・計200名）を置く工業高校である。' },

  // ===== 青森県（6校） =====
  // 出典: https://www.pref.aomori.lg.jp/soshiki/kyoiku/e-gakyo/files/R8teiji_saibojinnin.pdf 他、各校公式サイト
  { no: 218, prefecture: '青森県', municipality: '青森市', name: '青森県立北斗高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'standalone', parts: '午前部・午後部・夜間部（3部制）', curriculumType: '単位制', officialUrl: 'https://www.hokuto-h.asn.ed.jp/', note: '普通科。定時制と通信制を設置する独立校' },
  { no: 219, prefecture: '青森県', municipality: '平川市', name: '青森県立尾上総合高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部（昼間）・Ⅱ部（昼間）・Ⅲ部（夜間）の3部制', curriculumType: '単位制', officialUrl: 'https://www.onoe-ih.asn.ed.jp/', note: '総合学科' },
  { no: 220, prefecture: '青森県', municipality: '八戸市', name: '青森県立八戸中央高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'standalone', parts: '午前部・午後部・夜間部（3部制）', curriculumType: '単位制', officialUrl: 'https://www.hachinohechuo-h.asn.ed.jp/', note: '普通科。原級留置なし' },
  { no: 221, prefecture: '青森県', municipality: '五所川原市', name: '青森県立五所川原高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'attached', parts: '夜間', note: '通常は4年間で卒業するが、通信制（北斗高校）との定通併修を利用すれば3年間で卒業できる。授業は1〜4限（各45分）を17:45〜21:00に実施。行事には入学式、五高祭、県高校定通総体、全定合同芸術鑑賞、修学旅行、企業見学会などがある。令和6年度の進路は県内就職6名、県外就職1名、四年制大学3名、短期大学2名。', officialUrl: 'https://www.goshogawara-h.asn.ed.jp/' },
  { no: 222, prefecture: '青森県', municipality: '三沢市', name: '青森県立三沢高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.misawa-h.asn.ed.jp/', note: '全日制（普通科）に併置' },
  { no: 223, prefecture: '青森県', municipality: 'むつ市', name: '青森県立田名部高等学校', publicPrivate: '公立', operator: '青森県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.tanabu-h.asn.ed.jp/', note: '全日制普通科単位制に併置。定時制は1学級40名（R7入学）' },

  // ===== 山形県（5校） =====
  // 出典: https://www.pref.yamagata.jp/documents/42443/r08jisshikouichiran.pdf（県立高校一覧表）他
  { no: 224, prefecture: '山形県', municipality: '山形市', name: '山形県立霞城学園高等学校', publicPrivate: '公立', operator: '山形県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部（午前）・Ⅱ部（午後）・Ⅲ部（夜間）の3部制', curriculumType: '単位制', note: '普通科（定時制）。通信制（普通科・服飾科）も併設。全日制は置かず独立校。霞城セントラル内に所在' },
  { no: 225, prefecture: '山形県', municipality: '新庄市', name: '山形県立新庄志誠館高等学校', publicPrivate: '公立', operator: '山形県教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://shiseikan.jp/', note: '普通科。全日制に併置。「最北地区唯一の定時制の課程」。2026年4月、新庄北高校と新庄南高校の統合で開校' },
  { no: 226, prefecture: '山形県', municipality: '米沢市', name: '山形県立米沢鶴城高等学校', publicPrivate: '公立', operator: '山形県教育委員会', schoolCategory: 'attached', parts: '午前', officialUrl: 'https://yonezawa-kakujo.ed.jp/', note: '総合学科。全日制（工業科・商業科）に併置。「置賜地区唯一の定時制高校」' },
  { no: 227, prefecture: '山形県', municipality: '東田川郡庄内町', name: '山形県立庄内総合高等学校', publicPrivate: '公立', operator: '山形県教育委員会', schoolCategory: 'attached', parts: '昼間', officialUrl: 'https://www.shonaisogo-h.ed.jp/', note: '総合学科。全日制・通信制と一体的に運営' },
  { no: 228, prefecture: '山形県', municipality: '酒田市', name: '山形県立酒田西高等学校（定時制）', publicPrivate: '公立', operator: '山形県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.sakatanishi-h.ed.jp/', note: '全日制とは別校舎。2012年に酒田商業高校の定時制が統合移管' },

  // ===== 新潟県（9校） =====
  // 出典: 新潟県教育委員会告示第１号（令和8年3月17日付）、公立高等学校入学者選抜実施要綱（令和6・7年県報）
  //       各校公式サイト（nein.ed.jp ドメイン）
  { no: 229, prefecture: '新潟県', municipality: '村上市', name: '新潟県立荒川高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', officialUrl: 'https://arakawa-h.nein.ed.jp/', note: '全日制は確認できず、定時制のみ' },
  { no: 230, prefecture: '新潟県', municipality: '新発田市', name: '新潟県立西新発田高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', note: '卒業には74単位以上の修得が必要で、5限・6限も履修すれば3年間で卒業する生徒が多い。国語・数学・英語で30分授業の習熟度別指導や、中学校内容を学び直せる学校設定科目がある。部活動はバレーボール・ソフトテニス・バドミントン・卓球・柔道（運動部）、茶道・箏曲・合唱・美術・イラスト・ボランティア・書道・OA・生物（文化部）があり、行事はスポーツフェスティバル、西高フェスティバル（文化祭）、修学旅行、スキー研修・スケート授業がある。', officialUrl: 'https://nishishibata-h.nein.ed.jp/' },
  { no: 231, prefecture: '新潟県', municipality: '新潟市西区', name: '新潟県立新潟翠江高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', officialUrl: 'https://niigatasuikou-h.nein.ed.jp/', note: '全日制なし。定時制（単位制）と通信制課程のみを置く学校' },
  { no: 232, prefecture: '新潟県', municipality: '長岡市', name: '新潟県立長岡明徳高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部・夜間部', curriculumType: '単位制', officialUrl: 'https://nagaokameitoku-h.nein.ed.jp/', note: '定時制課程のみ（全日制の記載なし）' },
  { no: 233, prefecture: '新潟県', municipality: '三島郡出雲崎町', name: '新潟県立出雲崎高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', note: '全日制なし' },
  { no: 234, prefecture: '新潟県', municipality: '魚沼市', name: '新潟県立堀之内高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', officialUrl: 'https://horinouchi-h.nein.ed.jp/', note: '全日制の記載なし（定時制課程のみ掲載）' },
  { no: 235, prefecture: '新潟県', municipality: '十日町市', name: '新潟県立十日町高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'attached', officialUrl: 'https://tookamachi-hs.com/', note: '全日制と定時制を併設。部制・単位制/学年制は県資料に記載なし' },
  { no: 236, prefecture: '新潟県', municipality: '上越市', name: '新潟県立高田南城高等学校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'standalone', parts: '午前部', curriculumType: '単位制', officialUrl: 'https://takadammsr-h.nein.ed.jp/', note: '全日制なし。定時制（単位制）と通信制課程を置く学校' },
  { no: 237, prefecture: '新潟県', municipality: '佐渡市', name: '新潟県立佐渡高等学校　相川分校', publicPrivate: '公立', operator: '新潟県教育委員会', schoolCategory: 'attached', parts: '午前部', curriculumType: '単位制', officialUrl: 'https://sado-h.nein.ed.jp/', note: '本校（佐渡高等学校、全日制・学年制）の分校' },

  // ===== 富山県（6校） =====
  // 出典: 富山県教育委員会「令和8年度富山県立高等学校入学者選抜」資料 https://www.pref.toyama.jp/documents/47208/r8minasan.pdf
  { no: 238, prefecture: '富山県', municipality: '魚津市', name: '新川みどり野高校', publicPrivate: '公立', operator: '富山県教育委員会', curriculumType: '単位制', note: '普通科は昼間Ⅰ部・昼間Ⅱ部・夜間の3部、福祉教養科は昼間Ⅰ部を設置。学年の区分はなく入学年度ごとの「年次」でまとまり、授業は45分授業を2回連続（90分）で行い生徒は自分の授業時間に合わせて登校する。文化部6・運動部9があり、福祉教養科では介護職員初任者研修（130時間）を授業内で取得できる。', officialUrl: 'https://www.midorino-h.tym.ed.jp' },
  { no: 239, prefecture: '富山県', municipality: '富山市', name: '富山工業高校', publicPrivate: '公立', operator: '富山県教育委員会', officialUrl: 'https://www.toyama-th.tym.ed.jp', note: '定時制（夜間）。単位制ではないと公式資料に明記' },
  { no: 240, prefecture: '富山県', municipality: '富山市', name: '雄峰高校', publicPrivate: '公立', operator: '富山県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.yuho-h.tym.ed.jp', note: '定時制・通信制の両方を設置' },
  { no: 241, prefecture: '富山県', municipality: '高岡市', name: '志貴野高校', publicPrivate: '公立', operator: '富山県教育委員会', curriculumType: '単位制', note: '普通科（昼間制Ⅰ部・夜間制）、総合ビジネス科（昼間制Ⅰ部・Ⅱ部）、生活文化科（昼間制Ⅱ部）、国際教養科（夜間制）があり、単位認定は前期・後期の2期制。国際教養科には学校設定教科「国際」があり、環日本海諸国の言語を第二外国語として学べる。富山県民生涯学習カレッジ高岡地区センターが併設されている。', officialUrl: 'https://www.shikino-h.tym.ed.jp' },
  { no: 242, prefecture: '富山県', municipality: '小矢部市', name: '小矢部園芸高校', publicPrivate: '公立', operator: '富山県教育委員会', curriculumType: '単位制', note: '昼間単位制で、3年次から「野菜系列」「草花系列」「造園系列」に分かれて専門科目を学ぶ。部活動はバドミントン部・卓球部・陸上競技部・バスケットボール部（男子）・芸術部・放送部・フードデザイン部があり、卓球部・陸上競技部などは定時制通信制大会で実績がある。', officialUrl: 'https://www.oyabeengei-h.tym.ed.jp' },
  { no: 243, prefecture: '富山県', municipality: '小矢部市', name: 'となみ野高校', publicPrivate: '公立', operator: '富山県教育委員会', curriculumType: '単位制', note: '学年区分はなく、74単位以上の修得と3年以上の在籍で卒業できる（基本4年、他部授業の履修で3年卒業も可能）。前期（4〜9月）・後期（10月〜）の2期制で入学は4月と10月。普通科と総合福祉科があり、総合福祉科では介護施設等での実習を含め介護職員初任者研修の資格取得を目指す。運動部6（バスケ・卓球・ソフトテニス・バドミントン・弓道・陸上）などがある。', officialUrl: 'https://www.tonamino-h.tym.ed.jp' },

  // ===== 石川県（6校） =====
  // 出典: 石川県教育委員会「外国人生徒等に係る特別入学実施校」一覧 https://cms1.ishikawa-c.ed.jp/wazith/wysiwyg/file/download/1/1377
  { no: 244, prefecture: '石川県', name: '加賀聖城高校', publicPrivate: '公立', operator: '石川県教育委員会', officialUrl: 'https://cms.ishikawa-c.ed.jp/seijoh/', note: '定時制：普通科（夜間・午前・午後）、総合学科（夜間・午前・午後）を設置' },
  { no: 245, prefecture: '石川県', name: '小松北高校', publicPrivate: '公立', operator: '石川県教育委員会', note: '1952年に定時制課程の高校として開校し、2008年に単位制・2学期制の定時制普通科高校（夜間部・午前部・午後部の3部制）となった。各部とも1日4時間授業で、始業は午前部9時、午後部13時、夜間部17時30分。基本は4年で卒業だが、頑張り次第で3年卒業も可能とされる。', officialUrl: 'https://cms.ishikawa-c.ed.jp/kitath/' },
  { no: 246, prefecture: '石川県', municipality: '金沢市', name: '金沢中央高校', publicPrivate: '公立', operator: '石川県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.ishikawa-c.ed.jp/~chuoth/', note: '単位制総合学科' },
  { no: 247, prefecture: '石川県', name: '羽松高校', publicPrivate: '公立', operator: '石川県教育委員会', officialUrl: 'https://cms.ishikawa-c.ed.jp/ushouh/', note: '定時制：普通科（午前）を設置' },
  { no: 248, prefecture: '石川県', name: '七尾城北高校', publicPrivate: '公立', operator: '石川県教育委員会', officialUrl: 'https://cms.ishikawa-c.ed.jp/jouhoh/', note: '定時制：普通科（夜間）を設置' },
  { no: 249, prefecture: '石川県', name: '輪島高校', publicPrivate: '公立', operator: '石川県教育委員会', officialUrl: 'https://cms.ishikawa-c.ed.jp/wazith/', note: '定時制：普通科（夜間）を設置' },

  // ===== 福井県（7校） =====
  // 出典: 福井県教育委員会「令和8年度福井県立高等学校入学者選抜実施要項」 https://www.pref.fukui.lg.jp/doc/koukou/nyugaku/r08youkou_d/fil/R08annai.pdf
  { no: 250, prefecture: '福井県', municipality: '坂井市', name: '丸岡高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.maruoka-h.ed.jp', note: '定時制。募集人員40名。昭和39年「城東分校（定時制）」として開校' },
  { no: 251, prefecture: '福井県', municipality: '大野市', name: '大野高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', note: '定時制。募集人員30名', officialUrl: 'https://www.daiko.ed.jp/' },
  { no: 252, prefecture: '福井県', municipality: '鯖江市', name: '鯖江高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', parts: '昼間部のみ', officialUrl: 'https://www.sabae-h.ed.jp/', note: '定時制。募集人員30名。平成22年度より単位制・2学期制、令和元年度より夜間部を廃止し昼間部のみに' },
  { no: 253, prefecture: '福井県', municipality: '越前市', name: '武生高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.takefu-h.ed.jp/', note: '定時制。募集人員80名' },
  { no: 254, prefecture: '福井県', municipality: '敦賀市', name: '敦賀高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', note: '定時制。募集人員30名', officialUrl: 'https://www.tonkou.ed.jp/' },
  { no: 255, prefecture: '福井県', municipality: '小浜市', name: '若狭高校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'attached', note: '定時制。募集人員30名', officialUrl: 'https://www.wakasa-h.ed.jp/' },
  { no: 256, prefecture: '福井県', municipality: '福井市', name: '道守高等学校', publicPrivate: '公立', operator: '福井県教育委員会', schoolCategory: 'standalone', parts: '午前部・午後部・夜間部', note: '定時制・通信制の独立校。募集人員（定時制）110名（午前40・午後40・夜間30）。1971年、定時制・通信制教育のモデル校として開校', officialUrl: 'https://www.michimori-h.ed.jp/' },

  // ===== 静岡県（21校） =====
  // 出典: 静岡県教育委員会公式サイト（各校の定時制課程ページ）
  //       https://www.pref.shizuoka.jp/_res/projects/default_project/_page_/001/031/855/nanateiji.pdf（定時制所在地一覧）
  //       https://www.pref.shizuoka.jp/_res/projects/default_project/_page_/001/031/399/r7gakkoumeibo_kakutei.pdf（静岡県立学校名簿）
  { no: 257, prefecture: '静岡県', municipality: '下田市', name: '静岡県立下田高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '通常4年間で卒業するが、通信制との併修により3年間での卒業を目指すコースもある。全国定通制大会に剣道・陸上競技で出場した実績があり、地域の方を招いた工芸教室や定時制ならではのボウリング大会などの行事を行っている。', officialUrl: 'https://www.edu.pref.shizuoka.jp/shimoda-h/' },
  { no: 258, prefecture: '静岡県', municipality: '伊東市', name: '静岡県立伊豆伊東高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '授業が夕方から始まるため、昼間はアルバイトをしながら通学できる。伊豆いとう地魚王国と連携した魚のおろし方教室や、伊東市の観光地・名産品・防災・産業をテーマとした探究活動を実施しており、バドミントンで全国大会出場実績がある（令和元年度女子シングルス、令和3年度男子ダブルス、令和4年度男子シングルス）。', officialUrl: 'https://www.edu.pref.shizuoka.jp/izuito-h/' },
  { no: 259, prefecture: '静岡県', municipality: '三島市', name: '静岡県立三島長陵高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '3部制（1部・2部・3部、午前・午後・夜間）', curriculumType: '単位制', note: 'Ⅰ部（午前・8:45頃〜12:05頃）、Ⅱ部（午後・13:05頃〜16:25頃）、Ⅲ部（夜間・17:25〜20:35）に分かれ、各45分授業。他部の授業も履修すれば3年で卒業でき、単位を抑えれば4年以上かけて卒業することも選べる。運動部6・文化部8の計14部があり、過去5年間の卒業生の進路は就職35%、専門学校等22%、四年制大学13%、短期大学4%。', officialUrl: 'https://www.edu.pref.shizuoka.jp/mishimachoryo-h/' },
  { no: 260, prefecture: '静岡県', municipality: '駿東郡小山町', name: '静岡県立小山高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '各学年10名以下程度の少人数授業を行う。生徒全員でのモザイクアート・つまようじアート制作や、数学・漢字・簿記・情報処理の資格取得奨励、校内モルック大会、茶道教室・和菓子作り体験などの特色ある活動がある。', officialUrl: 'https://www.edu.pref.shizuoka.jp/oyama-h/' },
  { no: 261, prefecture: '静岡県', municipality: '沼津市', name: '静岡県立沼津工業高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.edu.pref.shizuoka.jp/numazu-th/', note: '工業' },
  { no: 262, prefecture: '静岡県', municipality: '富士市', name: '静岡県立富士高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', note: '部活動の活動時間は1日約40分とされ、教科横断型の探究学習「ライフプラン」と生徒主体の学校行事運営が特色。', officialUrl: 'https://www.edu.pref.shizuoka.jp/fuji-h/' },
  { no: 263, prefecture: '静岡県', municipality: '富士宮市', name: '静岡県立富士宮東高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '1948年に定時制課程普通科を設置。年6回の「スキルアップテスト」と基礎学力定着のための「スキルアップ講座」、ソーシャルスキルトレーニング、地域清掃などの地域貢献活動、栄養バランスの取れた給食提供が特色。', officialUrl: 'https://www.edu.pref.shizuoka.jp/fujihigashi-h/' },
  { no: 264, prefecture: '静岡県', municipality: '静岡市清水区', name: '静岡県立清水東高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '3年間で卒業可能な3修制と、通常の4修制を選択できる。外国籍生徒向けの日本語能力試験対策支援や、1年次数学でのチームティーチングなどの支援体制がある。', officialUrl: 'https://www.edu.pref.shizuoka.jp/shimizuhigashi-h/' },
  { no: 265, prefecture: '静岡県', municipality: '静岡市葵区', name: '静岡県立静岡高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '夜間', note: '小中学校内容の学び直しを行う学校設定科目、ゼミ形式の総合的探究「世界を知ろうプロジェクト」、巡回通級指導、就労に向けた職場体験実習が特色。陸上部は全国高等学校定時制通信制体育大会の男子砲丸投げで優勝実績がある。', officialUrl: 'https://www.edu.pref.shizuoka.jp/shizuoka-h/' },
  { no: 266, prefecture: '静岡県', municipality: '静岡市葵区', name: '静岡県立科学技術高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.sths.ed.jp/', note: '工業' },
  { no: 267, prefecture: '静岡県', municipality: '静岡市葵区', name: '静岡県立静岡中央高等学校（定時制）', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '3コース制（aコース=午前、bコース=午後、cコース=夜間）', curriculumType: '単位制（学年のない単位制）', note: '前期後期2学期制で、週1回、教員が設けたテーマの少人数ゼミ（18人前後、令和7年度は33講座開設）に1年間所属する。卒業には3年以上の在籍と74単位以上の修得などが必要。', officialUrl: 'https://www.edu.pref.shizuoka.jp/shizuokachuo-h2/' },
  { no: 268, prefecture: '静岡県', municipality: '島田市', name: '静岡県立島田商業高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', curriculumType: '学年制', officialUrl: 'https://www.edu.pref.shizuoka.jp/shimada-ch/', note: '商業。令和6年度以降の生徒募集を停止し、志太榛原地域の再編統合校へ移行中' },
  { no: 269, prefecture: '静岡県', municipality: '島田市', name: '静岡県立ふじのくに国際高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', curriculumType: '単位制', officialUrl: 'https://www.edu.pref.shizuoka.jp/fujinokunikokusai-h/', note: '普通科' },
  { no: 270, prefecture: '静岡県', municipality: '藤枝市', name: '静岡県立藤枝東高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '在学期間4年だが、併修制度の利用により3年間での卒業も可能。地域で活躍する人材と関わる機会や、生徒主体の学校行事（バス遠足、ボウリング大会、演劇鑑賞会等）、年4回の基礎学力テストを実施している。', officialUrl: 'https://fujiedahigashi-h.ed.jp/' },
  { no: 271, prefecture: '静岡県', municipality: '牧之原市', name: '静岡県立榛原高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '全日制グローカル部との交流や全学年対抗球技大会、全学年同行程遠足を実施。クラス人数が少なくアットホームな雰囲気で学べる点が特色とされる。', officialUrl: 'https://www.haibara-h.ed.jp/' },
  { no: 272, prefecture: '静岡県', municipality: '磐田市', name: '静岡県立磐田南高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '磐周地区で唯一の夜間定時制課程設置校で、4年制（3年修業の制度もある）。授業前に日本語学習支援・学習支援の「0時間目」を実施し、SST講座（1年生10回、2年生10回）、スポーツデー、映画会、日本語能力試験対策などを行う。部活動参加率は43.5%。', officialUrl: 'https://www.edu.pref.shizuoka.jp/iwataminami-h/' },
  { no: 273, prefecture: '静岡県', municipality: '浜松市中区', name: '静岡県立浜松北高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '1〜4年の学年制組織で、3修制（3年卒業）を利用する生徒もいる。1・2年次の英語・国語は習熟度別クラス編成。コミュニケーション力講座（年7回）、地元企業・大学・専門学校との交流（年20回）、球技大会・遠足・百人一首大会などの全校行事（年7回）を実施している。', officialUrl: 'https://www.edu.pref.shizuoka.jp/hamamatsukita-h1/' },
  { no: 274, prefecture: '静岡県', municipality: '浜松市西区', name: '静岡県立浜松大平台高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '3部制（朝・昼・夜）', curriculumType: '単位制', officialUrl: 'https://www.edu.pref.shizuoka.jp/hamamatsuohiradai-h/', note: '普通科' },
  { no: 275, prefecture: '静岡県', municipality: '浜松市北区', name: '静岡県立浜松工業高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '工業技術科は1クラス20名以下の少人数制。浜松国際交流協会（HICE）と連携した外国人生徒向け日本語学習支援教室や、学校設定科目「ベーシック数学」での学び直しを行う。陸上競技部・ソフトテニス部・バドミントン部・柔道部・剣道部・自転車競技部・囲碁部が全国大会出場実績を持つ。浜松商工会議所と連携した就業支援事業で文部科学省・経済産業省の「キャリア教育推進連携表彰」奨励賞を受賞した。', officialUrl: 'https://www.hamako-ths.ed.jp/' },
  { no: 276, prefecture: '静岡県', municipality: '浜松市浜北区', name: '静岡県立浜名高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', note: '遠州鉄道小林駅から徒歩3分。簿記・ワープロ・日本語などの資格取得希望者が延べ約100人おり、始業前の補食給食や地域清掃活動、地域企業からの講師招聘を行う。男子バスケットボール部・陸上競技部などが全国定通制体育大会に出場実績がある。', officialUrl: 'https://www.edu.pref.shizuoka.jp/hamana-h1/' },
  { no: 277, prefecture: '静岡県', municipality: '湖西市', name: '静岡県立新居高等学校', publicPrivate: '公立', operator: '静岡県教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '学年制', note: '始業17時35分・終業21時00分、45分×4コマの授業を行う。静岡中央高校通信制との併修により3年間での卒業も可能。陸上競技（女子）が全国定時制通信制体育大会で実績を持ち、湖西市スポーツ推進委員の協力によるグラウンドゴルフ大会を実施している。', officialUrl: 'https://arai-h.ed.jp/' },

  // ===== 山梨県（7校） =====
  // 出典: 山梨県教育委員会 入学者選抜関連PDF（https://www.pref.yamanashi.jp/documents/7061/r6nyuushiteiinn.pdf 等）
  { no: 278, prefecture: '山梨県', name: '韮崎高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.niratakah.kai.ed.jp/', note: '普通科' },
  { no: 279, prefecture: '山梨県', name: '甲府工業高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', note: '工業科（機械科・電気科・建築科を一括募集）', officialUrl: 'https://www.kofu-th.ed.jp/' },
  { no: 280, prefecture: '山梨県', name: '巨摩高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.ko.kai.ed.jp/', note: '普通科' },
  { no: 281, prefecture: '山梨県', name: '山梨高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.yamah.kai.ed.jp/', note: '普通科' },
  { no: 282, prefecture: '山梨県', name: '都留高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', note: '普通科（定員40名）', officialUrl: 'https://www.tsuru-h.ed.jp/' },
  { no: 283, prefecture: '山梨県', name: '中央高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', note: '普通科、衛生看護科', officialUrl: 'http://www.chuouh.kai.ed.jp/' },
  { no: 284, prefecture: '山梨県', name: 'ひばりが丘高等学校定時制', publicPrivate: '公立', operator: '山梨県教育委員会', schoolCategory: 'attached', note: '普通科、情報経理科', officialUrl: 'https://www.hibarih.kai.ed.jp/' },

  // ===== 長野県（15校） =====
  // 出典: 令和8年度長野県公立高校募集定員資料 https://www.pref.nagano.lg.jp/kyoiku/koko/saiyo-nyuushi/shiken/ko/r8/documents/20260319web2-2.pdf
  //       各校公式サイト・資料（nagano-c.ed.jp ドメイン等）
  { no: 285, prefecture: '長野県', municipality: '長野市', name: '長野商業高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', parts: '夜間部', curriculumType: '単位制（前後期2学期制）', nickname: '長商定時制', note: 'クラスごとの授業やHRがなく、時間割を自分のペースで組める。運動部はバドミントン部・バスケットボール部、文化部は写真・アート部があり、クラブ活動は平日放課後20:30〜21:15。長野西高等学校通信制との併修や、高卒認定試験の合格科目の単位認定も可能。', officialUrl: 'https://www.nagano-c.ed.jp/chosho/teijihp/documents/guide2024.pdf' },
  { no: 286, prefecture: '長野県', municipality: '長野市', name: '長野吉田高等学校戸隠分校（定時制）', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', parts: '昼間定時制', note: '3年間の課程。地域の方々が講師を務める体験型授業を取り入れ、戸隠コミュニティスクール（学校と地域の連携支援協議会）の協力のもと「社会に開かれた教育課程」を実践している。クラブ活動が盛んに行われている。', officialUrl: 'https://www.nagano-c.ed.jp/tobun/' },
  { no: 287, prefecture: '長野県', municipality: '長野市', name: '長野高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.nagano-c.ed.jp/naganohs/', note: '長野県長野市にある県立高校「長野高等学校」の定時制課程（普通科）。校訓は「至誠一貫・質実剛健・和衷協同」。前身の長野市中学校第二部（夜間部）が昭和17年に設置され、昭和23年の学制改革で定時制課程として引き継がれた。アルバイトなどで働きながら学べる環境と少人数指導が特色で、授業は夕方から行われる。' },
  { no: 288, prefecture: '長野県', municipality: '長野市', name: '長野工業高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.nagano-c.ed.jp/choko/', note: '基礎工学科・建築科。4年間で卒業、1日4時限' },
  { no: 289, prefecture: '長野県', municipality: '長野市', name: '篠ノ井高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.nagano-c.ed.jp/shino-hs/', note: '夜5時～8時25分。4年間で卒業' },
  { no: 290, prefecture: '長野県', municipality: '上田市', name: '上田千曲高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.nagano-c.ed.jp/chikuma/', note: '工業・機械科' },
  { no: 291, prefecture: '長野県', municipality: '上田市', name: '上田高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://ueda-hs.ed.jp/', note: '普通科' },
  { no: 292, prefecture: '長野県', municipality: '小諸市', name: '小諸商業高等学校定時制課程', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', parts: '夜間定時制', curriculumType: '学年制（卒業までに4年間）', note: '夕食（希望者）16:50〜17:20、授業は第Ⅰ時限17:30から第Ⅳ時限20:45まで、クラブ活動は火・木・金20:45〜21:15。県内唯一の商業科の定時制高校で、普通科目に加え商業科目（簿記・情報処理・ビジネス基礎等）が全体の約3分の1を占める。部活動はバドミントン部・卓球部・芸術部で、バドミントン部は2018・2023年度、卓球部は2018・2019・2021・2022年度（女子）・2021年度（男子）に全国大会出場実績がある。令和8年4月に小諸高校と統合し、定時制（商業科）と全日制からなる新校設立予定。', officialUrl: 'https://www.nagano-c.ed.jp/kosho/' },
  { no: 293, prefecture: '長野県', municipality: '佐久市', name: '野沢南高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sites.google.com/g.nagano-c.ed.jp/nominamihs/home', note: '普通科。授業時間17:30～20:55、卒業要件76単位' },
  { no: 294, prefecture: '長野県', municipality: '諏訪市', name: '諏訪実業高等学校定時制課程', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', parts: '夜間定時制', officialUrl: 'https://www.nagano-c.ed.jp/sjt-hs/', note: '普通科' },
  { no: 295, prefecture: '長野県', municipality: '駒ヶ根市', name: '赤穂高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', note: '4年間の学業に取り組む課程で、部活動や生徒会活動の充実を図る方針がある。上級学校進学希望者向けに教育課程を設定し、人生発見講座・生活体験発表会・講演会等のキャリア教育を実施。四輪・原付の実技講習（年1回）や交通安全指導（年2回）も行う。', officialUrl: 'https://www.nagano-c.ed.jp/akaho-hs/' },
  { no: 296, prefecture: '長野県', municipality: '飯田市', name: '飯田OIDE長姫高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.nagano-c.ed.jp/oideosa/', note: '普通科、機械科、基礎工学科' },
  { no: 297, prefecture: '長野県', name: '木曽青峰高等学校定時制', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', note: '4年間で学ぶ課程。少人数体制を生かした個別最適化学習指導、補充授業、ICT機器活用、外部講師による講習会・出前授業を実施し、校内生活体験発表会や年2回の公開授業を行っている。', officialUrl: 'https://www.nagano-c.ed.jp/seiho/' },
  { no: 298, prefecture: '長野県', municipality: '北安曇郡池田町', name: '池田工業高等学校定時制課程', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'attached', nickname: '池工', officialUrl: 'https://www.nagano-c.ed.jp/ikekou/', note: '普通科（全日制と定時制を併設）。「3年間91単位」「3修制」' },
  { no: 299, prefecture: '長野県', name: '松本筑摩高等学校定時制（多部制・単位制）', publicPrivate: '公立', operator: '長野県教育委員会', schoolCategory: 'standalone', parts: '午前部・午後部・夜間部', curriculumType: '単位制', note: '4年間または3年間での卒業を目指す多部制で、1クラス約20名程度の少人数学級。国語・数学・英語は習熟度別授業を実施し、地域に開かれた公開講座も開講している。', officialUrl: 'https://www.nagano-c.ed.jp/m-tkm-hs/' },

  // ===== 岐阜県（11校） =====
  // 出典: https://www.pref.gifu.lg.jp/uploaded/attachment/358214.pdf（県立高等学校一覧・校名と部制の対応）
  //       各校公式サイト（school.gifu-net.ed.jp ドメイン、多くが一時停止中）
  { no: 300, prefecture: '岐阜県', municipality: '岐阜市', name: '岐阜県立華陽フロンティア高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部・Ⅲ部', curriculumType: '単位制', officialUrl: 'https://school.gifu-net.ed.jp/kayofront-hs/', note: '普通科。市区町村・単位制は学校情報サイトでの確認で、県公式資料では未確認' },
  { no: 301, prefecture: '岐阜県', municipality: '土岐市', name: '岐阜県立東濃フロンティア高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', parts: 'Ⅰ部・Ⅱ部・Ⅲ部', curriculumType: '単位制', officialUrl: 'https://school.gifu-net.ed.jp/tonofront-hs/', note: '普通科。市区町村・単位制は学校情報サイトでの確認で、県公式資料では未確認' },
  { no: 302, prefecture: '岐阜県', name: '岐阜県立岐阜商業高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/gifu-chs/', note: 'ビジネス科。所在地・単位制/学年制は公式サイト一時停止のため未確認' },
  { no: 303, prefecture: '岐阜県', name: '岐阜県立岐阜工業高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/gifu-ths/', note: '工業技術。所在地・単位制/学年制は未確認' },
  { no: 304, prefecture: '岐阜県', municipality: '大垣市', name: '岐阜県立大垣商業高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/ogaki-chs/', note: 'ビジネス。単位制/学年制は未確認' },
  { no: 305, prefecture: '岐阜県', name: '岐阜県立大垣工業高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/ogaki-ths/', note: '工業技術。所在地・単位制/学年制は未確認' },
  { no: 306, prefecture: '岐阜県', municipality: '美濃加茂市', name: '岐阜県立加茂高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'https://school.gifu-net.ed.jp/kamo-hs/', note: '普通科' },
  { no: 307, prefecture: '岐阜県', name: '岐阜県立中津高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/nakatsu-hs/', note: '普通科。所在地・単位制/学年制は未確認' },
  { no: 308, prefecture: '岐阜県', name: '岐阜県立飛騨高山高等学校', publicPrivate: '公立', operator: '岐阜県教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/htakayama-hs/', note: '普通科。通信制も併設。所在地・単位制/学年制は未確認' },
  { no: 309, prefecture: '岐阜県', municipality: '関市', name: '関市立関商工高等学校', publicPrivate: '公立', operator: '関市教育委員会', schoolCategory: 'standalone', officialUrl: 'https://school.gifu-net.ed.jp/seki-hs/', note: '機械科。単位制/学年制は未確認' },
  { no: 310, prefecture: '岐阜県', municipality: '中津川市', name: '中津川市立阿木高等学校', publicPrivate: '公立', operator: '中津川市教育委員会', schoolCategory: 'standalone', note: '生産科学・総合生活。所在地・単位制/学年制は未確認' },

  // ===== 愛知県（33校） =====
  // 出典: 愛知県公立高等学校入学者選抜（令和9年度/2027年度）定時制・通信制実施要項 https://www.pref.aichi.jp/uploaded/attachment/630112.pdf
  //       「フレキシブルハイスクール」紹介ページ https://www.pref.aichi.jp/soshiki/aichi-manabi/flexible-highschool.html
  //       各校公式サイト（*.aichi-c.ed.jp ドメイン）
  { no: 311, prefecture: '愛知県', municipality: '名古屋市北区', name: '城北つばさ高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'standalone', parts: '二部制（昼間部・夜間部）', curriculumType: '単位制', officialUrl: 'https://johokutsubasa-h.aichi-c.ed.jp/', note: '昼間部=普通科120名、夜間部=ものづくり科40名。平成29年開校' },
  { no: 312, prefecture: '愛知県', municipality: '愛西市', name: '愛知県立佐屋高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '昼間部', officialUrl: 'https://saya-h.aichi-c.ed.jp/', note: 'フレキシブルハイスクール（全日制・昼間定時制・通信制を併置）。昼間定時制=普通科。令和7年度（2025年4月）開設' },
  { no: 313, prefecture: '愛知県', municipality: '知多郡武豊町', name: '愛知県立武豊高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '昼間部', curriculumType: '単位制', officialUrl: 'https://taketoyo-h.aichi-c.ed.jp/', note: 'フレキシブルハイスクール。普通科。月～金、3限目から毎日4時間授業。令和7年度（2025年4月）開設' },
  { no: 314, prefecture: '愛知県', municipality: '豊田市', name: '愛知県立豊野高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '昼間部', officialUrl: 'https://yutakano-h.aichi-c.ed.jp/cms/', note: 'フレキシブルハイスクール。令和7年度（2025年4月）開設' },
  { no: 315, prefecture: '愛知県', municipality: '豊川市', name: '愛知県立御津あおば高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '昼間部', curriculumType: '単位制', officialUrl: 'https://www.mito-hs.jp/', note: '普通科。令和5年4月に県立御津高等学校から校名変更し、全日制単位制に昼間定時制課程を併置' },
  { no: 316, prefecture: '愛知県', municipality: '一宮市', name: '愛知県立一宮起工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '昼間部', officialUrl: 'https://ichinomiya-te.aichi-c.ed.jp/', note: '普通科、募集80名' },
  { no: 317, prefecture: '愛知県', municipality: '刈谷市', name: '愛知県立刈谷東高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '二部制（昼間部・夜間部）', officialUrl: 'https://kariyahigashi-h.aichi-c.ed.jp/', note: '昼間部=普通科、夜間部=機械科（募集40名）' },
  { no: 318, prefecture: '愛知県', municipality: '名古屋市東区', name: '愛知県立明和高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://meiwa-h.aichi-c.ed.jp/', note: '夜間定時制=普通科' },
  { no: 319, prefecture: '愛知県', municipality: '名古屋市西区', name: '愛知県立名古屋西高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://nagoyanishi-h.aichi-c.ed.jp/', note: '夜間定時制=普通科' },
  { no: 320, prefecture: '愛知県', municipality: '東海市', name: '愛知県立横須賀高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://yokosuka-h.aichi-c.ed.jp/', note: '夜間定時制=普通科。授業は17:40～20:55' },
  { no: 321, prefecture: '愛知県', municipality: '一宮市', name: '愛知県立一宮高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://ichinomiya-h.aichi-c.ed.jp/', note: '夜間定時制=普通科（4年制・3年制コースあり）' },
  { no: 322, prefecture: '愛知県', municipality: '瀬戸市', name: '愛知県立瀬戸工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://seto-te.aichi-c.ed.jp/', note: '夜間定時制=総合ビジネス科' },
  { no: 323, prefecture: '愛知県', municipality: '半田市', name: '愛知県立半田商業高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://handa-ch.aichi-c.ed.jp/', note: '夜間定時制=総合ビジネス科' },
  { no: 324, prefecture: '愛知県', municipality: '蒲郡市', name: '愛知県立蒲郡高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://gamagori-h.aichi-c.ed.jp/', note: '夜間定時制=普通科。授業時間17:15～21:30' },
  // 以下19校は入学者選抜実施要項（令和9年度）で学校名・学科は確認できたが、市区町村は公式資料で裏付けが取れず省略
  { no: 325, prefecture: '愛知県', name: '愛知県立熱田高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://atsuta-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 326, prefecture: '愛知県', name: '愛知県立名古屋工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://nagoya-te.aichi-c.ed.jp/', note: '機械科。旧・愛知工業高等学校' },
  { no: 327, prefecture: '愛知県', name: '愛知県立春日井高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://kasugai-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 328, prefecture: '愛知県', name: '愛知県立犬山高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://inuyama-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 329, prefecture: '愛知県', name: '愛知県立古知野高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://kochino-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 330, prefecture: '愛知県', name: '愛知県立小牧高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://komaki-hs.jp/', note: '普通科' },
  { no: 331, prefecture: '愛知県', name: '愛知県立津島高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://tsushima-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 332, prefecture: '愛知県', name: '愛知県立大府高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://obu-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 333, prefecture: '愛知県', name: '愛知県立豊田西高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://toyotanishi-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 334, prefecture: '愛知県', name: '愛知県立豊田工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://toyota-kouka.jp/tkk/', note: '機械科。旧・豊田工業高等学校' },
  { no: 335, prefecture: '愛知県', name: '愛知県立岡崎高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://okazaki-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 336, prefecture: '愛知県', name: '愛知県立岡崎工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://okazaki-te.aichi-c.ed.jp/', note: '機械科。旧・岡崎工業高等学校' },
  { no: 337, prefecture: '愛知県', name: '愛知県立碧南高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://hekinan-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 338, prefecture: '愛知県', name: '愛知県立安城高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://anjo-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 339, prefecture: '愛知県', name: '愛知県立一色高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://isshiki-h.aichi-c.ed.jp/', note: '普通科' },
  { no: 340, prefecture: '愛知県', name: '愛知県立豊橋工科高等学校', publicPrivate: '公立', operator: '愛知県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://toyohashi-te.aichi-c.ed.jp/', note: '機械科。旧・豊橋工業高等学校' },
  { no: 341, prefecture: '愛知県', name: '名古屋市立中央高等学校', publicPrivate: '公立', operator: '名古屋市教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', note: '普通科・商業科' },
  { no: 342, prefecture: '愛知県', municipality: '豊橋市', name: '豊橋市立豊橋高等学校', publicPrivate: '公立', operator: '豊橋市教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', officialUrl: 'https://toyohashi-sh.aichi-c.ed.jp/', note: '普通科' },
  { no: 343, prefecture: '愛知県', name: '名古屋市立工業高等学校', publicPrivate: '公立', operator: '名古屋市教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://www.nagoya-c.ed.jp/school/kogyo-th/', note: '複数学科' },

  // ===== 京都府（8校） =====
  // 出典: 京都府教育委員会「定時制等設置校一覧」https://www.kyoto-be.ne.jp/koukyou/cms/wp-content/uploads/2022/12/teijiseitou.pdf
  //       各校個別案内PDF（kyoto-be.ne.jp ドメイン）
  { no: 344, prefecture: '京都府', municipality: '京都市北区', name: '京都府立清明高等学校', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'standalone', parts: '午前コース・午後コース（昼間2部制）', curriculumType: '単位制', officialUrl: 'https://www.kyoto-be.ne.jp/seimei-hs/', note: '基本コンセプトは「学びアンダンテ」。ICT活用・AI学習アプリで自学自習を支援' },
  { no: 345, prefecture: '京都府', municipality: '京丹後市弥栄町', name: '京都府立清新高等学校', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'https://www.kyoto-be.ne.jp/seishin-hs/', note: '総合学科の記載もあり' },
  { no: 346, prefecture: '京都府', municipality: '京都市中京区', name: '京都府立朱雀高等学校　夜間定時制', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.kyoto-be.ne.jp/suzaku-hs-tei/', note: '朱雀高校は通信制課程も併設' },
  { no: 347, prefecture: '京都府', municipality: '京都市南区', name: '京都府立鳥羽高等学校　夜間定時制', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', parts: '夜間', curriculumType: '単位制', officialUrl: 'https://www.kyoto-be.ne.jp/toba-hs-tei/', note: '単位制による普通科（平成28年度入学生から実施）。4年制が基本だが三修制により3年卒業も可。学校設定科目「スタートライン」で学び直し支援。制服なし' },
  { no: 348, prefecture: '京都府', municipality: '京都市伏見区', name: '京都府立桃山高等学校　定時制', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kyoto-be.ne.jp/momoyama-hs/', note: '普通科・商業科。転入学は第2～4学年が対象' },
  { no: 349, prefecture: '京都府', municipality: '南丹市美山町', name: '京都府立北桑田高等学校　美山分校（昼間定時制）', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', parts: '昼間', officialUrl: 'https://www.kyoto-be.ne.jp/miyama-kitakuwada-hs/', note: '家政科・農業科。月～木登校、金曜は就業日とし4年間かけて学ぶ' },
  { no: 350, prefecture: '京都府', municipality: '綾部市', name: '京都府立綾部高等学校　由良川キャンパス（東分校）夜間定時制', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.kyoto-be.ne.jp/higashi-ayabe-hs/', note: '普通科。少人数・ティームティーチングによる個別支援' },
  { no: 351, prefecture: '京都府', municipality: '舞鶴市', name: '京都府立東舞鶴高等学校　浮島分校（夜間定時制）', publicPrivate: '公立', operator: '京都府教育委員会', schoolCategory: 'attached', parts: '夜間', officialUrl: 'https://www.kyoto-be.ne.jp/higashimaizuru-hs/', note: '京都府舞鶴市にある京都府立東舞鶴高等学校の分校「浮島分校」（定時制課程・普通科）。本校とは別に溝尻地区に独立した校舎を持つ夜間定時制の単独校舎で、一人ひとりに応じた教育活動により学習意欲の向上や基礎学力の充実を図り、社会に貢献できる自立した人材の育成を目指している。' },

  // ===== 兵庫県（19校） =====
  // 出典: https://www.hyogo-c.ed.jp/~koko-bo/H30senbatu/H30tabusei.pdf（多部制単位制4校）
  //       令和6年7月 兵庫県議会文教常任委員会資料 https://web.pref.hyogo.lg.jp/gikai/iinkai/index/joniniinkai/bunkyo/documents/06bunshiryo060716.pdf（定時制設置校19校の確認）
  //       各校公式サイト・PDF
  // schoolCategory・curriculumType が資料で確認できなかった学校は、該当フィールドを省略（noteに経緯を記載）
  { no: 352, prefecture: '兵庫県', municipality: '西宮市', name: '兵庫県立西宮香風高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', officialUrl: 'https://www.hyogo-c.ed.jp/~kofu-hs/', note: '普通科。多部制単位制。' },
  { no: 353, prefecture: '兵庫県', municipality: '伊丹市', name: '兵庫県立阪神昆陽高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', officialUrl: 'https://www.hyogo-c.ed.jp/~hanshinkoya-sn/', note: '普通科。多部制単位制。' },
  { no: 354, prefecture: '兵庫県', municipality: '西脇市', name: '兵庫県立西脇北高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', officialUrl: 'https://www.hyogo-c.ed.jp/~nishiwakikita-hs/', note: '普通科。多部制単位制。' },
  { no: 355, prefecture: '兵庫県', municipality: '姫路市', name: '兵庫県立飾磨工業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', schoolCategory: 'standalone', parts: '三部制', curriculumType: '単位制', officialUrl: 'https://www.hyogo-c.ed.jp/~shikama-ths/', note: '工業科。多部制単位制。' },
  { no: 356, prefecture: '兵庫県', municipality: '神戸市長田区', name: '兵庫県立湊川高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~minatogawa-hs/', note: '普通科。夜間定時制。学年制/単位制は資料に明記なし。' },
  { no: 357, prefecture: '兵庫県', municipality: '三田市', name: '兵庫県立有馬高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~arima-hs/', note: '普通科。夜間定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 358, prefecture: '兵庫県', municipality: '明石市', name: '兵庫県立錦城高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~kinjo-hs/', note: '定時制。学年制/単位制は資料に明記なし。' },
  { no: 359, prefecture: '兵庫県', municipality: '加古川市', name: '兵庫県立農業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~kenno-ahs/', note: '定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 360, prefecture: '兵庫県', municipality: '高砂市', name: '兵庫県立松陽高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~shoyo-hs/', note: '定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 361, prefecture: '兵庫県', municipality: '赤穂市', name: '兵庫県立赤穂高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~ako-hs/', note: '定時制課程。学年制と推察されるが資料に明記なし。' },
  { no: 362, prefecture: '兵庫県', municipality: '豊岡市', name: '兵庫県立豊岡高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~toyooka-hs/', note: '定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 363, prefecture: '兵庫県', municipality: '洲本市', name: '兵庫県立洲本高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~sumoto-hs/', note: '定時制の課程。学年制/単位制は資料に明記なし。' },
  { no: 364, prefecture: '兵庫県', name: '兵庫県立姫路北高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.hyogo-c.ed.jp/~himekita-hs/', note: '普通科。夜間定時制・単位制（県議会資料で確認）。所在市区町村は公式資料で確認できず。' },
  { no: 365, prefecture: '兵庫県', municipality: '神戸市兵庫区', name: '兵庫県立神戸工業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~kobe-ths/', note: '工業科。定時制。学年制/単位制は資料に明記なし。' },
  { no: 366, prefecture: '兵庫県', municipality: '尼崎市', name: '兵庫県立神崎工業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~kanzaki-ths/', note: '工業科。定時制。学年制/単位制は資料に明記なし。' },
  { no: 367, prefecture: '兵庫県', name: '兵庫県立小野工業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~ono2-ths/', note: '工業科（機械科）。定時制。所在市区町村は公式資料で確認できず。' },
  { no: 368, prefecture: '兵庫県', municipality: '相生市', name: '兵庫県立相生産業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~aioi-ihs/', note: '工業科。定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 369, prefecture: '兵庫県', municipality: '神戸市長田区', name: '兵庫県立長田商業高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~nagata-chs/', note: '商業科。定時制課程。学年制/単位制は資料に明記なし。' },
  { no: 370, prefecture: '兵庫県', municipality: 'たつの市', name: '兵庫県立龍野北高等学校', publicPrivate: '公立', operator: '兵庫県教育委員会', officialUrl: 'https://www.hyogo-c.ed.jp/~tatsunokita-hs/', note: '商業科。定時制。学年制/単位制は資料に明記なし。' },

  // ===== 三重県（11校） =====
  // 出典: 三重県教育委員会（各校リンク一覧 https://www.pref.mie.lg.jp/SEISHI/HP/p0013700012.htm）、
  //       ベネッセ学校情報（czemi.benesse.ne.jp）、school.js88.com、minkou.jp 等
  { no: 371, prefecture: '三重県', municipality: '桑名市', name: '三重県立桑名高等学校', publicPrivate: '公立', operator: '三重県教育委員会', officialUrl: 'https://www.kuwana-h.ed.jp/top.html', note: '定時制の学科名・部制・単位制/学年制の区別は公式サイトで未確認' },
  { no: 372, prefecture: '三重県', municipality: '四日市市', name: '三重県立四日市工業高等学校', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/tyokka/', note: '定時制学科は機械交通工学科・住システム工学科（いずれも単位制）。部制の記載なし' },
  { no: 373, prefecture: '三重県', municipality: '四日市市', name: '三重県立北星高等学校', publicPrivate: '公立', operator: '三重県教育委員会', parts: '夜間部', curriculumType: '単位制', officialUrl: 'http://www.mie-c.ed.jp/hhokus/', note: '定時制普通科（夜間部・単位制）のほか情報ビジネス科（単位制）、普通科（昼間部）の募集も記載あり（出典に記述の食い違いあり、要公式サイト確認）' },
  { no: 374, prefecture: '三重県', municipality: '鈴鹿市', name: '三重県立飯野高等学校', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/hiino/', note: '定時制普通科（単位制）。部制の記載なし' },
  { no: 375, prefecture: '三重県', municipality: '津市', name: '三重県立みえ夢学園高等学校', publicPrivate: '公立', operator: '三重県教育委員会', parts: '三部制（昼間部＝午前部・午後部、夜間部）', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/hmieyu/', note: '総合学科' },
  { no: 376, prefecture: '三重県', municipality: '伊賀市', name: '三重県立上野高等学校', publicPrivate: '公立', operator: '三重県教育委員会', officialUrl: 'http://www.mie-c.ed.jp/hueno/', note: '定時制の学科・部制・単位制/学年制は未確認' },
  { no: 377, prefecture: '三重県', municipality: '名張市', name: '三重県立名張高等学校', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/hnabar/', note: '定時制普通科（単位制）。部制の記載なし' },
  { no: 378, prefecture: '三重県', municipality: '松阪市', name: '三重県立松阪工業高等学校', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/tmatus/', note: '定時制普通科（単位制）。部制の記載なし' },
  { no: 379, prefecture: '三重県', municipality: '伊勢市', name: '三重県立伊勢まなび高等学校', publicPrivate: '公立', operator: '三重県教育委員会', parts: '三部制（昼間部＝午前部・午後部、夜間部）', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/bise/', note: '定時制学科はものづくり工学科（単位制）' },
  { no: 380, prefecture: '三重県', municipality: '尾鷲市', name: '三重県立尾鷲高等学校', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://www.mie-c.ed.jp/howase/', note: '定時制普通科（単位制）。部制の記載なし' },
  { no: 381, prefecture: '三重県', municipality: '熊野市', name: '三重県立熊野青藍高等学校（木本校舎）', publicPrivate: '公立', operator: '三重県教育委員会', curriculumType: '単位制', officialUrl: 'https://sites.google.com/mie-c.ed.jp/kumanoseiran/', note: '定時制普通科（単位制）。部制の記載なし' },

  // ===== 滋賀県（5校） =====
  // 出典: 滋賀県教育委員会 確定出願状況資料（平成30・31年度）、各校公式サイト、school.js88.com、minkou.jp
  { no: 382, prefecture: '滋賀県', municipality: '大津市', name: '滋賀県立大津清陵高等学校', publicPrivate: '公立', operator: '滋賀県教育委員会', parts: '昼間部・夜間部', curriculumType: '単位制', officialUrl: 'http://www.ohtsuseiryo-h.shiga-ec.ed.jp/', note: '普通科。昼間部・通信部は大平1丁目14-1、夜間部は大津市中心部（JR膳所駅付近）。' },
  { no: 383, prefecture: '滋賀県', municipality: '東近江市', name: '滋賀県立能登川高等学校', publicPrivate: '公立', operator: '滋賀県教育委員会', parts: '昼間部・夜間部', officialUrl: 'https://www.notogawa-h.shiga-ec.ed.jp/', note: '普通科。' },
  { no: 384, prefecture: '滋賀県', municipality: '大津市', name: '滋賀県立瀬田工業高等学校', publicPrivate: '公立', operator: '滋賀県教育委員会', officialUrl: 'https://www.setatech-h.shiga-ec.ed.jp/', note: '定時制学科は機械・電気科。部制・単位制/学年制は未確認' },
  { no: 385, prefecture: '滋賀県', municipality: '彦根市', name: '滋賀県立彦根工業高等学校', publicPrivate: '公立', operator: '滋賀県教育委員会', officialUrl: 'https://www.genkou-h.shiga-ec.ed.jp/', note: '定時制学科は機械科。部制・単位制/学年制は未確認' },
  { no: 386, prefecture: '滋賀県', municipality: '長浜市', name: '滋賀県立長浜北星高等学校', publicPrivate: '公立', operator: '滋賀県教育委員会', note: '総合学科。部制・単位制/学年制は未確認', officialUrl: 'https://www.hokusei-h.shiga-ec.ed.jp/' },

  // ===== 大阪府（19校） =====
  // 出典: 大阪府公立高等学校入学者選抜実施要項（別表）https://www.pref.osaka.lg.jp/documents/129117/r9_jisshiko.pdf
  //       守口市教育委員会転載資料 https://www.city.moriguchi.osaka.jp/material/files/group/38/r5jissikou.pdf
  //       大阪府教育便覧 https://www.pref.osaka.lg.jp/documents/35533/r8_handbook.pdf
  // 注: エンパワメントスクール（淀川清流・成城・長吉・箕面東・布施北・和泉総合等）は全日制総合学科であり定時制ではない（要項で確認）。
  //     成城・和泉総合は全日制エンパワメントスクールと別に定時制総合学科も設置しているため、下記に掲載。
  { no: 387, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立大手前高等学校', officialUrl: 'https://www.osaka-c.ed.jp/otemae/', note: '定時制の課程' },
  { no: 388, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立桃谷高等学校', officialUrl: 'https://www.osaka-c.ed.jp/momodani/', note: '定時制の課程（一般・秋季入学者選抜の両方で実施）。通信制の課程も併置' },
  { no: 389, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立桜塚高等学校', officialUrl: 'https://www.osaka-c.ed.jp/sakurazuka/', note: '定時制の課程。学区: 豊能地区' },
  { no: 390, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立春日丘高等学校', officialUrl: 'https://www.osaka-c.ed.jp/kasugaoka/', note: '定時制の課程' },
  { no: 391, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立寝屋川高等学校', officialUrl: 'https://www.osaka-c.ed.jp/neyagawa/', note: '定時制の課程。学区: 北河内地区' },
  { no: 392, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立布施高等学校', officialUrl: 'https://www.osaka-c.ed.jp/fuse/', note: '定時制の課程。学区: 中河内地区' },
  { no: 393, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '普通科', name: '大阪府立三国丘高等学校', officialUrl: 'https://www2.osaka-c.ed.jp/mikunigaoka-p/', note: '定時制の課程' },
  { no: 394, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立都島工業高等学校', officialUrl: 'https://www3.osaka-c.ed.jp/miyakojima-t/', note: '定時制総合学科（全日制は工業系専門学科）' },
  { no: 395, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立西野田工科高等学校', officialUrl: 'https://www.osaka-c.ed.jp/nishinoda-t/', note: '定時制総合学科。令和8年度入学者選抜で生徒募集を行っていない旨の記載あり（教育便覧）。募集停止・統廃合の可能性、要確認。' },
  { no: 396, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立今宮工科高等学校', officialUrl: 'https://www.osaka-c.ed.jp/imamiya-t/', note: '定時制総合学科' },
  { no: 397, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立工芸高等学校', officialUrl: 'https://www3.osaka-c.ed.jp/kogei-t/', note: '定時制総合学科' },
  { no: 398, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立茨木工科高等学校', officialUrl: 'http://ibaraki-kouka.jp/', note: '定時制総合学科' },
  { no: 399, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立藤井寺工科高等学校', officialUrl: 'https://www.osaka-c.ed.jp/fujiidera-t/', note: '定時制総合学科' },
  { no: 400, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立堺工科高等学校', officialUrl: 'https://www.osaka-c.ed.jp/sakai-t/', note: '定時制総合学科' },
  { no: 401, prefecture: '大阪府', municipality: '泉佐野市', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立佐野工科高等学校', officialUrl: 'https://www.osaka-c.ed.jp/sano-t-p/', note: '定時制総合学科' },
  { no: 402, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立成城高等学校', officialUrl: 'https://www.osaka-c.ed.jp/seijo-t/', note: '定時制総合学科。同校は全日制で総合学科（エンパワメントスクール）も設置' },
  { no: 403, prefecture: '大阪府', publicPrivate: '公立', operator: '大阪府教育委員会', schoolCategory: 'attached', curriculumType: '総合学科', name: '大阪府立和泉総合高等学校', officialUrl: 'https://www2.osaka-c.ed.jp/izumi-t/', note: '定時制総合学科。同校は全日制で総合学科（エンパワメントスクール）も設置' },
  { no: 404, prefecture: '大阪府', municipality: '堺市', publicPrivate: '公立', operator: '堺市教育委員会', schoolCategory: 'attached', curriculumType: '工業に関する学科／マネジメント創造科', name: '堺市立堺高等学校', officialUrl: 'https://www.sakai.ed.jp/sakai-hs/', note: '定時制。学科は工業に関する学科とマネジメント創造科の2系統' },
  { no: 405, prefecture: '大阪府', municipality: '岸和田市', publicPrivate: '公立', operator: '岸和田市教育委員会', schoolCategory: 'attached', curriculumType: '商業科', name: '岸和田市立産業高等学校', officialUrl: 'https://www.kishisan-h.ed.jp/', note: '定時制' },

  // ===== 奈良県（3校） =====
  // 出典: 奈良県教育委員会 https://www.pref.nara.jp/secure/296921/0_Koukou_r6_Mokuji.pdf、
  //       五條市公式資料 https://www.pref.nara.jp/secure/263408/gojoshi.pdf
  // 山辺高等学校は目次上「定時制課程」とされるが、学校公式資料では「通信制課程」としか記載されず矛盾があるため、今回は含めない。
  { no: 406, prefecture: '奈良県', municipality: '奈良市', name: '奈良県立奈良商工高等学校', publicPrivate: '公立', operator: '奈良県教育委員会', officialUrl: 'https://www.pref.nara.jp/secure/296921/0_Koukou_r6_Mokuji.pdf', note: '所在地は全日制と同一住所（奈良市柏木町248）。部制・単位制/学年制の記載は確認できず。' },
  { no: 407, prefecture: '奈良県', municipality: '橿原市', name: '奈良県立畝傍高等学校', publicPrivate: '公立', operator: '奈良県教育委員会', officialUrl: 'https://www.pref.nara.jp/secure/296921/0_Koukou_r6_Mokuji.pdf', note: '所在地は全日制と同一住所（橿原市八木町3-13-2）。部制・単位制/学年制の記載は確認できず。' },
  { no: 408, prefecture: '奈良県', municipality: '五條市', name: '五條市立西吉野農業高等学校', publicPrivate: '公立', operator: '五條市教育委員会', parts: '昼間部', officialUrl: 'https://www.pref.nara.jp/secure/263408/gojoshi.pdf', note: '単科（農業科）、修業年限4年。令和3年4月、県立五條高等学校賀名生分校を継承して開校。' },

  // ===== 和歌山県（3校） =====
  // 出典: 和歌山県教育委員会 令和7・8年度入学者選抜実施状況（07jokyo.pdf, 08jukenjoukyou.pdf）、再編整備計画資料
  // 粉河高校定時制課程は令和5年度末、海南高校定時制課程は令和6年度末にそれぞれ閉課済みのため、現存校には含めない。
  { no: 409, prefecture: '和歌山県', municipality: '御坊市', name: '和歌山県立日高高等学校', publicPrivate: '公立', operator: '和歌山県教育委員会', officialUrl: 'https://www.hidaka-h.wakayama-c.ed.jp/tei/data/gakkoannai.pdf', note: '住所は御坊市島45番地。修業年限は4修制・3修制の2種類があり単位修得が卒業要件とされるが「単位制」の呼称自体は確認できず。部制の記載なし。' },
  { no: 410, prefecture: '和歌山県', name: '和歌山県立耐久高等学校', publicPrivate: '公立', operator: '和歌山県教育委員会', officialUrl: 'https://www.taikyu-h.wakayama-c.ed.jp/schoolpolicy/schoolpolicy.pdf', note: '令和7年度入学者選抜実施状況でも定時制課程が確認できる。市区町村・単位制/学年制・部制は公式資料で確認できず省略。' },
  { no: 411, prefecture: '和歌山県', name: '和歌山県立新宮高等学校', publicPrivate: '公立', operator: '和歌山県教育委員会', officialUrl: 'https://www.pref.wakayama.lg.jp/prefg/500200/d00216812_d/fil/07jokyo.pdf', note: '始業時間は18:00（新宮高等学校定時制生徒心得より）。市区町村・単位制/学年制・部制は公式資料で確認できず省略。' },

  // ===== 鳥取県（4校） =====
  // 出典: https://www.pref.tottori.lg.jp/315424.htm（校名一覧）、https://www.pref.tottori.lg.jp/87667.htm（所在地一覧）、
  //       各校スクール・ポリシーPDF（pref.tottori.lg.jp）
  { no: 412, prefecture: '鳥取県', municipality: '鳥取市', name: '鳥取県立鳥取緑風高等学校', publicPrivate: '公立', operator: '鳥取県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.torikyo.ed.jp/ryokufu-h/', note: '全日制・通信制も併設。定時制課程は総合学科。' },
  { no: 413, prefecture: '鳥取県', municipality: '米子市', name: '鳥取県立米子東高等学校', publicPrivate: '公立', operator: '鳥取県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.torikyo.ed.jp/yonagoe-h/', note: '定時制課程は普通学科。' },
  { no: 414, prefecture: '鳥取県', municipality: '米子市', name: '鳥取県立米子白鳳高等学校', publicPrivate: '公立', operator: '鳥取県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.torikyo.ed.jp/hakuhou-h/', note: '全日制・通信制も併設。定時制課程は総合学科。' },
  { no: 415, prefecture: '鳥取県', municipality: '倉吉市', name: '鳥取県立倉吉東高等学校', publicPrivate: '公立', operator: '鳥取県教育委員会', schoolCategory: 'attached', curriculumType: '単位制（通信制科目を併修し3年間での卒業も可能な教育課程）', officialUrl: 'https://www.torikyo.ed.jp/kurae-h/', note: '定時制課程は普通学科。' },

  // ===== 島根県（3校） =====
  // 出典: https://www1.pref.shimane.lg.jp/gakkokikaku/school/index.data/p40_teiji.pdf（校名一覧）、
  //       島根県教育委員会 各校定時制課程資料
  { no: 416, prefecture: '島根県', name: '島根県立松江工業高等学校', publicPrivate: '公立', operator: '島根県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.shimanet.ed.jp/matsue-tht/', note: '定時制課程（夜間）。学科：機械科・電気科・建築科。1日4時間授業、4年間で卒業する教育課程。所在地は資料上未確認。' },
  { no: 417, prefecture: '島根県', municipality: '松江市', name: '島根県立宍道高等学校', publicPrivate: '公立', operator: '島根県教育委員会', schoolCategory: 'standalone', parts: '三部制（午前部・午後部・夜間部）', curriculumType: '単位制', officialUrl: 'https://www.shinji-h.ed.jp/', note: '普通科（入学定員：午前部80名、午後部40名、夜間部40名）。全校生徒数365名（令和7年5月1日現在）。' },
  { no: 418, prefecture: '島根県', municipality: '浜田市', name: '島根県立浜田高等学校', publicPrivate: '公立', operator: '島根県教育委員会', schoolCategory: 'attached', parts: '二部制（昼間部・夜間部。定通併修・他部履修も条件付きで可能）', officialUrl: 'https://www.hamakou.ed.jp/', note: '定時制課程の学科は資料上未確認。' },

  // ===== 山口県（7校） =====
  // 出典: 山口県教育委員会 高校一覧資料 https://www.pref.yamaguchi.lg.jp/uploaded/life/148551_267732_misc.pdf
  //       平成29年10月会議資料 https://www.pref.yamaguchi.lg.jp/uploaded/attachment/75274.pdf
  //       各校学科・部制資料 https://www.pref.yamaguchi.lg.jp/uploaded/attachment/76557.pdf, 76740.pdf
  { no: 419, prefecture: '山口県', name: '山口県立岩国商業高等学校　東分校', publicPrivate: '公立', operator: '山口県教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', officialUrl: 'http://www.iwakuni-hc.ysn21.jp/kyouiku/teiji/', note: '普通科。入学定員は昼間部40人・夜間部40人。所在市区町村は資料上確認できず。' },
  { no: 420, prefecture: '山口県', name: '山口県立下松工業高等学校', publicPrivate: '公立', operator: '山口県教育委員会', officialUrl: 'https://www.kudamatsu-t.ysn21.jp/', note: '定時制課程・機械科、入学定員40人。部制・所在市区町村・本校/分校の区別は資料上確認できず。' },
  { no: 421, prefecture: '山口県', municipality: '周南市', name: '山口県立徳山高等学校', publicPrivate: '公立', operator: '山口県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://tokuyama-h.ed.jp/', note: '定時制課程・普通科、修業年限3年または4年、入学定員40人。' },
  { no: 422, prefecture: '山口県', municipality: '山口市', name: '山口県立山口松風館高等学校', publicPrivate: '公立', operator: '山口県教育委員会', schoolCategory: 'standalone', parts: '三部制（昼間部午前部・昼間部午後部・夜間部）', curriculumType: '単位制', officialUrl: 'http://www.shofukan.ysn21.jp/', note: '普通科。所在地は山口市小郡令和三丁目。入学定員は各部38人程度。通信制課程も併設。' },
  { no: 423, prefecture: '山口県', name: '山口県立宇部中央高等学校', publicPrivate: '公立', operator: '山口県教育委員会', officialUrl: 'http://www.ubechuo-h.ysn21.jp/', note: '定時制課程・普通科、入学定員40人。部制・所在市区町村・本校/分校の区別は資料上確認できず。' },
  { no: 424, prefecture: '山口県', municipality: '山陽小野田市', name: '山口県立小野田工業高等学校', publicPrivate: '公立', operator: '山口県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'http://www.onoda-t.ysn21.jp', note: '定時制課程・機械科、修業年限3年または4年、入学定員40人。' },
  { no: 425, prefecture: '山口県', name: '山口県立下関双葉高等学校', publicPrivate: '公立', operator: '山口県教育委員会', parts: '昼間部・夜間部', officialUrl: 'http://www.futaba.ysn21.jp/', note: '定時制課程・学科名は資料上「総合」と表記（総合学科と推定されるが正式表記の確証なし）。入学定員は昼間部40人・夜間部40人。所在市区町村・本校/分校の区別は資料上確認できず。' },

  // ===== 岡山県（11校） =====
  // 出典: 岡山県教育委員会 令和7年度 入学定員資料 https://www.pref.okayama.jp/uploaded/life/1054590_10218886_misc.pdf
  { no: 426, prefecture: '岡山県', name: '岡山県立烏城高等学校', publicPrivate: '公立', operator: '岡山県教育委員会', officialUrl: 'https://www.okayama-kenritsukoukou.jp/school/155/', note: '普通科。R7募集定員140人。' },
  { no: 427, prefecture: '岡山県', municipality: '倉敷市', name: '倉敷市立精思高等学校', publicPrivate: '公立', operator: '倉敷市教育委員会', officialUrl: 'http://www.seishi-hs.kurashiki.okayama.jp/', note: '普通科。R7募集定員80人。' },
  { no: 428, prefecture: '岡山県', municipality: '倉敷市', name: '倉敷市立精思高等学校霞丘校', publicPrivate: '公立', operator: '倉敷市教育委員会', note: '普通科・商業科。精思高等学校の分校。' },
  { no: 429, prefecture: '岡山県', municipality: '倉敷市', name: '倉敷市立工業高等学校', publicPrivate: '公立', operator: '倉敷市教育委員会', officialUrl: 'https://www.kurako.okayama-c.ed.jp/', note: '機械科・電気科。R7募集定員120人。' },
  { no: 430, prefecture: '岡山県', municipality: '倉敷市', name: '倉敷市立倉敷翔南高等学校', publicPrivate: '公立', operator: '倉敷市教育委員会', curriculumType: '単位制', note: '総合学科。R7募集定員120人。' },
  { no: 431, prefecture: '岡山県', municipality: '倉敷市', name: '倉敷市立真備陵南高等学校', publicPrivate: '公立', operator: '倉敷市教育委員会', note: '普通科。R7募集定員80人。' },
  { no: 432, prefecture: '岡山県', municipality: '玉野市', name: '玉野市立玉野備南高等学校', publicPrivate: '公立', operator: '玉野市教育委員会', note: '普通科。R7募集定員40人。' },
  { no: 433, prefecture: '岡山県', municipality: '井原市', name: '井原市立高等学校', publicPrivate: '公立', operator: '井原市教育委員会', officialUrl: 'http://www.ibara.ed.jp/iharahigh/', note: '普通科。R7募集定員80人。' },
  { no: 434, prefecture: '岡山県', municipality: '高梁市', name: '高梁市立松山高等学校', publicPrivate: '公立', operator: '高梁市教育委員会', note: '普通科。R7募集定員40人。' },
  { no: 435, prefecture: '岡山県', municipality: '高梁市', name: '高梁市立宇治高等学校', publicPrivate: '公立', operator: '高梁市教育委員会', note: '普通科。R7募集定員40人。' },
  { no: 436, prefecture: '岡山県', municipality: '備前市', name: '備前市立片上高等学校', publicPrivate: '公立', operator: '備前市教育委員会', note: '普通科。R7募集定員40人。' },

  // ===== 広島県（15校） =====
  // 出典: 広島県教育委員会 令和6年度 入学定員資料 https://www.pref.hiroshima.lg.jp/uploaded/attachment/548698.pdf
  //       広島市教育委員会 学校一覧 https://www.city.hiroshima.lg.jp/site/education/16733.html
  { no: 437, prefecture: '広島県', municipality: '広島市安佐北区', name: '広島県立可部高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', note: '普通科。', officialUrl: 'http://www.kabe-h.hiroshima-c.ed.jp/' },
  { no: 438, prefecture: '広島県', municipality: '呉市', name: '広島県立呉工業高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', note: '機械科（技能連携を含む）・電気科。' },
  { no: 439, prefecture: '広島県', municipality: '三原市', name: '広島県立三原高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '午前部・夜間部', note: '普通科。', officialUrl: 'https://www.mihara-h.hiroshima-c.ed.jp/' },
  { no: 440, prefecture: '広島県', municipality: '尾道市', name: '広島県立尾道南高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', note: '普通科。' },
  { no: 441, prefecture: '広島県', municipality: '尾道市（因島）', name: '広島県立因島高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.innoshima-h.hiroshima-c.ed.jp/', note: '普通科。' },
  { no: 442, prefecture: '広島県', municipality: '福山市', name: '広島県立福山誠之館高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.fukuyamaseishikan-h.hiroshima-c.ed.jp/', note: '普通科。' },
  { no: 443, prefecture: '広島県', municipality: '福山市', name: '広島県立葦陽高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '午前部', officialUrl: 'https://www.fukuyamaiyo-h.hiroshima-c.ed.jp/', note: '普通科。' },
  { no: 444, prefecture: '広島県', municipality: '福山市', name: '広島県立松永高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', note: '普通科。' },
  { no: 445, prefecture: '広島県', municipality: '福山市', name: '広島県立福山工業高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.fukuyama-th.hiroshima-c.ed.jp/', note: '機械科（技能連携を含む）・電気科。' },
  { no: 446, prefecture: '広島県', municipality: '福山市', name: '広島県立芦品まなび学園高等学校', publicPrivate: '公立', operator: '広島県教育委員会', schoolCategory: 'standalone', parts: '三部制（午前部・午後部・夜間部）', curriculumType: '単位制', note: '普通科のみ。所在地は福山市新市町戸手1330。定時制単独の三部制・単位制高校。' },
  { no: 447, prefecture: '広島県', municipality: '三次市', name: '広島県立三次高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', note: '普通科。', officialUrl: 'https://www.miyoshi-h.hiroshima-c.ed.jp/' },
  { no: 448, prefecture: '広島県', municipality: '東広島市', name: '広島県立賀茂高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.kamo-h.hiroshima-c.ed.jp/', note: '普通科。' },
  { no: 449, prefecture: '広島県', municipality: '廿日市市', name: '広島県立廿日市高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.hatsukaichi-h.hiroshima-c.ed.jp/', note: '普通科。' },
  { no: 450, prefecture: '広島県', municipality: '廿日市市', name: '広島県立宮島工業高等学校', publicPrivate: '公立', operator: '広島県教育委員会', parts: '夜間', officialUrl: 'https://www.miyajima-th.hiroshima-c.ed.jp/', note: '機械科（技能連携を含む）。' },
  { no: 451, prefecture: '広島県', municipality: '広島市中区', name: '広島市立広島みらい創生高等学校', publicPrivate: '公立', operator: '広島市教育委員会', schoolCategory: 'standalone', curriculumType: '単位制（学年の区分なし）', officialUrl: 'http://www.miraisousei-h.edu.city.hiroshima.jp/', note: '定時制は「平日登校コース」、通信制は「通信教育コース」。学科はキャリアデザイン科。授業料は定時制1単位につき1,740円。' },

  // ===== 愛媛県（4校） =====
  // 出典: 各校公式サイト（esnet.ed.jpドメイン）、愛媛県教育委員会 地区別募集定員計画PDF(R5) https://ehime-c.esnet.ed.jp/koukou/shinkou/shiryou/R5chikubetu.pdf
  // 注: 定時制設置校を網羅した公式一覧PDFには到達できず、個別学校サイトでの確認に依拠。今治・新居浜・宇和島等に他の設置校がないかは未確認。
  { no: 452, prefecture: '愛媛県', municipality: '松山市', name: '愛媛県立松山工業高等学校定時制', publicPrivate: '公立', operator: '愛媛県教育委員会', schoolCategory: 'attached', officialUrl: 'https://matsuyama-th-pt.esnet.ed.jp/', note: '学科は機械科・建築科。授業開始は17:40から。4年間での卒業が基本。' },
  { no: 453, prefecture: '愛媛県', municipality: '八幡浜市', name: '愛媛県立八幡浜高等学校定時制', publicPrivate: '公立', operator: '愛媛県教育委員会', schoolCategory: 'attached', officialUrl: 'https://yawatahama-h-pt.esnet.ed.jp/', note: '学科は普通科（入学定員40名）。時間割は17:00〜21:05（夜間のみ）。沿革上「昼間部」が設けられた時期があったが後に廃止。' },
  { no: 454, prefecture: '愛媛県', municipality: '西条市', name: '愛媛県立西条高等学校定時制', publicPrivate: '公立', operator: '愛媛県教育委員会', schoolCategory: 'attached', officialUrl: 'https://saijo-h.esnet.ed.jp/', note: '学科は普通科。所在地：西条市明屋敷234番地。' },
  { no: 455, prefecture: '愛媛県', municipality: '大洲市', name: '愛媛県立大洲高等学校肱川分校', publicPrivate: '公立', operator: '愛媛県教育委員会', schoolCategory: 'attached', parts: '昼間定時制', officialUrl: 'https://ehm-ohzu-h-b.esnet.ed.jp/', note: '本校は愛媛県立大洲高等学校。学科は普通（昼間）、募集定員1学級40名。所在地：大洲市肱川町宇和川3395。' },

  // ===== 高知県（10校） =====
  // 出典: 高知県教育委員会 入学定員PDF(R4) https://www.pref.kochi.lg.jp/doc/r4_koukouyushi_main/file_contents/r4_koukouteiinn.pdf
  // 注: 所在市町村・部制・単位制区分は資料に記載なく省略。「高知工業」「高知東」等は記述が曖昧なため今回は含めず。
  { no: 456, prefecture: '高知県', name: '高知県立室戸高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kochinet.ed.jp/muroto-h/', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。' },
  { no: 457, prefecture: '高知県', name: '高知県立山田高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kochinet.ed.jp/yamada-h/', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。' },
  { no: 458, prefecture: '高知県', name: '高知県立高知東工業高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sites.google.com/g.kochinet.ed.jp/khths/', note: '定時制・工業科（機械／電気／土木／建築）、各学科入学定員40名（成人特別選抜は機械科4名、他学科各20名）。' },
  { no: 459, prefecture: '高知県', name: '高知県立高岡高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', note: '定時制・普通科、入学定員40名（うち成人特別選抜8名）。' },
  { no: 460, prefecture: '高知県', name: '高知県立須崎総合高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。', officialUrl: 'https://www.kochinet.ed.jp/susakisogo-h/' },
  { no: 461, prefecture: '高知県', name: '高知県立佐川高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sites.google.com/g.kochinet.ed.jp/sakawa-h/', note: '定時制・普通科、入学定員40名（うち成人特別選抜8名）。' },
  { no: 462, prefecture: '高知県', name: '高知県立大方高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kochinet.ed.jp/ogata-h/', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。' },
  { no: 463, prefecture: '高知県', name: '高知県立宿毛高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。', officialUrl: 'https://sites.google.com/g.kochinet.ed.jp/sukumo-h/' },
  { no: 464, prefecture: '高知県', name: '高知県立清水高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', note: '定時制・普通科、入学定員40名（うち成人特別選抜4名）。' },
  { no: 465, prefecture: '高知県', name: '高知県立高知商業高等学校', publicPrivate: '公立', operator: '高知県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.city.kochi.kochi.jp/deeps/88/kochisho-h/', note: '定時制・商業科、入学定員40名（うち成人特別選抜4名）。' },

  // ===== 徳島県（1校） =====
  // 出典: 徳島県教育委員会「避難施設一覧」資料、徳島中央高等学校公式サイト
  // 徳島県教育委員会資料によれば、県内で定時制課程を置く高校は本校のみ。
  { no: 466, prefecture: '徳島県', municipality: '徳島市', name: '徳島県立徳島中央高等学校', publicPrivate: '公立', operator: '徳島県教育委員会', parts: '昼間部・夜間部', officialUrl: 'https://tokushimachuo.tokushima-ec.ed.jp/', note: '徳島県内で唯一、定時制（昼間部・夜間部）課程を置く高等学校。通信制課程も併設。所在地は徳島市北矢三町1丁目3番8号。昼間部・夜間部の正式な学科名、単位制／学年制の区分は確認できなかった。' },

  // ===== 香川県（8校） =====
  // 出典: 香川県 令和9年度公立高等学校入学定員 https://www.pref.kagawa.lg.jp/documents/64233/r9_nyuugakuteiin_full.pdf
  //       各校学校紹介資料（pref.kagawa.lg.jp/documents/17867/ 配下）
  // 注: 入学定員表の行抽出に高松/高松工芸、丸亀/多度津の混在が疑われ、各校自身の資料で裏取りした（完全には解消できていない点を明記）。
  { no: 467, prefecture: '香川県', municipality: '小豆郡小豆島町', name: '香川県立小豆島中央高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', curriculumType: '四修制（夜間授業のみ・4年で卒業）／三修制（夜間4時間＋昼間2時間・3年で卒業）を2学年以降に選択', officialUrl: 'https://www.kagawa-edu.jp/syochuh02/', note: '令和9年度入学定員 普通科40人。所在地：小豆郡小豆島町蒲生甲1001番地。「昼間部・夜間部」という部制表記はなく、修業年数による四修制／三修制の区分で運営。' },
  { no: 468, prefecture: '香川県', municipality: '東かがわ市', name: '香川県立三本松高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/sankoh01/', note: '令和9年度入学定員 普通科40人。所在地（旧資料）：東かがわ市三本松1500番地1。部制の確認はできなかった。' },
  { no: 469, prefecture: '香川県', municipality: '木田郡三木町', name: '香川県立三木高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/mikih02/', note: '令和9年度入学定員 普通科40人。所在地（旧資料）：木田郡三木町平木750番地。部制の確認はできなかった。' },
  { no: 470, prefecture: '香川県', municipality: '高松市', name: '香川県立高松高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/takah02/', note: '所在地：高松市番町三丁目1番1号。令和9年度入学定員 普通科40人。同校自身の学校紹介資料では定時制課程の学科は「普通科のみ」と明記。' },
  { no: 471, prefecture: '香川県', municipality: '高松市', name: '香川県立高松商業高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/takash01/', note: '令和9年度入学定員 商業科40人。所在地（旧資料）：高松市松島町1丁目18番54号。部制の確認はできなかった。' },
  { no: 472, prefecture: '香川県', municipality: '高松市', name: '香川県立高松工芸高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/kogeih01/', note: '同校自身の学校紹介資料（令和8年度分）に定時制課程（工業科：機械科・建築科・インテリア科、4学年・12学級、全校生徒46名）の記載あり。ただし香川県の令和9年度入学定員一覧には該当行が見当たらず、新規募集の有無は資料上確認できていない。' },
  { no: 473, prefecture: '香川県', municipality: '丸亀市', name: '香川県立丸亀高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/marukh02/', note: '所在地：丸亀市六番丁1番地。令和9年度入学定員 普通科40人（全校生徒38名）。同校自身の学校紹介資料では定時制課程は「普通科」のみと明記。' },
  { no: 474, prefecture: '香川県', municipality: '観音寺市', name: '香川県立観音寺第一高等学校', publicPrivate: '公立', operator: '香川県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.kagawa-edu.jp/kanich02/', note: '令和9年度入学定員 普通科40人。所在地（旧資料）：観音寺市茂木町4丁目2番38号。部制の確認はできなかった。' },

  // ===== 熊本県（1校）・大分県（3校） =====
  // 出典: 熊本工業高等学校定時制 案内資料（sh.higo.ed.jp）、大分県教育委員会PDF（pref.oita.jp/uploaded/attachment/2267277.pdf, 2268817.pdf）、
  //       czemi.benesse.ne.jp（爽風館高校紹介ページ、WebFetchで課程・学科を確認）
  // 注: 熊本県・大分県とも定時制設置校を網羅した公式一覧ページには到達できず、個別校資料のみで確認できた分。
  //     大分県立日田高等学校・熊本市立必由館高等学校は定時制該当の明記が確認できず今回は含めない。
  { no: 475, prefecture: '熊本県', name: '熊本県立熊本工業高等学校', publicPrivate: '公立', operator: '熊本県教育委員会', schoolCategory: 'attached', officialUrl: 'https://sh.higo.ed.jp/kumakoths/', note: '定時制。機械科40名・電気科40名・建築科40名を設置。授業は17時頃登校〜21時10分頃放課。3修制（3年で卒業できる仕組み）あり。部制・単位制/学年制の区別は未確認。' },
  { no: 476, prefecture: '大分県', name: '大分県立中津東高等学校', publicPrivate: '公立', operator: '大分県教育委員会', schoolCategory: 'attached', curriculumType: '単位制（2年次から通信制高校との併修による三修制も導入）', officialUrl: 'http://kou.oita-ed.jp/nakatuhigasitei/', note: '定時制。機械科・商業科（各学年1学級）を設置。' },
  { no: 477, prefecture: '大分県', name: '大分県立大分工業高等学校', publicPrivate: '公立', operator: '大分県教育委員会', schoolCategory: 'attached', officialUrl: 'https://kou.oita-ed.jp/daikoutei/', note: '定時制。県教育委員会資料に工業科設置校として記載。学科の詳細（具体的な科名・定員）・部制・単位制/学年制の区別は未確認。' },
  { no: 478, prefecture: '大分県', municipality: '大分市', name: '大分県立爽風館高等学校', publicPrivate: '公立', operator: '大分県教育委員会', schoolCategory: 'standalone', parts: '三部制（午前部・午後部・夜間部）', curriculumType: '単位制', note: '定時制（商業科、普通科I部・II部・III部）と通信制（普通科）を併設。所在地：大分市上野丘1丁目11-14。' },

  // ===== 福岡県（19校） =====
  // 出典: 福岡県教育委員会「多様な学び（定時制・通信制）」https://www.pref.fukuoka.lg.jp/site/kyouiku/tayounamanabi.html、
  //       定時制課程の学校一覧表PDF https://www.pref.fukuoka.lg.jp/uploaded/life/777227_62546357_misc.pdf、各校公式サイト（fku.ed.jpドメイン）
  // 注: 北九州市立・福岡市立の定時制高校は、今回アクセスできた資料の範囲では確認できなかった。所在市区町村は多くの学校で資料に記載がなく未確認。
  { no: 479, prefecture: '福岡県', name: '福岡県立ひびき高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'https://hibiki.fku.ed.jp/', note: '普通科。北九州地区の定時制単位制高校。1部(午前)・2部(午後)・3部(夜間)の時間帯から選択可能。' },
  { no: 480, prefecture: '福岡県', name: '福岡県立博多青松高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', note: '普通科・情報科学科。福岡地区の定時制単位制高校（通信制課程も併設）。公式URLは未確認。' },
  { no: 481, prefecture: '福岡県', name: '福岡県立大牟田北高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'https://omutakita.fku.ed.jp/', note: '普通科。1部(午前)・2部(午後)・3部(夜間)。他県からの志願可能校。' },
  { no: 482, prefecture: '福岡県', name: '福岡県立西田川高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'https://nishitagawa.fku.ed.jp/', note: '普通科。1部(午前)・2部(午後)・3部(夜間)。他県からの志願可能校。' },
  { no: 483, prefecture: '福岡県', name: '福岡県立京都高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://miyako.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 484, prefecture: '福岡県', name: '福岡県立小倉南高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://kokuraminami.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 485, prefecture: '福岡県', name: '福岡県立若松高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://wakamatu.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 486, prefecture: '福岡県', name: '福岡県立八幡中央高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://yahatachuo.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 487, prefecture: '福岡県', name: '福岡県立筑紫中央高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://chikushichuo.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 488, prefecture: '福岡県', name: '福岡県立糸島高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://itoshima.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 489, prefecture: '福岡県', name: '福岡県立明善高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://meizen.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 490, prefecture: '福岡県', name: '福岡県立大川樟風高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://shofu.fku.ed.jp', note: '普通科。夜間定時制課程。他県からの志願可能校。公式URL未確認。' },
  { no: 491, prefecture: '福岡県', name: '福岡県立福島高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://fukushima.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 492, prefecture: '福岡県', name: '福岡県立浮羽工業高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://ukiha-tech.fku.ed.jp/', note: '工業系専門学科。夜間定時制課程。他県からの志願可能校。' },
  { no: 493, prefecture: '福岡県', name: '福岡県立朝倉高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://asakura-highschool.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 494, prefecture: '福岡県', name: '福岡県立嘉穂東高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://kahohigashi.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 495, prefecture: '福岡県', name: '福岡県立鞍手高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://kurate.fku.ed.jp/', note: '普通科。夜間定時制課程。' },
  { no: 496, prefecture: '福岡県', name: '福岡県立福岡工業高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://fths.fku.ed.jp/', note: '工業系専門学科。夜間定時制課程。' },
  { no: 497, prefecture: '福岡県', name: '福岡県立三池工業高等学校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://miike-tech.fku.ed.jp/', note: '工業系専門学科。夜間定時制課程。他県からの志願可能校。' },
  { no: 498, prefecture: '福岡県', name: '福岡県立嘉穂総合高等学校　大隈城山校', publicPrivate: '公立', operator: '福岡県教育委員会', curriculumType: '学年制', officialUrl: 'https://kahosogo.fku.ed.jp/', note: '家庭系専門学科。本校は嘉穂総合高校（全日制）で、大隈城山校は分校（定時制）。夜間定時制課程。' },

  // ===== 佐賀県（6校） =====
  // 出典: 佐賀県教育委員会「令和９年度佐賀県立高等学校生徒募集定員等」
  //       https://www.education.saga.jp/hp/hamatama-j/wp-content/uploads/sites/203/2026/07/令和９年度佐賀県立高等学校生徒募集定員等.pdf
  // 注: 定時制課程の合計募集定員は280人（6校）。所在市区町村は当該資料に記載がなく、確認できなかったため省略した。
  { no: 499, prefecture: '佐賀県', name: '佐賀県立鳥栖工業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/tosukougyoukoukou-p/', note: '定時制（普通科40名、機械科・電気科合わせて40名）を併置。' },
  { no: 500, prefecture: '佐賀県', name: '佐賀県立佐賀工業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/sagakougyoukoukou-p/', note: '定時制（機械科・情報科合わせて40名）を併置。' },
  { no: 501, prefecture: '佐賀県', name: '佐賀県立有田工業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/aritakougyoukoukou-p/', note: '定時制（セラミック科・デザイン科合わせて40名）を併置。' },
  { no: 502, prefecture: '佐賀県', name: '佐賀県立佐賀商業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/sagashougyoukoukou-p/', note: '定時制（総合文化科40名）を併置。' },
  { no: 503, prefecture: '佐賀県', name: '佐賀県立唐津商業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/karatsushougyoukoukou/', note: '定時制（商業科40名）を併置。' },
  { no: 504, prefecture: '佐賀県', name: '佐賀県立伊万里実業高等学校', publicPrivate: '公立', operator: '佐賀県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.education.saga.jp/hp/imarijitsugyoukoukou-p/', note: '定時制（商業科40名）を併置。' },

  // ===== 長崎県（8校） =====
  // 出典: 長崎県教育委員会 令和8年度入学者選抜 関連資料（定時制課程募集定員表）
  //       https://www.pref.nagasaki.jp/shared/uploads/2026/02/1770615354.pdf
  // 注: 長崎工業・佐世保工業は「工業技術」科の名称で確認。各校の正式名称・所在市区町村は、鳴滝高等学校（長崎市）のみ外部資料（学校情報サイト）で確認できたため記載し、
  //     他校は県資料の表記（「○○定時制」）から通常の校名パターンに従って校名を補ったが、所在市区町村は確認できず省略した。
  { no: 505, prefecture: '長崎県', municipality: '長崎市', name: '長崎県立鳴滝高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', note: '定時制（普通科・商業科）を併置。昼間部・夜間部それぞれ普通科40名。夜間部は商業科40名も設置。' },
  { no: 506, prefecture: '長崎県', name: '長崎県立佐世保中央高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', note: '定時制（普通科、普通エンカレッジコース、商業エンカレッジコース）を併置。昼間部・夜間部それぞれ普通科40名。夜間部は普通エンカレッジコース40名・商業エンカレッジコース40名も設置。' },
  { no: 507, prefecture: '長崎県', name: '長崎県立島原高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://www.shimabara-h.ed.jp/', note: '定時制（普通科40名、夜間部）を併置。' },
  { no: 508, prefecture: '長崎県', name: '長崎県立諫早高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://www2.news.ed.jp/section/httpwww2news-ed-jpisahaya-h/', note: '定時制（普通科40名、夜間部）を併置。' },
  { no: 509, prefecture: '長崎県', name: '長崎県立大村高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'https://www.news.ed.jp/omura-h/', note: '定時制（普通科40名、夜間部）を併置。' },
  { no: 510, prefecture: '長崎県', name: '長崎県立五島高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', note: '定時制（普通科40名、夜間部）を併置。' },
  { no: 511, prefecture: '長崎県', name: '長崎県立長崎工業高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', officialUrl: 'http://www2.nagasaki-th.ed.jp/', note: '定時制（建築科40名・工業技術科40名、夜間部）を併置。' },
  { no: 512, prefecture: '長崎県', name: '長崎県立佐世保工業高等学校', publicPrivate: '公立', operator: '長崎県教育委員会', schoolCategory: 'attached', parts: '夜間部', note: '定時制（工業技術科40名、夜間部）を併置。' },

  // ===== 宮崎県（5校） =====
  // 出典: 宮崎県教育委員会「令和9年度宮崎県立高等学校生徒募集定員」（定時制の課程）
  //       https://www.pref.miyazaki.lg.jp/documents/109134/109134_20260718165610-1.pdf
  // 注: 合計5校10学科・定員440人であることは別資料（令和8年度入学者選抜合格者状況 https://www.pref.miyazaki.lg.jp/documents/99874/99874_20260324161514-1.pdf ）の
  //     集計（「定時制5校10学科」）とも一致。所在市区町村は延岡青朋高等学校のみ外部資料（学校情報サイト）で確認できた。
  { no: 513, prefecture: '宮崎県', municipality: '延岡市', name: '宮崎県立延岡青朋高等学校', publicPrivate: '公立', operator: '宮崎県教育委員会', note: '定時制（普通科40名・商業科40名）。校名から定時制・通信制の専門校とみられるが、schoolCategory（併設か単独校か）は資料で確認できず省略した。' },
  { no: 514, prefecture: '宮崎県', name: '宮崎県立富島高等学校', publicPrivate: '公立', operator: '宮崎県教育委員会', schoolCategory: 'attached', note: '定時制（商業科40名）を併置。' },
  { no: 515, prefecture: '宮崎県', name: '宮崎県立宮崎東高等学校', publicPrivate: '公立', operator: '宮崎県教育委員会', schoolCategory: 'attached', parts: '昼間部・夜間部', note: '定時制（普通科）を併置。昼間部80名・夜間部40名。' },
  { no: 516, prefecture: '宮崎県', name: '宮崎県立宮崎工業高等学校', publicPrivate: '公立', operator: '宮崎県教育委員会', schoolCategory: 'attached', note: '定時制（機械科40名・電気科40名・建築科40名）を併置。' },
  { no: 517, prefecture: '宮崎県', name: '宮崎県立都城泉ヶ丘高等学校', publicPrivate: '公立', operator: '宮崎県教育委員会', schoolCategory: 'attached', officialUrl: 'https://cms.miyazaki-c.ed.jp/6011/htdocs/', note: '定時制（普通科40名・商業科40名）を併置。' },

  // ===== 鹿児島県（2校） =====
  // 出典: 鹿児島県教育委員会「令和7年度公立高等学校生徒募集定員」
  //       https://www.pref.kagoshima.jp/ba05/kyoiku-bunka/school/koukou/nyushi/r3/documents/115764_20241002072632-1.pdf
  // 注: 県資料の学区別募集定員表を全学区（鹿児島・南薩・北薩・姶良伊佐・大隅・熊毛・大島）・市立含む全表を確認し、
  //     定時制課程の記載があったのは下記2校のみ（県全体の定時制合計3学級・募集定員120人と資料の集計欄が一致）。
  { no: 518, prefecture: '鹿児島県', municipality: '鹿児島市', name: '鹿児島県立開陽高等学校', publicPrivate: '公立', operator: '鹿児島県教育委員会', schoolCategory: 'standalone', curriculumType: '単位制', officialUrl: 'http://www.edu.pref.kagoshima.jp/sh/Kaiyo/', note: '定時制単独校（普通科40名・オフィス情報科40名）。単位制のため学級数表示なし。' },
  { no: 519, prefecture: '鹿児島県', municipality: '奄美市', name: '鹿児島県立奄美高等学校', publicPrivate: '公立', operator: '鹿児島県教育委員会', schoolCategory: 'attached', note: '定時制（商業科40名）を併置。奄美大島内唯一の県立定時制高校。' },

  // ===== 沖縄県（7校） =====
  // 出典: 沖縄県教育委員会「令和6年度沖縄県立高等学校生徒募集定員」
  //       https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/008/889/06teiin.pdf
  //       泊高等学校定時制 募集要項 https://teiji.tomari-h.open.ed.jp/13b90b0ed03dd111f6994297b65f2316e53528fd.pdf
  // 注: 令和6年度時点の資料のため、その後の改廃（特に那覇商業高等学校の定時制募集停止以降の状況）は反映していない可能性がある。所在市区町村は泊高等学校のみ確認できた。
  { no: 520, prefecture: '沖縄県', municipality: '那覇市', name: '沖縄県立泊高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', parts: '午前部（3学級・普通科120名）・夜間部（1学級・普通科40名）', officialUrl: 'https://teiji.tomari-h.open.ed.jp/', note: '定時制課程（普通科）に加え通信制課程も併設。単位制か学年制かは資料で確認できなかった。' },
  { no: 521, prefecture: '沖縄県', name: '沖縄県立コザ高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', note: '定時制（商業科40名）を併置。' },
  { no: 522, prefecture: '沖縄県', name: '沖縄県立那覇工業高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', officialUrl: 'https://teiji.naha-th.open.ed.jp/', note: '定時制（機械科40名・電気科40名）を併置。' },
  { no: 523, prefecture: '沖縄県', name: '沖縄県立那覇商業高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.teiji.naha-ch.open.ed.jp/', note: '定時制（商業科）を併置していたが、令和6年度から募集を停止。' },
  { no: 524, prefecture: '沖縄県', name: '沖縄県立北部農林高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', officialUrl: 'https://teiji.hokubu-ah.open.ed.jp/', note: '定時制（農業科40名）を併置。' },
  { no: 525, prefecture: '沖縄県', name: '沖縄県立中部農林高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', officialUrl: 'https://www.teiji.chubu-ah.open.ed.jp/', note: '定時制（農業科40名）を併置。' },
  { no: 526, prefecture: '沖縄県', name: '沖縄県立八重山商工高等学校', publicPrivate: '公立', operator: '沖縄県教育委員会', schoolCategory: 'attached', officialUrl: 'https://teiji.yaeyama-th.open.ed.jp/', note: '定時制（商業科40名）を併置。' },
];
