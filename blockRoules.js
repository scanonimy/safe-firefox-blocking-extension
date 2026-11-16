import { Log, GetBiggestPrediction, GetUrlParameters, waitForImage } from "./Utils.js"

const WHITELIST = [
  "gye.org.il",
  "idf.il",
  "home.idf.il"
]

const FILTER_CONFIG = {
  socialNetworks: true,
  video: true,
  shortVideo: true,
  adult: true,
  underwear: true,
  swimwear: true,
  fashionRetailers: false,

  block_domains : true,
  // block_keywords : false,
  block_keywords : true,
  whitelist : true,
}

const BLOCKED_DOMAINS = {

  // ==========================================
  // SOCIAL NETWORKS
  // ==========================================
  socialNetworks: [
    "facebook.com",
    "instagram.com",
    "threads.net",
    "tiktok.com",
    "snapchat.com",
    "x.com",
    "twitter.com",
    "reddit.com",
    "tumblr.com",
    "pinterest.com",
    "linkedin.com",
    "discord.com",
    "discordapp.com",
    "telegram.org",
    "t.me",
    "mastodon.social",
    "bluesky.app",
    "bsky.app",
    "bereal.com",
    "kooapp.com"
  ],


  // ==========================================
  // VIDEO / VIDEO-SHARING
  // ==========================================
  video: [
    "youtube.com",
    "youtu.be",
    "youtube-nocookie.com",
    "vimeo.com",
    "dailymotion.com",
    "twitch.tv",
    "kick.com",
    "rumble.com",
    "odysee.com",
    "bitchute.com",
    "streamable.com",
    "metacafe.com"
  ],


  // ==========================================
  // SHORT-FORM VIDEO
  // ==========================================
  shortVideo: [
    "tiktok.com",
    "likee.video",
    "kwai.com",
    "triller.co",
    "clapperapp.com"
  ],


  // ==========================================
  // ADULT / PORNOGRAPHY
  // ==========================================
  adult: [
    "pornhub.com",
    "xvideos.com",
    "xnxx.com",
    "xhamster.com",
    "redtube.com",
    "youporn.com",
    "tube8.com",
    "spankbang.com",
    "eporner.com",
    "beeg.com",
    "hqporner.com",
    "pornone.com",
    "porn300.com",
    "drtuber.com",
    "tnaflix.com",
    "txxx.com",
    "thumbzilla.com",
    "nuvid.com",
    "rule34.xxx",
    "nhentai.net",
    "hentaihaven.xxx",
    "hanime.tv",
    "fakku.net",

    // Adult subscription platforms
    "onlyfans.com",
    "fansly.com",
    "manyvids.com",

    // Live adult cams
    "chaturbate.com",
    "stripchat.com",
    "livejasmin.com",
    "cam4.com",
    "myfreecams.com",
    "bongacams.com",
    "camsoda.com",
    "jerkmate.com"
  ],


  // ==========================================
  // UNDERWEAR / LINGERIE
  // ==========================================
  underwear: [
    "victoriassecret.com",
    "honeybirdette.com",
    "agentprovocateur.com",
    "laperla.com",
    "intimissimi.com",
    "calvinklein.com",
    "calvinklein.us",
    "skims.com",
    "thirdlove.com",
    "adoreme.com",
    "parade.com",
    "knix.com",
    "cuup.com",
    "bluebella.com",
    "journelle.com",
    "fleurdu mal.com"
  ],


  // ==========================================
  // SWIMWEAR
  // ==========================================
  swimwear: [
    "swimspot.com",
    "triangl.com",
    "seafolly.com",
    "speedo.com",
    "billabong.com",
    "roxy.com",
    "zinke.com",
    "mikoh.com",
    "maaji.co",
    "andieswim.com",
    "leftonfriday.com",
    "solidandstriped.com"
  ],


  // ==========================================
  // GENERAL FASHION RETAILERS
  //
  // These are intentionally separate because
  // blocking the entire domain may be excessive.
  // ==========================================
  fashionRetailers: [
    "asos.com",
    "zara.com",
    "hm.com",
    "shein.com",
    "fashionnova.com",
    "revolve.com",
    "nordstrom.com",
    "macys.com",
    "nordstromrack.com",
    "urbanoutfitters.com"
  ]
};

const BLOCKED_KEYWORDS = {

  // =========================================================
  // ADULT / PORNOGRAPHY
  // =========================================================
  adult: {

    english: [
      "porn",
      "pornography",
      "xxx",
      "nsfw",
      "nude",
      "nudes",
      "nudity",
      "naked",
      "sex",
      "sexual",
      "explicit",
      "erotic",
      "erotica",
      "hentai",
      "fetish",
      "bdsm",
      "sexcam",
      "camgirl",
      "camming",
      "sexchat",
      "sex-video",
      "sexvideo",
      "adult-video",
      "adultvideo",
      "adult-content",
      "adultcontent",
      "escort"
    ],

    hebrew: [
      "פורנו",
      "פורנוגרפיה",
      "פורנוגרפי",
      "פורנוגרפית",
      "סקס",
      "מין",
      "מיני",
      "תוכן מיני",
      "תוכן מיני מפורש",
      "תוכן למבוגרים",
      "למבוגרים בלבד",
      "ארוטיקה",
      "ארוטי",
      "ארוטית",
      "עירום",
      "עירומה",
      "עירומים",
      "עירומות",
      "עירום מלא",
      "עירום חלקי",
      "ערום",
      "ערומה",
      "ערומים",
      "ערומות",
      "סרטי סקס",
      "סרטון סקס",
      "סרטוני סקס",
      "סרטים למבוגרים",
      "סרטון למבוגרים",
      "סרטונים למבוגרים",
      "אתר למבוגרים",
      "אתרי מבוגרים",
      "תוכן למבוגרים",
      "מצלמות סקס",
      "מצלמת סקס",
      "צ'אט סקס",
      "צאט סקס",
      "מין וירטואלי",
      "פטיש",
      "פטישים",
      "פטישיזם",
      "סאדו",
      "מזוכיזם",
      "סאדו מזוכיזם",
      "זנות",
      "זונה",
      "זונות",
      "ליווי",
      "שירותי ליווי",
      "נערת ליווי"
    ],

    spanish: [
      "porno",
      "pornografía",
      "pornografico",
      "pornográfica",
      "sexo",
      "sexual",
      "desnudo",
      "desnuda",
      "desnudos",
      "desnudas",
      "desnudez",
      "erótico",
      "erótica",
      "erotismo",
      "adultos",
      "contenido adulto",
      "contenido sexual",
      "videos porno",
      "vídeos porno",
      "cámara sexual",
      "sexo en vivo",
      "fetiche",
      "fetichismo"
    ],

    portuguese: [
      "pornô",
      "porno",
      "pornografia",
      "sexo",
      "sexual",
      "nudez",
      "nu",
      "nua",
      "nus",
      "nuas",
      "pelado",
      "pelada",
      "erótico",
      "erótica",
      "adulto",
      "adulta",
      "conteúdo adulto",
      "conteúdo sexual",
      "vídeo pornô",
      "vídeos pornô",
      "sexo ao vivo",
      "fetiche",
      "fetichismo"
    ],

    french: [
      "porno",
      "pornographie",
      "pornographique",
      "sexe",
      "sexuel",
      "sexuelle",
      "nu",
      "nue",
      "nus",
      "nues",
      "nudité",
      "érotique",
      "érotisme",
      "adulte",
      "adultes",
      "contenu adulte",
      "contenu sexuel",
      "vidéo porno",
      "vidéos porno",
      "sexe en direct",
      "fétiche",
      "fétichisme"
    ],

    german: [
      "porno",
      "pornografie",
      "pornografisch",
      "sex",
      "sexuell",
      "nackt",
      "nacktheit",
      "erotisch",
      "erotik",
      "erwachsene",
      "erwachsenen",
      "erwachseneninhalt",
      "inhalte für erwachsene",
      "pornovideo",
      "pornovideos",
      "sexvideo",
      "sexvideos",
      "fetisch",
      "fetischismus"
    ],

    italian: [
      "porno",
      "pornografia",
      "pornografico",
      "pornografica",
      "sesso",
      "sessuale",
      "nudo",
      "nuda",
      "nudi",
      "nude",
      "nudità",
      "erotico",
      "erotica",
      "erotismo",
      "adulto",
      "adulti",
      "contenuti per adulti",
      "contenuto sessuale",
      "video porno",
      "sesso dal vivo",
      "feticismo"
    ],

    russian: [
      "порно",
      "порнография",
      "порнографический",
      "секс",
      "сексуальный",
      "обнаженный",
      "обнаженная",
      "обнаженные",
      "нагота",
      "эротика",
      "эротический",
      "для взрослых",
      "взрослый контент",
      "контент для взрослых",
      "порно видео",
      "порновидео",
      "вебкам",
      "вебкамера",
      "фетиш",
      "фетишизм"
    ],

    ukrainian: [
      "порно",
      "порнографія",
      "порнографічний",
      "секс",
      "сексуальний",
      "оголений",
      "оголена",
      "оголені",
      "оголення",
      "еротика",
      "еротичний",
      "для дорослих",
      "контент для дорослих",
      "відео для дорослих",
      "фетиш"
    ],

    arabic: [
      "إباحية",
      "اباحي",
      "إباحي",
      "جنس",
      "جنسي",
      "محتوى جنسي",
      "محتوى للبالغين",
      "للبالغين",
      "بالغين",
      "عري",
      "عارية",
      "عار",
      "مثير",
      "إثارة",
      "فيديو إباحي",
      "فيديوهات إباحية",
      "كاميرا جنسية",
      "جنس مباشر",
      "فتش",
      "فيتيش"
    ],

    hindi: [
      "पोर्न",
      "पॉर्न",
      "अश्लील",
      "अश्लीलता",
      "सेक्स",
      "यौन",
      "नग्न",
      "नग्नता",
      "कामुक",
      "वयस्क",
      "वयस्क सामग्री",
      "वयस्क कंटेंट",
      "सेक्स वीडियो",
      "पोर्न वीडियो",
      "सेक्स चैट",
      "लाइव सेक्स"
    ],

    bengali: [
      "পর্ন",
      "পর্ণ",
      "অশ্লীল",
      "অশ্লীলতা",
      "যৌন",
      "যৌনতা",
      "নগ্ন",
      "নগ্নতা",
      "প্রাপ্তবয়স্ক",
      "প্রাপ্তবয়স্কদের",
      "প্রাপ্তবয়স্ক বিষয়বস্তু",
      "পর্ন ভিডিও",
      "সেক্স ভিডিও"
    ],

    chinese: [
      "色情",
      "色情片",
      "色情网站",
      "成人",
      "成人内容",
      "成人網站",
      "成人网站",
      "性爱",
      "性行为",
      "裸",
      "裸体",
      "裸體",
      "情色",
      "情色内容",
      "成人视频",
      "色情视频",
      "性爱视频",
      "色情影片",
      "网络色情"
    ],

    japanese: [
      "ポルノ",
      "アダルト",
      "アダルトコンテンツ",
      "成人向け",
      "成人向けコンテンツ",
      "エロ",
      "エロ動画",
      "エロ画像",
      "性的",
      "性行為",
      "裸",
      "裸体",
      "ヌード",
      "わいせつ",
      "猥褻",
      "ポルノ動画",
      "アダルト動画",
      "アダルトサイト"
    ],

    korean: [
      "포르노",
      "야동",
      "야한",
      "성인",
      "성인물",
      "성인 콘텐츠",
      "성인 사이트",
      "음란",
      "음란물",
      "음란사이트",
      "성적",
      "누드",
      "나체",
      "섹스",
      "섹시",
      "에로",
      "에로물",
      "포르노 영상",
      "야동 영상"
    ],

    turkish: [
      "porno",
      "pornografi",
      "pornografik",
      "seks",
      "cinsel",
      "çıplak",
      "çıplaklık",
      "erotik",
      "erotizm",
      "yetişkin",
      "yetişkin içerik",
      "yetişkin sitesi",
      "porno video",
      "seks videosu",
      "fetiş"
    ],

    dutch: [
      "porno",
      "pornografie",
      "seks",
      "seksueel",
      "naakt",
      "naaktheid",
      "erotisch",
      "erotiek",
      "volwassenen",
      "volwassen inhoud",
      "porno video",
      "seksvideo",
      "fetisj"
    ],

    polish: [
      "porno",
      "pornografia",
      "seks",
      "seksualny",
      "nagość",
      "nagi",
      "naga",
      "erotyczny",
      "erotyka",
      "dorośli",
      "treści dla dorosłych",
      "film porno",
      "filmy porno",
      "fetysz"
    ],

    swedish: [
      "porr",
      "pornografi",
      "sex",
      "sexuell",
      "naken",
      "nakenhet",
      "erotisk",
      "erotik",
      "vuxen",
      "vuxeninnehåll",
      "porrfilm",
      "sexfilm",
      "fetisch"
    ],

    norwegian: [
      "porno",
      "pornografi",
      "sex",
      "seksuell",
      "naken",
      "nakenhet",
      "erotisk",
      "erotikk",
      "voksen",
      "vokseninnhold",
      "pornofilm",
      "sexvideo",
      "fetisj"
    ],

    danish: [
      "porno",
      "pornografi",
      "sex",
      "seksuel",
      "nøgen",
      "nøgenhed",
      "erotisk",
      "erotik",
      "voksen",
      "voksenindhold",
      "pornofilm",
      "sexvideo",
      "fetich"
    ],

    finnish: [
      "porno",
      "pornografia",
      "seksi",
      "seksuaalinen",
      "alaston",
      "alastomuus",
      "eroottinen",
      "aikuinen",
      "aikuisviihde",
      "aikuissisältö",
      "pornovideo",
      "seksivideo"
    ],

    greek: [
      "πορνό",
      "πορνογραφία",
      "σεξ",
      "σεξουαλικός",
      "γυμνός",
      "γυμνή",
      "γυμνό",
      "γυμνότητα",
      "ερωτικό",
      "ερωτική",
      "ενήλικες",
      "περιεχόμενο ενηλίκων",
      "πορνογραφικό βίντεο"
    ],

    romanian: [
      "porno",
      "pornografie",
      "sex",
      "sexual",
      "nud",
      "nuditate",
      "erotic",
      "erotică",
      "adulți",
      "conținut pentru adulți",
      "video porno",
      "fetis"
    ],

    czech: [
      "porno",
      "pornografie",
      "sex",
      "sexuální",
      "nahý",
      "nahá",
      "nahota",
      "erotický",
      "erotika",
      "dospělí",
      "obsah pro dospělé",
      "porno video"
    ],

    hungarian: [
      "pornó",
      "pornográfia",
      "szex",
      "szexuális",
      "meztelen",
      "meztelenség",
      "erotikus",
      "erotika",
      "felnőtt",
      "felnőtt tartalom",
      "pornóvideó",
      "szexvideó"
    ],

    indonesian: [
      "porno",
      "pornografi",
      "seks",
      "seksual",
      "telanjang",
      "ketelanjangan",
      "erotis",
      "dewasa",
      "konten dewasa",
      "video porno",
      "video seks"
    ],

    vietnamese: [
      "khiêu dâm",
      "phim sex",
      "phim khiêu dâm",
      "sex",
      "tình dục",
      "khỏa thân",
      "nude",
      "người lớn",
      "nội dung người lớn",
      "video sex",
      "video người lớn"
    ],

    thai: [
      "โป๊",
      "หนังโป๊",
      "สื่อลามก",
      "ลามก",
      "เซ็กซ์",
      "เพศ",
      "เปลือย",
      "ภาพเปลือย",
      "ผู้ใหญ่",
      "เนื้อหาสำหรับผู้ใหญ่",
      "วิดีโอโป๊"
    ]
  },


  // =========================================================
  // UNDERWEAR / LINGERIE
  // =========================================================
  underwear: {

    english: [
      "underwear",
      "lingerie",
      "bra",
      "bras",
      "bralette",
      "panties",
      "panty",
      "thong",
      "thongs",
      "briefs",
      "boxers",
      "boxer-briefs",
      "bodysuit",
      "corset",
      "bustier",
      "chemise",
      "babydoll",
      "negligee",
      "loungewear"
    ],

    hebrew: [
      "הלבשה תחתונה",
      "תחתונים",
      "תחתון",
      "חזייה",
      "חזיות",
      "גוזייה",
      "גוזיות",
      "חוטיני",
      "תחתוני חוטיני",
      "בוקסר",
      "בוקסרים",
      "בגד גוף",
      "מחוך",
      "מחוכים",
      "הלבשה אינטימית",
      "לבני נשים",
      "לבני נשים תחתונים"
    ],

    spanish: [
      "ropa interior",
      "lencería",
      "sujetador",
      "sujetadores",
      "sostén",
      "bragas",
      "tanga",
      "tangas",
      "calzoncillos",
      "bóxer",
      "corsé",
      "bustier"
    ],

    portuguese: [
      "roupa íntima",
      "roupa interior",
      "lingerie",
      "sutiã",
      "sutiãs",
      "calcinha",
      "calcinhas",
      "fio dental",
      "cueca",
      "cuecas",
      "corpete",
      "espartilho"
    ],

    french: [
      "sous-vêtements",
      "lingerie",
      "soutien-gorge",
      "culotte",
      "string",
      "slip",
      "boxer",
      "corset",
      "guêpière"
    ],

    german: [
      "unterwäsche",
      "dessous",
      "lingerie",
      "bh",
      "büstenhalter",
      "slip",
      "string",
      "tanga",
      "unterhose",
      "boxershorts",
      "korsett"
    ],

    italian: [
      "biancheria intima",
      "intimo",
      "lingerie",
      "reggiseno",
      "reggiseni",
      "mutande",
      "perizoma",
      "slip",
      "boxer",
      "corsetto"
    ],

    russian: [
      "нижнее белье",
      "нижнее бельё",
      "белье",
      "бельё",
      "лифчик",
      "бюстгальтер",
      "трусы",
      "стринги",
      "боксеры",
      "корсет"
    ],

    arabic: [
      "ملابس داخلية",
      "ملابس داخلية نسائية",
      "لانجري",
      "حمالة صدر",
      "حمالات صدر",
      "سروال داخلي",
      "سراويل داخلية",
      "ثونغ",
      "كورسيه"
    ],

    chinese: [
      "内衣",
      "內衣",
      "女性内衣",
      "胸罩",
      "文胸",
      "内裤",
      "內褲",
      "丁字裤",
      "丁字褲",
      "睡衣",
      "紧身衣",
      "緊身衣"
    ],

    japanese: [
      "下着",
      "ランジェリー",
      "ブラジャー",
      "ブラ",
      "パンツ",
      "ショーツ",
      "Tバック",
      "ボディースーツ",
      "コルセット"
    ],

    korean: [
      "속옷",
      "여성 속옷",
      "란제리",
      "브래지어",
      "브라",
      "팬티",
      "티팬티",
      "끈팬티",
      "보정속옷",
      "코르셋"
    ],

    turkish: [
      "iç çamaşırı",
      "içgiyim",
      "lingerie",
      "sütyen",
      "külot",
      "tanga",
      "string",
      "boxer",
      "korse"
    ]
  },


  // =========================================================
  // SWIMWEAR
  // =========================================================
  swimwear: {

    english: [
      "swimwear",
      "swimsuit",
      "swimsuits",
      "bikini",
      "bikinis",
      "bathing suit",
      "bathing suits",
      "one-piece swimsuit",
      "two-piece swimsuit",
      "one-piece",
      "two-piece",
      "swim trunks",
      "swim shorts",
      "board shorts",
      "rash guard"
    ],

    hebrew: [
      "בגדי ים",
      "בגד ים",
      "ביקיני",
      "ביקיני נשים",
      "בגד ים ביקיני",
      "בגדי ים לנשים",
      "בגדי ים לנשים",
      "בגד ים שלם",
      "בגד ים שני חלקים",
      "בגד ים שני חלקים",
      "מכנסי ים",
      "מכנס ים",
      "חליפת ים",
      "חליפת שחייה"
    ],

    spanish: [
      "traje de baño",
      "trajes de baño",
      "bañador",
      "bikini",
      "bikinis",
      "ropa de baño",
      "ropa de playa",
      "traje de baño de una pieza",
      "bañador de dos piezas"
    ],

    portuguese: [
      "maiô",
      "maio",
      "biquíni",
      "biquínis",
      "roupa de banho",
      "roupa de praia",
      "sunga",
      "calção de banho"
    ],

    french: [
      "maillot de bain",
      "maillots de bain",
      "bikini",
      "bikinis",
      "maillot une pièce",
      "deux pièces",
      "short de bain"
    ],

    german: [
      "badeanzug",
      "badeanzüge",
      "bikini",
      "bikinis",
      "badekleidung",
      "badebekleidung",
      "badehose",
      "badeshorts"
    ],

    italian: [
      "costume da bagno",
      "costumi da bagno",
      "bikini",
      "costume intero",
      "due pezzi",
      "costume da mare",
      "pantaloncini da bagno"
    ],

    russian: [
      "купальник",
      "купальники",
      "бикини",
      "купальный костюм",
      "плавки",
      "плавательные шорты",
      "пляжная одежда"
    ],

    arabic: [
      "ملابس سباحة",
      "ملابس السباحة",
      "مايوه",
      "مايوه نسائي",
      "بكيني",
      "بيكيني",
      "بدلة سباحة",
      "ملابس شاطئية"
    ],

    chinese: [
      "泳衣",
      "泳裝",
      "泳装",
      "比基尼",
      "泳裤",
      "泳褲",
      "游泳衣",
      "游泳服",
      "沙滩装",
      "沙灘裝"
    ],

    japanese: [
      "水着",
      "みずぎ",
      "ビキニ",
      "ワンピース水着",
      "競泳水着",
      "海水浴",
      "スイムウェア"
    ],

    korean: [
      "수영복",
      "비키니",
      "여성 수영복",
      "원피스 수영복",
      "비치웨어",
      "래쉬가드",
      "수영 반바지"
    ],

    turkish: [
      "mayo",
      "bikini",
      "bikiniler",
      "mayolar",
      "yüzme kıyafeti",
      "plaj kıyafeti",
      "deniz şortu"
    ]
  }
};

function normalizeText(text) {
  return decodeURIComponent(text)
    .toLowerCase()
    .normalize("NFKC");
}

function getActiveBlockDomains() {
  return Object.entries(BLOCKED_DOMAINS)
    .filter(([category]) => FILTER_CONFIG[category] !== false)
    .flatMap(([category, domains]) =>
      domains.map(domain => ({
        category,
        domain
      }))
    );
}


function getActiveBlockKeywords() {
  return Object.entries(BLOCKED_KEYWORDS)
    .filter(([category]) => FILTER_CONFIG[category] !== false)
    .flatMap(([category, languages]) =>
      Object.entries(languages).flatMap(([language, keywords]) =>
        keywords.map(keyword => ({
          category,
          language,
          keyword
        }))
      )
    );
}

export function IsInWhiteList(hostname) {
  return FILTER_CONFIG.whitelist && WHITELIST.some((text) => hostname === text ||
      hostname.endsWith("." + text))
}

export const ActiveBlockedDomains = getActiveBlockDomains()
export const ActiveBlockedKeywords = getActiveBlockKeywords()

export function IsHostnameBlocked(hostname) {
  const normalizedHostname = hostname.toLowerCase();

  if (IsInWhiteList(normalizedHostname)) {
    console.log(hostname, " is in whitelist, not blocking")
    return { blocked: false };
  }

  const match = ActiveBlockedDomains.find(({ domain }) => {
    const normalizedDomain = domain.toLowerCase();

    return (
      normalizedHostname === normalizedDomain ||
      normalizedHostname.endsWith("." + normalizedDomain)
    );
  });

  if (!match) {
    return { blocked: false };
  }

  return {
    blocked: true,
    category: match.category,
    matchedDomain: match.domain
  };
}

export function DoesHaveBlockedKeyword(text, MinLengthEnabled = true, SmartSearch = false) {
  const normalizedText = normalizeText(text);

  let match;

  let MinBlockedKeywordLength = 3;
  if (!MinLengthEnabled) {
    MinBlockedKeywordLength = 0;
  }

  if (SmartSearch) {
    // Split text into individual words
    const words = normalizedText.match(/[\p{L}\p{N}]+/gu) || [];

    match = ActiveBlockedKeywords.find(({ keyword }) => {
      const normalizedKeyword = normalizeText(keyword).trim();

      // Ignore very short keywords in smart mode
      if (normalizedKeyword.length < MinBlockedKeywordLength) return false;

      // Match complete words or phrases
      const keywordWords = normalizedKeyword.match(/[\p{L}\p{N}]+/gu) || [];

      if (keywordWords.length === 0) return false;

      if (keywordWords.length === 1) {
        return words.includes(normalizedKeyword);
      }

      // Match consecutive word sequences
      const keywordLength = keywordWords.length;

      return words.some((_, index) =>
        words.slice(index, index + keywordLength).join(" ") ===
        keywordWords.join(" ")
      );
    });

  } else {
    match = ActiveBlockedKeywords.find(({ keyword }) => {
      const normalizedKeyword = normalizeText(keyword).trim();
      if (normalizedKeyword.length < MinBlockedKeywordLength) {
        return false;
      }
      return normalizedText.includes(normalizedKeyword)
    }
    );
  }

  if (!match) {
    return { blocked: false };
  }

  return {
    blocked: true,
    category: match.category,
    language: match.language,
    matchedKeyword: match.keyword
  };
}

export function ShouldBlockDomain(url, UrlParamsMinBlockedKeywordLenthEnabled = true) {
  const parsedUrl = url instanceof URL ? url : new URL(url);

  const normalizedHostname = parsedUrl.hostname.toLowerCase();

  if (IsInWhiteList(normalizedHostname)) {
    console.log(normalizedHostname, " is in whitelist, not blocking")
    return false;
  }

  if (FILTER_CONFIG.block_domains) {
    const detailes = IsHostnameBlocked(parsedUrl.hostname);
    if (detailes.blocked) {
      console.log(`Blocked website ${parsedUrl} because hostname.\nDetailes:`, detailes);
      return true;
    }
  }

  if (FILTER_CONFIG.block_keywords) {
    let detailes = DoesHaveBlockedKeyword(parsedUrl.hostname, SmartSearch = false);
    if (detailes.blocked) {
      console.log(`Blocked webpage ${parsedUrl} because blocked keyword.\nDetailes:`, detailes);
      return true;
    }

    const urlParams = GetUrlParameters(parsedUrl)

    const NeedToBlockKeyword = (text) => {
      detailes = DoesHaveBlockedKeyword(text, SmartSearch = true, MinLengthEnabled = UrlParamsMinBlockedKeywordLenthEnabled);
      if (detailes.blocked) {
        console.log(`Blocked webpage ${parsedUrl} because blocked keyword.\nDetailes:`, detailes);
        return true;
      }
      return false;
    }

    for (const [key, value] of Object.entries(urlParams)) {
      if (NeedToBlockKeyword(key)) {
        return true;
      }

      const block = value instanceof Array ? value.some(NeedToBlockKeyword) : NeedToBlockKeyword(value);
      if (block) {
        return true;
      }
    }
  }

  return false;
}

export async function ShouldBlockImage(img, url) {
  waitForImage(img);

  if (img == undefined) {
    Log(`Image ${url} is undefined`)
    return false;
  }


  if (FILTER_CONFIG.block_keywords) {
    // if (matchesKeyword(img.alt, ActiveBlockedKeywords)) {
    const detailes = DoesHaveBlockedKeyword(img.alt, SmartSearch = true);
    if (detailes.blocked) {
      Log("Blocking image by alt: " + url)
      return true;
    }

    // if (matchesKeyword(url, ActiveBlockedKeywords)) {
    if (ShouldBlockDomain(url, UrlParamsMinBlockedKeywordLenthEnabled = false)) {
      Log("Blocking image by src: " + url)
      return true;
    }
  }

  try {
    const response = await browser.runtime.sendMessage({
      action: "CLASSIFY_IMAGE",
      imageUrl: url
    });

    if ((response && response.isUnsafe) || !response) {
      // Log("Blocked unsafe image:" + url);
      return true;
    } else {
      // Log("Image ", url, " is safe!!!!")
      // Safe! Restore display
      return false;
    }
  } catch (err) {
    Log(`Image: ${url}, Error communicating with background model:` + err);
    return true;
  }
}
