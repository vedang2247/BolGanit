import type { Language } from '../types/models';

/** English tens words used both in single-token lookup and two-word compound parsing. */
export const ENGLISH_TENS: Readonly<Record<string, number>> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

/** English unit words (1..9) used for two-word compounds like "twenty five". */
export const ENGLISH_ONES: Readonly<Record<string, number>> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};

/** Tamil tens tokens (standard + linking forms) for 2-word STT compounds like "முப்பத்து ஐந்து". */
export const TAMIL_TENS: Readonly<Record<string, number>> = {
  இருபது: 20,
  இருபத்து: 20,
  irupathu: 20,
  irupaththu: 20,
  irubathu: 20,
  முப்பது: 30,
  முப்பத்து: 30,
  muppathu: 30,
  muppaththu: 30,
  muppadhu: 30,
  நாற்பது: 40,
  நாற்பத்து: 40,
  நாப்பது: 40,
  நாப்பத்து: 40,
  naarpathu: 40,
  naarpadhu: 40,
  nappathu: 40,
  ஐம்பது: 50,
  ஐம்பத்து: 50,
  அம்பது: 50,
  அம்பத்து: 50,
  aimbathu: 50,
  aimpathu: 50,
  aimbaththu: 50,
  ambathu: 50,
  அறுபது: 60,
  அறுபத்து: 60,
  arupathu: 60,
  arupaththu: 60,
  arubathu: 60,
  எழுபது: 70,
  எழுபத்து: 70,
  ezhupathu: 70,
  ezhupaththu: 70,
  elupathu: 70,
  எண்பது: 80,
  எண்பத்து: 80,
  enbathu: 80,
  enpathu: 80,
  enbaththu: 80,
  தொண்ணூறு: 90,
  தொண்ணூற்று: 90,
  thonnooru: 90,
  thonnuru: 90,
  thonnoorru: 90,
  thonnutru: 90,
};

/** Tamil ones tokens (1..9) used for 1-word sandhi generation and 2-word STT compounds. */
export const TAMIL_ONES: Readonly<Record<string, number>> = {
  ஒன்று: 1,
  ஒண்ணு: 1,
  ondru: 1,
  onnu: 1,
  இரண்டு: 2,
  ரெண்டு: 2,
  irandu: 2,
  rendu: 2,
  மூன்று: 3,
  மூணு: 3,
  moondru: 3,
  moonu: 3,
  நான்கு: 4,
  நாலு: 4,
  naangu: 4,
  naalu: 4,
  ஐந்து: 5,
  அஞ்சு: 5,
  aindhu: 5,
  ainthu: 5,
  anju: 5,
  ஆறு: 6,
  aaru: 6,
  ஏழு: 7,
  ezhu: 7,
  elu: 7,
  எட்டு: 8,
  ettu: 8,
  ஒன்பது: 9,
  onbathu: 9,
  ombathu: 9,
};

/** Telugu tens tokens for 2-word STT compounds like "ముప్పై ఐదు". */
export const TELUGU_TENS: Readonly<Record<string, number>> = {
  ఇరవై: 20,
  iravai: 20,
  iruvai: 20,
  ముప్పై: 30,
  muppai: 30,
  నలభై: 40,
  nalabhai: 40,
  యాభై: 50,
  yaabhai: 50,
  yabhai: 50,
  అరవై: 60,
  aravai: 60,
  డెబ్బై: 70,
  debbai: 70,
  ఎనభై: 80,
  enabhai: 80,
  తొంభై: 90,
  tombhai: 90,
  thombhai: 90,
};

/** Telugu ones tokens (1..9) for 2-word STT compounds and 1-word combinations. */
export const TELUGU_ONES: Readonly<Record<string, number>> = {
  ఒకటి: 1,
  okati: 1,
  రెండు: 2,
  rendu: 2,
  మూడు: 3,
  moodu: 3,
  నాలుగు: 4,
  naalugu: 4,
  nalugu: 4,
  ఐదు: 5,
  aidu: 5,
  ayidu: 5,
  ఆరు: 6,
  aaru: 6,
  ఏడు: 7,
  edu: 7,
  yedu: 7,
  ఎనిమిది: 8,
  enimidi: 8,
  తొమ్మిది: 9,
  thommidi: 9,
  tommidi: 9,
};

/** Marathi, Hindi, English, Odia, Bengali, Gujarati, and base Tamil/Telugu 0..99 entries. */
const NUMBER_ENTRIES_0_TO_99: readonly (readonly [number, readonly string[]])[] = [
  [0, [
    'zero', 'शून्य', 'झिरो', 'shunya', 'shoonya', 'sunya', 'सिफर', 'ज़ीरो', 'जीरो', 'sifar', 'sifr',
    'பூஜ்ஜியம்', 'poojyam', 'సున్నా', 'sunna', 'ଶୂନ୍ୟ', 'ଶୁନ', 'shuna', 'শূন্য', 'shunyo', 'shunno', 'શૂન્ય',
  ]],
  [1, [
    'one', 'एक', 'ek', 'yek',
    'ஒன்று', 'ஒண்ணு', 'ondru', 'onnu', 'ఒకటి', 'okati', 'ଏକ', 'eka', 'eko', 'এক', 'એક',
  ]],
  [2, [
    'two', 'दोन', 'don', 'दो', 'do', 'doo',
    'இரண்டு', 'ரெண்டு', 'irandu', 'rendu', 'రెండు', 'ଦୁଇ', 'dui', 'দুই', 'দু', 'બે', 'bey', 'bae',
  ]],
  [3, [
    'three', 'तीन', 'teen', 'tin',
    'மூன்று', 'மூணு', 'moondru', 'moonu', 'మూడు', 'moodu', 'ତିନି', 'tini', 'তিন', 'ત્રણ', 'tran', 'trann',
  ]],
  [4, [
    'four', 'चार', 'char', 'chaar',
    'நான்கு', 'நாலு', 'naangu', 'naalu', 'నాలుగు', 'naalugu', 'nalugu', 'ଚାରି', 'chari', 'চার', 'ચાર',
  ]],
  [5, [
    'five', 'पाच', 'pach', 'paach', 'पाँच', 'पांच', 'panch', 'paanch',
    'ஐந்து', 'அஞ்சு', 'aindhu', 'ainthu', 'anju', 'ఐదు', 'aidu', 'ayidu', 'ପାଞ୍ଚ', 'pancha', 'পাঁচ', 'પાંચ',
  ]],
  [6, [
    'six', 'सहा', 'saha', 'sahaa', 'छह', 'छे', 'छः', 'chhah', 'chhe', 'che', 'cheh', 'chheh',
    'ஆறு', 'aaru', 'ఆరు', 'ଛଅ', 'chhaa', 'chhao', 'ছয়', 'ছ', 'chhoy', 'choy', 'છ', 'chha',
  ]],
  [7, [
    'seven', 'सात', 'sat', 'saat',
    'ஏழு', 'ezhu', 'elu', 'ఏడు', 'edu', 'yedu', 'ସାତ', 'sata', 'সাত', 'સાત',
  ]],
  [8, [
    'eight', 'आठ', 'aath', 'ath',
    'எட்டு', 'ettu', 'ఎనిమిది', 'enimidi', 'ଆଠ', 'atha', 'আট', 'aat', 'આઠ',
  ]],
  [9, [
    'nine', 'नऊ', 'नउ', 'nau', 'naoo', 'nav', 'नौ', 'nao',
    'ஒன்பது', 'onbathu', 'ombathu', 'తొమ్మిది', 'thommidi', 'tommidi', 'ନଅ', 'noa', 'naw', 'নয়', 'noy', 'નવ',
  ]],

  [10, [
    'ten', 'दहा', 'daha', 'dahaa', 'दस', 'das', 'dass',
    'பத்து', 'paththu', 'pathu', 'పది', 'padi', 'ଦଶ', 'dasha', 'dasa', 'দশ', 'dosh', 'દસ',
  ]],
  [11, [
    'eleven', 'अकरा', 'akra', 'akara', 'akaraa', 'ग्यारह', 'ग्यारा', 'gyarah', 'gyara', 'gyaraah',
    'பதினொன்று', 'பதினொண்ணு', 'padhinondru', 'padhinonnu', 'పదకొండు', 'padakondu', 'ଏଗାର', 'egara', 'egaara', 'এগারো', 'এগার', 'egaro', 'અગિયાર', 'agiyar', 'agyaar',
  ]],
  [12, [
    'twelve', 'बारा', 'bara', 'baara', 'baraa', 'बारह', 'barah', 'baarah',
    'பன்னிரண்டு', 'பன்னெண்டு', 'pannirandu', 'pannendu', 'పన్నెండు', 'pannendu', 'ବାର', 'baaro', 'বারো', 'বার', 'baro', 'બાર', 'baar',
  ]],
  [13, [
    'thirteen', 'तेरा', 'tera', 'teraa', 'तेरह', 'terah', 'teerah',
    'பதின்மூன்று', 'பதின்மூணு', 'padhinmoondru', 'padhinmoonu', 'పదమూడు', 'padamoodu', 'ତେର', 'তেরো', 'তের', 'tero', 'તેર', 'ter',
  ]],
  [14, [
    'fourteen', 'चौदा', 'chauda', 'chouda', 'चौदह', 'chaudah', 'choudah',
    'பதினான்கு', 'பதினாலு', 'padhinaangu', 'padhinaalu', 'పద్నాలుగు', 'padnalugu', 'padhnaalugu', 'ଚଉଦ', 'ଚୌଦ', 'chaudo', 'চৌদ্দ', 'চোদ্দ', 'chouddo', 'choddo', 'ચૌદ', 'chaud', 'choud',
  ]],
  [15, [
    'fifteen', 'पंधरा', 'pandhra', 'pandhara', 'pandhraa', 'पंद्रह', 'पन्द्रह', 'पंदरा', 'pandrah', 'pandra', 'pandarah',
    'பதினைந்து', 'பதினஞ்சு', 'padhinaindhu', 'padhinanju', 'పదిహేను', 'padihenu', 'ପନ୍ଦର', 'pandara', 'pandaro', 'পনেরো', 'পনের', 'ponero', 'પંદર', 'pandar',
  ]],
  [16, [
    'sixteen', 'सोळा', 'sola', 'solaa', 'shola', 'सोलह', 'सोला', 'solah', 'soolah',
    'பதினாறு', 'padhinaaru', 'పదహారు', 'padaharu', 'ଷୋହଳ', 'ସୋହଳ', 'sohala', 'shohala', 'ষোলো', 'ষোল', 'sholo', 'solo', 'સોળ', 'sol',
  ]],
  [17, [
    'seventeen', 'सतरा', 'satra', 'satara', 'satraa', 'सत्रह', 'सत्तरह', 'सतरा', 'satrah', 'satarah',
    'பதினேழு', 'padhinezhu', 'padhinelu', 'పదిహేడు', 'padihedu', 'ସତର', 'sataro', 'সতেরো', 'সতের', 'sotero', 'સત્તર', 'sattra', 'sattara',
  ]],
  [18, [
    'eighteen', 'अठरा', 'athra', 'athara', 'athraa', 'अठारह', 'अट्ठारह', 'अठारा', 'atharah', 'attharah', 'aatharah',
    'பதினெட்டு', 'padhinettu', 'పద్దెనిమిది', 'paddenimidi', 'ଅଠର', 'atharo', 'আঠারো', 'আঠার', 'atharo', 'અઢાર', 'adhar', 'adhaar',
  ]],
  [19, [
    'nineteen', 'एकोणीस', 'एकोणिस', 'एकुणीस', 'ekonis', 'ekonees', 'ekunis', 'ekunees', 'उन्नीस', 'उन्निस', 'unnis', 'unnees', 'unees', 'unis',
    'பத்தொன்பது', 'paththonbathu', 'పందొమ్మిది', 'pandommidi', 'ଉଣେଇଶ', 'ଉଣାଇଶ', 'uneisha', 'uneis', 'unisha', 'উনিশ', 'unish', 'ઓગણીસ', 'ognis', 'ognees',
  ]],

  [20, [
    'twenty', 'वीस', 'विस', 'vis', 'vees', 'wis', 'wees', 'बीस', 'बिस', 'bis', 'bees',
    'இருபது', 'irupathu', 'irubathu', 'இருபத்து', 'irupaththu', 'ఇరవై', 'iravai', 'iruvai', 'କୋଡ଼ିଏ', 'କୋଡିଏ', 'କୁଡ଼ିଏ', 'kodiye', 'kodie', 'kudiye', 'কুড়ি', 'বিশ', 'kuri', 'bish', 'વીસ',
  ]],
  [21, [
    'एकवीस', 'एकविस', 'ekvis', 'ekvees', 'ekwis', 'ekwees', 'इक्कीस', 'इकिस', 'इक्किस', 'ikkis', 'ikkees', 'ikis', 'ikees',
    'ଏକୋଇଶ', 'ekois', 'ekoisha', 'একুশ', 'ekush', 'એકવીસ',
  ]],
  [22, [
    'बावीस', 'बाविस', 'bavis', 'bavees', 'baavis', 'baavees', 'bawis', 'बाईस', 'बाइस', 'bais', 'baais', 'baees', 'bayees',
    'ବାଇଶ', 'baisha', 'baish', 'বাইশ', 'બાવીસ',
  ]],
  [23, [
    'तेवीस', 'तेविस', 'tevis', 'tevees', 'tewis', 'tewees', 'तेईस', 'तेइस', 'teis', 'teees', 'teyis', 'teyees',
    'ତେଇଶ', 'teisha', 'teish', 'তেইশ', 'ત્રેવીસ', 'trevis', 'trevees',
  ]],
  [24, [
    'चोवीस', 'चौवीस', 'चोविस', 'chovis', 'chovees', 'chauvis', 'chauvees', 'chowis', 'चौबीस', 'चौबिस', 'chaubis', 'chaubees', 'choubis', 'choubees',
    'ଚବିଶ', 'ଚଉବିଶ', 'chabisha', 'chabish', 'chaubisha', 'চব্বিশ', 'chobbish', 'ચોવીસ',
  ]],
  [25, [
    'पंचवीस', 'पंचविस', 'पांचवीस', 'पचवीस', 'panchvis', 'panchvees', 'pachvis', 'pachvees', 'panchwis', 'panchwees', 'पच्चीस', 'पचीस', 'पच्चिस', 'pachees', 'pachchis', 'pachis', 'pacchis', 'pacchees',
    'ପଚିଶ', 'pachisha', 'pachish', 'পঁচিশ', 'pochish', 'ponchish', 'પચ્ચીસ',
  ]],
  [26, [
    'सव्वीस', 'सव्विस', 'सवीस', 'savvis', 'savvees', 'savis', 'savees', 'sawwis', 'छब्बीस', 'छबिस', 'छब्बिस', 'chhabbis', 'chhabbees', 'chhabis', 'chabees', 'chabbis', 'chabis',
    'ଛବିଶ', 'chhabisha', 'chhabish', 'ছাব্বিশ', 'chhabbish', 'છવ્વીસ', 'chhavvis', 'chhavvees',
  ]],
  [27, [
    'सत्तावीस', 'सत्ताविस', 'सतावीस', 'sattavis', 'sattavees', 'satavis', 'satavees', 'sattawis', 'सत्ताईस', 'सताईस', 'सत्ताइस', 'sattais', 'sattaees', 'satais', 'sataees',
    'ସତେଇଶ', 'ସତାଇଶ', 'sateisha', 'sataisha', 'sateish', 'সাতাশ', 'satash', 'sataash', 'સત્તાવીસ',
  ]],
  [28, [
    'अठ्ठावीस', 'अठावीस', 'अठ्ठाविस', 'atthavis', 'atthavees', 'athavis', 'athavees', 'atthawis', 'अट्ठाईस', 'अठाईस', 'अठ्ठाईस', 'atthais', 'atthaees', 'athais', 'athaees', 'atthaais',
    'ଅଠେଇଶ', 'ଅଠାଇଶ', 'atheisha', 'athaisha', 'atheish', 'আঠাশ', 'athash', 'athaash', 'અઠ્ઠાવીસ',
  ]],
  [29, [
    'एकोणतीस', 'एकोणतिस', 'एकुणतीस', 'ekontis', 'ekontees', 'ekuntis', 'ekuntees', 'उनतीस', 'उन्तीस', 'उनतिस', 'उन्तिस', 'untis', 'untees',
    'ଅଣତିରିଶ', 'ଉଣତିରିଶ', 'anatirisha', 'unatirisha', 'anatiris', 'ঊনত্রিশ', 'উনত্রিশ', 'unotrish', 'untrish', 'ઓગણત્રીસ', 'ogantris', 'ogantees',
  ]],

  [30, [
    'thirty', 'तीस', 'तिस', 'tis', 'tees',
    'முப்பது', 'முப்பத்து', 'muppathu', 'muppaththu', 'muppadhu', 'ముప్పై', 'muppai', 'ତିରିଶ', 'tirisha', 'tirish', 'tiris', 'ত্রিশ', 'তিরিশ', 'trish', 'tirish', 'ત્રીસ', 'tris', 'trees',
  ]],
  [31, [
    'एकतीस', 'एकतिस', 'ektis', 'ektees', 'इकतीस', 'इकत्तीस', 'iktis', 'iktees', 'ikattis',
    'ଏକତିରିଶ', 'ektiris', 'ekatirisha', 'ekatiris', 'একত্রিশ', 'ektrish', 'ektirish', 'એકત્રીસ', 'ektris',
  ]],
  [32, [
    'बत्तीस', 'बत्तिस', 'battis', 'battees',
    'ବତିଶ', 'batisha', 'batish', 'বত্রিশ', 'botrish', 'બત્રીસ', 'batris',
  ]],
  [33, [
    'तेहतीस', 'तेहेतीस', 'तेतीस', 'tehtis', 'tehtees', 'tehetis', 'tehetees', 'tetis', 'tetees', 'तैंतीस', 'तैतीस', 'taintis', 'taintees', 'taitis', 'taitees', 'tentis', 'tentees',
    'ତେତିଶ', 'ତେତିରିଶ', 'tetisha', 'tetirisha', 'tetiris', 'তেত্রিশ', 'tetrish', 'તેત્રીસ',
  ]],
  [34, [
    'चौतीस', 'चौतिस', 'चोतीस', 'chautis', 'chautees', 'choutis', 'choutees', 'चौंतीस', 'चौंततीस', 'chauntis', 'chauntees', 'chountis', 'chountees',
    'ଚଉତିରିଶ', 'ଚୌତିରିଶ', 'chautirisha', 'chautiris', 'চৌত্রিশ', 'choutrish', 'ચોત્રીસ', 'chotris',
  ]],
  [35, [
    'पस्तीस', 'पस्तिस', 'पसतीस', 'pastis', 'pastees', 'pasttis', 'pasetis', 'पैंतीस', 'पैतीस', 'पैंतिस', 'paintees', 'paintis', 'paitis', 'paitees', 'pentis', 'pentees',
    'ପଇଁତିରିଶ', 'ପଇନ୍ତିରିଶ', 'paintirisha', 'paintiris', 'পঁয়ত্রিশ', 'পয়ত্রিশ', 'poytrish', 'poytirish', 'pointrish', 'પાંત્રીસ', 'pantris', 'paantris',
  ]],
  [36, [
    'छत्तीस', 'छत्तिस', 'chhattis', 'chhattees', 'chattis', 'chattees',
    'ଛତିଶ', 'chhatisha', 'chhatish', 'ছত্রিশ', 'chhotrish', 'છત્રીસ', 'chhatris',
  ]],
  [37, [
    'सदतीस', 'सदोतीस', 'सदतिस', 'sadtis', 'sadtees', 'sadotis', 'sadotees', 'सैंतीस', 'सैतीस', 'सैंतिस', 'saintis', 'saintees', 'saitis', 'saitees', 'sentis', 'sentees',
    'ସଇଁତିରିଶ', 'ସଇନ୍ତିରିଶ', 'saintirisha', 'saintiris', 'সাঁইত্রিশ', 'সাইত্রিশ', 'saitrish', 'saintrish', 'સાડત્રીસ', 'sadtris', 'saadtris',
  ]],
  [38, [
    'अडतीस', 'अड़तीस', 'अडतिस', 'अड़तिस', 'अर्तीस', 'adatis', 'adatees', 'adtis', 'adtees', 'ardtis', 'ardtees', 'artis',
    'ଅଠତିରିଶ', 'ଅଡ଼ତିରିଶ', 'athatirisha', 'athatiris', 'আটত্রিশ', 'আটতিরিশ', 'attrish', 'athtrish', 'attirish', 'આડત્રીસ', 'aadtris', 'adtris',
  ]],
  [39, [
    'एकोणचाळीस', 'एकोणचाळिस', 'एकुणचाळीस', 'ekonchalis', 'ekonchalees', 'ekunchalis', 'उनतालीस', 'उनतालिस', 'उन्तालीस', 'untalis', 'untalees', 'untaalis',
    'ଅଣଚାଳିଶ', 'ଉଣଚାଳିଶ', 'anachalisha', 'anachalis', 'ঊনচল্লিশ', 'উনচল্লিশ', 'unochollish', 'unchollish', 'ઓગણચાળીસ', 'oganchalis',
  ]],

  [40, [
    'forty', 'चाळीस', 'चाळिस', 'चालीस', 'चालिस', 'chalis', 'chalees', 'chaalis', 'chaalees',
    'நாற்பது', 'நாற்பத்து', 'நாப்பது', 'நாப்பத்து', 'naarpathu', 'naarpadhu', 'nappathu', 'నలభై', 'nalabhai', 'ଚାଳିଶ', 'chalisha', 'chalish', 'চল্লিশ', 'chollish', 'chollis', 'ચાળીસ',
  ]],
  [41, [
    'एक्केचाळीस', 'एकेचाळीस', 'एकचाळीस', 'ekkechalis', 'ekkechalees', 'ekechalis', 'ekechalees', 'ekchalis', 'इकतालीस', 'इकतालिस', 'एकतालीस', 'iktalis', 'iktalees', 'iktaalis', 'ektalis', 'ektaalis',
    'ଏକଚାଳିଶ', 'ekachalisha', 'ekachalis', 'একচল্লিশ', 'ekchollish', 'એકતાળીસ',
  ]],
  [42, [
    'बेचाळीस', 'बेचाळिस', 'bechalis', 'bechalees', 'bechaalis', 'बयालीस', 'बयालिस', 'ब्यालीस', 'ब्यालिस', 'bayalis', 'bayalees', 'bayaalis', 'byalis', 'byaalis',
    'ବୟାଳିଶ', 'bayalisha', 'bayalish', 'বিয়াল্লিশ', 'বেয়াল্লিশ', 'biyallish', 'beyallish', 'biallish', 'બેતાળીસ', 'betalis', 'betaalis',
  ]],
  [43, [
    'त्रेचाळीस', 'त्र्याचाळीस', 'त्रेचाळिस', 'trechalis', 'trechalees', 'trechaalis', 'tryachalis', 'तैंतालीस', 'तैतालीस', 'त्रेतालीस', 'तेतालीस', 'तैंतालिस', 'tetalis', 'tretalis', 'taintalis', 'taintaalis', 'taintalees', 'tentalis', 'taitalis',
    'ତେୟାଳିଶ', 'ତେଆଳିଶ', 'teyalisha', 'teyalis', 'tealis', 'তেতাল্লিশ', 'tetallish', 'tetallis', 'તેતાળીસ', 'તેંતાળીસ',
  ]],
  [44, [
    'चव्वेचाळीस', 'चौवेचाळीस', 'चवेचाळीस', 'चोवेचाळीस', 'chavvechalis', 'chavechalis', 'chauvechalis', 'chavvechalees', 'चवालीस', 'चौवालीस', 'चवालिस', 'chavalis', 'chawalis', 'chauvalis', 'chauwalis', 'chawaalis', 'chavaalis',
    'ଚଉରାଳିଶ', 'ଚୌରାଳିଶ', 'chauralisha', 'chauralis', 'চুয়াল্লিশ', 'chuyallish', 'chuallish', 'ચુમ્માળીસ', 'ચુંમાળીસ', 'chummalis', 'chummalees',
  ]],
  [45, [
    'पंचेचाळीस', 'पंचेचाळिस', 'पांचेचाळीस', 'panchechalis', 'panchechalees', 'pachechalis', 'पैंतालीस', 'पैतालीस', 'पैंतालिस', 'paintalis', 'paintaalis', 'paintalees', 'paitalis', 'pentalis',
    'ପଇଁଚାଳିଶ', 'ପଇଞ୍ଚାଳିଶ', 'painchalisha', 'painchalis', 'পঁয়তাল্লিশ', 'পয়তাল্লিশ', 'poytallish', 'pointallish', 'પિસ્તાળીસ', 'પિસ્તાલીસ', 'pistalis', 'pistaalis',
  ]],
  [46, [
    'शेहेचाळीस', 'सेहेचाळीस', 'सेचाळीस', 'शेचाळीस', 'shehechalis', 'sehechalis', 'sechalis', 'shechalis', 'shehechalees', 'छियालीस', 'छ्यालीस', 'छियालिस', 'छयालीस', 'chhiyalis', 'chhiyalees', 'chhiyaalis', 'chhyalis', 'chiyalis', 'chyaalis',
    'ଛୟାଳିଶ', 'chhayalisha', 'chhayalis', 'ছেচল্লিশ', 'chhechollish', 'chechollish', 'છેતાળીસ', 'chhetalis', 'chetalis',
  ]],
  [47, [
    'सत्तेचाळीस', 'सतेचाळीस', 'सत्तेचाळिस', 'sattechalis', 'sattechalees', 'satechalis', 'सैंतालीस', 'सैतालीस', 'सैंतालिस', 'saintalis', 'saintaalis', 'saintalees', 'saitalis', 'sentalis',
    'ସତଚାଳିଶ', 'satachalisha', 'satachalis', 'সাতচল্লিশ', 'satchollish', 'saatchollish', 'સુડતાળીસ', 'સુડતાલીસ', 'sudtalis', 'sudtaalis',
  ]],
  [48, [
    'अठ्ठेचाळीस', 'अठेचाळीस', 'अठ्ठेचाळिस', 'atthechalis', 'atthechalees', 'athechalis', 'अड़तालीस', 'अडतालीस', 'अड़तालिस', 'adtalis', 'adtaalis', 'adtalees', 'ardtalis', 'ardtaalis',
    'ଅଠଚାଳିଶ', 'athachalisha', 'athachalis', 'আটচল্লিশ', 'atchollish', 'aatchollish', 'અડતાળીસ',
  ]],
  [49, [
    'एकोणपन्नास', 'एकुणपन्नास', 'ekonpannas', 'ekonpannaas', 'ekunpannas', 'उनचास', 'उन्चास', 'unchas', 'unchaas',
    'ଅଣଚାଶ', 'ଉଣପଚାଶ', 'anachasha', 'anachas', 'ঊনপঞ্চাশ', 'উনপঞ্চাশ', 'unoponchash', 'unponchash', 'ઓગણપચાસ', 'oganpachas',
  ]],

  [50, [
    'fifty', 'पन्नास', 'pannas', 'pannaas', 'पचास', 'pachas', 'pachaas',
    'ஐம்பது', 'ஐம்பத்து', 'அம்பது', 'அம்பத்து', 'aimbathu', 'aimpathu', 'aimbaththu', 'ambathu', 'యాభై', 'yaabhai', 'yabhai', 'ପଚାଶ', 'pachasha', 'pachash', 'পঞ্চাশ', 'ponchash', 'પચાસ',
  ]],
  [51, [
    'एकावन्न', 'एक्कावन्न', 'एकावन', 'ekavann', 'ekavan', 'ekkavann', 'ekawann', 'ekawan', 'इक्यावन', 'इक्यावन्न', 'एक्यावन', 'ikyavan', 'ikyawan', 'ekyavan', 'ekyawan', 'ikyavaan',
    'ଏକାବନ', 'ekabana', 'ekaban', 'একান্ন', 'ekanno', 'એકાવન',
  ]],
  [52, [
    'बावन्न', 'बावन', 'bavann', 'bavan', 'bawann', 'bawan', 'baavann', 'baavan',
    'ବାବନ', 'babana', 'baban', 'বাহান্ন', 'বায়ান্ন', 'bahanno', 'bayanno', 'બાવન',
  ]],
  [53, [
    'त्रेपन्न', 'त्रेपन', 'त्रेपण', 'trepann', 'trepan', 'trepanna', 'trepana', 'तिरपन', 'तिरेपन', 'तीरपन', 'tirpan', 'tirepan', 'tirpann', 'teerpan',
    'ତେପନ', 'ତେପନ୍ନ', 'tepana', 'tepan', 'tepanna', 'তিপ্পান্ন', 'তেপান্ন', 'tippanno', 'tippano', 'tepanno', 'ત્રેપન',
  ]],
  [54, [
    'चोपन्न', 'चौपन्न', 'चोपन', 'chopann', 'chopan', 'chaupann', 'chaupan', 'chopanna', 'चौवन', 'चउवन', 'चौव्वन', 'chauvan', 'chauwan', 'chouvan', 'chouwan',
    'ଚଉବନ', 'ଚୌବନ', 'chaubana', 'chauban', 'চুয়ান্ন', 'chuyanno', 'chuanno', 'ચોપન',
  ]],
  [55, [
    'पंचावन्न', 'पंचावन', 'पाचावन्न', 'panchavann', 'panchavan', 'panchawann', 'panchawan', 'पचपन', 'पच्पन', 'पचपन्न', 'pachpan', 'pachpann',
    'ପଞ୍ଚାବନ', 'panchabana', 'panchaban', 'পঞ্চান্ন', 'ponchanno', 'પંચાવન',
  ]],
  [56, [
    'छप्पन्न', 'छप्पन', 'सप्पन्न', 'chhappann', 'chhappan', 'chappan', 'chappann',
    'ଛପନ', 'chhapana', 'chhapan', 'ছাপ্পান্ন', 'chhappanno', 'છપ્પન',
  ]],
  [57, [
    'सत्तावन्न', 'सत्तावन', 'सतावन्न', 'sattavann', 'sattavan', 'sattawann', 'sattawan', 'satavann', 'सतावन', 'satavan', 'satawan',
    'ସତାବନ', 'satabana', 'sataban', 'সাতান্ন', 'satanno', 'સત્તાવન',
  ]],
  [58, [
    'अठ्ठावन्न', 'अठावन्न', 'अठ्ठावन', 'atthavann', 'atthavan', 'athavann', 'athavan', 'atthawann', 'अट्ठावन', 'अठावन', 'athawan',
    'ଅଠାବନ', 'athabana', 'athaban', 'আটান্ন', 'atanno', 'aatanno', 'અઠ્ઠાવન',
  ]],
  [59, [
    'एकोणसाठ', 'एकुणसाठ', 'ekonsath', 'ekonsaath', 'ekunsath', 'उनसठ', 'उन्सठ', 'unsath', 'unsaath',
    'ଅଣଷଠି', 'ଉଣଷଠି', 'anasathi', 'anasath', 'ঊনষাট', 'উনষাট', 'unoshat', 'unshat', 'ઓગણસાઠ', 'ogansath',
  ]],

  [60, [
    'sixty', 'साठ', 'sath', 'saath',
    'அறுபது', 'அறுபத்து', 'arupathu', 'arupaththu', 'arubathu', 'అరవై', 'aravai', 'ଷାଠିଏ', 'sathie', 'sathiye', 'ষাট', 'shat', 'shaat', 'સાઠ',
  ]],
  [61, [
    'एकसष्ट', 'एकसष्ठ', 'eksasht', 'eksashta', 'eksashth', 'eksashthaa', 'इकसठ', 'एकसठ', 'iksath', 'iksaath', 'eksath', 'eksaath',
    'ଏକଷଠି', 'ekasathi', 'একষট্টি', 'ekshotti', 'એકસઠ',
  ]],
  [62, [
    'बासष्ट', 'बासष्ठ', 'basasht', 'basashta', 'baasasht', 'basashth', 'बासठ', 'basath', 'basaath', 'baasath',
    'ବାଷଠି', 'basathi', 'বাষট্টি', 'bashotti', 'બાસઠ',
  ]],
  [63, [
    'त्रेसष्ट', 'त्रेसष्ठ', 'तेसष्ट', 'tresasht', 'tresashta', 'tresashth', 'tesasht', 'तिरसठ', 'तिरेसठ', 'tirsath', 'tirsaath', 'tiresath',
    'ତେଷଠି', 'tesathi', 'তেষট্টি', 'teshotti', 'ત્રેસઠ', 'tresath',
  ]],
  [64, [
    'चौसष्ट', 'चौसष्ठ', 'चोसष्ट', 'chausasht', 'chausashta', 'chousasht', 'chausashth', 'चौंसठ', 'चौसठ', 'chaunsath', 'chounsath', 'chausath', 'chaunsaath',
    'ଚଉଷଠି', 'ଚୌଷଠି', 'chausathi', 'চৌষট্টি', 'choushotti', 'ચોસઠ', 'chosath',
  ]],
  [65, [
    'पासष्ट', 'पासष्ठ', 'पांसष्ट', 'pasasht', 'pasashta', 'paasasht', 'pasashth', 'पैंसठ', 'पैसठ', 'painsath', 'painsaath', 'paisath', 'pensath',
    'ପଇଁଷଠି', 'painsathi', 'পঁয়ষট্টি', 'পয়ষট্টি', 'poyshotti', 'પાંસઠ', 'pansath', 'paansath',
  ]],
  [66, [
    'सहासष्ट', 'सहासष्ठ', 'सासष्ट', 'sahasasht', 'sahasashta', 'sasasht', 'sahasashth', 'छियासठ', 'छ्यासठ', 'chhiyasath', 'chhiyasaath', 'chhyasath', 'chiyasath',
    'ଛଷଠି', 'chhasathi', 'ছেষট্টি', 'chheshotti', 'છાસઠ', 'chhasath',
  ]],
  [67, [
    'सदुसष्ट', 'सदुसष्ठ', 'सदोसष्ट', 'sadusasht', 'sadusashta', 'sadosasht', 'sadusashth', 'सड़सठ', 'सडसठ', 'सरसठ', 'sadsath', 'sadsaath', 'sarsath', 'sardsath',
    'ସତଷଠି', 'satasathi', 'সাতষট্টি', 'satshotti', 'સડસઠ',
  ]],
  [68, [
    'अडुसष्ट', 'अडुसष्ठ', 'अडूसष्ट', 'अड़ुसष्ट', 'adusasht', 'adusashta', 'adoosasht', 'adusashth', 'अड़सठ', 'अडसठ', 'अरसठ', 'adsath', 'adsaath', 'ardsath', 'arsath',
    'ଅଠଷଠି', 'athasathi', 'আটষট্টি', 'atshotti', 'અડસઠ',
  ]],
  [69, [
    'एकोणसत्तर', 'एकुणसत्तर', 'ekonsattar', 'ekunsattar', 'उनहत्तर', 'उन्हत्तर', 'unhattar', 'unhatar',
    'ଅଣସ୍ତରି', 'anastari', 'ঊনসত্তর', 'উনসত্তর', 'unoshottor', 'unsottor', 'અગણોસિત્તેર', 'ઓગણસિત્તેર', 'ogansitter', 'aganositter',
  ]],

  [70, [
    'seventy', 'सत्तर', 'sattar', 'satar',
    'எழுபது', 'எழுபத்து', 'ezhupathu', 'ezhupaththu', 'elupathu', 'డెబ్బై', 'debbai', 'ସତୁରି', 'saturi', 'সত্তর', 'shottor', 'સિત્તેર', 'sitter',
  ]],
  [71, [
    'एक्काहत्तर', 'एकाहत्तर', 'एकहत्तर', 'ekkahattar', 'ekahattar', 'ekhattar', 'इकहत्तर', 'ikhattar', 'ikhatar',
    'ଏକସ୍ତରି', 'ekastari', 'একাত্তর', 'ekattor', 'એકોતેર', 'ekoter',
  ]],
  [72, [
    'बाहत्तर', 'बहात्तर', 'बहत्तर', 'bahattar', 'baahattar', 'bahatar',
    'ବାସ୍ତରି', 'bastari', 'বাহাত্তর', 'બોતેર', 'boter',
  ]],
  [73, [
    'त्र्याहत्तर', 'त्रेहत्तर', 'त्याहत्तर', 'tryahattar', 'trehattar', 'tyahattar', 'तिहत्तर', 'तेहत्तर', 'tihattar', 'tehattar', 'tihatar',
    'ତେସ୍ତରି', 'testari', 'তিয়াত্তর', 'তেহাত্তর', 'tiyattor', 'તોતેર', 'toter',
  ]],
  [74, [
    'चौऱ्याहत्तर', 'चौरेहत्तर', 'चवऱ्याहत्तर', 'chauryahattar', 'chouryahattar', 'chaurehattar', 'chavryahattar', 'चौहत्तर', 'chauhattar', 'chouhattar', 'chauhatar',
    'ଚଉସ୍ତରି', 'ଚୌସ୍ତରି', 'chaustari', 'চুয়াত্তর', 'chuyattor', 'chuattor', 'ચુમ્મોતેર', 'ચુંમોતેર', 'chummoter',
  ]],
  [75, [
    'पंच्याहत्तर', 'पंचाहत्तर', 'पंचेहत्तर', 'panchyahattar', 'panchahattar', 'panchehattar', 'panchyaahattar', 'पचहत्तर', 'पिचहत्तर', 'pachhattar', 'pichhattar', 'pachhatar',
    'ପଞ୍ଚସ୍ତରି', 'panchastari', 'পঁচাত্তর', 'pochattor', 'પંચોતેર', 'panchoter',
  ]],
  [76, [
    'शहात्तर', 'श्याहत्तर', 'सहात्तर', 'शहत्तर', 'shahattar', 'shyahattar', 'sahattar', 'shahatar', 'छिहत्तर', 'छहत्तर', 'chhihattar', 'chahattar', 'chhattar', 'chhihatar',
    'ଛସ୍ତରି', 'chhastari', 'ছিয়াত্তর', 'chhiyattor', 'છોતેર', 'chhoter',
  ]],
  [77, [
    'सत्याहत्तर', 'सत्त्याहत्तर', 'सत्तेहत्तर', 'satyahattar', 'sattyahattar', 'sattehattar', 'सतहत्तर', 'सत्तहत्तर', 'sathattar', 'sattahattar', 'sathatar',
    'ସତସ୍ତରି', 'satastari', 'সাতাত্তর', 'satattor', 'સિત્યોતેર', 'sityoter',
  ]],
  [78, [
    'अठ्ठ्याहत्तर', 'अठ्याहत्तर', 'अठ्ठेहत्तर', 'atthyahattar', 'athyahattar', 'atthehattar', 'अठहत्तर', 'अठ्ठहत्तर', 'athhattar', 'atthhattar', 'athhatar',
    'ଅଠସ୍ତରି', 'athastari', 'আটাত্তর', 'atattor', 'ઇઠ્યોતેર', 'અઠ્યોતેર', 'ithyoter', 'athyoter',
  ]],
  [79, [
    'एकोणऐंशी', 'एकुणऐंशी', 'एकोणऐशी', 'ekonainshi', 'ekonaishi', 'ekunainshi', 'उनासी', 'उन्यासी', 'उन्नासी', 'unasi', 'unaasi', 'unyasi', 'unnasi',
    'ଅଣାଅଶୀ', 'ଅଣଅଶୀ', 'anaashi', 'anaasi', 'ঊনআশি', 'উনাশি', 'unoashi', 'unashi', 'ઓગણ્યાએંશી', 'oganyaenshi',
  ]],

  [80, [
    'eighty', 'ऐंशी', 'ऐशी', 'ainshi', 'aishi', 'ainshee', 'aishee', 'अस्सी', 'assi', 'assee',
    'எண்பது', 'எண்பத்து', 'enbathu', 'enpathu', 'enbaththu', 'ఎనభై', 'enabhai', 'ଅଶୀ', 'ashi', 'আশি', 'aashi', 'એંશી', 'enshi', 'aenshi',
  ]],
  [81, [
    'एक्क्याऐंशी', 'एकाऐंशी', 'एक्काऐंशी', 'एक्क्यायशी', 'ekkyaainshi', 'ekyaainshi', 'ekaainshi', 'ekkaainshi', 'ekkyainshi', 'इक्यासी', 'एक्यासी', 'ikyasi', 'ikyaasi', 'ekyasi', 'ekyaasi',
    'ଏକାଅଶୀ', 'ekaashi', 'ekashi', 'একাশি', 'એક્યાસી',
  ]],
  [82, [
    'ब्याऐंशी', 'बाऐंशी', 'ब्यायशी', 'ब्याऐशी', 'byaainshi', 'byainshi', 'baainshi', 'byaaishi', 'बयासी', 'ब्यासी', 'bayasi', 'bayaasi', 'byasi', 'byaasi',
    'ବୟାଅଶୀ', 'ବୟାଶୀ', 'bayaashi', 'bayashi', 'বিরাশি', 'birashi', 'બ્યાસી',
  ]],
  [83, [
    'त्र्याऐंशी', 'त्र्यायशी', 'त्रेऐंशी', 'त्र्याऐशी', 'tryaainshi', 'tryainshi', 'treainshi', 'tryaaishi', 'तिरासी', 'तरासी', 'tirasi', 'tiraasi', 'tarasi',
    'ତେୟାଅଶୀ', 'ତେୟାଶୀ', 'teyaashi', 'teyashi', 'তিরাশি', 'ત્યાસી', 'tyasi',
  ]],
  [84, [
    'चौऱ्याऐंशी', 'चवऱ्याऐंशी', 'चौरयाऐंशी', 'चौऱ्यायशी', 'chauryaainshi', 'chavryaainshi', 'chauryainshi', 'chouryainshi', 'चौरासी', 'chaurasi', 'chauraasi', 'chourasi', 'chouraasi',
    'ଚଉରାଅଶୀ', 'ଚଉରାଶୀ', 'চুরাশি', 'churashi', 'ચોર્યાસી', 'choryasi',
  ]],
  [85, [
    'पंच्याऐंशी', 'पंचाऐंशी', 'पंच्यायशी', 'पंच्याऐशी', 'panchyaainshi', 'panchyainshi', 'panchaainshi', 'panchyaishi', 'पचासी', 'पिचासी', 'पच्यासी', 'pachasi', 'pachaasi', 'pichasi', 'pachyasi',
    'ପଞ୍ଚାଅଶୀ', 'ପଞ୍ଚାଶୀ', 'panchaashi', 'panchashi', 'পঁচাশি', 'pochashi', 'પંચાસી', 'panchasi',
  ]],
  [86, [
    'शहाऐंशी', 'श्याऐंशी', 'सहाऐंशी', 'शाऐंशी', 'shahaainshi', 'shyaainshi', 'sahaainshi', 'shaainshi', 'छियासी', 'छ्यासी', 'chhiyasi', 'chhiyaasi', 'chhyasi', 'chiyasi',
    'ଛୟାଅଶୀ', 'ଛୟାଶୀ', 'chhayaashi', 'chhayashi', 'ছিয়াশি', 'chhiyashi', 'છ્યાસી',
  ]],
  [87, [
    'सत्त्याऐंशी', 'सत्याऐंशी', 'सत्त्यायशी', 'सत्याऐशी', 'sattyaainshi', 'satyaainshi', 'sattyainshi', 'satyainshi', 'सत्तासी', 'सतासी', 'sattasi', 'sattaasi', 'satasi', 'sataasi',
    'ସତାଅଶୀ', 'ସତାଶୀ', 'sataashi', 'satashi', 'সাতাশি', 'સત્યાસી', 'satyasi',
  ]],
  [88, [
    'अठ्ठ्याऐंशी', 'अठ्याऐंशी', 'अठ्ठ्यायशी', 'अठ्ठ्याऐशी', 'atthyaainshi', 'athyaainshi', 'atthyainshi', 'athyainshi', 'अठासी', 'अट्ठासी', 'athasi', 'athaasi', 'atthasi', 'atthaasi',
    'ଅଠାଅଶୀ', 'ଅଠାଶୀ', 'athaashi', 'athashi', 'আটাশি', 'atashi', 'aatashi', 'અઠ્યાસી', 'athyasi',
  ]],
  [89, [
    'एकोणनव्वद', 'एकुणनव्वद', 'ekonnavvad', 'ekunnavvad', 'ekonnavad', 'नवासी', 'नवासि', 'navasi', 'navaasi', 'nawasi', 'nawaasi',
    'ଅଣାନବେ', 'ananabe', 'ঊননব্বই', 'উননব্বই', 'unonobboi', 'unnobboi', 'નેવ્યાસી', 'nevyasi',
  ]],

  [90, [
    'ninety', 'नव्वद', 'navvad', 'navad', 'nawwad', 'nawad', 'नब्बे', 'नव्वे', 'nabbe', 'nabbey', 'navve',
    'தொண்ணூறு', 'தொண்ணூற்று', 'thonnooru', 'thonnuru', 'thonnoorru', 'thonnutru', 'తొంభై', 'tombhai', 'thombhai', 'ନବେ', 'nabe', 'নব্বই', 'nobboi', 'નેવું', 'nevu',
  ]],
  [91, [
    'एक्क्याण्णव', 'एक्याण्णव', 'एक्क्यान्नव', 'एक्यान्नव', 'ekkyannav', 'ekyannav', 'ekkyanav', 'ekyanav', 'ekkyannaw', 'इक्यानवे', 'इक्यानबे', 'इक्यान्नवे', 'एक्यानवे', 'ikyanve', 'ikyanbe', 'ikyaanve', 'ikyanwe', 'ekyanve',
    'ଏକାନବେ', 'ekanabe', 'একানব্বই', 'ekanobboi', 'એકાણું', 'ekanu',
  ]],
  [92, [
    'ब्याण्णव', 'ब्यान्नव', 'बाण्णव', 'byannav', 'byanav', 'byannaw', 'bannav', 'बानवे', 'ब्यानवे', 'बानबे', 'banve', 'baanve', 'byanve', 'banbe', 'banwe',
    'ବୟାନବେ', 'bayanabe', 'বিরানব্বই', 'biranobboi', 'બાણું', 'banu',
  ]],
  [93, [
    'त्र्याण्णव', 'त्र्यान्नव', 'त्र्याणव', 'tryannav', 'tryanav', 'tryannaw', 'तिरानवे', 'तिरानबे', 'त्रियानवे', 'tiranve', 'tiraanve', 'tiranbe', 'tiranwe', 'triyanve',
    'ତେୟାନବେ', 'teyanabe', 'তিরানব্বই', 'tiranobboi', 'ત્રાણું', 'tranu',
  ]],
  [94, [
    'चौऱ्याण्णव', 'चवऱ्याण्णव', 'चौऱ्यान्नव', 'चौरयाण्णव', 'chauryannav', 'chavryannav', 'chouryannav', 'chauryanav', 'चौरानवे', 'चौरानबे', 'chauranve', 'chauraanve', 'chouranve', 'chauranbe', 'chauranwe',
    'ଚଉରାନବେ', 'ଚୌରାନବେ', 'chauranabe', 'চুরানব্বই', 'churanobboi', 'ચોરાણું', 'choranu',
  ]],
  [95, [
    'पंच्याण्णव', 'पंचाण्णव', 'पंच्यान्नव', 'panchyannav', 'panchannav', 'panchyanav', 'panchyannaw', 'पचानवे', 'पच्यानवे', 'पिचानवे', 'पचानबे', 'पच्चानवे', 'pachanve', 'pachaanve', 'pachyanve', 'pichanve', 'pachanbe', 'pachanwe', 'pachchanve',
    'ପଞ୍ଚାନବେ', 'panchanabe', 'পঁচানব্বই', 'pochanobboi', 'પંચાણું', 'panchanu',
  ]],
  [96, [
    'शहाण्णव', 'श्याण्णव', 'शहाणव', 'शहान्नव', 'shahannav', 'shyannav', 'shahanav', 'shahannaw', 'छियानवे', 'छ्यानवे', 'छियानबे', 'chhiyanve', 'chhiyaanve', 'chhyanve', 'chiyanve', 'chhiyanbe', 'chhiyanwe',
    'ଛୟାନବେ', 'chhayanabe', 'ছিয়ানব্বই', 'chhiyanobboi', 'છન્નું', 'chhannu',
  ]],
  [97, [
    'सत्त्याण्णव', 'सत्याण्णव', 'सत्त्यान्नव', 'सत्यान्नव', 'sattyannav', 'satyannav', 'sattyanav', 'sattyannaw', 'सत्तानवे', 'सतानवे', 'सत्तानबे', 'sattanve', 'sattaanve', 'satanve', 'sattanbe', 'sattanwe',
    'ସତାନବେ', 'satanabe', 'সাতানব্বই', 'satanobboi', 'સત્તાણું', 'sattanu',
  ]],
  [98, [
    'अठ्ठ्याण्णव', 'अठ्याण्णव', 'अठ्ठ्यान्नव', 'अठ्यान्नव', 'atthyannav', 'athyannav', 'atthyanav', 'atthyannaw', 'अट्ठानवे', 'अठानवे', 'अठ्ठानवे', 'अट्ठानबे', 'atthanve', 'atthaanve', 'athanve', 'atthanbe', 'atthanwe',
    'ଅଠାନବେ', 'athanabe', 'আটানব্বই', 'atanobboi', 'અઠ્ઠાણું', 'atthanu',
  ]],
  [99, [
    'नव्व्याण्णव', 'नव्याण्णव', 'नव्व्यान्नव', 'navvyannav', 'navyannav', 'navyanav', 'nawwyannav', 'navvyannaw', 'निन्यानवे', 'निन्यान्नवे', 'निन्यानबे', 'ninyanve', 'ninyaanve', 'ninyanbe', 'ninyanwe',
    'ଅଣେଶତ', 'anesata', 'aneshata', 'নিরানব্বই', 'niranobboi', 'નવ્વાણું', 'navvanu',
  ]],
];

const TAMIL_PREFIXES: readonly (readonly [number, string, string, string, string])[] = [
  // [tensValue, nativeStemConsonant, nativeStemVowel, romanStemConsonant, romanStemVowel]
  [20, 'இருபத்து', 'இருபத்த', 'irupathu', 'irupath'],
  [30, 'முப்பத்து', 'முப்பத்த', 'muppathu', 'muppath'],
  [40, 'நாற்பத்து', 'நாற்பத்த', 'naarpathu', 'naarpath'],
  [50, 'ஐம்பத்து', 'ஐம்பத்த', 'aimbathu', 'aimbath'],
  [60, 'அறுபத்து', 'அறுபத்த', 'arupathu', 'arupath'],
  [70, 'எழுபத்து', 'எழுபத்த', 'ezhupathu', 'ezhupath'],
  [80, 'எண்பத்து', 'எண்பத்த', 'enbathu', 'enbath'],
  [90, 'தொண்ணூற்று', 'தொண்ணூற்ற', 'thonnoorru', 'thonnoorr'],
];

const TAMIL_SUFFIXES: readonly (readonly [
  number,
  boolean,
  readonly string[],
  readonly string[],
])[] = [
  // [unitValue, startsWithVowel, nativeOnes, romanOnes]
  [1, true, ['ஒன்று', 'ஒண்ணு'], ['ondru', 'onnu']],
  [2, true, ['இரண்டு', 'ரெண்டு'], ['irandu', 'rendu']],
  [3, false, ['மூன்று', 'மூணு'], ['moondru', 'moonu']],
  [4, false, ['நான்கு', 'நாலு'], ['naangu', 'naalu']],
  [5, true, ['ஐந்து', 'அஞ்சு'], ['aindhu', 'ainthu', 'anju']],
  [6, true, ['ஆறு'], ['aaru']],
  [7, true, ['ஏழு'], ['ezhu', 'elu']],
  [8, true, ['எட்டு'], ['ettu']],
  [9, true, ['ஒன்பது'], ['onbathu', 'ombathu']],
];

const TELUGU_PREFIXES: readonly (readonly [
  number,
  readonly string[],
  readonly string[],
])[] = [
  [20, ['ఇరవై'], ['iravai']],
  [30, ['ముప్పై'], ['muppai']],
  [40, ['నలభై'], ['nalabhai']],
  [50, ['యాభై'], ['yaabhai', 'yabhai']],
  [60, ['అరవై'], ['aravai']],
  [70, ['డెబ్బై'], ['debbai']],
  [80, ['ఎనభై'], ['enabhai']],
  [90, ['తొంభై'], ['tombhai', 'thombhai']],
];

const TELUGU_SUFFIXES: readonly (readonly [
  number,
  readonly string[],
  readonly string[],
])[] = [
  [1, ['ఒకటి'], ['okati']],
  [2, ['రెండు'], ['rendu']],
  [3, ['మూడు'], ['moodu']],
  [4, ['నాలుగు'], ['naalugu', 'nalugu']],
  [5, ['ఐదు'], ['aidu', 'ayidu']],
  [6, ['ఆరు'], ['aaru']],
  [7, ['ఏడు'], ['edu', 'yedu']],
  [8, ['ఎనిమిది'], ['enimidi']],
  [9, ['తొమ్మిది'], ['thommidi', 'tommidi']],
];

/** Optional language-specific disambiguation overrides for cross-language Roman homographs. */
export const LANGUAGE_NUMBER_OVERRIDES: Partial<
  Record<Language, Readonly<Record<string, number>>>
> = {
  gu: {
    sattar: 17,
    be: 2,
  },
  or: {
    naa: 9,
  },
};

const TAMIL_VOWEL_TO_MATRA: Readonly<Record<string, string>> = {
  அ: '',
  ஆ: '\u0BBE',
  இ: '\u0BBF',
  ஈ: '\u0BC0',
  உ: '\u0BC1',
  ஊ: '\u0BC2',
  எ: '\u0BC6',
  ஏ: '\u0BC7',
  ஐ: '\u0BC8',
  ஒ: '\u0BCA',
  ஓ: '\u0BCB',
  ஔ: '\u0BCC',
};

function addNormalizedAlias(
  lookup: Record<string, number>,
  rawAlias: string,
  value: number,
): void {
  const normalized = rawAlias
    .normalize('NFC')
    .replace(/[\u200C\u200D]/g, '')
    .toLowerCase();
  const existing = lookup[normalized];
  if (existing !== undefined && existing !== value) {
    throw new Error(
      `Conflicting number lookup alias "${normalized}" for ${existing} and ${value}`,
    );
  }
  lookup[normalized] = value;
}

function buildLookup(): Record<string, number> {
  const lookup: Record<string, number> = {};

  for (const [value, aliases] of NUMBER_ENTRIES_0_TO_99) {
    for (const rawAlias of aliases) {
      addNormalizedAlias(lookup, rawAlias, value);
    }
  }

  // Hyphenless single-token English compounds (e.g., "twentyfive").
  for (const [tensWord, tensValue] of Object.entries(ENGLISH_TENS)) {
    for (const [onesWord, onesValue] of Object.entries(ENGLISH_ONES)) {
      addNormalizedAlias(lookup, `${tensWord}${onesWord}`, tensValue + onesValue);
    }
  }

  // Tamil 21..99 single-word sandhi + spoken variants (native & Roman).
  for (const [tensVal, natCons, natVowel, romCons, romVowel] of TAMIL_PREFIXES) {
    for (const [onesVal, startsWithVowel, natOnes, romOnes] of TAMIL_SUFFIXES) {
      const value = tensVal + onesVal;
      for (const oneNat of natOnes) {
        const leadingMatra = TAMIL_VOWEL_TO_MATRA[oneNat.slice(0, 1)];
        if (leadingMatra !== undefined) {
          addNormalizedAlias(
            lookup,
            `${natVowel}${leadingMatra}${oneNat.slice(1)}`,
            value,
          );
        } else {
          addNormalizedAlias(lookup, `${natCons}${oneNat}`, value);
          if (oneNat === 'ரெண்டு') {
            addNormalizedAlias(lookup, `${natVowel}\u0BBF${oneNat}`, value);
          }
        }
      }
      for (const oneRom of romOnes) {
        addNormalizedAlias(lookup, `${romCons}${oneRom}`, value);
        if (startsWithVowel) {
          addNormalizedAlias(lookup, `${romVowel}${oneRom}`, value);
        }
      }
    }
  }

  // Colloquial Tamil & common STT fused forms for key diagnostic numbers.
  addNormalizedAlias(lookup, 'இருபத்தஞ்சு', 25);
  addNormalizedAlias(lookup, 'இருவத்தைந்து', 25);
  addNormalizedAlias(lookup, 'நாப்பத்திமூணு', 43);
  addNormalizedAlias(lookup, 'நாற்பத்திமூன்று', 43);
  addNormalizedAlias(lookup, 'அம்பத்துமூணு', 53);
  addNormalizedAlias(lookup, 'அம்பத்திமூணு', 53);
  addNormalizedAlias(lookup, 'irupaththaindhu', 25);
  addNormalizedAlias(lookup, 'muppaththaindhu', 35);
  addNormalizedAlias(lookup, 'muppaththettu', 38);
  addNormalizedAlias(lookup, 'naarpattirandu', 42);
  addNormalizedAlias(lookup, 'nappathirendu', 42);
  addNormalizedAlias(lookup, 'nappathimoonu', 43);
  addNormalizedAlias(lookup, 'naarpattumoonu', 43);
  addNormalizedAlias(lookup, 'aimbaththumoonu', 53);
  addNormalizedAlias(lookup, 'ambathimoonu', 53);

  // Telugu 21..99 single-word fused forms (native & Roman).
  for (const [tensVal, natPrefixes, romPrefixes] of TELUGU_PREFIXES) {
    for (const [onesVal, natOnes, romOnes] of TELUGU_SUFFIXES) {
      const value = tensVal + onesVal;
      for (const pNat of natPrefixes) {
        for (const oNat of natOnes) {
          addNormalizedAlias(lookup, `${pNat}${oNat}`, value);
        }
      }
      for (const pRom of romPrefixes) {
        for (const oRom of romOnes) {
          addNormalizedAlias(lookup, `${pRom}${oRom}`, value);
        }
      }
    }
  }

  return lookup;
}

/**
 * Deterministic lookup dictionary mapping English, Marathi, Hindi, Tamil, Telugu,
 * Odia, Bengali, and Gujarati number words (native scripts + Roman variants) to 0..99.
 */
export const NUMBER_LOOKUP_0_TO_99: Record<string, number> = buildLookup();
