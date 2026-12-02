/* YU MO AI LAB · Studio Portfolio Dynamic Widget (STUDIO-PORTFOLIO-WIDGET-01)
 * - Fetches live canonical registry from https://moyuziya.github.io/studio-portfolio/portfolio.json (zero stale sibling copy)
 * - Automatic 1-to-N propagation: adding a new work to the central registry updates ALL websites
 * - Dual-row counter-scrolling alternating marquee (auto-splits disjointly at >=6 siblings;
 *   uses rotated secondary artwork spotlight on Row 2 for 2-5 siblings so rows never stack duplicates)
 * - Hover/focus pause, explicit Pause/Play + Expand All Grid toggle, prefers-reduced-motion safe
 * - Live 5-language sync via MutationObserver on <html lang> (BCP-47 + English fallback)
 * - Native theme blending via data-theme="dark-brass|gothic-brass|kyoto-ceramic|circadian"
 */
(function () {
  "use strict";
  if (window.__YUMO_STUDIO_PORTFOLIO_LOADED__) return;
  window.__YUMO_STUDIO_PORTFOLIO_LOADED__ = true;

  var HUB_BASE = "https://moyuziya.github.io/studio-portfolio";
  var EMBEDDED_DATA = {"schema_version":"1.0.0","registry_id":"STUDIO-PORTFOLIO-REGISTRY-01","hub_base_url":"https://moyuziya.github.io/studio-portfolio","updated_at":"2026-12-02","studio":{"id":"yumo-ai-lab","cn_name":"墨羽AI工作室","en_name":"YU MO AI LAB","motto":"Small Experiments. Real Builds.","email":"moyuziya@163.com","names":{"zh-Hans":"墨羽AI工作室 · YU MO AI LAB","en":"YU MO AI LAB · 墨羽AI工作室","ko":"YU MO AI LAB · 모우 AI 스튜디오","ja":"YU MO AI LAB · 墨羽AIスタジオ","zh-Hant":"墨羽AI工作室 · YU MO AI LAB"},"brand_media":{"emblem":"assets/brand/studio-ym-emblem.webp","favicon":"assets/brand/favicon.png","hero_bg":"assets/brand/studio-hero-atelier-bg.webp","gallery_bg":"assets/brand/studio-craft-gallery-bg.webp","banner_en":"assets/brand/studio-banner-platform.webp","og_card":"assets/brand/og-studio.jpg"},"audio_tracks":[{"id":"atelier-harp","work_slug":"worthii-legal","file":"assets/audio/atelier-harp.mp3"},{"id":"midnight-rain","work_slug":"takeout-odyssey","file":"assets/audio/midnight-rain.mp3"},{"id":"frontier-night","work_slug":"stacking-legends","file":"assets/audio/frontier-night.mp3"},{"id":"old-oak-waltz","work_slug":"pickpocket-papa","file":"assets/audio/old-oak-waltz.m4a"}],"audio_sfx":{"click":{"file":"assets/audio/sfx-click.mp3"},"vinyl":{"file":"assets/audio/sfx-vinyl.mp3"},"bell":{"file":"assets/audio/sfx-bell.m4a"},"reveal":{"file":"assets/audio/sfx-reveal.mp3"}},"socials":[{"id":"youtube","label":"YouTube","handle":"@YuMoAILab","url":"https://www.youtube.com/channel/UC5tWTm619l36cYNG2BTCDPg"},{"id":"bilibili","label":"Bilibili","handle":"墨羽AI工作室","url":"https://space.bilibili.com/38190304"},{"id":"xiaohongshu","label":"Xiaohongshu","name":"墨羽AI工作室","handle":"495286617","copy_only":true},{"id":"tiktok","label":"TikTok","handle":"@yumo_ai_lab","url":"https://www.tiktok.com/@yumo_ai_lab"},{"id":"github","label":"GitHub","handle":"@moyuziya","url":"https://github.com/moyuziya"},{"id":"douyin","label":"Douyin","handle":"990588775","copy_only":true},{"id":"email","label":"Email","handle":"moyuziya@163.com","url":"mailto:moyuziya@163.com"}]},"works":[{"slug":"stacking-legends","order":1,"kind":"game","status":"live","official_site_url":"https://moyuziya.github.io/stacking-legends/","press_kit_url":"https://moyuziya.github.io/stacking-legends/press/","accent":"#c84b31","media":{"icon":"assets/stacking-legends-icon.webp","banner_primary":"assets/stacking-legends-banner.webp","banner_secondary":"assets/stacking-legends-scene.webp"},"channels":{"ios":{"status":"live","app_id":"6821849449","global_url":"https://apps.apple.com/app/apple-store/id6821849449?pt=128446670&ct=kpmn_site_xpromo&mt=8","note":{"zh-Hans":"iPhone & iPad 现已上架（非中国大陆区）","en":"Live on iPhone & iPad","ko":"iPhone · iPad 출시 완료","ja":"iPhone・iPad で配信中","zh-Hant":"iPhone & iPad 現正上架中"}},"steam":{"status":"planned","note":{"zh-Hans":"Steam 桌面版筹备中，上架后此处立刻亮起直达链接。","en":"Steam (PC & Mac) is in preparation and lights up here on launch day.","ko":"Steam (PC · Mac) 버전 준비 중이며 출시 즉시 연결됩니다.","ja":"Steam（PC / Mac）版を準備中です。公開と同時にリンクが開きます。","zh-Hant":"Steam 桌面版籌備中，上架當天此處即刻亮起直連。"}}},"locales":{"zh-Hans":{"name":"堆叠传说：荒野拆包客","short_name":"堆叠传说","genre":"1897 荒野卡牌生存建造","tagline":"撕开火漆邮包，在 4 倍实木桌面堆叠 326 张油画卡牌，拉起真实铜线产线、构筑五大流派直面十二位荒野首领。","scene_caption":"从风车发电机到高炉炼铁，再到三座手绘拓荒小镇与七幕电报尾声，零广告零抽卡一次买断。","platform_pill":"iOS 现已上线 · Steam 筹备中"},"en":{"name":"Stacking Legends: Card Craft","short_name":"Stacking Legends","genre":"1897 Frontier Card Survival & Sim","tagline":"Crack crimson wax seals, stack 326 oil-painted cards across a living pinewood desk, wire real copper power grids, and face 12 multi-phase bosses.","scene_caption":"Three hand-painted frontier towns, 5 non-duplicate buildcraft archetypes, zero ads, zero gacha, 100% offline.","platform_pill":"iOS Live · Steam Planned"},"ko":{"name":"스태킹 레전드: 황야의 언박서","short_name":"스태킹 레전드","genre":"1897 황야 카드 생존 & 자동화","tagline":"밀랍 봉인을 뜯고 유화풍 카드 326장을 쌓아 구리선 전력망을 잇는 탁상 생존 시뮬레이션. 중복 없는 5대 빌드와 12명의 보스에 도전하세요.","scene_caption":"손그림 개척 마을 3곳과 7막 전보 엔딩까지 광고·뽑기 없이 오프라인으로 온전히 즐깁니다.","platform_pill":"iOS 출시 · Steam 준비 중"},"ja":{"name":"スタッキング・レジェンズ：荒野の開梱師","short_name":"スタッキング・レジェンズ","genre":"1897 荒野カード開拓＆自動化","tagline":"封蝋を割り、326枚の油彩カードを松板デスクへ重ねて銅線で自動ラインを配線。重複なしの5大ビルドで12体の多段階ボスに挑もう。","scene_caption":"手描きの開拓町3つと全7幕の電報ストーリー。広告なし・ガチャなしの完全オフライン体験。","platform_pill":"iOS 配信中 · Steam 準備中"},"zh-Hant":{"name":"堆疊傳說：荒野拆包客","short_name":"堆疊傳說","genre":"1897 荒野卡牌生存建造","tagline":"撕開火漆郵包，在 4 倍寬闊實木桌面堆疊 326 張油畫卡牌，親手拉銅線搭起自動產線，構築五大牌組羈絆直面十二位荒野頭目。","scene_caption":"三座手繪拓荒小鎮與七幕電報尾聲，無廣告無抽卡、100% 離線買斷暢玩。","platform_pill":"iOS 現正上架 · Steam 籌備中"}}},{"slug":"takeout-odyssey","order":2,"kind":"app","status":"live","official_site_url":"https://moyuziya.github.io/takeout-odyssey/","press_kit_url":"https://moyuziya.github.io/takeout-odyssey/press/","accent":"#e85d2a","media":{"icon":"assets/takeout-odyssey-icon.webp","banner_primary":"assets/takeout-odyssey-banner.webp","banner_secondary":"assets/takeout-odyssey-scene.webp"},"channels":{"ios":{"status":"live","app_id":"6801539545","global_url":"https://apps.apple.com/app/apple-store/id6801539545?pt=128446670&ct=jwm_site_xpromo&mt=8","note":{"zh-Hans":"iPhone & iPad 现已免费上架，iOS 100% 零广告","en":"Free on iPhone & iPad · 100% ad-free","ko":"iPhone · iPad 무료 출시 · 광고 0%","ja":"iPhone・iPad 無料配信中・広告ゼロ","zh-Hant":"iPhone & iPad 免費上架 · iOS 零廣告"}},"wechat_minigame":{"status":"planned","note":{"zh-Hans":"微信小游戏版打磨中，上线后即刻同步开放。","en":"WeChat Mini Game edition is in progress.","ko":"위챗 미니게임 버전 준비 중입니다.","ja":"WeChat ミニゲーム版を準備中です。","zh-Hant":"微信小遊戲版打磨中，上線後即刻同步開放。"}}},"locales":{"zh-Hans":{"name":"外卖呢 · Takeout Odyssey","short_name":"外卖呢","genre":"会呼吸的虚拟外卖味觉剧场","tagline":"点一份永远不会真的送到的外卖：50 家原创小店、650 道手绘料理、昼夜天光 Lo-Fi 电台与热敏鎏金纪念小票，零卡路里过足干瘾。","scene_caption":"从二十块一碗热粥到帝王蟹全宴，真实街区骑手配送与灵动岛进度，不花真钱也不长胖。","platform_pill":"iOS 现已免费上线"},"en":{"name":"Takeout Odyssey","short_name":"Takeout Odyssey","genre":"Cozy Living Virtual Takeout Theater","tagline":"Order a feast that never really arrives: 50 original kitchens, 650 illustrated dishes, circadian Lo-Fi radio, and collector foil receipts—zero calories, zero real spending.","scene_caption":"Real neighborhood courier routes, Dynamic Island countdowns, and thermal receipt printing with 100% ad-free calm.","platform_pill":"Live on iPhone & iPad"},"ko":{"name":"배달왔나요? · Takeout Odyssey","short_name":"배달왔나요?","genre":"감성 가상 배달 시뮬레이터","tagline":"결제도 칼로리도 없이 야식 감성만 꽉 채우는 가상 배달 극장. 오리지널 맛집 50곳과 요리 650종, 시간대별 Lo-Fi 라디오, 골드포일 영수증을 광고 없이 즐겨요.","scene_caption":"새벽 죽집부터 킹크랩 연회까지, 실제 동네 지도 라이더 배송과 다이내믹 아일랜드로 대리만족을 채워보세요.","platform_pill":"iPhone · iPad 무료 출시"},"ja":{"name":"デリバリーまだ？ · Takeout Odyssey","short_name":"Takeout Odyssey","genre":"癒やしの仮想デリバリー劇場","tagline":"絶対に届かない出前を頼む新感覚アプリ。50のオリジナル店と650品の料理、移ろう空とLo-Fiラジオ、箔押しレシートを広告ゼロ・0kcalで満喫。","scene_caption":"朝粥から豪快なタラバガニまで。街区マップを走る配達員とダイナミックアイランドで深夜の食欲をやさしく満たします。","platform_pill":"iPhone・iPad 配信中"},"zh-Hant":{"name":"外賣呢 · Takeout Odyssey","short_name":"外賣呢","genre":"會呼吸的虛擬外送味覺劇場","tagline":"點一份永遠不會真的送達的外送：50 間原創小館、650 道精繪餐點、晝夜天光 Lo-Fi 電台與燙金紀念收據，零熱量零真花費大大解饞。","scene_caption":"從平價暖胃熱粥到極地帝王蟹全席，真實街區外送員路線與動態島倒數，全站零廣告純粹療癒。","platform_pill":"iOS 現已免費上架"}}},{"slug":"worthii-legal","order":3,"kind":"app","status":"live","official_site_url":"https://moyuziya.github.io/worthii-legal/","press_kit_url":"https://moyuziya.github.io/worthii-legal/press/","accent":"#225c4b","media":{"icon":"assets/worthii-legal-icon.webp","banner_primary":"assets/worthii-legal-banner.webp","banner_secondary":"assets/worthii-legal-scene.webp"},"channels":{"ios":{"status":"live","app_id":"6758259130","cn_app_id":"6759552701","global_url":"https://apps.apple.com/app/apple-store/id6758259130?pt=128446670&ct=worthii_us_site_xpromo&mt=8","cn_url":"https://apps.apple.com/cn/app/apple-store/id6759552701?pt=128446670&ct=worthii_cn_site_xpromo&mt=8","note":{"zh-Hans":"iPhone & iPad 双区上架，本地优先零广告","en":"Live on iPhone & iPad · Local-first & zero ads","ko":"iPhone · iPad 출시 완료 · 광고 제로","ja":"iPhone・iPad 配信中・広告ゼロ","zh-Hant":"iPhone & iPad 正式上架 · 本地優先零廣告"}},"macos":{"status":"planned","note":{"zh-Hans":"macOS 桌面端规划中，上线后同步开放下载。","en":"Native macOS companion is planned for a future release.","ko":"macOS 데스크톱 버전이 로드맵에 예정되어 있습니다.","ja":"ネイティブ macOS 版は今後のリリースに向けて計画中です。","zh-Hant":"macOS 桌面端規劃中，上線後同步開放下載。"}}},"locales":{"zh-Hans":{"name":"值得么 · Worthii","short_name":"值得么","genre":"工时换算与京都水彩冷静舱","tagline":"下单前 3 秒把商品标价倒进液态流沙沙漏，换算成真实打工小时；把冲动封进结霜玻璃冷静舱，让 14 只京都水彩萌宠替你守住时间。","scene_caption":"每忍住一次冲动都凝结为切面时光宝石与 42 枚白瓷金缮勋章，搭配 6 辑工坊黑胶声景，零追踪免费 iCloud 同步。","platform_pill":"iOS 国际版 / 大陆版现已上架"},"en":{"name":"Worthii","short_name":"Worthii","genre":"Work-Hours & Anti-Impulse Companion","tagline":"Drop any price tag into a liquid-sand hourglass to see how many real hours of your life it costs, then park cravings inside a frosted Cooling Pod with 14 Kyoto-watercolor companions.","scene_caption":"Turn resisted buys into faceted Time Keepsakes and 42 porcelain kintsugi medals alongside 6 studio vinyl soundscapes—zero ads, private iCloud sync.","platform_pill":"Live on iPhone & iPad"},"ko":{"name":"Worthii · 워디","short_name":"Worthii","genre":"근무시간 환산 & 충동구매 쿨다운","tagline":"결제 전 3초 만에 상품 가격을 나의 실제 근무시간으로 환산해 주는 앱. 흔들리는 충동은 서리 유리 쿨다운 캡슐에 맡기고 14종 교토 수채화 펫과 지켜보세요.","scene_caption":"참아낸 순간마다 타임 젬과 42종 백자 금수 메달이 쌓이고, 6종의 바이닐 사운드스케이프가 마음을 차분히 지켜줘요.","platform_pill":"iPhone · iPad 출시 완료"},"ja":{"name":"Worthii · 時間コストと冷静カプセル","short_name":"Worthii","genre":"時間コスト換算＆衝動買いクールダウン","tagline":"ポチる前に3秒で価格を自分の労働時間へ換算。迷った買い物は霜ガラスの冷静カプセルへ預け、14匹の京都水彩ペットと静かに見守ります。","scene_caption":"思いとどまるたびに宝石と42種の白磁金継ぎメダルが結晶化。6枚のアトリエレコード音源とともに、広告ゼロ・ローカル優先で寄り添います。","platform_pill":"iPhone・iPad 配信中"},"zh-Hant":{"name":"值得麼 · Worthii","short_name":"值得麼","genre":"工時換算與京都水彩冷靜艙","tagline":"結帳前 3 秒把標價倒進液態流沙沙漏，換算成真實上班工時；把一時衝動封進霧面玻璃冷靜艙，讓 14 隻京都水彩萌寵陪你守住時間。","scene_caption":"每次忍住衝動都凝結成切面時光寶石與 42 枚白瓷金繕勳章，搭配 6 輯工坊黑膠聲景，零追蹤並享免費 iCloud 同步。","platform_pill":"iPhone & iPad 現正上架"}}},{"slug":"pickpocket-papa","order":4,"kind":"game","status":"pre_launch","official_site_url":"https://moyuziya.github.io/pickpocket-papa/","press_kit_url":"https://moyuziya.github.io/pickpocket-papa/press/","accent":"#8f5fd3","media":{"icon":"assets/pickpocket-papa-icon.webp","banner_primary":"assets/pickpocket-papa-banner.webp","banner_secondary":"assets/pickpocket-papa-scene.webp"},"channels":{"ios":{"status":"planned","note":{"zh-Hans":"iOS 版上架筹备中（第 1 幕免费体验，单次买断解锁完整五幕），上线当日立刻亮起直达链接。","en":"iOS edition (Act I free, one-time unlock for all 5 Acts) is in final launch prep.","ko":"iOS 버전(1막 무료, 1회 구매로 5막 전체 해금) 출시 준비 중입니다.","ja":"iOS 版（第一幕無料・買い切りで全五幕解放）は配信準備中です。","zh-Hant":"iOS 版上架籌備中（第 1 幕免費體驗，單次買斷解鎖完整五幕），上線當日即刻直連。"}},"steam":{"status":"planned","note":{"zh-Hans":"Steam 免费试玩 Demo 与完整版筹备中，商店页开放后即刻亮起直达。","en":"Steam Free Demo & full PC edition are finalizing storefront prep.","ko":"Steam 무료 데모 및 PC 정식판 스토어 페이지를 준비 중입니다.","ja":"Steam 無料体験版＆PC 版ストアページを準備中です。","zh-Hant":"Steam 免費試玩版與完整版籌備中，商店頁開放後即刻亮起直連。"}}},"locales":{"zh-Hans":{"name":"《扒手奶爸》Pickpocket Papa","short_name":"扒手奶爸","genre":"手绘哥特童话喜剧潜行 × 孤儿院养成","tagline":"零暴力、零打斗！退休老裁缝巴顿白天带一院子萌「紫蛋」重建十二翼四季孤儿院，夜里伸出橡胶长臂、撞翻香槟塔智取黑鸦帮十二座盛会。","scene_caption":"手绘铜版墨线绘本美术、贪心二摸节奏 QTE、10 件喜剧道具与 195 条原创管弦原声，温暖又上头。","platform_pill":"iOS / Steam 上架筹备中"},"en":{"name":"Pickpocket Papa","short_name":"Pickpocket Papa","genre":"Hand-Inked Gothic Comedy Stealth × Orphanage Sim","tagline":"Zero brawls, 100% sleight-of-hand heart! Raise dozens of chubby purple Purbies in a 12-wing orphanage by day, then stretch your rubber arm across 12 mobster galas by night.","scene_caption":"Hand-inked storybook art, Double-Dip rhythm QTEs, champagne-tower domino chases, and 195 dynamic acoustic tracks.","platform_pill":"iOS & Steam Coming Soon"},"ko":{"name":"소매치기 아빠 · Pickpocket Papa","short_name":"소매치기 아빠","genre":"손그림 고딕 코미디 잠입 × 고아원 경영","tagline":"폭력 제로, 유쾌함 100%! 낮엔 보라알 대가족과 12개 건물 사계절 고아원을 가꾸고, 밤엔 고무 팔과 샴페인 탑 도미노로 흑까마귀 조직 12개 연회를 털어보세요.","scene_caption":"동판화 스타일 손그림 아트, 욕심 두 번 털기 리듬 QTE, 10종 코미디 도구와 195트랙 오리지널 오케스트라.","platform_pill":"iOS · Steam 출시 준비 중"},"ja":{"name":"スリ師パパ · Pickpocket Papa","short_name":"スリ師パパ","genre":"手描きゴシック喜劇ステルス × 孤児院経営","tagline":"暴力ゼロ、笑いと温かさ100％！昼は丸っこい「パービー」大家族と四季折々の12施設を育て、夜は伸びるゴム腕とシャンパン塔ドミノで黒鴉組12会場を出し抜こう。","scene_caption":"銅版画タッチの絵本アート、二段抜きリズムQTE、10種の仕掛け道具と195曲のオリジナル管弦楽サウンド。","platform_pill":"iOS・Steam 配信準備中"},"zh-Hant":{"name":"《扒手奶爸》Pickpocket Papa","short_name":"扒手奶爸","genre":"手繪哥德童話喜劇潛行 × 孤兒院養成","tagline":"零暴力、零打鬥！退休老裁縫巴頓白天帶一院子萌「紫蛋」重建十二翼四季孤兒院，夜裡伸出橡膠長臂、撞翻香檳塔智取黑鴉幫十二座盛會。","scene_caption":"手繪銅版墨線繪本美術、貪心二摸節拍 QTE、10 件喜劇道具與 195 條原創管弦原聲，暖心又過癮。","platform_pill":"iOS / Steam 上架籌備中"}}}]};

  var UI = {
    "zh-Hans": {
      eyebrow: "墨羽AI工作室 · YU MO AI LAB",
      title: "探索同一座工坊的更多作品",
      sub: "每一款作品独立打磨、各具世界观；新作品上线后全站自动同步登场。",
      viewing: "当前浏览",
      countBadge: "{n} 款工作室作品 · 动态同步",
      pause: "暂停流动",
      play: "恢复流动",
      gridView: "展开全部",
      marqueeView: "双层走马灯",
      officialSite: "访问官网",
      appStore: "App Store",
      pressKit: "媒体包",
      plannedBtn: "上架筹备中",
      currentlyHere: "当前作品",
      steamLive: "Steam"
    },
    "en": {
      eyebrow: "YU MO AI LAB · 墨羽AI工作室",
      title: "More Handcrafted Worlds from Our Studio",
      sub: "Every app and game is built from scratch with its own craft—newly launched works appear here automatically.",
      viewing: "Viewing",
      countBadge: "{n} Studio Works · Live Sync",
      pause: "Pause",
      play: "Play",
      gridView: "View All",
      marqueeView: "Marquee",
      officialSite: "Official Site",
      appStore: "App Store",
      pressKit: "Press Kit",
      plannedBtn: "Coming Soon",
      currentlyHere: "Currently Viewing",
      steamLive: "Steam"
    },
    "ko": {
      eyebrow: "YU MO AI LAB · 모우 AI 스튜디오",
      title: "같은 공방에서 빚어낸 또 다른 작품들",
      sub: "각기 다른 세계관과 손맛을 담은 독립 작품 라인업입니다. 새 작품이 공개되면 자동으로 함께 소개돼요.",
      viewing: "현재 작품",
      countBadge: "총 {n}개 작품 · 실시간 동기화",
      pause: "일시정지",
      play: "재생",
      gridView: "전체 보기",
      marqueeView: "마키 보기",
      officialSite: "공식 사이트",
      appStore: "App Store",
      pressKit: "프레스킷",
      plannedBtn: "출시 준비 중",
      currentlyHere: "현재 보는 중",
      steamLive: "Steam"
    },
    "ja": {
      eyebrow: "YU MO AI LAB · 墨羽AIスタジオ",
      title: "同じアトリエから生まれた、もうひとつの世界",
      sub: "それぞれ独立した世界観と手触りで仕上げた作品群。新作の公式サイト公開と同時に自動で追加されます。",
      viewing: "閲覧中",
      countBadge: "全{n}作品 · 自動同期",
      pause: "一時停止",
      play: "再生",
      gridView: "一覧表示",
      marqueeView: "マーキー表示",
      officialSite: "公式サイト",
      appStore: "App Store",
      pressKit: "プレスキット",
      plannedBtn: "配信準備中",
      currentlyHere: "現在表示中",
      steamLive: "Steam"
    },
    "zh-Hant": {
      eyebrow: "墨羽AI工作室 · YU MO AI LAB",
      title: "探索同一座工坊的更多作品",
      sub: "每款作品皆獨立手工打磨、各有世界觀；新作官網上線後全站自動同步登場。",
      viewing: "目前瀏覽",
      countBadge: "{n} 款工作室作品 · 動態同步",
      pause: "暫停捲動",
      play: "恢復捲動",
      gridView: "展開全部",
      marqueeView: "雙層走馬燈",
      officialSite: "造訪官網",
      appStore: "App Store",
      pressKit: "媒體包",
      plannedBtn: "上架籌備中",
      currentlyHere: "目前作品",
      steamLive: "Steam"
    }
  };

  function normalizeLang(raw) {
    if (!raw) return null;
    var s = String(raw).trim().toLowerCase().replace(/_/g, "-");
    if (!s) return null;
    if (s === "hant" || s === "tw" || s === "hk" || s === "mo") return "zh-Hant";
    if (s === "hans" || s === "cn" || s === "sg") return "zh-Hans";
    if (s === "jp") return "ja";
    if (s === "kr") return "ko";
    if (s === "zh" || s.indexOf("zh-") === 0) {
      var parts = s.split("-");
      if (parts.indexOf("hant") !== -1 || parts.indexOf("tw") !== -1 || parts.indexOf("hk") !== -1 || parts.indexOf("mo") !== -1) {
        return "zh-Hant";
      }
      return "zh-Hans";
    }
    if (s === "ko" || s.indexOf("ko-") === 0) return "ko";
    if (s === "ja" || s.indexOf("ja-") === 0) return "ja";
    if (s === "en" || s.indexOf("en-") === 0) return "en";
    return null;
  }

  function resolveHostLang() {
    var docLang = normalizeLang(document.documentElement.getAttribute("lang"));
    if (docLang) return docLang;
    try {
      var q = normalizeLang(new URLSearchParams(window.location.search).get("lang"));
      if (q) return q;
    } catch (_) {}
    try {
      var list = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language];
      for (var i = 0; i < list.length; i++) {
        var hit = normalizeLang(list[i]);
        if (hit) return hit;
      }
    } catch (_) {}
    return "en";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveMediaUrl(rel, base) {
    if (!rel) return "";
    if (/^https?:\/\//i.test(rel)) return rel;
    return base.replace(/\/+$/, "") + "/" + rel.replace(/^\/+/, "");
  }

  function injectStyles() {
    if (document.getElementById("sp-widget-styles")) return;
    var css = [
      ".sp-root{--sp-bg:rgba(24,16,11,.78);--sp-card:#1c130e;--sp-card-alt:#221711;--sp-border:rgba(217,168,78,.28);--sp-border-strong:rgba(246,213,127,.52);--sp-ink:#f8eed8;--sp-muted:#c4b191;--sp-accent:#d9a84e;--sp-cta-bg:#a93226;--sp-cta-ink:#fff8ec;--sp-ghost-bg:rgba(255,244,221,.06);--sp-ghost-ink:#f5e7ca;--sp-planned-bg:rgba(255,255,255,.04);--sp-planned-ink:#9d8e77;--sp-shadow:0 16px 38px rgba(0,0,0,.38);--sp-pop-bg:#140e0a;--sp-pop-ink:#f8eed8;--sp-radius:18px;--sp-max-width:1212px;--sp-pad-x:16px;position:relative;width:100%;overflow-x:clip;padding:12px 0 8px;box-sizing:border-box;font-family:inherit;color:var(--sp-ink);}",
      ".sp-root *,.sp-root *::before,.sp-root *::after{box-sizing:border-box;}",
      ".sp-root[data-theme='gothic-brass']{--sp-max-width:1240px;--sp-pad-x:0px;--sp-card:#1f140f;--sp-card-alt:#271a13;--sp-border:rgba(217,168,78,.32);--sp-accent:#f6d57f;--sp-cta-bg:#c93b37;--sp-cta-ink:#fff7e8;--sp-pop-bg:#130c09;}",
      ".sp-root[data-theme='yumo-atelier']{--sp-max-width:1240px;--sp-pad-x:24px;--sp-bg:transparent;--sp-card:rgba(8,24,32,.88);--sp-card-alt:rgba(11,32,42,.92);--sp-border:rgba(230,193,120,.28);--sp-border-strong:rgba(247,227,180,.62);--sp-ink:#f7f1e5;--sp-muted:#b5c5c4;--sp-accent:#e6c178;--sp-cta-bg:linear-gradient(135deg,#f3d799,#c99640);--sp-cta-ink:#051117;--sp-ghost-bg:rgba(23,157,166,.12);--sp-ghost-ink:#f7f1e5;--sp-planned-bg:rgba(255,255,255,.04);--sp-planned-ink:#9bb0b0;--sp-shadow:0 18px 46px rgba(0,0,0,.48);--sp-pop-bg:#051218;--sp-pop-ink:#f7f1e5;}",
      ".sp-root[data-theme='kyoto-ceramic']{--sp-max-width:1220px;--sp-pad-x:20px;--sp-bg:transparent;--sp-card:#fffdf8;--sp-card-alt:#f7f1e5;--sp-border:rgba(34,92,75,.16);--sp-border-strong:rgba(181,142,74,.45);--sp-ink:#1f2a24;--sp-muted:#5c665f;--sp-accent:#9a7635;--sp-cta-bg:#215a4a;--sp-cta-ink:#fffdf8;--sp-ghost-bg:rgba(33,90,74,.06);--sp-ghost-ink:#1f2a24;--sp-planned-bg:rgba(31,42,36,.04);--sp-planned-ink:#6b756f;--sp-shadow:0 14px 34px rgba(31,42,36,.09);--sp-pop-bg:#1b241f;--sp-pop-ink:#f7f2e8;}",
      ".sp-root[data-theme='circadian']{--sp-max-width:1280px;--sp-pad-x:20px;--sp-bg:transparent;--sp-card:#fffbf5;--sp-card-alt:#fff5e8;--sp-border:rgba(120,66,34,.15);--sp-border-strong:rgba(232,93,42,.38);--sp-ink:#241812;--sp-muted:#6d5547;--sp-accent:#d14c1e;--sp-cta-bg:#231712;--sp-cta-ink:#fffaf2;--sp-ghost-bg:rgba(35,23,18,.06);--sp-ghost-ink:#241812;--sp-planned-bg:rgba(36,24,18,.04);--sp-planned-ink:#7a6558;--sp-shadow:0 14px 34px rgba(68,36,16,.10);--sp-pop-bg:#1c1310;--sp-pop-ink:#fff7ee;}",
      "html[data-mood='midnight'] .sp-root[data-theme='circadian']{--sp-card:#161b2a;--sp-card-alt:#1d2438;--sp-border:rgba(246,193,119,.22);--sp-border-strong:rgba(246,193,119,.45);--sp-ink:#f4efe6;--sp-muted:#b7bece;--sp-accent:#f5b762;--sp-cta-bg:#f5b762;--sp-cta-ink:#141824;--sp-ghost-bg:rgba(255,255,255,.07);--sp-ghost-ink:#f4efe6;--sp-planned-bg:rgba(255,255,255,.05);--sp-planned-ink:#9ba3b7;--sp-shadow:0 18px 40px rgba(0,0,0,.44);--sp-pop-bg:#0d111b;--sp-pop-ink:#f4efe6;}",
      "html[data-mood='dusk'] .sp-root[data-theme='circadian']{--sp-card:#fff7ee;--sp-card-alt:#fdebd8;--sp-border:rgba(176,78,34,.18);--sp-accent:#c74a1f;}",
      ".sp-inner{width:100%;max-width:var(--sp-max-width,1240px);margin:0 auto;padding:0 var(--sp-pad-x,20px);}",
      ".sp-root[data-theme='gothic-brass'] .sp-inner{width:min(1240px,94vw);padding:0;}",
      ".sp-header{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px;}",
      ".sp-eyebrow{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--sp-accent);}",
      ".sp-title{margin:0;font-size:clamp(22px,2.8vw,34px);line-height:1.2;font-weight:800;color:var(--sp-ink);letter-spacing:-.015em;}",
      ".sp-sub{margin:8px 0 0;max-width:640px;font-size:14.5px;line-height:1.58;color:var(--sp-muted);}",
      ".sp-meta-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px;}",
      ".sp-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--sp-border);background:var(--sp-ghost-bg);color:var(--sp-ink);}",
      ".sp-chip-dot{width:7px;height:7px;border-radius:50%;background:var(--sp-accent);display:inline-block;}",
      ".sp-controls{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".sp-ctrl-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid var(--sp-border);background:var(--sp-card);color:var(--sp-ink);font-size:13px;font-weight:700;cursor:pointer;transition:border-color .18s ease,transform .18s ease,background .18s ease;}",
      ".sp-ctrl-btn:hover,.sp-ctrl-btn:focus-visible{border-color:var(--sp-border-strong);transform:translateY(-1px);outline:none;}",
      ".sp-ctrl-btn[aria-pressed='true']{background:var(--sp-cta-bg);color:var(--sp-cta-ink);border-color:transparent;}",
      ".sp-stage{display:flex;flex-direction:column;gap:14px;position:relative;overflow:hidden;border-radius:var(--sp-radius);padding:2px 0 6px;}",
      ".sp-row-wrap{position:relative;width:100%;overflow:hidden;padding:5px 0;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 5.5%,#000 94.5%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,#000 5.5%,#000 94.5%,transparent 100%);}",
      ".sp-track{display:flex;width:max-content;gap:16px;will-change:transform;animation:sp-scroll-left var(--sp-dur,44s) linear infinite;}",
      ".sp-row-wrap.sp-reverse .sp-track{animation-name:sp-scroll-right;}",
      ".sp-row-wrap:hover .sp-track,.sp-row-wrap:focus-within .sp-track,.sp-root.sp-paused .sp-track{animation-play-state:paused;}",
      "@keyframes sp-scroll-left{0%{transform:translate3d(0,0,0);}100%{transform:translate3d(-50%,0,0);}}",
      "@keyframes sp-scroll-right{0%{transform:translate3d(-50%,0,0);}100%{transform:translate3d(0,0,0);}}",
      ".sp-card{flex:0 0 364px;width:364px;display:flex;flex-direction:column;border-radius:var(--sp-radius);border:1px solid var(--sp-border);background:var(--sp-card);box-shadow:var(--sp-shadow);overflow:visible;position:relative;transition:transform .22s ease,border-color .22s ease;}",
      ".sp-card:hover{transform:translateY(-3px);border-color:var(--sp-border-strong);}",
      ".sp-card.sp-card-spotlight{flex:0 0 388px;width:388px;background:var(--sp-card-alt);}",
      ".sp-media{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:calc(var(--sp-radius) - 1px) calc(var(--sp-radius) - 1px) 0 0;background:rgba(0,0,0,.18);}",
      ".sp-card.sp-card-spotlight .sp-media{aspect-ratio:16/8.4;}",
      ".sp-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .45s ease;}",
      ".sp-card:hover .sp-media img{transform:scale(1.035);}",
      ".sp-media-pill{position:absolute;top:10px;right:10px;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(15,12,10,.76);color:#fff7e6;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.16);}",
      ".sp-media-pill.sp-here{background:var(--sp-cta-bg);color:var(--sp-cta-ink);border-color:transparent;}",
      ".sp-body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px;flex:1;}",
      ".sp-head{display:flex;align-items:center;gap:11px;margin-top:-26px;position:relative;z-index:2;}",
      ".sp-icon{width:48px;height:48px;border-radius:12px;object-fit:cover;border:2px solid var(--sp-card);box-shadow:0 6px 16px rgba(0,0,0,.32);background:var(--sp-card);flex-shrink:0;}",
      ".sp-head-text{min-width:0;padding-top:16px;}",
      ".sp-genre{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--sp-accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".sp-name{margin:1px 0 0;font-size:16px;font-weight:800;line-height:1.25;color:var(--sp-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".sp-desc{margin:0;font-size:13.2px;line-height:1.54;color:var(--sp-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:40px;}",
      ".sp-actions{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:4px;}",
      ".sp-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:7px 11px;border-radius:10px;font-size:12.8px;font-weight:700;text-decoration:none !important;border:1px solid var(--sp-border);cursor:pointer;transition:transform .16s ease,opacity .16s ease,border-color .16s ease;white-space:nowrap;}",
      ".sp-btn:hover{transform:translateY(-1px);}",
      ".sp-btn-primary{background:var(--sp-cta-bg);color:var(--sp-cta-ink) !important;border-color:transparent;}",
      ".sp-eyebrow-link{color:inherit;text-decoration:none;transition:opacity .18s ease;}",
      ".sp-eyebrow-link:hover{opacity:.82;text-decoration:underline;text-underline-offset:3px;}",
      ".sp-btn-ghost{background:var(--sp-ghost-bg);color:var(--sp-ghost-ink) !important;}",
      ".sp-planned-wrap{position:relative;flex:1;display:flex;}",
      ".sp-btn-planned{width:100%;background:var(--sp-planned-bg);color:var(--sp-planned-ink) !important;border:1px dashed var(--sp-border);opacity:.88;}",
      ".sp-pop{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%) translateY(4px);width:236px;max-width:calc(100vw - 44px);padding:10px 12px;border-radius:12px;background:var(--sp-pop-bg);color:var(--sp-pop-ink);border:1px solid var(--sp-border-strong);box-shadow:0 14px 32px rgba(0,0,0,.45);font-size:12px;line-height:1.5;opacity:0;pointer-events:none;transition:opacity .16s ease,transform .16s ease;z-index:40;text-align:left;white-space:normal;}",
      ".sp-planned-wrap:hover .sp-pop,.sp-planned-wrap:focus-within .sp-pop,.sp-planned-wrap.sp-pop-open .sp-pop{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0);}",
      ".sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(278px,1fr));gap:18px;margin-top:4px;}",
      ".sp-grid .sp-card{width:100%;flex:none;}",
      ".sp-grid .sp-desc{-webkit-line-clamp:3;min-height:60px;}",
      "@media (prefers-reduced-motion: reduce){.sp-track{animation:none !important;}.sp-row-wrap{overflow-x:auto;-webkit-mask-image:none;mask-image:none;scroll-snap-type:x proximity;}.sp-card{scroll-snap-align:start;}}",
      "@media (max-width: 720px){.sp-inner,.sp-root[data-theme='gothic-brass'] .sp-inner{width:100%;padding:0 14px;}.sp-header{margin-bottom:14px;}.sp-row-wrap{-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 3.5%,#000 96.5%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,#000 3.5%,#000 96.5%,transparent 100%);}.sp-card,.sp-card.sp-card-spotlight{flex:0 0 288px;width:288px;}.sp-btn{min-height:42px;font-size:12.5px;}.sp-ctrl-btn{min-height:42px;padding:8px 12px;font-size:12.5px;}}"
    ].join("");
    var st = document.createElement("style");
    st.id = "sp-widget-styles";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function pickLocaleObj(map, lang) {
    if (!map) return {};
    return map[lang] || map["en"] || map["zh-Hans"] || {};
  }

  function pickLocaleText(map, lang) {
    if (!map) return "";
    return map[lang] || map["en"] || map["zh-Hans"] || "";
  }

  function getStoreCta(work, lang, ui) {
    var ios = work.channels && work.channels.ios;
    var steam = work.channels && work.channels.steam;
    if (ios && ios.status === "live") {
      var href = (lang === "zh-Hans" && ios.cn_url) ? ios.cn_url : ios.global_url;
      return { kind: "live", label: ui.appStore, href: href };
    }
    if (steam && steam.status === "live" && steam.url) {
      return { kind: "live", label: ui.steamLive, href: steam.url };
    }
    var note = (ios && ios.note && pickLocaleText(ios.note, lang)) ||
               (steam && steam.note && pickLocaleText(steam.note, lang)) ||
               ui.plannedBtn;
    return { kind: "planned", label: ui.plannedBtn, note: note };
  }

  function renderCard(work, lang, ui, mediaBase, variant, isCurrent) {
    var loc = pickLocaleObj(work.locales, lang);
    var isSpot = variant === "spotlight";
    var imgRel = isSpot ? (work.media.banner_secondary || work.media.banner_primary) : work.media.banner_primary;
    var imgUrl = resolveMediaUrl(imgRel, mediaBase);
    var iconUrl = resolveMediaUrl(work.media.icon, mediaBase);
    var desc = isSpot ? (loc.scene_caption || loc.tagline) : loc.tagline;
    var pillText = isCurrent ? ui.currentlyHere : (loc.platform_pill || "");
    var pillCls = isCurrent ? "sp-media-pill sp-here" : "sp-media-pill";
    var store = getStoreCta(work, lang, ui);

    var primaryBtn = isCurrent
      ? '<a class="sp-btn sp-btn-ghost" href="' + esc(work.press_kit_url) + '">' + esc(ui.pressKit) + '</a>'
      : '<a class="sp-btn sp-btn-primary" href="' + esc(work.official_site_url) + '" target="_blank" rel="noopener noreferrer">' + esc(ui.officialSite) + '</a>';

    var secondaryBtn = "";
    if (store.kind === "live") {
      secondaryBtn = '<a class="sp-btn sp-btn-ghost" href="' + esc(store.href) + '" target="_blank" rel="noopener noreferrer">' + esc(store.label) + '</a>';
    } else {
      secondaryBtn = '<span class="sp-planned-wrap">' +
        '<button type="button" class="sp-btn sp-btn-planned" aria-disabled="true" data-sp-planned>' + esc(store.label) + '</button>' +
        '<span class="sp-pop" role="tooltip">' + esc(store.note) + '</span>' +
      '</span>';
    }

    return '<article class="sp-card' + (isSpot ? ' sp-card-spotlight' : '') + '" data-slug="' + esc(work.slug) + '">' +
      '<div class="sp-media">' +
        '<img src="' + esc(imgUrl) + '" alt="' + esc(loc.name) + '" loading="lazy" decoding="async" width="720" height="405" />' +
        (pillText ? '<span class="' + pillCls + '">' + esc(pillText) + '</span>' : '') +
      '</div>' +
      '<div class="sp-body">' +
        '<div class="sp-head">' +
          '<img class="sp-icon" src="' + esc(iconUrl) + '" alt="' + esc(loc.short_name) + ' icon" loading="lazy" decoding="async" width="96" height="96" />' +
          '<div class="sp-head-text">' +
            '<span class="sp-genre">' + esc(loc.genre) + '</span>' +
            '<h3 class="sp-name">' + esc(loc.name) + '</h3>' +
          '</div>' +
        '</div>' +
        '<p class="sp-desc">' + esc(desc) + '</p>' +
        '<div class="sp-actions">' + primaryBtn + secondaryBtn + '</div>' +
      '</div>' +
    '</article>';
  }

  function buildRowItems(siblings, rowIndex) {
    if (!siblings.length) return [];
    if (siblings.length >= 6) {
      return siblings.filter(function (_, idx) { return idx % 2 === rowIndex; });
    }
    if (rowIndex === 0) return siblings.slice();
    var shift = Math.max(1, Math.ceil(siblings.length / 2));
    return siblings.slice(shift).concat(siblings.slice(0, shift));
  }

  function buildLoopedHalf(items) {
    if (!items.length) return [];
    var out = [];
    while (out.length < 6) {
      for (var i = 0; i < items.length; i++) out.push(items[i]);
    }
    return out;
  }

  function mountContainer(el, state) {
    var slug = (el.getAttribute("data-current-slug") || "").trim();
    var theme = (el.getAttribute("data-theme") || "dark-brass").trim();
    var lang = resolveHostLang();
    var ui = UI[lang] || UI["en"];
    var works = (state.data && state.data.works) || [];
    var mediaBase = state.mediaBase || HUB_BASE;

    var currentWork = null;
    var siblings = [];
    for (var i = 0; i < works.length; i++) {
      if (slug && works[i].slug === slug) currentWork = works[i];
      else siblings.push(works[i]);
    }
    if (!siblings.length) siblings = works.slice();

    var row1Base = buildRowItems(siblings, 0);
    var row2Base = buildRowItems(siblings, 1);
    var row1Half = buildLoopedHalf(row1Base);
    var row2Half = buildLoopedHalf(row2Base);
    var useSpotlightRow2 = siblings.length < 6;

    var row1Html = row1Half.concat(row1Half).map(function (w) {
      return renderCard(w, lang, ui, mediaBase, "primary", false);
    }).join("");
    var row2Html = row2Half.concat(row2Half).map(function (w) {
      return renderCard(w, lang, ui, mediaBase, useSpotlightRow2 ? "spotlight" : "primary", false);
    }).join("");

    var gridHtml = works.map(function (w) {
      return renderCard(w, lang, ui, mediaBase, "primary", slug && w.slug === slug);
    }).join("");

    var currentLoc = currentWork ? pickLocaleObj(currentWork.locales, lang) : null;
    var countText = ui.countBadge.replace("{n}", String(works.length));
    var compact = el.getAttribute("data-compact-header") === "true";
    var eyebrowHtml = slug
      ? '<p class="sp-eyebrow"><a class="sp-eyebrow-link" href="' + esc(HUB_BASE + '/') + '" target="_blank" rel="noopener noreferrer">' + esc(ui.eyebrow) + ' &#8599;</a></p>'
      : '<p class="sp-eyebrow">' + esc(ui.eyebrow) + '</p>';

    el.innerHTML =
      '<div class="sp-root' + (state.paused ? ' sp-paused' : '') + '" data-theme="' + esc(theme) + '">' +
        '<div class="sp-inner">' +
          '<div class="sp-header">' +
            '<div>' +
              (compact ? '' : eyebrowHtml + '<h2 class="sp-title">' + esc(ui.title) + '</h2><p class="sp-sub">' + esc(ui.sub) + '</p>') +
              '<div class="sp-meta-bar"' + (compact ? ' style="margin-top:0"' : '') + '>' +
                '<span class="sp-chip"><span class="sp-chip-dot"></span>' + esc(countText) + '</span>' +
                (currentLoc ? '<span class="sp-chip">' + esc(ui.viewing) + ': ' + esc(currentLoc.short_name) + '</span>' : '') +
              '</div>' +
            '</div>' +
            '<div class="sp-controls">' +
              '<button type="button" class="sp-ctrl-btn" data-sp-action="toggle-pause" aria-pressed="' + (state.paused ? 'true' : 'false') + '">' +
                esc(state.paused ? ui.play : ui.pause) +
              '</button>' +
              '<button type="button" class="sp-ctrl-btn" data-sp-action="toggle-view" aria-pressed="' + (state.gridMode ? 'true' : 'false') + '">' +
                esc(state.gridMode ? ui.marqueeView : ui.gridView) +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (state.gridMode
          ? '<div class="sp-inner"><div class="sp-grid">' + gridHtml + '</div></div>'
          : '<div class="sp-inner"><div class="sp-stage" role="region" aria-label="' + esc(ui.title) + '">' +
              '<div class="sp-row-wrap" style="--sp-dur:' + Math.max(36, row1Half.length * 7) + 's">' +
                '<div class="sp-track">' + row1Html + '</div>' +
              '</div>' +
              '<div class="sp-row-wrap sp-reverse" style="--sp-dur:' + Math.max(42, row2Half.length * 8) + 's">' +
                '<div class="sp-track">' + row2Html + '</div>' +
              '</div>' +
            '</div></div>') +
      '</div>';

    var pauseBtn = el.querySelector("[data-sp-action='toggle-pause']");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        state.paused = !state.paused;
        mountContainer(el, state);
      });
    }
    var viewBtn = el.querySelector("[data-sp-action='toggle-view']");
    if (viewBtn) {
      viewBtn.addEventListener("click", function () {
        state.gridMode = !state.gridMode;
        mountContainer(el, state);
      });
    }
    el.querySelectorAll("[data-sp-planned]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var wrap = btn.closest(".sp-planned-wrap");
        var wasOpen = wrap && wrap.classList.contains("sp-pop-open");
        el.querySelectorAll(".sp-planned-wrap.sp-pop-open").forEach(function (w) { w.classList.remove("sp-pop-open"); });
        if (wrap && !wasOpen) wrap.classList.add("sp-pop-open");
      });
    });
  }

  function boot() {
    injectStyles();
    var nodes = document.querySelectorAll("[data-studio-portfolio]");
    if (!nodes.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sharedState = {
      data: EMBEDDED_DATA,
      mediaBase: HUB_BASE,
      paused: Boolean(reduced),
      gridMode: false
    };

    var isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    var firstFallback = nodes[0].getAttribute("data-fallback") || "";
    var localBase = firstFallback ? firstFallback.replace(/[^/]+$/, "") : "";
    if (isLocalHost && localBase) {
      sharedState.mediaBase = localBase;
    }

    function renderAll() {
      nodes.forEach(function (el) { mountContainer(el, sharedState); });
    }

    renderAll();

    if (typeof window.fetch === "function" && !isLocalHost) {
      fetch(HUB_BASE + "/portfolio.json", { cache: "no-cache" })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (json) {
          if (json && Array.isArray(json.works) && json.works.length) {
            sharedState.data = json;
            sharedState.mediaBase = (json.hub_base_url || HUB_BASE).replace(/\/+$/, "");
            renderAll();
          }
        })
        .catch(function () {});
    } else if (typeof window.fetch === "function" && firstFallback) {
      fetch(firstFallback)
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (json) {
          if (json && Array.isArray(json.works) && json.works.length) {
            sharedState.data = json;
            renderAll();
          }
        })
        .catch(function () {});
    }

    if (typeof MutationObserver === "function") {
      var lastLang = resolveHostLang();
      var mo = new MutationObserver(function () {
        var nextLang = resolveHostLang();
        if (nextLang !== lastLang) {
          lastLang = nextLang;
          renderAll();
        }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }

    window.addEventListener("studio-portfolio:lang", renderAll);
    document.addEventListener("click", function () {
      document.querySelectorAll(".sp-planned-wrap.sp-pop-open").forEach(function (w) { w.classList.remove("sp-pop-open"); });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        document.querySelectorAll(".sp-planned-wrap.sp-pop-open").forEach(function (w) { w.classList.remove("sp-pop-open"); });
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
