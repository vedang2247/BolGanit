import type { Language, LanguageConfig } from '../../types/models';

/**
 * Modular 7-language registry driving TTS voice selection, Web Speech STT locales,
 * Setup language pills, and Child prompt display across native and Roman scripts.
 */
export const LANGUAGES: Record<Language, LanguageConfig> = {
  mr: {
    code: 'mr',
    label: 'Marathi',
    nativeLabel: 'मराठी',
    bcp47: 'mr-IN',
    prompts: {
      Q1: {
        native: 'बेचाळीस मधून सतरा गेले तर किती राहिले?',
        roman: 'Bechalis madhun satra gele tar kiti rahile?',
      },
      Q2: {
        native: 'अडतीस आणि पंधरा मिळून किती होतात?',
        roman: 'Adatis ani pandhra milun kiti hotat?',
      },
      Q3: {
        native: 'त्रेपन्न मध्ये किती दशक आहेत?',
        roman: 'Trepanna madhe kiti dashak aahet?',
      },
      followUp: {
        native: 'तू हे कसे केलेस, सांगशील का?',
        roman: 'Tu he kase keles, sangshil ka?',
      },
      retry: {
        native: 'पुन्हा एकदा सांगशील का?',
        roman: 'Punha ekda sangshil ka?',
      },
      finish: {
        native: 'छान, आता टीचरला फोन दे.',
        roman: 'Chhan, ata teacher la phone de.',
      },
    },
  },
  hi: {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिंदी',
    bcp47: 'hi-IN',
    prompts: {
      Q1: {
        native: 'बयालीस में से सत्रह गए तो कितने बचे?',
        roman: 'Bayalis mein se satrah gaye toh kitne bache?',
      },
      Q2: {
        native: 'अड़तीस और पंद्रह मिलाकर कितने हुए?',
        roman: 'Adtis aur pandrah milake kitne hue?',
      },
      Q3: {
        native: 'तिरपन में कितनी दहाई हैं?',
        roman: 'Tirpan mein kitni dahai hain?',
      },
      followUp: {
        native: 'तुमने यह कैसे किया, ज़रा बताओ?',
        roman: 'Tumne yeh kaise kiya, zara batao?',
      },
      retry: {
        native: 'एक बार फिर बोलो ना?',
        roman: 'Ek baar phir bolo na?',
      },
      finish: {
        native: 'शाबाश, अब टीचर को फोन दे दो.',
        roman: 'Shabash, ab teacher ko phone de do.',
      },
    },
  },
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    bcp47: 'en-IN',
    prompts: {
      Q1: {
        native: 'What is 42 minus 17?',
        roman: 'What is 42 minus 17?',
      },
      Q2: {
        native: 'What is 38 plus 15?',
        roman: 'What is 38 plus 15?',
      },
      Q3: {
        native: 'How many tens are in 53?',
        roman: 'How many tens are in 53?',
      },
      followUp: {
        native: 'Okay, how did you do this? Can you tell me?',
        roman: 'Okay, how did you do this? Can you tell me?',
      },
      retry: {
        native: 'Can you say that one more time?',
        roman: 'Can you say that one more time?',
      },
      finish: {
        native: 'Well done! Now please hand the phone to your teacher.',
        roman: 'Well done! Now please hand the phone to your teacher.',
      },
    },
  },

  // VERIFY BY EAR
  ta: {
    code: 'ta',
    label: 'Tamil',
    nativeLabel: 'தமிழ்',
    bcp47: 'ta-IN',
    prompts: {
      Q1: {
        native: 'நாற்பத்திரண்டில் இருந்து பதினேழு போனால் எவ்வளவு இருக்கும்?',
        roman: 'Naarpathirandil irundhu padhinelu ponaal evvalavu irukkum?',
      },
      Q2: {
        native: 'முப்பத்தெட்டும் பதினைந்தும் சேர்த்தால் எவ்வளவு வரும்?',
        roman: 'Muppathettum padhinaindhum serthaal evvalavu varum?',
      },
      Q3: {
        native: 'ஐம்பத்து மூன்றில் எத்தனை பத்துகள் உள்ளன?',
        roman: 'Aimbaththu moondril eththanai paththugal ullana?',
      },
      followUp: {
        native: 'நீ இதை எப்படி செய்தாய் என்று சொல்லுவாயா?',
        roman: 'Nee idhai eppadi seydhaai endru solluvaaya?',
      },
      retry: {
        native: 'இன்னொரு முறை சொல்லுவாயா?',
        roman: 'Innoru murai solluvaaya?',
      },
      finish: {
        native: 'சபாஷ், இப்போது டீச்சரிடம் போனை கொடு.',
        roman: 'Sabash, ippo teacher-idam phone-ai kodu.',
      },
    },
  },

  // VERIFY BY EAR
  te: {
    code: 'te',
    label: 'Telugu',
    nativeLabel: 'తెలుగు',
    bcp47: 'te-IN',
    prompts: {
      Q1: {
        native: 'నలభై రెండు లోంచి పదిహేడు తీసేస్తే ఎంత మిగులుతుంది?',
        roman: 'Nalabhai rendu lonchi padihedu teeseste entha miguluthundi?',
      },
      Q2: {
        native: 'ముప్పై ఎనిమిది మరియు పదిహేను కలిపితే ఎంత అవుతుంది?',
        roman: 'Muppai enimidi mariyu padihenu kalipithe entha avuthundi?',
      },
      Q3: {
        native: 'యాభై మూడులో ఎన్ని పదులు ఉన్నాయి?',
        roman: 'Yaabhai moodulo enni padulu unnayi?',
      },
      followUp: {
        native: 'నువ్వు ఇది ఎలా చేశావో చెప్తావా?',
        roman: 'Nuvvu idhi ela chesaavo chepthaava?',
      },
      retry: {
        native: 'మరోసారి చెప్తావా?',
        roman: 'Marosaari chepthaava?',
      },
      finish: {
        native: 'బాగా చెప్పావు, ఇప్పుడు టీచర్‌కి ఫోన్ ఇవ్వు.',
        roman: 'Baaga cheppaavu, ippudu teacher-ki phone ivvu.',
      },
    },
  },

  // VERIFY BY EAR
  or: {
    code: 'or',
    label: 'Odia',
    nativeLabel: 'ଓଡ଼ିଆ',
    bcp47: 'or-IN',
    prompts: {
      Q1: {
        native: 'ବୟାଳିଶ ରୁ ସତର ଗଲେ କେତେ ରହିବ?',
        roman: 'Bayalisha ru satara gale kete rahiba?',
      },
      Q2: {
        native: 'ଅଠତିରିଶ ଆଉ ପନ୍ଦର ମିଶିଲେ କେତେ ହେବ?',
        roman: 'Athatirisha aau pandara mishile kete heba?',
      },
      Q3: {
        native: 'ତେପନ ରେ କେତୋଟି ଦଶ ଅଛି?',
        roman: 'Tepana re ketoti dasha achi?',
      },
      followUp: {
        native: 'ତୁମେ ଏହା କେମିତି କଲ, ଟିକେ କହିବ କି?',
        roman: 'Tume eha kemiti kala, tike kahiba ki?',
      },
      retry: {
        native: 'ଆଉ ଥରେ କହିବ କି?',
        roman: 'Aau thare kahiba ki?',
      },
      finish: {
        native: 'ଶାବାଶ, ଏବେ ଟିଚରଙ୍କୁ ଫୋନ୍ ଦିଅ.',
        roman: 'Shabash, ebe teacher-nku phone dia.',
      },
    },
  },

  // VERIFY BY EAR
  bn: {
    code: 'bn',
    label: 'Bengali',
    nativeLabel: 'বাংলা',
    bcp47: 'bn-IN',
    prompts: {
      Q1: {
        native: 'বিয়াল্লিশ থেকে সতেরো বাদ দিলে কত থাকে?',
        roman: 'Biyallish theke sotero baad dile koto thake?',
      },
      Q2: {
        native: 'আটত্রিশ আর পনেরো যোগ করলে কত হয়?',
        roman: 'Aat-trish aar ponero jog korle koto hoy?',
      },
      Q3: {
        native: 'তিপ্পান্নর মধ্যে কটা দশ আছে?',
        roman: 'Tippannor moddhe kota dosh ache?',
      },
      followUp: {
        native: 'তুমি এটা কীভাবে করলে, একটু বলো তো?',
        roman: 'Tumi eta kibhabe korle, ektu bolo to?',
      },
      retry: {
        native: 'আরেকবার বলবে কি?',
        roman: 'Arekbaar bolbe ki?',
      },
      finish: {
        native: 'সাবাশ, এবার টিচারকে ফোনটা দাও.',
        roman: 'Sabash, ebar teacher-ke phone-ta dao.',
      },
    },
  },

  // VERIFY BY EAR
  gu: {
    code: 'gu',
    label: 'Gujarati',
    nativeLabel: 'ગુજરાતી',
    bcp47: 'gu-IN',
    prompts: {
      Q1: {
        native: 'બેતાળીસ માંથી સત્તર જાય તો કેટલા વધે?',
        roman: 'Betalis maanthi sattar jaay to ketla vadhe?',
      },
      Q2: {
        native: 'આડત્રીસ અને પંદર મળીને કેટલા થાય?',
        roman: 'Aadtris ane pandar maline ketla thay?',
      },
      Q3: {
        native: 'ત્રેપન માં કેટલા દશક છે?',
        roman: 'Trepan maan ketla dashak chhe?',
      },
      followUp: {
        native: 'તેં આ કેવી રીતે કર્યું, જરા કહેશે?',
        roman: 'Ten aa kevi rite karyu, jara kaheshe?',
      },
      retry: {
        native: 'ફરી એકવાર બોલશો?',
        roman: 'Fari ekvaar bolsho?',
      },
      finish: {
        native: 'શાબાશ, હવે ટીચરને ફોન આપી દે.',
        roman: 'Shabash, have teacher-ne phone aapi de.',
      },
    },
  },
};

/** Ordered list of all 8 supported languages for UI selection grids. */
export const LANGUAGE_LIST: readonly LanguageConfig[] = [
  LANGUAGES.mr,
  LANGUAGES.hi,
  LANGUAGES.en,
  LANGUAGES.ta,
  LANGUAGES.te,
  LANGUAGES.or,
  LANGUAGES.bn,
  LANGUAGES.gu,
];

/** Safe registry lookup for a supported language code. */
export function getLanguageConfig(lang: Language): LanguageConfig {
  return LANGUAGES[lang];
}
