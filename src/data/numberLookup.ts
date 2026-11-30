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

const NUMBER_ENTRIES_0_TO_99: readonly (readonly [number, readonly string[]])[] = [
  [0, ['zero', 'शून्य', 'झिरो', 'shunya', 'shoonya', 'sunya', 'सिफर', 'ज़ीरो', 'जीरो', 'sifar', 'sifr']],
  [1, ['one', 'एक', 'ek', 'yek']],
  [2, ['two', 'दोन', 'don', 'दो', 'do', 'doo']],
  [3, ['three', 'तीन', 'teen', 'tin']],
  [4, ['four', 'चार', 'char', 'chaar']],
  [5, ['five', 'पाच', 'pach', 'paach', 'पाँच', 'पांच', 'panch', 'paanch']],
  [6, ['six', 'सहा', 'saha', 'sahaa', 'छह', 'छे', 'छः', 'chhah', 'chhe', 'che', 'cheh', 'chheh']],
  [7, ['seven', 'सात', 'sat', 'saat']],
  [8, ['eight', 'आठ', 'aath', 'ath']],
  [9, ['nine', 'नऊ', 'नउ', 'nau', 'naoo', 'nav', 'नौ', 'nao']],

  [10, ['ten', 'दहा', 'daha', 'dahaa', 'दस', 'das', 'dass']],
  [11, ['eleven', 'अकरा', 'akra', 'akara', 'akaraa', 'ग्यारह', 'ग्यारा', 'gyarah', 'gyara', 'gyaraah']],
  [12, ['twelve', 'बारा', 'bara', 'baara', 'baraa', 'बारह', 'barah', 'baarah']],
  [13, ['thirteen', 'तेरा', 'tera', 'teraa', 'तेरह', 'terah', 'teerah']],
  [14, ['fourteen', 'चौदा', 'chauda', 'chouda', 'चौदह', 'chaudah', 'choudah']],
  [15, ['fifteen', 'पंधरा', 'pandhra', 'pandhara', 'pandhraa', 'पंद्रह', 'पन्द्रह', 'पंदरा', 'pandrah', 'pandra', 'pandarah']],
  [16, ['sixteen', 'सोळा', 'sola', 'solaa', 'shola', 'सोलह', 'सोला', 'solah', 'soolah']],
  [17, ['seventeen', 'सतरा', 'satra', 'satara', 'satraa', 'सत्रह', 'सत्तरह', 'सतरा', 'satrah', 'satarah']],
  [18, ['eighteen', 'अठरा', 'athra', 'athara', 'athraa', 'अठारह', 'अट्ठारह', 'अठारा', 'atharah', 'athara', 'attharah', 'aatharah']],
  [19, ['nineteen', 'एकोणीस', 'एकोणिस', 'एकुणीस', 'ekonis', 'ekonees', 'ekunis', 'ekunees', 'उन्नीस', 'उन्निस', 'unnis', 'unnees', 'unees', 'unis']],

  [20, ['twenty', 'वीस', 'विस', 'vis', 'vees', 'wis', 'wees', 'बीस', 'बिस', 'bis', 'bees']],
  [21, ['एकवीस', 'एकविस', 'ekvis', 'ekvees', 'ekwis', 'ekwees', 'इक्कीस', 'इकिस', 'इक्किस', 'ikkis', 'ikkees', 'ikis', 'ikees']],
  [22, ['बावीस', 'बाविस', 'bavis', 'bavees', 'baavis', 'baavees', 'bawis', 'बाईस', 'बाइस', 'bais', 'baais', 'baees', 'bayees']],
  [23, ['तेवीस', 'तेविस', 'tevis', 'tevees', 'tewis', 'tewees', 'तेईस', 'तेइस', 'teis', 'teees', 'teyis', 'teyees']],
  [24, ['चोवीस', 'चौवीस', 'चोविस', 'chovis', 'chovees', 'chauvis', 'chauvees', 'chowis', 'चौबीस', 'चौबिस', 'chaubis', 'chaubees', 'choubis', 'choubees']],
  [25, ['पंचवीस', 'पंचविस', 'पांचवीस', 'पचवीस', 'panchvis', 'panchvees', 'pachvis', 'pachvees', 'panchwis', 'panchwees', 'पच्चीस', 'पचीस', 'पच्चिस', 'pachees', 'pachchis', 'pachis', 'pacchis', 'pacchees']],
  [26, ['सव्वीस', 'सव्विस', 'सवीस', 'savvis', 'savvees', 'savis', 'savees', 'sawwis', 'छब्बीस', 'छबिस', 'छब्बिस', 'chhabbis', 'chhabbees', 'chhabis', 'chabees', 'chabbis', 'chabis']],
  [27, ['सत्तावीस', 'सत्ताविस', 'सतावीस', 'sattavis', 'sattavees', 'satavis', 'satavees', 'sattawis', 'सत्ताईस', 'सताईस', 'सत्ताइस', 'sattais', 'sattaees', 'satais', 'sataees']],
  [28, ['अठ्ठावीस', 'अठावीस', 'अठ्ठाविस', 'atthavis', 'atthavees', 'athavis', 'athavees', 'atthawis', 'अट्ठाईस', 'अठाईस', 'अठ्ठाईस', 'atthais', 'atthaees', 'athais', 'athaees', 'atthaais']],
  [29, ['एकोणतीस', 'एकोणतिस', 'एकुणतीस', 'ekontis', 'ekontees', 'ekuntis', 'ekuntees', 'उनतीस', 'उन्तीस', 'उनतिस', 'उन्तिस', 'untis', 'untees']],

  [30, ['thirty', 'तीस', 'तिस', 'tis', 'tees']],
  [31, ['एकतीस', 'एकतिस', 'ektis', 'ektees', 'इकतीस', 'इकत्तीस', 'iktis', 'iktees', 'ikattis']],
  [32, ['बत्तीस', 'बत्तिस', 'battis', 'battees']],
  [33, ['तेहतीस', 'तेहेतीस', 'तेतीस', 'tehtis', 'tehtees', 'tehetis', 'tehetees', 'tetis', 'tetees', 'तैंतीस', 'तैतीस', 'taintis', 'taintees', 'taitis', 'taitees', 'tentis', 'tentees']],
  [34, ['चौतीस', 'चौतिस', 'चोतीस', 'chautis', 'chautees', 'choutis', 'choutees', 'चौंतीस', 'चौंततीस', 'chauntis', 'chauntees', 'chountis', 'chountees']],
  [35, ['पस्तीस', 'पस्तिस', 'पसतीस', 'pastis', 'pastees', 'pasttis', 'pasetis', 'पैंतीस', 'पैतीस', 'पैंतिस', 'paintees', 'paintis', 'paitis', 'paitees', 'pentis', 'pentees']],
  [36, ['छत्तीस', 'छत्तिस', 'chhattis', 'chhattees', 'chattis', 'chattees']],
  [37, ['सदतीस', 'सदोतीस', 'सदतिस', 'sadtis', 'sadtees', 'sadotis', 'sadotees', 'सैंतीस', 'सैतीस', 'सैंतिस', 'saintis', 'saintees', 'saitis', 'saitees', 'sentis', 'sentees']],
  [38, ['अडतीस', 'अड़तीस', 'अडतिस', 'अड़तिस', 'अर्तीस', 'adatis', 'adatees', 'adtis', 'adtees', 'ardtis', 'ardtees', 'artis']],
  [39, ['एकोणचाळीस', 'एकोणचाळिस', 'एकुणचाळीस', 'ekonchalis', 'ekonchalees', 'ekunchalis', 'उनतालीस', 'उनतालिस', 'उन्तालीस', 'untalis', 'untalees', 'untaalis']],

  [40, ['forty', 'चाळीस', 'चाळिस', 'चालीस', 'चालिस', 'chalis', 'chalees', 'chaalis', 'chaalees']],
  [41, ['एक्केचाळीस', 'एकेचाळीस', 'एकचाळीस', 'ekkechalis', 'ekkechalees', 'ekechalis', 'ekechalees', 'ekchalis', 'इकतालीस', 'इकतालिस', 'एकतालीस', 'iktalis', 'iktalees', 'iktaalis', 'ektalis', 'ektaalis']],
  [42, ['बेचाळीस', 'बेचाळिस', 'bechalis', 'bechalees', 'bechaalis', 'बयालीस', 'बयालिस', 'ब्यालीस', 'ब्यालिस', 'bayalis', 'bayalees', 'bayaalis', 'byalis', 'byaalis']],
  [43, ['त्रेचाळीस', 'त्र्याचाळीस', 'त्रेचाळिस', 'trechalis', 'trechalees', 'trechaalis', 'tryachalis', 'तैंतालीस', 'तैतालीस', 'त्रेतालीस', 'तेतालीस', 'तैंतालिस', 'tetalis', 'tretalis', 'taintalis', 'taintaalis', 'taintalees', 'tentalis', 'taitalis']],
  [44, ['चव्वेचाळीस', 'चौवेचाळीस', 'चवेचाळीस', 'चोवेचाळीस', 'chavvechalis', 'chavechalis', 'chauvechalis', 'chavvechalees', 'चवालीस', 'चौवालीस', 'चवालिस', 'chavalis', 'chawalis', 'chauvalis', 'chauwalis', 'chawaalis', 'chavaalis']],
  [45, ['पंचेचाळीस', 'पंचेचाळिस', 'पांचेचाळीस', 'panchechalis', 'panchechalees', 'pachechalis', 'पैंतालीस', 'पैतालीस', 'पैंतालिस', 'paintalis', 'paintaalis', 'paintalees', 'paitalis', 'pentalis']],
  [46, ['शेहेचाळीस', 'सेहेचाळीस', 'सेचाळीस', 'शेचाळीस', 'shehechalis', 'sehechalis', 'sechalis', 'shechalis', 'shehechalees', 'छियालीस', 'छ्यालीस', 'छियालिस', 'छयालीस', 'chhiyalis', 'chhiyalees', 'chhiyaalis', 'chhyalis', 'chiyalis', 'chyaalis']],
  [47, ['सत्तेचाळीस', 'सतेचाळीस', 'सत्तेचाळिस', 'sattechalis', 'sattechalees', 'satechalis', 'सैंतालीस', 'सैतालीस', 'सैंतालिस', 'saintalis', 'saintaalis', 'saintalees', 'saitalis', 'sentalis']],
  [48, ['अठ्ठेचाळीस', 'अठेचाळीस', 'अठ्ठेचाळिस', 'atthechalis', 'atthechalees', 'athechalis', 'अड़तालीस', 'अडतालीस', 'अड़तालिस', 'adtalis', 'adtaalis', 'adtalees', 'ardtalis', 'ardtaalis']],
  [49, ['एकोणपन्नास', 'एकुणपन्नास', 'ekonpannas', 'ekonpannaas', 'ekunpannas', 'उनचास', 'उन्चास', 'unchas', 'unchaas']],

  [50, ['fifty', 'पन्नास', 'pannas', 'pannaas', 'पचास', 'pachas', 'pachaas']],
  [51, ['एकावन्न', 'एक्कावन्न', 'एकावन', 'ekavann', 'ekavan', 'ekkavann', 'ekawann', 'ekawan', 'इक्यावन', 'इक्यावन्न', 'एक्यावन', 'ikyavan', 'ikyawan', 'ekyavan', 'ekyawan', 'ikyavaan']],
  [52, ['बावन्न', 'बावन', 'bavann', 'bavan', 'bawann', 'bawan', 'baavann', 'baavan']],
  [53, ['त्रेपन्न', 'त्रेपन', 'त्रेपण', 'trepann', 'trepan', 'trepanna', 'trepana', 'तिरपन', 'तिरेपन', 'तीरपन', 'tirpan', 'tirepan', 'tirpann', 'teerpan']],
  [54, ['चोपन्न', 'चौपन्न', 'चोपन', 'chopann', 'chopan', 'chaupann', 'chaupan', 'chopanna', 'चौवन', 'चउवन', 'चौव्वन', 'chauvan', 'chauwan', 'chouvan', 'chouwan']],
  [55, ['पंचावन्न', 'पंचावन', 'पाचावन्न', 'panchavann', 'panchavan', 'panchawann', 'panchawan', 'पचपन', 'पच्पन', 'पचपन्न', 'pachpan', 'pachpann']],
  [56, ['छप्पन्न', 'छप्पन', 'सप्पन्न', 'chhappann', 'chhappan', 'chappan', 'chappann']],
  [57, ['सत्तावन्न', 'सत्तावन', 'सतावन्न', 'sattavann', 'sattavan', 'sattawann', 'sattawan', 'satavann', 'सतावन', 'satavan', 'satawan']],
  [58, ['अठ्ठावन्न', 'अठावन्न', 'अठ्ठावन', 'atthavann', 'atthavan', 'athavann', 'athavan', 'atthawann', 'अट्ठावन', 'अठावन', 'athawan']],
  [59, ['एकोणसाठ', 'एकुणसाठ', 'ekonsath', 'ekonsaath', 'ekunsath', 'उनसठ', 'उन्सठ', 'unsath', 'unsaath']],

  [60, ['sixty', 'साठ', 'sath', 'saath']],
  [61, ['एकसष्ट', 'एकसष्ठ', 'eksasht', 'eksashta', 'eksashth', 'eksashthaa', 'इकसठ', 'एकसठ', 'iksath', 'iksaath', 'eksath', 'eksaath']],
  [62, ['बासष्ट', 'बासष्ठ', 'basasht', 'basashta', 'baasasht', 'basashth', 'बासठ', 'basath', 'basaath', 'baasath']],
  [63, ['त्रेसष्ट', 'त्रेसष्ठ', 'तेसष्ट', 'tresasht', 'tresashta', 'tresashth', 'tesasht', 'तिरसठ', 'तिरेसठ', 'tirsath', 'tirsaath', 'tiresath']],
  [64, ['चौसष्ट', 'चौसष्ठ', 'चोसष्ट', 'chausasht', 'chausashta', 'chousasht', 'chausashth', 'चौंसठ', 'चौसठ', 'chaunsath', 'chounsath', 'chausath', 'chaunsaath']],
  [65, ['पासष्ट', 'पासष्ठ', 'पांसष्ट', 'pasasht', 'pasashta', 'paasasht', 'pasashth', 'पैंसठ', 'पैसठ', 'painsath', 'painsaath', 'paisath', 'pensath']],
  [66, ['सहासष्ट', 'सहासष्ठ', 'सासष्ट', 'sahasasht', 'sahasashta', 'sasasht', 'sahasashth', 'छियासठ', 'छ्यासठ', 'chhiyasath', 'chhiyasaath', 'chhyasath', 'chiyasath']],
  [67, ['सदुसष्ट', 'सदुसष्ठ', 'सदोसष्ट', 'sadusasht', 'sadusashta', 'sadosasht', 'sadusashth', 'सड़सठ', 'सडसठ', 'सरसठ', 'sadsath', 'sadsaath', 'sarsath', 'sardsath']],
  [68, ['अडुसष्ट', 'अडुसष्ठ', 'अडूसष्ट', 'अड़ुसष्ट', 'adusasht', 'adusashta', 'adoosasht', 'adusashth', 'अड़सठ', 'अडसठ', 'अरसठ', 'adsath', 'adsaath', 'ardsath', 'arsath']],
  [69, ['एकोणसत्तर', 'एकुणसत्तर', 'ekonsattar', 'ekunsattar', 'उनहत्तर', 'उन्हत्तर', 'unhattar', 'unhatar']],

  [70, ['seventy', 'सत्तर', 'sattar', 'satar']],
  [71, ['एक्काहत्तर', 'एकाहत्तर', 'एकहत्तर', 'ekkahattar', 'ekahattar', 'ekhattar', 'इकहत्तर', 'ikhattar', 'ikhatar']],
  [72, ['बाहत्तर', 'बहात्तर', 'बहत्तर', 'bahattar', 'baahattar', 'bahatar']],
  [73, ['त्र्याहत्तर', 'त्रेहत्तर', 'त्याहत्तर', 'tryahattar', 'trehattar', 'tyahattar', 'तिहत्तर', 'तेहत्तर', 'tihattar', 'tehattar', 'tihatar']],
  [74, ['चौऱ्याहत्तर', 'चौरेहत्तर', 'चवऱ्याहत्तर', 'chauryahattar', 'chouryahattar', 'chaurehattar', 'chavryahattar', 'चौहत्तर', 'chauhattar', 'chouhattar', 'chauhatar']],
  [75, ['पंच्याहत्तर', 'पंचाहत्तर', 'पंचेहत्तर', 'panchyahattar', 'panchahattar', 'panchehattar', 'panchyaahattar', 'पचहत्तर', 'पिचहत्तर', 'pachhattar', 'pichhattar', 'pachhatar']],
  [76, ['शहात्तर', 'श्याहत्तर', 'सहात्तर', 'शहत्तर', 'shahattar', 'shyahattar', 'sahattar', 'shahatar', 'छिहत्तर', 'छहत्तर', 'chhihattar', 'chahattar', 'chhattar', 'chhihatar']],
  [77, ['सत्याहत्तर', 'सत्त्याहत्तर', 'सत्तेहत्तर', 'satyahattar', 'sattyahattar', 'sattehattar', 'सतहत्तर', 'सत्तहत्तर', 'sathattar', 'sattahattar', 'sathatar']],
  [78, ['अठ्ठ्याहत्तर', 'अठ्याहत्तर', 'अठ्ठेहत्तर', 'atthyahattar', 'athyahattar', 'atthehattar', 'अठहत्तर', 'अठ्ठहत्तर', 'athhattar', 'atthhattar', 'athhatar']],
  [79, ['एकोणऐंशी', 'एकुणऐंशी', 'एकोणऐशी', 'ekonainshi', 'ekonaishi', 'ekunainshi', 'उनासी', 'उन्यासी', 'उन्नासी', 'unasi', 'unaasi', 'unyasi', 'unnasi']],

  [80, ['eighty', 'ऐंशी', 'ऐशी', 'ainshi', 'aishi', 'ainshee', 'aishee', 'अस्सी', 'assi', 'assee']],
  [81, ['एक्क्याऐंशी', 'एकाऐंशी', 'एक्काऐंशी', 'एक्क्यायशी', 'ekkyaainshi', 'ekyaainshi', 'ekaainshi', 'ekkaainshi', 'ekkyainshi', 'इक्यासी', 'एक्यासी', 'ikyasi', 'ikyaasi', 'ekyasi', 'ekyaasi']],
  [82, ['ब्याऐंशी', 'बाऐंशी', 'ब्यायशी', 'ब्याऐशी', 'byaainshi', 'byainshi', 'baainshi', 'byaaishi', 'बयासी', 'ब्यासी', 'bayasi', 'bayaasi', 'byasi', 'byaasi']],
  [83, ['त्र्याऐंशी', 'त्र्यायशी', 'त्रेऐंशी', 'त्र्याऐशी', 'tryaainshi', 'tryainshi', 'treainshi', 'tryaaishi', 'तिरासी', 'तरासी', 'tirasi', 'tiraasi', 'tarasi']],
  [84, ['चौऱ्याऐंशी', 'चवऱ्याऐंशी', 'चौरयाऐंशी', 'चौऱ्यायशी', 'chauryaainshi', 'chavryaainshi', 'chauryainshi', 'chouryainshi', 'चौरासी', 'chaurasi', 'chauraasi', 'chourasi', 'chouraasi']],
  [85, ['पंच्याऐंशी', 'पंचाऐंशी', 'पंच्यायशी', 'पंच्याऐशी', 'panchyaainshi', 'panchyainshi', 'panchaainshi', 'panchyaishi', 'पचासी', 'पिचासी', 'पच्यासी', 'pachasi', 'pachaasi', 'pichasi', 'pachyasi']],
  [86, ['शहाऐंशी', 'श्याऐंशी', 'सहाऐंशी', 'शाऐंशी', 'shahaainshi', 'shyaainshi', 'sahaainshi', 'shaainshi', 'छियासी', 'छ्यासी', 'chhiyasi', 'chhiyaasi', 'chhyasi', 'chiyasi']],
  [87, ['सत्त्याऐंशी', 'सत्याऐंशी', 'सत्त्यायशी', 'सत्याऐशी', 'sattyaainshi', 'satyaainshi', 'sattyainshi', 'satyainshi', 'सत्तासी', 'सतासी', 'sattasi', 'sattaasi', 'satasi', 'sataasi']],
  [88, ['अठ्ठ्याऐंशी', 'अठ्याऐंशी', 'अठ्ठ्यायशी', 'अठ्ठ्याऐशी', 'atthyaainshi', 'athyaainshi', 'atthyainshi', 'athyainshi', 'अठासी', 'अट्ठासी', 'athasi', 'athaasi', 'atthasi', 'atthaasi']],
  [89, ['एकोणनव्वद', 'एकुणनव्वद', 'ekonnavvad', 'ekunnavvad', 'ekonnavad', 'नवासी', 'नवासि', 'navasi', 'navaasi', 'nawasi', 'nawaasi']],

  [90, ['ninety', 'नव्वद', 'navvad', 'navad', 'nawwad', 'nawad', 'नब्बे', 'नव्वे', 'nabbe', 'nabbey', 'navve']],
  [91, ['एक्क्याण्णव', 'एक्याण्णव', 'एक्क्यान्नव', 'एक्यान्नव', 'ekkyannav', 'ekyannav', 'ekkyanav', 'ekyanav', 'ekkyannaw', 'इक्यानवे', 'इक्यानबे', 'इक्यान्नवे', 'एक्यानवे', 'ikyanve', 'ikyanbe', 'ikyaanve', 'ikyanwe', 'ekyanve']],
  [92, ['ब्याण्णव', 'ब्यान्नव', 'बाण्णव', 'byannav', 'byanav', 'byannaw', 'bannav', 'बानवे', 'ब्यानवे', 'बानबे', 'banve', 'baanve', 'byanve', 'banbe', 'banwe']],
  [93, ['त्र्याण्णव', 'त्र्यान्नव', 'त्र्याणव', 'tryannav', 'tryanav', 'tryannaw', 'तिरानवे', 'तिरानबे', 'त्रियानवे', 'tiranve', 'tiraanve', 'tiranbe', 'tiranwe', 'triyanve']],
  [94, ['चौऱ्याण्णव', 'चवऱ्याण्णव', 'चौऱ्यान्नव', 'चौरयाण्णव', 'chauryannav', 'chavryannav', 'chouryannav', 'chauryanav', 'चौरानवे', 'चौरानबे', 'chauranve', 'chauraanve', 'chouranve', 'chauranbe', 'chauranwe']],
  [95, ['पंच्याण्णव', 'पंचाण्णव', 'पंच्यान्नव', 'panchyannav', 'panchannav', 'panchyanav', 'panchyannaw', 'पचानवे', 'पच्यानवे', 'पिचानवे', 'पचानबे', 'पच्चानवे', 'pachanve', 'pachaanve', 'pachyanve', 'pichanve', 'pachanbe', 'pachanwe', 'pachchanve']],
  [96, ['शहाण्णव', 'श्याण्णव', 'शहाणव', 'शहान्नव', 'shahannav', 'shyannav', 'shahanav', 'shahannaw', 'छियानवे', 'छ्यानवे', 'छियानबे', 'chhiyanve', 'chhiyaanve', 'chhyanve', 'chiyanve', 'chhiyanbe', 'chhiyanwe']],
  [97, ['सत्त्याण्णव', 'सत्याण्णव', 'सत्त्यान्नव', 'सत्यान्नव', 'sattyannav', 'satyannav', 'sattyanav', 'sattyannaw', 'सत्तानवे', 'सतानवे', 'सत्तानबे', 'sattanve', 'sattaanve', 'satanve', 'sattanbe', 'sattanwe']],
  [98, ['अठ्ठ्याण्णव', 'अठ्याण्णव', 'अठ्ठ्यान्नव', 'अठ्यान्नव', 'atthyannav', 'athyannav', 'atthyanav', 'atthyannaw', 'अट्ठानवे', 'अठानवे', 'अठ्ठानवे', 'अट्ठानबे', 'atthanve', 'atthaanve', 'athanve', 'atthanbe', 'atthanwe']],
  [99, ['नव्व्याण्णव', 'नव्याण्णव', 'नव्व्यान्नव', 'navvyannav', 'navyannav', 'navyanav', 'nawwyannav', 'navvyannaw', 'निन्यानवे', 'निन्यान्नवे', 'निन्यानबे', 'ninyanve', 'ninyaanve', 'ninyanbe', 'ninyanwe']],
];

function buildLookup(): Record<string, number> {
  const lookup: Record<string, number> = {};

  for (const [value, aliases] of NUMBER_ENTRIES_0_TO_99) {
    for (const rawAlias of aliases) {
      const normalized = rawAlias.normalize('NFC').toLowerCase();
      lookup[normalized] = value;
    }
  }

  // Also include hyphenless single-token English compounds (e.g., "twentyfive").
  for (const [tensWord, tensValue] of Object.entries(ENGLISH_TENS)) {
    for (const [onesWord, onesValue] of Object.entries(ENGLISH_ONES)) {
      lookup[`${tensWord}${onesWord}`] = tensValue + onesValue;
    }
  }

  return lookup;
}

/**
 * Deterministic lookup dictionary mapping English, Marathi, Hindi, and common phonetic/STT
 * number words (both Devanagari and Roman) to integers in 0..99.
 */
export const NUMBER_LOOKUP_0_TO_99: Record<string, number> = buildLookup();

