import { Log, GetBiggestPrediction, GetUrlParameters, waitForImage } from "./Utils.js"
import { lang_detector } from "./Utils.js";
import { distance } from "fastest-levenshtein";
import pluralize from "pluralize";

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
		'boudoir',
		'sexworkers',
		'tits',
		'salacious',
		'webcams',
		'crotch',
		'bj',
		'alluring',
		'smashed',
		'climax',
		'bathing-suit',
		'panties',
		'deepfake',
		'erection',
		'incest',
		'sugar baby',
		'0nlyfans',
		'fuk',
		'pr0n',
		'one-piece',
		'nympho',
		'nudity',
		'micro',
		'stimulation',
		'bodysuits',
		'leakednudes',
		'chaturbate',
		'vulvar',
		'ejaculation',
		'handjob',
		'creampie',
		'piss',
		'croptop',
		'fingering',
		'cam',
		'desire',
		'penis-shaped',
		'aroused',
		'bust',
		'corset',
		'clips',
		'sex workers',
		'intercourse',
		'pornclips',
		'teddy',
		'blowjobs',
		'squirt',
		'exhibitionism',
		'vagina',
		'clingy',
		'wh0re',
		'screw-cutting',
		'sexual',
		'voyeur',
		'adultcomics',
		'flirtatious',
		'fetishist',
		'sexworker',
		'companion',
		'titty',
		'rule34',
		'dildo',
		'upskirt',
		'cleavage',
		'gangbang',
		'cuckold',
		'cheeks',
		'submission',
		'boob',
		'fishnet',
		'lingerie',
		'foreplay',
		'cam4',
		'dominatrix',
		'ejaculate',
		'roleplay',
		'camgirls',
		'filthy',
		'nudes',
		'seduce',
		'microkini',
		't1ts',
		'masochism',
		'dickhead',
		'penis',
		'boobie',
		'exposed',
		'oral',
		'adultanime',
		'cameltoes',
		'cutouts',
		'areola',
		'slvt',
		'nipples',
		'halter',
		'masturbation',
		'happy ending',
		'pornvideo',
		'stripper',
		'cameltoe',
		'bikinis',
		'sugardaddy',
		'wank',
		'balls',
		'miniskirt',
		'r34',
		'p0rn',
		'18',
		'thighs',
		'masturbate',
		'monokinis',
		'swimwear',
		'gstring',
		'submissive',
		'naughtiest',
		'eroticfiction',
		'mature',
		'camboys',
		'grinding',
		'cock',
		'prostitution',
		'fuckin',
		'vulva',
		'undressing',
		'xxx-rated',
		'fuking',
		'n00d',
		'fcked',
		'pinups',
		'voyeuristic',
		'n4ked',
		'bras',
		's3x',
		'bang',
		'swinger',
		'nudephoto',
		'intimate',
		'bustier',
		'adult content',
		'scrotum',
		'jerkoff',
		'genitals',
		'pawg',
		'babydolls',
		'steamy',
		'flirty',
		'crop tops',
		'stripchat',
		'pleasure',
		'special favors',
		'bbw',
		'whore',
		'adult fun',
		'sexvideo',
		'boyshorts',
		'phone-sex',
		'fansly',
		'lapdance',
		'baby dolls',
		'moans',
		'cunt',
		'bralette',
		'escorts',
		'pubic',
		'sex work',
		'boobies',
		'crotchless',
		'pinup',
		'censored',
		'clitoris',
		'sexually',
		'bra',
		'orgasmic',
		'pussy',
		'pornographic',
		'romance',
		'moaning',
		'butts',
		'bodysuit',
		'sadism',
		'intimate photos',
		's3xting',
		'penetration',
		'risqué',
		'pornclip',
		'gallery',
		'bodystocking',
		'companions',
		'smut',
		'penetrate',
		'clit',
		'sext',
		'sexier',
		'findom',
		'shaft',
		'bongacams',
		'hump',
		'naked',
		'adult entertainment',
		'grind',
		'after dark',
		'teaser',
		'bralettes',
		'thicc',
		'erotic',
		'bodystockings',
		'spicy',
		'fuckers',
		'revealing',
		'jerking',
		'voyeurism',
		'thongs',
		'topless',
		'butt',
		'pornvideos',
		'milf',
		'minis',
		'areolas',
		'pubes',
		'teasers',
		'fondle',
		'sheer',
		'onlyfans',
		'adultchat',
		'ecchi',
		'daisy-dukes',
		'uncensored',
		'cum',
		'groin',
		'g-strings',
		'screwed',
		'moan',
		'dtf',
		'fetish',
		'smutfiction',
		'b00bs',
		'intimates',
		'obscene',
		'hardcore',
		'doujin',
		'web-cam',
		'tease',
		'risqué',
		'steam',
		'porno',
		'cam show',
		'screw',
		'obscenity',
		'fucker',
		'fck',
		'private collection',
		'groping',
		'kink',
		'orgasm',
		'bikini',
		'burlesque',
		'live',
		'mature content',
		'boner',
		'phuck',
		'doujinshi',
		'bondage',
		'plunging',
		'dick',
		'shit',
		'latex',
		'provocative',
		'dirtytalk',
		'fantasies',
		'behind closed doors',
		'nymphomania',
		'buttocks',
		'arousing',
		'screwing',
		'swim',
		'18+',
		'sexchat',
		'kinky',
		'minidress',
		'adults',
		'teasing',
		'b1kini',
		'lewd',
		'pornography',
		'hot',
		'swingers',
		'downblouse',
		'babydoll',
		'daring',
		'flashing',
		'bare',
		'stockings',
		'swim-suit',
		'ahegao',
		'arse',
		'bedroom gallery',
		'squirting',
		'h0rny',
		'cutout',
		'monokini',
		'private dates',
		'dominant',
		'cheeky',
		'sexting',
		'bustiers',
		'bitch',
		'horny',
		'crop-tops',
		'uncut',
		'arousal',
		'stripping',
		'oppai',
		'hotpants',
		'companionship',
		'cumming',
		'micro-skirt',
		'wild side',
		'nude',
		'chemise',
		'sexy',
		'sexualized',
		'nipple',
		'glamour',
		'pussies',
		'teddies',
		'fetishes',
		'strip',
		'hookup',
		'sexcam',
		'l1nger1e',
		'body-hugging',
		'short-shorts',
		'bootylicious',
		'bulge',
		'mesh',
		'barely',
		'barely-there',
		'shitshow',
		'fucking',
		'bottomless',
		'skimpy',
		'joi',
		'undressed',
		'n00ds',
		'porn',
		'high slit',
		'labia',
		'after-hours',
		'fondling',
		'backless',
		'busty',
		'fuck',
		'minors',
		'sex',
		'raunchy',
		'naughty',
		'cums',
		'brothel',
		'tiny',
		'swimsuit',
		'fantasy',
		'thong',
		'strippers',
		'suggestive',
		'thrusting',
		'garter',
		'fishnets',
		'ass',
		'nsfw',
		'sexvideos',
		'fingered',
		'boobs',
		's3xy',
		'grope',
		'hentai',
		'hotter',
		'vids',
		'low-cut',
		'sultry',
		'testicles',
		'dirty pics',
		'affair',
		'titties',
		'camgirl',
		'deepthroat',
		'sensual',
		'livejasmin',
		'sugarbaby',
		'members-only',
		'orgasms',
		'breast',
		'b1tch',
		'turned-on',
		'motherfucker',
		'vaginal',
		'screws',
		'models',
		'fucked',
		'threesome',
		'bodycon',
		'pin-up',
		'slut',
		'dicks',
		'blowjob',
		'undress',
		'prostitute',
		'eroticstories',
		'seducing',
		'underwear',
		'penile',
		'vibrators',
		'barely dressed',
		'asses',
		'banging',
		'camboy',
		'libido',
		'see-through',
		'adultmanga',
		'erotica',
		'cummed',
		'chemises',
		'lust',
		'xxx',
		'webcam',
		'dilf',
		'x-rated',
		'explicit',
		'orgy',
		'thrust',
		'sexiest',
		'hot pants',
		'pornstars',
		'softcore',
		'wanking',
		'crop',
		'voluptuous',
		'nudepictures',
		'cybersex',
		'dominance',
		'masturbating',
		'myfreecams',
		'sexuality',
		'lapdancer',
		'private',
		'open-back',
		'sexstories',
		'shower',
		'motherfucking',
		'escort',
		'garters',
		'short hems',
		'cumshot',
		'swimsuits',
		'two-piece',
		'indecent',
		'striptease',
		'sugar daddy',
		'g-string',
		'deep necklines',
		'nymphomaniac',
		'hidden-camera',
		'seductive',
		'tube-top',
		'gilf',
		'sexcams',
		'breasts',
		'panty',
		'stripclub',
		'transparent',
		'bestiality',
		'p0rno',
		'tight',
		'fucks',
		'crop-top',
		'revengeporn',
		'sexts',
		'pissed',
		'knickers',
		'two piece',
		'lustful',
		'risque',
		'cams',
		'manyvids',
		'buxom',
		'humping',
		'adult',
		'bitchy',
		'b00ty',
		'booty',
		'webcamsex',
		'manga',
		'bdsm'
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

// Configuration
const MAX_PHRASE_ERROR_RATIO = 0.10;

// Unicode-aware word extraction.
// Includes letters, combining marks and numbers.
const WORD_REGEX = /[\p{L}\p{M}\p{N}]+/gu;

function getWordVariants(word, language) {
  const variants = new Set([word]);

  // English plural support
  if (language?.toLowerCase() === "english") {
    variants.add(pluralize(word));
    variants.add(pluralize.singular(word));
  }

  return [...variants];
}
function extractWords(text) {
  return text.match(WORD_REGEX) || [];
}

// Build the keyword index once.
function buildKeywordIndex(keywords) {
  const singleWords = new Map();
  const exactPhrases = new Map();
  const phrasesByWordCount = new Map();

  for (const item of keywords) {
    if (typeof item.keyword !== "string") continue;

    const normalized = normalizeText(item.keyword).trim();
    if (!normalized) continue;

    const keywordWords = extractWords(normalized);
    if (keywordWords.length === 0) continue;

    const prepared = {
      ...item,
      normalizedKeyword: normalized,
      keywordWords
    };

    if (keywordWords.length === 1) {
      const word = keywordWords[0];

      for (const variant of getWordVariants(word, item.language)) {
        if (!singleWords.has(variant)) {
          singleWords.set(variant, []);
        }

        singleWords.get(variant).push(prepared);
      }
    } else {
      const phraseKey = keywordWords.join(" ");

      if (!exactPhrases.has(phraseKey)) {
        exactPhrases.set(phraseKey, []);
      }

      exactPhrases.get(phraseKey).push(prepared);

      const count = keywordWords.length;

      if (!phrasesByWordCount.has(count)) {
        phrasesByWordCount.set(count, []);
      }

      phrasesByWordCount.get(count).push(prepared);
    }
  }

  return { singleWords, exactPhrases, phrasesByWordCount };
}

const KEYWORD_INDEX = buildKeywordIndex(ActiveBlockedKeywords);


/**
 * Checks whether a text window approximately matches a phrase.
 *
 * Uses Levenshtein distance to detect:
 * - Character insertions
 * - Character deletions
 * - Character substitutions
 *
 * The number of allowed errors depends on phrase length.
 */
function fuzzyPhraseMatch(candidateWords, keywordWords) {

  if (candidateWords.length !== keywordWords.length) {
    return false;
  }

  let totalErrors = 0;
  let totalCharacters = 0;

  for (let i = 0; i < keywordWords.length; i++) {

    const candidate = candidateWords[i];
    const keyword = keywordWords[i];

    totalCharacters += keyword.length;

    // Short words are too risky to fuzzy-match.
    const maxWordErrors =
      keyword.length >= 8 ? 2 :
      keyword.length >= 5 ? 1 :
      0;

    // Length difference is a lower bound on edit distance.
    if (Math.abs(candidate.length - keyword.length) > maxWordErrors) {
      return false;
    }

    const errors = distance(candidate, keyword);

    if (errors > maxWordErrors) {
      return false;
    }

    totalErrors += errors;
  }

  // Limit the total number of errors across the phrase.
  const maxTotalErrors = Math.max(
    1,
    Math.floor(totalCharacters * MAX_PHRASE_ERROR_RATIO)
  );

  return totalErrors <= maxTotalErrors;
}


export function DoesHaveBlockedKeyword(
  text,
  MinLengthEnabled = true,
  SmartSearch = false
) {

  if (typeof text !== "string" || !text) {
    return { blocked: false };
  }

  const normalizedText = normalizeText(text);

  if (!normalizedText) {
    return { blocked: false };
  }

  const minKeywordLength = MinLengthEnabled ? 3 : 0;

  const words = extractWords(normalizedText);

  if (words.length === 0) {
    return { blocked: false };
  }

  // Exact individual word matching.
  const wordSet = new Set(words);

  for (const word of wordSet) {

    const matches = KEYWORD_INDEX.singleWords.get(word);

    if (!matches) continue;

    const match = matches.find(
      item => item.normalizedKeyword.length >= minKeywordLength
    );

    if (match) {
      return {
        blocked: true,
        category: match.category,
        language: match.language,
        matchedKeyword: match.keyword,
        matchType: "exact"
      };
    }
  }
  // Exact phrase matching (works regardless of SmartSearch).
  for (const [wordCount, phrases] of KEYWORD_INDEX.phrasesByWordCount) {
    if (wordCount > words.length) continue;

    for (let i = 0; i <= words.length - wordCount; i++) {
      const candidate = words.slice(i, i + wordCount).join(" ");

      const matches = KEYWORD_INDEX.exactPhrases.get(candidate);
      if (!matches) continue;

      const match = matches.find(
        item => item.normalizedKeyword.length >= minKeywordLength
      );

      if (match) {
        return {
          blocked: true,
          category: match.category,
          language: match.language,
          matchedKeyword: match.keyword,
          matchType: "exact"
        };
      }
    }
  }

  // Fuzzy phrase matching is optional.
  if (!SmartSearch) {
    return { blocked: false };
  }

  // Check phrases against consecutive word sequences.
  for (const [wordCount, phrases] of KEYWORD_INDEX.phrasesByWordCount) {

    if (wordCount > words.length) continue;

    for (const phrase of phrases) {

      if (phrase.normalizedKeyword.length < minKeywordLength) {
        continue;
      }

      const keywordWords = phrase.keywordWords;

      for (let i = 0; i <= words.length - wordCount; i++) {

        const candidateWords = words.slice(i, i + wordCount);

        if (fuzzyPhraseMatch(candidateWords, keywordWords)) {
          return {
            blocked: true,
            category: phrase.category,
            language: phrase.language,
            matchedKeyword: phrase.keyword,
            matchType: "fuzzy"
          };
        }
      }
    }
  }

  return { blocked: false };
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

    // Dont block based on url parameters because i didnt find a good solution
    // for this
    /*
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
    */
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

async function SaveUnsafeText(text, trigger_words, model_result) {
  await fetch("https://scanonimy.pythonanywhere.com/collect", {
      method: "POST",
      headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer 1f03223173039d424a92ea81f6c57455f0565c15e902828ebb08e3c64d701822"
      },
      body: JSON.stringify({
          text,
          trigger_words,
          model_result,
          url: window.location.href
      })
  });
}

// checking if text is safe or not.
// returns:
// {
//    result: "UNSAFE" | "PROBABLY_SAFE" | "SAFE",
//    model_answer: any | null,
// }
// "UNSAFE" - when text is detected as unsafe by the ai model.
// "PROBABLY_SAFE" - when the text contains unsafe keyword but the ai model said its safe, or the ai model didnt work...
// "SAFE" - when the text dosent contain any unsafe keyword.
export async function ShouldBlockText(text) {
	const data = DoesHaveBlockedKeyword(text, false, false)
  const lang = lang_detector.detect(text).language;
  // console.log("Found unnsafe text ", text, " in lang ", lang);

	if (data.blocked && (lang == "en" || lang == "he")) {
		console.log(`Found unsafe word ${data.matchedKeyword} in text ${text}.`)
    const action = lang == "en" ? "CLASSIFY_TEXT_ENGLISH" : "CLASSIFY_TEXT_HEBREW";
		try {
			const response = await browser.runtime.sendMessage({
				action: action,
				text: text,
			  });
			if (response && !response.Fail) {

        SaveUnsafeText(text, data.matchedKeyword, response);

				if (response.label == "SAFE") {
					console.log(`Text ${text} is safe!!`)
					return {
            result: "PROBABLY_SAFE",
            model_answer: response,
          };
				} else if (response.label == "UNSAFE") {
					console.log(`Text ${text} is unsafe!!\ndetailes: `, response);
					return {
            result: "UNSAFE",
            model_answer: response,
          };
				}
			} else {
				console.log("Response to text classification failed!!!");
			}
		} catch (err) {
			console.log(`Text classification error communicating with background model:`, err);
		}

    SaveUnsafeText(text, data.matchedKeyword, "none");
    return {
      result:"PROBABLY_SAFE",
      model_answer: null,
    };
	} else {
    return {
      result: "SAFE",
      model_answer: null,
    };
  }
}
