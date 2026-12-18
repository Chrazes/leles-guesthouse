// Translations of the page, picked with the language menu at the top.
// Each line is: "the English text": { the same text in each other language }.
// - The name "Lele's Guesthouse" is never translated.
// - Words in {curly brackets} are filled in by the page (a price, a date, a number): keep them exactly as they are.
// - To add a language: add it to LANGUAGES, then add it to every text below. "node test.js" lists any you missed.
// Dates, month names and weekday names are not here: the browser translates those itself.

const LANGUAGES = { en: "English", fil: "Filipino", ko: "한국어", ja: "日本語", zh: "中文" };

const TEXT = {
  // ---- top of the page ----
  "Skip to content": { fil: "Lumaktaw sa nilalaman", ko: "본문으로 건너뛰기", ja: "本文へスキップ", zh: "跳到主要内容" },
  "Main": { fil: "Pangunahing menu", ko: "주 메뉴", ja: "メインメニュー", zh: "主菜单" },
  "Language": { fil: "Wika", ko: "언어", ja: "言語", zh: "语言" },
  "The place": { fil: "Ang lugar", ko: "숙소 소개", ja: "施設紹介", zh: "住宿介绍" },
  "Rates": { fil: "Mga presyo", ko: "요금", ja: "料金", zh: "价格" },
  "Photos": { fil: "Mga larawan", ko: "사진", ja: "写真", zh: "照片" },
  "Contact": { fil: "Kontak", ko: "문의", ja: "お問い合わせ", zh: "联系方式" },
  "Book now": { fil: "Mag-book na", ko: "지금 예약하기", ja: "今すぐ予約", zh: "立即预订" },
  "Swimming pool with a shaded lounge area and palm plants at Lele's Guesthouse": {
    fil: "Swimming pool na may malilim na pahingahan at mga halamang palma sa Lele's Guesthouse",
    ko: "Lele's Guesthouse의 수영장과 그늘진 휴식 공간, 야자 식물",
    ja: "Lele's Guesthouse のプール。日陰のラウンジスペースとヤシの植物",
    zh: "Lele's Guesthouse 的游泳池，设有遮阳休息区和棕榈植物",
  },
  "A pool, a roof deck and room for the whole group.": {
    fil: "May pool, roof deck at espasyo para sa buong grupo.",
    ko: "수영장과 루프 데크, 그리고 일행 모두를 위한 넉넉한 공간.",
    ja: "プールとルーフデッキ、グループ全員で過ごせる広さ。",
    zh: "泳池、屋顶露台，还有足够整个团队入住的空间。",
  },
  "Check availability": { fil: "Tingnan ang bakanteng petsa", ko: "예약 가능일 확인", ja: "空き状況を確認", zh: "查看可订日期" },
  "See rates": { fil: "Tingnan ang presyo", ko: "요금 보기", ja: "料金を見る", zh: "查看价格" },
  "Check-in": { fil: "Check-in", ko: "체크인", ja: "チェックイン", zh: "入住时间" },
  "Check-out": { fil: "Check-out", ko: "체크아웃", ja: "チェックアウト", zh: "退房时间" },
  "From": { fil: "Mula sa", ko: "최저 요금", ja: "料金", zh: "起价" },
  "{price} per person": { fil: "{price} bawat tao", ko: "1인당 {price}", ja: "お一人様 {price}〜", zh: "每人 {price}" },
  "2:00 PM": { fil: "2:00 PM", ko: "오후 2시", ja: "午後2時", zh: "下午2点" },
  "12:00 noon": { fil: "12:00 ng tanghali", ko: "낮 12시", ja: "正午12時", zh: "中午12点" },

  // ---- the place ----
  "Stay together": { fil: "Sama-sama sa iisang lugar", ko: "모두 함께 머무는 곳", ja: "みんなで一緒に泊まろう", zh: "大家一起住" },
  "Swim, cook, eat and sleep in one place. Lele's Guesthouse is set up for families, friends and teams.": {
    fil: "Lumangoy, magluto, kumain at matulog sa iisang lugar. Handa ang Lele's Guesthouse para sa mga pamilya, magkakaibigan at team.",
    ko: "한곳에서 수영하고, 요리하고, 식사하고, 잠들 수 있습니다. Lele's Guesthouse는 가족, 친구, 단체 여행에 맞게 준비된 곳입니다.",
    ja: "泳ぐ、料理する、食べる、眠る。すべてがひとつの場所で楽しめます。Lele's Guesthouse は、ご家族やご友人、チームでのご利用にぴったりです。",
    zh: "游泳、做饭、用餐、休息，都在同一个地方。Lele's Guesthouse 专为家庭、朋友和团队出游而设。",
  },
  "Swimming pool": { fil: "Swimming pool", ko: "수영장", ja: "プール", zh: "游泳池" },
  "Air-conditioned rooms": { fil: "Mga kwartong may aircon", ko: "에어컨 객실", ja: "エアコン付きの客室", zh: "空调客房" },
  "Kitchen and dining area": { fil: "Kusina at kainan", ko: "주방 및 식사 공간", ja: "キッチンとダイニングスペース", zh: "厨房和用餐区" },
  "Roof deck": { fil: "Roof deck", ko: "루프 데크", ja: "ルーフデッキ", zh: "屋顶露台" },
  "Lounge": { fil: "Lounge", ko: "라운지", ja: "ラウンジ", zh: "休息厅" },
  "Parking": { fil: "Paradahan", ko: "주차장", ja: "駐車場", zh: "停车位" },
  "Open kitchen with a long wooden dining table": {
    fil: "Bukas na kusina na may mahabang hapag-kainang kahoy",
    ko: "긴 원목 식탁이 있는 오픈 키친",
    ja: "長い木製のダイニングテーブルがあるオープンキッチン",
    zh: "带长木餐桌的开放式厨房",
  },

  // ---- rooms ----
  "Rooms": { fil: "Mga kwarto", ko: "객실", ja: "お部屋", zh: "客房" },
  "{rooms} rooms for up to {guests} guests.": {
    fil: "{rooms} kwarto para sa hanggang {guests} bisita.",
    ko: "객실 {rooms}개, 최대 {guests}명까지 숙박할 수 있습니다.",
    ja: "全{rooms}室、最大{guests}名様までご宿泊いただけます。",
    zh: "共 {rooms} 间客房，最多可入住 {guests} 位客人。",
  },
  "{n} room": { fil: "{n} kwarto", ko: "객실 {n}개", ja: "{n}室", zh: "{n} 间客房" },
  "{n} rooms": { fil: "{n} kwarto", ko: "객실 {n}개", ja: "{n}室", zh: "{n} 间客房" },
  "guests per room": { fil: "bisita bawat kwarto", ko: "객실당 정원(명)", ja: "1室あたりの定員（名）", zh: "每间可住人数" },

  // ---- rates ----
  "Prices are per night. Check-in is {checkIn}, check-out is {checkOut}.": {
    fil: "Kada gabi ang presyo. Ang check-in ay {checkIn}, ang check-out ay {checkOut}.",
    ko: "요금은 1박 기준입니다. 체크인은 {checkIn}, 체크아웃은 {checkOut}입니다.",
    ja: "料金は1泊あたりです。チェックインは{checkIn}、チェックアウトは{checkOut}です。",
    zh: "价格按每晚计算。入住时间为{checkIn}，退房时间为{checkOut}。",
  },
  "Regular season": { fil: "Regular season", ko: "비수기", ja: "通常期", zh: "非旺季" },
  "per person, per night": { fil: "bawat tao, kada gabi", ko: "1인 1박 기준", ja: "お一人様1泊あたり", zh: "每人每晚" },
  "Peak weekdays": { fil: "Peak weekdays", ko: "성수기 평일", ja: "繁忙期（平日）", zh: "旺季平日" },
  "per person, per night, in {peak}": { fil: "bawat tao, kada gabi, tuwing {peak}", ko: "1인 1박 기준 ({peak})", ja: "お一人様1泊あたり（{peak}）", zh: "每人每晚（{peak}）" },
  "Peak weekends": { fil: "Peak weekends", ko: "성수기 주말", ja: "繁忙期（週末）", zh: "旺季周末" },
  "per person, per night, {weekend} in {peak}": {
    fil: "bawat tao, kada gabi, tuwing {weekend} ng {peak}",
    ko: "1인 1박 기준 ({peak}의 {weekend})",
    ja: "お一人様1泊あたり（{peak}の{weekend}）",
    zh: "每人每晚（{peak}的{weekend}）",
  },
  "Group of {min}–{max}": { fil: "Grupo ng {min}–{max}", ko: "{min}–{max}명 단체", ja: "{min}〜{max}名様のグループ", zh: "{min}–{max} 人团体" },
  "flat rate per night": { fil: "fixed na presyo kada gabi", ko: "1박 정액 요금", ja: "1泊あたりの定額料金", zh: "每晚固定价格" },
  "Exclusive use": { fil: "Exclusive na gamit", ko: "전체 대관", ja: "貸切", zh: "包场" },
  "the whole guesthouse, up to {n} guests": {
    fil: "ang buong guesthouse, hanggang {n} bisita",
    ko: "게스트하우스 전체, 최대 {n}명",
    ja: "ゲストハウスまるごと、最大{n}名様まで",
    zh: "整栋民宿，最多 {n} 位客人",
  },
  "A {percent}% down payment is required to secure your date. The down payment is non-refundable. Online payment only.": {
    fil: "Kailangan ng {percent}% down payment para ma-secure ang inyong petsa. Non-refundable ang down payment. Online payment lamang.",
    ko: "날짜를 확정하려면 {percent}%의 예약금이 필요합니다. 예약금은 환불되지 않습니다. 온라인 결제만 가능합니다.",
    ja: "ご希望日を確保するには、{percent}%の予約金が必要です。予約金の返金はできません。お支払いはオンライン決済のみです。",
    zh: "需支付 {percent}% 的订金才能确认您的日期。订金不予退还。仅接受在线支付。",
  },

  // ---- photos ----
  "Lele's Guesthouse from the street: a white building with a balcony and a gated entrance": {
    fil: "Ang Lele's Guesthouse mula sa kalsada: puting gusali na may balkonahe at gate sa pasukan",
    ko: "길에서 본 Lele's Guesthouse: 발코니와 대문이 있는 흰색 건물",
    ja: "通りから見た Lele's Guesthouse。バルコニーと門のある白い建物",
    zh: "从街上看到的 Lele's Guesthouse：带阳台和大门的白色建筑",
  },
  "Roof deck with wooden dining tables and a view over the fields": {
    fil: "Roof deck na may mga kahoy na hapag-kainan at tanaw ang mga bukid",
    ko: "원목 식탁이 놓인 루프 데크와 들판 전망",
    ja: "木製のダイニングテーブルが並び、畑を見渡せるルーフデッキ",
    zh: "设有木餐桌、可眺望田野的屋顶露台",
  },
  "Covered veranda with a wicker sofa and armchairs": {
    fil: "May-bubong na beranda na may sopa at mga silyang yari sa rattan",
    ko: "라탄 소파와 안락의자가 있는 지붕 달린 베란다",
    ja: "籐のソファとアームチェアがある屋根付きのベランダ",
    zh: "带藤编沙发和扶手椅的有顶阳台",
  },
  "Bunk room with three white bunk beds and a bay window": {
    fil: "Kwartong may tatlong puting double-deck na kama at bay window",
    ko: "흰색 2층 침대 3개와 돌출창이 있는 객실",
    ja: "白い二段ベッドが3台ある、出窓付きの部屋",
    zh: "带三张白色上下铺和飘窗的房间",
  },
  "Roof deck with wooden tables and chairs in the evening": {
    fil: "Roof deck na may mga kahoy na mesa at upuan sa gabi",
    ko: "저녁 무렵의 루프 데크, 원목 테이블과 의자",
    ja: "夕暮れ時のルーフデッキ。木製のテーブルと椅子",
    zh: "傍晚的屋顶露台，摆放着木桌椅",
  },
  "Bunk room with white bunk beds, a built-in closet and rugs": {
    fil: "Kwartong may mga puting double-deck na kama, built-in na aparador at mga alpombra",
    ko: "흰색 2층 침대, 붙박이장, 러그가 있는 객실",
    ja: "白い二段ベッド、作り付けのクローゼット、ラグのある部屋",
    zh: "带白色上下铺、嵌入式衣柜和地毯的房间",
  },
  "Sofa under a window in the lounge": { fil: "Sopa sa ilalim ng bintana sa lounge", ko: "라운지 창가의 소파", ja: "ラウンジの窓辺にあるソファ", zh: "休息厅窗下的沙发" },
  "Outside stairs and large windows of the guesthouse in evening light": {
    fil: "Hagdan sa labas at malalaking bintana ng guesthouse sa liwanag ng dapithapon",
    ko: "저녁 햇살 속 게스트하우스의 외부 계단과 큰 창문",
    ja: "夕方の光に照らされたゲストハウスの外階段と大きな窓",
    zh: "暮色中民宿的室外楼梯和大窗户",
  },
  "Room with wooden bunk beds and air conditioning": {
    fil: "Kwartong may mga kahoy na double-deck na kama at aircon",
    ko: "원목 2층 침대와 에어컨이 있는 객실",
    ja: "木製の二段ベッドとエアコンのある部屋",
    zh: "带木制上下铺和空调的房间",
  },
  "Bunk room with two white bunk beds and a wall fan": {
    fil: "Kwartong may dalawang puting double-deck na kama at wall fan",
    ko: "흰색 2층 침대 2개와 벽걸이 선풍기가 있는 객실",
    ja: "白い二段ベッド2台と壁掛け扇風機のある部屋",
    zh: "带两张白色上下铺和壁扇的房间",
  },
  "Bunk room with two white bunk beds": {
    fil: "Kwartong may dalawang puting double-deck na kama",
    ko: "흰색 2층 침대 2개가 있는 객실",
    ja: "白い二段ベッドが2台ある部屋",
    zh: "带两张白色上下铺的房间",
  },

  // ---- house rules (the rules themselves come from config.js: change a rule there and change its line here too) ----
  "House rules": { fil: "Mga patakaran", ko: "이용 규칙", ja: "ハウスルール", zh: "住宿守则" },
  "Bring your own plates, glasses, spoons and forks.": { fil: "Magdala ng sariling plato, baso, kutsara at tinidor.", ko: "접시, 컵, 숟가락, 포크는 각자 가져와 주세요.", ja: "お皿、コップ、スプーン、フォークはご持参ください。", zh: "请自带盘子、杯子、勺子和叉子。" },
  "No destruction of property.": { fil: "Bawal manira ng ari-arian.", ko: "시설물을 파손하지 마세요.", ja: "施設や備品を壊さないでください。", zh: "禁止损坏财物。" },
  "No running around the pool.": { fil: "Bawal tumakbo sa paligid ng pool.", ko: "수영장 주변에서 뛰지 마세요.", ja: "プールの周りを走らないでください。", zh: "禁止在泳池周围奔跑。" },
  "No stealing.": { fil: "Bawal magnakaw.", ko: "물건을 훔치지 마세요.", ja: "盗みは禁止です。", zh: "禁止偷窃。" },
  "No littering.": { fil: "Bawal magkalat.", ko: "쓰레기를 함부로 버리지 마세요.", ja: "ゴミのポイ捨ては禁止です。", zh: "禁止乱扔垃圾。" },
  "No swimming when too drunk.": { fil: "Bawal lumangoy kapag sobrang lasing.", ko: "만취 상태에서는 수영하지 마세요.", ja: "泥酔状態での遊泳は禁止です。", zh: "醉酒时禁止游泳。" },
  "If a problem occurs, the guests responsible will be fined accordingly.": {
    fil: "Kapag nagkaproblema, pagmumultahin nang naaayon ang mga bisitang may pananagutan.",
    ko: "문제가 발생하면 책임이 있는 투숙객에게 그에 따른 벌금이 부과됩니다.",
    ja: "問題が発生した場合、責任のあるお客様には相応の罰金をご負担いただきます。",
    zh: "如发生问题，将对相关责任客人处以相应罚款。",
  },

  // ---- availability and booking ----
  "Availability and booking": { fil: "Mga bakanteng petsa at booking", ko: "예약 가능일 및 예약", ja: "空き状況とご予約", zh: "可订日期与预订" },
  "Pick a free date, enter your group size and see your price right away.": {
    fil: "Pumili ng bakanteng petsa, ilagay kung ilan kayo, at makikita agad ang inyong presyo.",
    ko: "예약 가능한 날짜를 고르고 인원수를 입력하면 요금을 바로 확인할 수 있습니다.",
    ja: "空いている日を選び、人数を入力すると、すぐに料金が表示されます。",
    zh: "选择可订日期，输入人数，即可立即查看价格。",
  },
  "Previous month": { fil: "Nakaraang buwan", ko: "이전 달", ja: "前の月", zh: "上个月" },
  "Next month": { fil: "Susunod na buwan", ko: "다음 달", ja: "次の月", zh: "下个月" },
  "Available": { fil: "Bakante", ko: "예약 가능", ja: "空きあり", zh: "可预订" },
  "Booked": { fil: "Booked na", ko: "예약 마감", ja: "予約済み", zh: "已订满" },
  "Peak season": { fil: "Peak season", ko: "성수기", ja: "繁忙期", zh: "旺季" },
  "Past date": { fil: "Lumipas na", ko: "지난 날짜", ja: "過去の日付", zh: "已过日期" },
  "Check-in date": { fil: "Petsa ng check-in", ko: "체크인 날짜", ja: "チェックイン日", zh: "入住日期" },
  "Nights": { fil: "Ilang gabi", ko: "숙박 일수", ja: "宿泊数", zh: "入住晚数" },
  "Guests": { fil: "Ilang bisita", ko: "인원수", ja: "人数", zh: "入住人数" },
  "Exclusive use of the whole guesthouse": { fil: "Exclusive na gamit ng buong guesthouse", ko: "게스트하우스 전체 대관", ja: "ゲストハウスをまるごと貸切", zh: "包下整栋民宿" },
  "Your name": { fil: "Inyong pangalan", ko: "이름", ja: "お名前", zh: "您的姓名" },
  "Mobile number": { fil: "Mobile number", ko: "휴대폰 번호", ja: "携帯電話番号", zh: "手机号码" },
  "Email address": { fil: "Email address", ko: "이메일 주소", ja: "メールアドレス", zh: "电子邮箱" },
  "Notes (optional)": { fil: "Notes (opsyonal)", ko: "요청 사항 (선택)", ja: "ご要望・備考（任意）", zh: "备注（选填）" },
  "Request this booking": { fil: "I-request ang booking na ito", ko: "이 예약 요청하기", ja: "この内容で予約をリクエスト", zh: "提交预订申请" },
  "Your date is secured only after we receive your proof of payment. We use your details only to handle your booking.": {
    fil: "Mase-secure lamang ang inyong petsa kapag natanggap na namin ang inyong proof of payment. Gagamitin lamang namin ang inyong detalye para sa inyong booking.",
    ko: "결제 증빙을 확인한 후에만 예약 날짜가 확정됩니다. 입력하신 정보는 예약 처리 목적으로만 사용됩니다.",
    ja: "お支払いの証明を確認した時点で、ご予約日が確定します。ご入力いただいた情報は、ご予約の対応にのみ使用します。",
    zh: "我们收到您的付款凭证后，日期才会确认保留。您的信息仅用于处理您的预订。",
  },
  "Please read the house rules before you book.": {
    fil: "Pakibasa ang mga patakaran bago mag-book.",
    ko: "예약 전에 이용 규칙을 읽어 주세요.",
    ja: "ご予約の前にハウスルールをお読みください。",
    zh: "预订前请阅读住宿守则。",
  },
  "That date has already passed.": { fil: "Lumipas na ang petsang iyan.", ko: "이미 지난 날짜입니다.", ja: "その日付はすでに過ぎています。", zh: "该日期已过。" },
  "Sorry, {date} is already booked. Please pick other dates.": {
    fil: "Pasensya na, booked na ang {date}. Pumili po ng ibang petsa.",
    ko: "죄송합니다. {date}에는 이미 예약이 있습니다. 다른 날짜를 선택해 주세요.",
    ja: "申し訳ございません。{date}はすでに予約済みです。別の日程をお選びください。",
    zh: "抱歉，{date} 已被预订。请选择其他日期。",
  },
  "We can host up to {n} guests at a time.": {
    fil: "Hanggang {n} bisita ang kaya naming tanggapin nang sabay-sabay.",
    ko: "한 번에 최대 {n}명까지 숙박할 수 있습니다.",
    ja: "一度にご宿泊いただけるのは最大{n}名様までです。",
    zh: "我们每次最多可接待 {n} 位客人。",
  },
  "Pick a date and enter your number of guests to see your price.": {
    fil: "Pumili ng petsa at ilagay kung ilan kayo para makita ang inyong presyo.",
    ko: "날짜를 선택하고 인원수를 입력하면 요금이 표시됩니다.",
    ja: "日付を選び、人数を入力すると料金が表示されます。",
    zh: "选择日期并输入人数，即可查看价格。",
  },
  "Please enter a check-in date, the number of nights and the number of guests.": {
    fil: "Pakilagay ang petsa ng check-in, ilang gabi at ilang bisita.",
    ko: "체크인 날짜, 숙박 일수, 인원수를 입력해 주세요.",
    ja: "チェックイン日、宿泊数、人数を入力してください。",
    zh: "请输入入住日期、入住晚数和人数。",
  },
  "For exclusive stays of more than {n} guests, send your request and we will quote you directly.": {
    fil: "Para sa exclusive na stay na higit sa {n} bisita, ipadala ang inyong request at kami mismo ang magbibigay ng presyo.",
    ko: "{n}명을 초과하는 전체 대관은 예약 요청을 보내 주시면 직접 견적을 안내해 드립니다.",
    ja: "{n}名様を超える貸切のご利用は、リクエストをお送りいただければ個別にお見積りいたします。",
    zh: "超过 {n} 人的包场，请提交申请，我们将直接为您报价。",
  },
  "Exclusive use, up to {n} guests": { fil: "Exclusive na gamit, hanggang {n} bisita", ko: "전체 대관, 최대 {n}명", ja: "貸切、最大{n}名様まで", zh: "包场，最多 {n} 位客人" },
  "peak weekend": { fil: "peak weekend", ko: "성수기 주말", ja: "繁忙期・週末", zh: "旺季周末" },
  "peak weekday": { fil: "peak weekday", ko: "성수기 평일", ja: "繁忙期・平日", zh: "旺季平日" },
  "Total, {n} night": { fil: "Kabuuan, {n} gabi", ko: "합계, {n}박", ja: "合計（{n}泊）", zh: "合计，{n} 晚" },
  "Total, {n} nights": { fil: "Kabuuan, {n} gabi", ko: "합계, {n}박", ja: "合計（{n}泊）", zh: "合计，{n} 晚" },
  "{percent}% down payment to secure your date (non-refundable)": {
    fil: "{percent}% down payment para ma-secure ang inyong petsa (non-refundable)",
    ko: "날짜 확정을 위한 예약금 {percent}% (환불 불가)",
    ja: "ご予約日確保のための予約金 {percent}%（返金不可）",
    zh: "确认日期所需的 {percent}% 订金（不予退还）",
  },
  "Sending…": { fil: "Ipinapadala…", ko: "전송 중…", ja: "送信中…", zh: "发送中…" },
  "Check your email": { fil: "Tingnan ang inyong email", ko: "이메일을 확인해 주세요", ja: "メールをご確認ください", zh: "请查看您的邮箱" },
  "We received your request and will email your quotation and the payment details to {email} shortly.": {
    fil: "Natanggap na namin ang inyong request at ipapadala namin sa {email} ang quotation at payment details sa lalong madaling panahon.",
    ko: "예약 요청을 받았습니다. 견적과 결제 안내를 곧 {email} 주소로 보내 드리겠습니다.",
    ja: "リクエストを受け付けました。お見積りとお支払い方法を、まもなく {email} 宛にメールでお送りします。",
    zh: "我们已收到您的申请，稍后会将报价和付款信息发送至 {email}。",
  },
  "We emailed your quotation and the payment details to {email}. To secure your date, pay the {amount} down payment and reply to that email with your proof of payment. Check your spam folder if you cannot find it.": {
    fil: "Ipinadala na namin sa {email} ang inyong quotation at payment details. Para ma-secure ang inyong petsa, bayaran ang {amount} na down payment at mag-reply sa email na iyon kasama ang inyong proof of payment. Tingnan ang spam folder kung hindi ninyo ito makita.",
    ko: "견적과 결제 안내를 {email} 주소로 보내 드렸습니다. 날짜를 확정하려면 예약금 {amount} 결제 후, 해당 이메일에 결제 증빙을 첨부하여 회신해 주세요. 메일이 보이지 않으면 스팸함을 확인해 주세요.",
    ja: "お見積りとお支払い方法を {email} 宛にメールでお送りしました。ご予約日を確保するには、予約金 {amount} をお支払いのうえ、そのメールにお支払いの証明を添えてご返信ください。メールが見つからない場合は、迷惑メールフォルダをご確認ください。",
    zh: "我们已将报价和付款信息发送至 {email}。请支付 {amount} 订金，并回复该邮件附上付款凭证，以确认您的日期。如未收到，请查看垃圾邮件文件夹。",
  },
  "Last step: send us your request": {
    fil: "Huling hakbang: ipadala sa amin ang inyong request",
    ko: "마지막 단계: 예약 요청을 보내 주세요",
    ja: "最後のステップ：リクエストを送信してください",
    zh: "最后一步：将您的预订申请发送给我们",
  },
  "Send on Messenger": { fil: "Ipadala sa Messenger", ko: "Messenger로 보내기", ja: "Messengerで送信", zh: "通过 Messenger 发送" },
  "Send by email": { fil: "Ipadala sa email", ko: "이메일로 보내기", ja: "メールで送信", zh: "通过电子邮件发送" },
  "Copy": { fil: "Kopyahin", ko: "복사", ja: "コピー", zh: "复制" },
  "Copied. Paste it into your message if it is not filled in for you.": {
    fil: "Nakopya na. I-paste ito sa inyong mensahe kung hindi ito kusang nailagay.",
    ko: "복사되었습니다. 메시지에 자동으로 입력되지 않았다면 붙여넣어 주세요.",
    ja: "コピーしました。メッセージに自動で入力されていない場合は、貼り付けてください。",
    zh: "已复制。如果消息中没有自动填入，请粘贴进去。",
  },

  // ---- contact ----
  "Contact us": { fil: "Makipag-ugnayan sa amin", ko: "문의하기", ja: "お問い合わせ", zh: "联系我们" },
  "Call or text": { fil: "Tumawag o mag-text", ko: "전화 또는 문자", ja: "電話・SMS", zh: "电话或短信" },
  "Email": { fil: "Email", ko: "이메일", ja: "メール", zh: "电子邮件" },

  // ---- chat ----
  "Chat": { fil: "Chat", ko: "채팅", ja: "チャット", zh: "聊天" },
  "Dismiss greeting": { fil: "Isara ang pagbati", ko: "인사말 닫기", ja: "あいさつを閉じる", zh: "关闭问候" },
  "Chat with our auto-reply bot": { fil: "Makipag-chat sa aming auto-reply bot", ko: "자동 응답 봇과 채팅", ja: "自動応答ボットとチャット", zh: "与自动回复机器人聊天" },
  "Lele's auto-reply": { fil: "Lele's auto-reply", ko: "Lele's 자동 응답", ja: "Lele's 自動応答", zh: "Lele's 自动回复" },
  "Close chat": { fil: "Isara ang chat", ko: "채팅 닫기", ja: "チャットを閉じる", zh: "关闭聊天" },
  "Check-in time": { fil: "Oras ng check-in", ko: "체크인 시간", ja: "チェックイン時間", zh: "入住时间" },
  "How to book": { fil: "Paano mag-book", ko: "예약 방법", ja: "予約方法", zh: "如何预订" },
  "What are your rates?": { fil: "Magkano po ang rates ninyo?", ko: "요금이 어떻게 되나요?", ja: "料金を教えてください。", zh: "请问价格是多少？" },
  "What time is check-in?": { fil: "Anong oras po ang check-in?", ko: "체크인은 몇 시인가요?", ja: "チェックインは何時ですか？", zh: "几点可以入住？" },
  "How do I book?": { fil: "Paano po mag-book?", ko: "예약은 어떻게 하나요?", ja: "予約方法を教えてください。", zh: "如何预订？" },
  "How can I contact you?": { fil: "Paano ko po kayo mako-contact?", ko: "어떻게 연락하면 되나요?", ja: "連絡先を教えてください。", zh: "如何联系你们？" },
  "Your question": { fil: "Ang inyong tanong", ko: "질문 입력", ja: "ご質問", zh: "您的问题" },
  "e.g. 25 pax on March 15": { fil: "hal. 25 pax sa March 15", ko: "예: 3월 15일 25명", ja: "例：3月15日に25名", zh: "例如：3月15日 25人" },
  "Send": { fil: "Ipadala", ko: "보내기", ja: "送信", zh: "发送" },
  "Book this date": { fil: "I-book ang petsang ito", ko: "이 날짜로 예약", ja: "この日程で予約", zh: "预订此日期" },
  "Hello! And welcome to {name} website, how may I assist you today?": {
    fil: "Hello! Welcome sa website ng {name}, ano po ang maitutulong ko sa inyo ngayon?",
    ko: "안녕하세요! {name} 웹사이트에 오신 것을 환영합니다. 무엇을 도와드릴까요?",
    ja: "こんにちは！{name} のウェブサイトへようこそ。本日はどのようなご用件でしょうか？",
    zh: "您好！欢迎访问 {name} 网站，请问有什么可以帮您？",
  },
  "I can help you with:": { fil: "Matutulungan ko po kayo sa:", ko: "다음 내용을 도와드릴 수 있습니다:", ja: "次のようなことをお手伝いできます：", zh: "我可以帮您：" },
  "• Booking a date": { fil: "• Pag-book ng petsa", ko: "• 날짜 예약", ja: "• 日程のご予約", zh: "• 预订日期" },
  "• Checking if a date is available": { fil: "• Pag-check kung bakante ang isang petsa", ko: "• 예약 가능 여부 확인", ja: "• 空き状況の確認", zh: "• 查询某个日期是否可订" },
  "• Rates and the price for your group": { fil: "• Mga presyo at ang presyo para sa inyong grupo", ko: "• 요금 및 일행에 맞는 가격 안내", ja: "• 料金と、グループでのお見積り", zh: "• 价格以及您团队的费用" },
  "• Rooms and house rules": { fil: "• Mga kwarto at patakaran", ko: "• 객실 및 이용 규칙", ja: "• お部屋とハウスルール", zh: "• 客房和住宿守则" },
  "• Check-in and check-out times": { fil: "• Oras ng check-in at check-out", ko: "• 체크인·체크아웃 시간", ja: "• チェックイン・チェックアウトの時間", zh: "• 入住和退房时间" },
  "• Payment and the down payment": { fil: "• Pagbabayad at down payment", ko: "• 결제 및 예약금", ja: "• お支払いと予約金", zh: "• 付款和订金" },
  "• Our location and contact details": { fil: "• Aming lokasyon at contact details", ko: "• 위치 및 연락처", ja: "• 場所と連絡先", zh: "• 我们的位置和联系方式" },
  "You can chat in any language. Other languages go through an online translator.": {
    fil: "Pwede po kayong mag-chat sa kahit anong wika. Ang ibang wika ay dumadaan sa online translator.",
    ko: "어떤 언어로든 채팅하실 수 있습니다. 영어와 필리핀어 이외의 언어는 온라인 번역기를 통해 번역됩니다.",
    ja: "どの言語でもチャットできます。英語とフィリピン語以外の言語は、オンライン翻訳サービスを通して翻訳されます。",
    zh: "您可以使用任何语言聊天。英语和菲律宾语以外的语言将通过在线翻译服务翻译。",
  },
  "This website is now in English. To change it, tell me the language you want, or use the language icon at the top of the page.": {
    fil: "Naka-Filipino na po ang website. Para ibalik sa English, sabihin lang po sa akin ang “English”, o gamitin ang language icon sa itaas ng page.",
    ko: "이제 웹사이트가 한국어로 표시됩니다. 영어로 되돌리려면 “영어”라고 입력하시거나 페이지 상단의 언어 아이콘을 이용해 주세요.",
    ja: "ウェブサイトを日本語に切り替えました。英語に戻すには、「英語」と入力するか、ページ上部の言語アイコンをご利用ください。",
    zh: "网站已切换为中文。如需换回英文，请输入“英文”，或使用页面顶部的语言图标。",
  },
  "How can I help you?": { fil: "Ano po ang maitutulong ko?", ko: "무엇을 도와드릴까요?", ja: "どのようなご用件でしょうか？", zh: "请问有什么可以帮您？" },
  "This website does not have that language, but you can write to me in it. I will answer through an online translator.": {
    fil: "Hindi po available ang language na iyan sa website, pero pwede po kayong mag-message sa akin gamit iyan. Sasagot po ako gamit ang online translator.",
    ko: "이 웹사이트는 해당 언어를 지원하지 않지만, 그 언어로 메시지를 보내셔도 됩니다. 온라인 번역기를 통해 답변해 드립니다.",
    ja: "このウェブサイトはその言語に対応していませんが、その言語でメッセージをお送りいただけます。オンライン翻訳を通してお答えします。",
    zh: "本网站暂不支持该语言，但您可以用该语言发消息，我会通过在线翻译回复您。",
  },
};

// The chat's lines about money and contacts, and their parts: these never go to the public translator (own() in app.js, OURS_ONLY in quote.js).
// {peak} and {weekend} are months and days in that language; {who} and {nights} are filled in from the parts below them.
const CHAT_TEXT = {
  "Send a booking request on this page and we will email you the payment details.": {
    ko: "이 페이지에서 예약 요청을 보내 주시면 결제 안내를 이메일로 보내 드리겠습니다.",
    ja: "こちらのページから予約リクエストをお送りいただければ、お支払い方法の詳細をメールでお知らせいたします。",
    zh: "请在本页面提交预订申请，我们会通过电子邮件将付款详情发送给您。",
  },
  "For the payment details, please message us:": { ko: "결제 안내는 메시지로 문의해 주십시오:", ja: "お支払い方法の詳細については、メッセージでお問い合わせください：", zh: "如需了解付款详情，请给我们留言：" },
  "Exclusive use of the whole guesthouse is {price} per night for up to {n} guests.": {
    ko: "게스트하우스 전체 대관은 최대 {n}명까지 박당 {price}입니다.",
    ja: "ゲストハウス全体の貸切は、最大{n}名様まで {price}／泊です。",
    zh: "整个民宿包场每晚 {price}，最多可入住 {n} 位客人。",
  },
  "Per night: {price} per person. In {peak} (peak season): {peakWeekday} on weekdays, {peakWeekend} on weekends ({weekend}). Groups of {min}–{max}: {group} flat. Exclusive use: {exclusive} for up to {n} guests.": {
    ko: "박당 요금: 인당 {price}입니다. {peak}(성수기)에는 평일 {peakWeekday}, 주말({weekend}) {peakWeekend}입니다. {min}~{max}명 단체: 박당 정액 요금 {group}입니다. 전체 대관: 최대 {n}명까지 박당 {exclusive}입니다.",
    ja: "ご宿泊料金は、おひとり様 {price}／泊です。{peak}（繁忙期）は平日 {peakWeekday}、週末（{weekend}）{peakWeekend}です。{min}～{max}名様のグループは定額料金 {group}／泊です。貸切は最大{n}名様まで {exclusive}／泊です。",
    zh: "每晚价格：每人 {price}。{peak}（旺季）：平日 {peakWeekday}，周末（{weekend}）{peakWeekend}。{min} 至 {max} 位客人的团体：每晚固定价格 {group}。包场：每晚 {exclusive}，最多 {n} 位客人。",
  },
  "Please message us for directions:": { ko: "오시는 길은 메시지로 문의해 주십시오:", ja: "アクセス方法については、メッセージでお問い合わせください：", zh: "如需路线指引，请给我们留言：" },
  "You can reach us here:": { ko: "다음 연락처로 연락하실 수 있습니다:", ja: "こちらからご連絡いただけます：", zh: "您可以通过以下方式联系我们：" },
  "For exclusive stays of more than {n} guests we quote directly. Please message us:": {
    ko: "{n}명을 초과하는 전체 대관 숙박은 요금을 개별적으로 안내해 드립니다. 메시지로 문의해 주십시오:",
    ja: "{n}名様を超える貸切のご宿泊は、個別に料金をご案内いたします。メッセージでお問い合わせください：",
    zh: "超过 {n} 位客人的包场住宿，我们将单独告知价格。请给我们留言：",
  },
  "{who}: {price} for {nights}.": { ko: "{who}: {nights} 기준 {price}입니다.", ja: "{who}：{nights}で {price}です。", zh: "{who}：{nights}，共 {price}。" },
  "{who}: {price} per night.": { ko: "{who}: 박당 {price}입니다.", ja: "{who}：{price}／泊です。", zh: "{who}：每晚 {price}。" },
  "{who}: {price} per night. In {peak} (peak season): {peakWeekday} on weekdays, {peakWeekend} on weekends.": {
    ko: "{who}: 박당 {price}입니다. {peak}(성수기)에는 평일 {peakWeekday}, 주말 {peakWeekend}입니다.",
    ja: "{who}：{price}／泊です。{peak}（繁忙期）は平日 {peakWeekday}、週末 {peakWeekend}です。",
    zh: "{who}：每晚 {price}。{peak}（旺季）：平日 {peakWeekday}，周末 {peakWeekend}。",
  },
  "{n} guest": { ko: "{n}명", ja: "{n}名様", zh: "{n} 位客人" },
  "{n} guests": { ko: "{n}명", ja: "{n}名様", zh: "{n} 位客人" },
  ", exclusive use": { ko: ", 전체 대관", ja: "、貸切", zh: "，包场" },
  "{n} night": { ko: "{n}박", ja: "{n}泊", zh: "{n} 晚" },
  "{n} nights": { ko: "{n}박", ja: "{n}泊", zh: "{n} 晚" },
  "You can book up to {n} nights here. For a longer stay, please contact us:": {
    ko: "이 페이지에서는 최대 {n}박까지 예약하실 수 있습니다. 더 긴 숙박을 원하시면 다음 연락처로 문의해 주십시오:",
    ja: "こちらのページでは最大{n}泊までご予約いただけます。より長いご滞在をご希望の場合は、こちらまでご連絡ください：",
    zh: "此处最多可预订 {n} 晚。如需更长时间入住，请联系我们：",
  },
  "Sorry, I do not know that one yet. I can help with rates, rooms, available dates, check-in and booking. For anything else, please contact us:": {
    ko: "죄송합니다. 그 내용은 아직 안내해 드리기 어렵습니다. 요금, 객실, 예약 가능한 날짜, 체크인 및 예약 관련 문의를 도와드릴 수 있습니다. 그 밖의 문의는 다음 연락처로 연락해 주십시오:",
    ja: "申し訳ございません。その件についてはまだお答えできません。料金、お部屋、空き状況、チェックイン、ご予約についてご案内できます。その他のお問い合わせは、こちらまでご連絡ください：",
    zh: "抱歉，这个问题我暂时还无法回答。我可以为您介绍价格、房间、可预订日期、入住和预订事宜。其他问题请联系我们：",
  },
  // Every other line of the chat: Korean, Japanese and Chinese never go to the public translator.
  "{rooms} rooms for {guests} guests each": { ko: "객실 {rooms}개, 객실당 {guests}명", ja: "{rooms}室（各{guests}名様）", zh: "{rooms} 间客房，每间可住 {guests} 位客人" },
  "{rooms} room for {guests} guests each": { ko: "객실 {rooms}개, 객실당 {guests}명", ja: "{rooms}室（各{guests}名様）", zh: "{rooms} 间客房，每间可住 {guests} 位客人" },
  "Check-in is {checkIn} and check-out is {checkOut}.": { ko: "체크인은 {checkIn}, 체크아웃은 {checkOut}입니다.", ja: "チェックインは{checkIn}、チェックアウトは{checkOut}です。", zh: "入住时间为{checkIn}，退房时间为{checkOut}。" },
  "Tell me your date and number of guests for an exact price.": { ko: "날짜와 인원수를 알려 주시면 정확한 요금을 안내해 드리겠습니다.", ja: "日付と人数を教えていただければ、正確な料金をお知らせします。", zh: "请告诉我日期和人数，我会为您算出准确的价格。" },
  "You can book 1 to {max} nights. Prices are per night. Check-in is {checkIn} and check-out is {checkOut}.": {
    ko: "1박부터 최대 {max}박까지 예약하실 수 있습니다. 요금은 1박 기준입니다. 체크인은 {checkIn}, 체크아웃은 {checkOut}입니다.",
    ja: "1泊から{max}泊までご予約いただけます。料金は1泊あたりです。チェックインは{checkIn}、チェックアウトは{checkOut}です。",
    zh: "可预订 1 至 {max} 晚。价格按每晚计算。入住时间为{checkIn}，退房时间为{checkOut}。",
  },
  "Tell me your dates, for example \"January 1-2\", and I will check them.": {
    ko: "원하시는 날짜(예: “1월 1-2일”)를 알려 주시면 확인해 드리겠습니다.",
    ja: "ご希望の日程を「1月1〜2日」のように教えていただければ、確認いたします。",
    zh: "请告诉我您的日期，例如“1月1-2日”，我会为您查询。",
  },
  "Tell me the date, for example \"March 15\", and I will check it. You can also see the calendar on this page.": {
    ko: "날짜(예: “3월 15일”)를 알려 주시면 확인해 드리겠습니다. 이 페이지의 달력에서도 확인하실 수 있습니다.",
    ja: "日付を「3月15日」のように教えていただければ、確認いたします。このページのカレンダーでもご確認いただけます。",
    zh: "请告诉我日期，例如“3月15日”，我会为您查询。您也可以查看本页面上的日历。",
  },
  "Use the booking form on this page: pick your date and number of guests, see your price, then send us the request. Or tell me your date and number of guests here.": {
    ko: "이 페이지의 예약 양식을 이용해 주세요. 날짜와 인원수를 선택하고 요금을 확인한 뒤 예약 요청을 보내 주시면 됩니다. 또는 여기에서 날짜와 인원수를 알려 주세요.",
    ja: "このページの予約フォームをご利用ください。日付と人数を選んで料金をご確認のうえ、リクエストをお送りください。または、こちらで日付と人数を教えてください。",
    zh: "请使用本页面的预订表单：选择日期和人数，查看价格，然后提交预订申请。您也可以在这里告诉我日期和人数。",
  },
  "We are at: {address}": { ko: "저희 위치는 다음과 같습니다: {address}", ja: "所在地はこちらです：{address}", zh: "我们的地址：{address}" },
  "House rules:": { ko: "이용 규칙:", ja: "ハウスルール：", zh: "住宿守则：" },
  "We have a swimming pool, air-conditioned rooms, WiFi, a kitchen and dining area, a lounge, a roof deck and parking. Please bring your own plates, glasses, spoons and forks. See the photos on this page.": {
    ko: "수영장, 에어컨이 있는 객실, WiFi, 주방 및 식사 공간, 라운지, 루프 데크, 주차장이 있습니다. 접시, 컵, 숟가락, 포크는 직접 가져와 주세요. 이 페이지의 사진을 참고해 주세요.",
    ja: "プール、エアコン付きのお部屋、WiFi、キッチンとダイニングスペース、ラウンジ、ルーフデッキ、駐車場がございます。お皿、グラス、スプーン、フォークはご持参ください。このページの写真もご覧ください。",
    zh: "我们有游泳池、空调客房、WiFi、厨房和用餐区、休息室、屋顶露台和停车场。请自带盘子、杯子、勺子和叉子。详情请查看本页面上的照片。",
  },
  "You're welcome! Anything else?": { ko: "별말씀을요! 더 궁금하신 점이 있으신가요?", ja: "お役に立ててうれしいです！ほかに何かございますか？", zh: "不客气！还有其他需要帮忙的吗？" },
  "Hello! Ask me about rates, available dates, check-in times or how to book.": {
    ko: "안녕하세요! 요금, 예약 가능한 날짜, 체크인 시간, 예약 방법에 대해 물어보세요.",
    ja: "こんにちは！料金、空き状況、チェックインの時間、予約方法についてお気軽にご質問ください。",
    zh: "您好！您可以向我咨询价格、可预订日期、入住时间或预订方式。",
  },
  "Tell me your date and I will check if it is free.": { ko: "날짜를 알려 주시면 예약 가능한지 확인해 드리겠습니다.", ja: "日付を教えていただければ、空いているか確認いたします。", zh: "请告诉我日期，我会为您查询是否可以预订。" },
  "Great! Tap the button below to open the booking form with your details filled in.": {
    ko: "좋습니다! 아래 버튼을 누르시면 입력하신 내용이 채워진 예약 양식이 열립니다.",
    ja: "かしこまりました！下のボタンをタップすると、ご入力内容が反映された予約フォームが開きます。",
    zh: "太好了！请点击下方按钮，打开已为您填好信息的预订表单。",
  },
  "That date has already passed. Which date would you like?": { ko: "이미 지난 날짜입니다. 어느 날짜를 원하시나요?", ja: "その日付はすでに過ぎています。ご希望の日付をお知らせください。", zh: "该日期已经过去了。请问您想预订哪一天？" },
  "Sorry, {date} is already booked. Tell me another date, or see the calendar on this page.": {
    ko: "죄송합니다. {date}에는 이미 예약이 있습니다. 다른 날짜를 알려 주시거나 이 페이지의 달력을 확인해 주세요.",
    ja: "申し訳ございません。{date}はすでに予約済みです。別の日付を教えていただくか、このページのカレンダーをご確認ください。",
    zh: "抱歉，{date} 已被预订。请告诉我其他日期，或查看本页面上的日历。",
  },
  "{from} to {until} ({nights}) is available.": { ko: "{from}부터 {until}까지({nights}) 예약 가능합니다.", ja: "{from}から{until}まで（{nights}）ご予約いただけます。", zh: "{from}至{until}（{nights}）可以预订。" },
  "How many guests are coming?": { ko: "몇 분이 오시나요?", ja: "何名様でお越しになりますか？", zh: "请问一共有几位客人？" },
  "Okay! Tell me your date and number of guests and I will give you the price.": {
    ko: "알겠습니다! 날짜와 인원수를 알려 주시면 요금을 안내해 드리겠습니다.",
    ja: "承知しました！日付と人数を教えていただければ、料金をお知らせします。",
    zh: "好的！请告诉我日期和人数，我会告诉您价格。",
  },
};

// ---- the chat asks for the visitor's language, and can switch the website ----

const ASK_LANGUAGE = { en: "What is your language?", fil: "Anong wika po ang gusto ninyo?", ko: "어떤 언어를 사용하시나요?", ja: "ご希望の言語は何ですか？", zh: "您使用哪种语言？" };

// How people name each language. "Hapon" also means afternoon, so it is not here.
const LANGUAGE_NAMES = {
  en: /\benglish\b|\bingl[eé]s\b|영어|英語|英语|英文/,
  fil: /\b(?:filipino|pilipino|(?:mag|nag|magta|nagta|pa)?tagalog|taglish)\b|필리핀어|타갈로그어?|フィリピン語|タガログ語|菲律宾语|菲律賓語|他加禄语/,
  ko: /\b(?:korean|koreano|hangul)\b|한국어|한국말|한글|韓国語|韩语|韓語|韩文|韓文/,
  ja: /\b(?:japanese|nihongo|hapones)\b|일본어|일본말|日本語|日语|日語|日文/,
  zh: /\b(?:chinese|mandarin|intsik)\b|중국어|중국말|中国語|中文|汉语|漢語|华语|華語|普通话|普通話|国语|國語|简体|簡體|繁体|繁體/,
};
const NAMED = `(?:${Object.values(LANGUAGE_NAMES).map(names => names.source).join("|")})`, ANY_LANGUAGE = new RegExp(NAMED, "g");
const OTHER_LANGUAGE = /\b(?:spanish|espa[ñn]ol|french|fran[cç]ais|german|deutsch|italiano?|portuguese|portugu[eê]s|russian|arabic|vietnamese|thai|indonesian|bahasa|bisaya|cebuano|ilocano|ilonggo)\b|русский|العربية|ภาษาไทย|tiếng việt/;
// The language a visitor does not want: "from Korean", "no Korean", "I do not speak English", "영어 못해요", "英語は話せません", "不要中文".
const BETWEEN = `(?:(?!${NAMED})[^,，、。.!?！？\\n])*?`;
const UNWANTED = new RegExp(`\\bfrom (?:the )?${NAMED}|(?:\\b(?:no|not|don'?t|can'?t|cannot|hindi|huwag|wag)\\b|不(?:会|會|懂|说|說|要|想|是|用|能)|[别別]用)${BETWEEN}${NAMED}`
  + `|${NAMED}${BETWEEN}(?:못|몰라|모르|아니|말고|싫|안 ?[돼되](?!나요|요? ?\\?)|ない(?!です|か)|ません(?!か)|ダメ|だめ|無理|苦手|[看听聽]不懂|不行)`, "g");
const SWITCH_BACK = /\b(?:switch|change|go|put|turn|set)\b.*\bback\b|\b(?:paki|buma)?i?balik\b|원래대로|되돌려|돌려|元に戻|もとに戻|戻して|换回|換回|切回|改回/;
// The other words of a request to change the language. "Do you have a Japanese brand?" has words that are not here, so it is not one.
const SWITCH_WORDS = [
  /\b(?:please|pls|plz|switch|change|translate|set|make|turn|put|go|return|back|to|in|into|the|this|that|it|site|website|web|page|chat|version|languages?|can|could|you|u|do|speak|talk|reply|answer|use|i'd|i'm|i'll|i|id|im|am|we|me|my|is|want|would|like|prefer|need|now|no|ok|okay|yes|yeah|hi|hello|again|only|just|let's|lets|and|a|what|which|have|other|another|different|thanks|thank|po|opo|sa|ng|ang|na|nga|lang|nalang|naman|muna|sana|ko|mo|ka|ako|tayo|pa|paki|pakipalit|pakiibalik|pakibalik|palitan|palit|ipalit|ibalik|balik|bumalik|dati|ilipat|gawing|gawin|gusto|gamitin|wika|iba|ibang|pwede|puwede|ba|bang|yung|mag|salamat)\b/g,
  /웹사이트|홈페이지|사이트|페이지|화면|다른|언어|원래대로|되돌려|돌려|돌아가|바꿔|바꾸|변경|전환|사용|번역|답변|말씀|말해|부탁|드려요|드립니다|합니다|습니다|할게요|씁니다|써요|쓸게요|겠어요|겠|주시겠어요|주실래요|주실|주세요|해줘|줘|싶어요|싶|입니다|이에요|예요|안녕하세요|가능|한가요|있나요|되나요|돼요|해요|아니요|아니오|아니|에서|수|다시|이제|저는|나는|으로|로|를|을|은|는|이|가|좀|해|하고|고|놔|요|네/g,
  /ウェブサイト|サイト|ページ|言語|切り替え|切替|変更|変え|戻し|戻す|もどし|表示|翻訳|話せます|話します|話せ|使い|お願い|大丈夫|いただけ|ください|下さい|くれません|くれます|もらえます|できます|したい|たい|します|して|です|ます|あり|から|ので|元|他|別|私|また|に|を|で|は|が|へ|の|も|と|て|か|い|し|す/g,
  /可不可以|网站|網站|网页|網頁|页面|頁面|语言|語言|不好意思|麻烦|麻煩|谢谢|謝謝|请问|請問|怎么|怎麼|其|它|原来|原來|原本|翻译|翻譯|一下|可以|切换|切換|请|請|把|将|將|用|说|說|讲|講|看|我|你|您|想|要|会|會|能|有|别|別|換|换|切|改|成|回|到|为|為|来|來|给|給|吧|吗|嗎|的|了|是|再|帮|幫|好/g,
];

// What a message asks for: the code of one of LANGUAGES, "ask" (a change, without saying to which language), "other" (a language the website
// does not have) or "" (not about the language at all). before: the language to switch back to.
function languageAsked(message, before) {
  const t = message.toLowerCase().normalize("NFC").replace(/[’‘]/g, "'").replace(/([会會是要想能])不\1/g, "$1").replace(UNWANTED, " "); // 能不能 is "can", not "cannot"
  const named = (t.match(ANY_LANGUAGE) || []).pop(); // "Korean to English": the last one
  const rest = SWITCH_WORDS.reduce((left, words) => left.replace(words, " "), t.replace(ANY_LANGUAGE, " ").replace(OTHER_LANGUAGE, " ")).replace(/[^\p{L}\p{N}]/gu, "");
  // With a language named, one leftover Korean, Japanese or Chinese letter is a word ending. Two are a word, like "address" in 英文地址.
  if (/\p{Script=Latin}|\p{N}/u.test(rest) || rest.length > (named ? 1 : 0)) return "";
  if (named) return Object.keys(LANGUAGE_NAMES).find(code => LANGUAGE_NAMES[code].test(named));
  if (before && SWITCH_BACK.test(t)) return before;
  return OTHER_LANGUAGE.test(t) ? "other" : /\blanguages?\b|\bwika\b|언어|言語|语言|語言/.test(t) ? "ask" : "";
}

// The language a message is written in, as far as its letters tell: "ko", "ja", "zh" or "". Chinese characters alone can be Japanese too.
// A few such letters in an English sentence, like a name, do not count.
function writtenIn(message, japanese) {
  const count = letters => (message.match(letters) || []).length;
  const korean = count(/\p{Script=Hangul}/gu), kana = count(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu), han = count(/\p{Script=Han}/gu);
  if (!korean && !kana && !han || (korean + kana + han) * 3 < count(/\p{Script=Latin}/gu)) return "";
  return korean ? "ko" : kana || japanese ? "ja" : "zh";
}

// The online translator sometimes returns scrambled letters ("‚±‚ê") for Korean, Japanese or Chinese. Such a text is not shown.
const LETTERS = { ko: /\p{Script=Hangul}/u, ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, zh: /\p{Script=Han}/u };
// english: the line it translates. A Latin word it does not have ("WeChat fakeid") is not shown.
const readable = (text, to, english = "") => !LETTERS[to.slice(0, 2)] || LETTERS[to.slice(0, 2)].test(text)
  && (text.normalize("NFKC").match(/\p{Script=Latin}+/gu) || []).every(word => english.toLowerCase().includes(word.toLowerCase()));

if (typeof module !== "undefined") module.exports = { LANGUAGES, TEXT, ASK_LANGUAGE, LANGUAGE_NAMES, languageAsked, writtenIn, readable, CHAT_TEXT }; // lets test.js check the translations
