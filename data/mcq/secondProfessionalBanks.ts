import type { QuizQuestion } from "../../components/quiz/QuizPlayer";

export type ChapterPracticeSet = {
  slug: string;
  title: string;
  subtitle: string;
  syllabusTopic: string;
  questions: readonly QuizQuestion[];
};

export type SecondProfessionalSubject = {
  id: "rasa-shastra" | "roga-nidana";
  title: string;
  hindiTitle: string;
  description: string;
  subjectCode: string;
  sourceUrl: string;
  safetyNote: string;
  papers: readonly { label: string; curriculumPage: number; previousPaperSlug?: string }[];
  chapters: readonly ChapterPracticeSet[];
};

const questionReferences = {
  process: { reference: "NCISM AyUG-RB, Paper 1 Topic 2 • Prakriya Paribhasha", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=6" },
  bhasma: { reference: "NCISM AyUG-RB, Paper 1 Topic 2 • Pramanikarana Paribhasha and Bhasma Pariksha", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=6" },
  parada: { reference: "NCISM AyUG-RB, Paper 1 Topic 2 • Parada Samskara and Parada Bandha", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=6" },
  patana: { reference: "NCISM AyUG-RB, Paper 1 Topic 4 • Patana Yantra", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=7" },
  hingula: { reference: "NCISM AyUG-RB, Paper 1 Topic 8 • Parada and Hingula", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=10" },
  kalpana: { reference: "Charaka Samhita, Sutra Sthana 4.7 • Five Kashaya forms", referenceUrl: "https://www.carakasamhitaonline.com/index.php?title=Shadvirechanashatashritiya_Adhyaya" },
  hima: { reference: "Sharangadhara Samhita, Madhyama Khanda 4.1 • Hima", referenceUrl: "https://www.vedicsamhita.in/ayurveda/sharngadhara/2/4" },
  phanta: { reference: "Sharangadhara Samhita, Madhyama Khanda 3.1 • Phanta", referenceUrl: "https://www.vedicsamhita.in/ayurveda/sharngadhara/2/3" },
  dosage: { reference: "NCISM AyUG-RB, Paper 1 Topic 6 • Primary and Secondary Dosage Forms", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=9" },
  nidana: { reference: "Charaka Samhita, Nidana Sthana 1.12 • Jwara Nidana", referenceUrl: "https://www.carakasamhitaonline.com/index.php?title=Jwara_Nidana_Adhyaya" },
  nidanaAvoidance: { reference: "Sushruta Samhita, Uttara Tantra 1 • Aupadravika", referenceUrl: "https://www.vedicsamhita.in/ayurveda/susruta/6/1" },
  trividha: { reference: "Ashtanga Hridaya, Sutra Sthana 1.22 • Ayushkamiya", referenceUrl: "https://www.vedicsamhita.in/ayurveda/ahrdaya/1/1" },
  ashtavidha: { reference: "NCISM AyUG-RN, Paper 1 Topic 3 • Methods of Rogi Pariksha", referenceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RN.pdf#page=19" },
  dashavidha: { reference: "Charaka Samhita, Vimana Sthana 8 • Dashavidha Rogi Pariksha", referenceUrl: "https://www.carakasamhitaonline.com/index.php/Rogabhishagjitiya_Vimana" },
  ama: { reference: "Ashtanga Hridaya, Sutra Sthana 13.25 • Doṣopakramaṇīya", referenceUrl: "https://www.vedicsamhita.in/ayurveda/ahrdaya/1/13" },
  srotas: { reference: "Charaka Samhita, Vimana Sthana 5.24 • Sroto Vimana", referenceUrl: "https://carakasamhitaonline.com/index.php/Sroto_Vimana" },
  rogamarga: { reference: "Charaka Samhita, Sutra Sthana 11.48 • Three Rogamargas", referenceUrl: "https://www.carakasamhitaonline.com/index.php?title=Tistraishaniya_Adhyaya" },
  kriyakala: { reference: "Sushruta Samhita, Sutra Sthana 21 • Six stages of Kriyakala", referenceUrl: "https://marudhara.iitj.ac.in/stages-of-disease-progression.html" },
} as const;

const rasaParibhasha: readonly QuizQuestion[] = [
  {
    questionText: "रसशास्त्र में 'शोधन' (Shodhana) का प्राथमिक उद्देश्य क्या है?",
    options: ["केवल रंग बदलना", "द्रव्य का निर्धारित शुद्धिकरण और आगे की प्रक्रिया के लिए संस्कार", "द्रव्य को मीठा बनाना", "केवल चूर्ण बनाना"],
    correctAnswerIndex: 1,
    explanation: "शोधन किसी द्रव्य के लिए निर्धारित पूर्व-संस्कार है। इसका उद्देश्य उसे अगली औषधीय प्रक्रिया के लिए उपयुक्त बनाना है।",
    ...questionReferences.process,
  },
  {
    questionText: "'मारण' (Marana) शब्द किस प्रक्रिया से संबंधित है?",
    options: ["द्रव्य का आसवन", "धातु-मिनरल द्रव्य को भस्म रूप में परिवर्तित करना", "केवल धुलाई", "औषधि का संग्रह"],
    correctAnswerIndex: 1,
    explanation: "मारण वह पारंपरिक प्रक्रिया है जिसका लक्ष्य धातु या खनिज द्रव्य को भस्म रूप में बदलना है।",
    ...questionReferences.process,
  },
  {
    questionText: "द्रव्य को किसी द्रव माध्यम के साथ बार-बार घोटने की प्रक्रिया कहलाती है—",
    options: ["भावना", "निर्वाप", "पातन", "छेदन"],
    correctAnswerIndex: 0,
    explanation: "भावना में किसी निर्दिष्ट द्रव माध्यम के साथ द्रव्य का घर्षण किया जाता है। निर्वाप का मुख्य लक्षण गर्म द्रव्य को बुझाना है।",
    ...questionReferences.process,
  },
  {
    questionText: "तप्त द्रव्य को निर्धारित द्रव माध्यम में बुझाने की प्रक्रिया का नाम क्या है?",
    options: ["निर्वाप", "मर्दन", "स्वेदन", "भर्जन"],
    correctAnswerIndex: 0,
    explanation: "निर्वाप की पहचान तापन के बाद द्रव में बुझाना है। मर्दन में इसके बजाय घर्षण मुख्य क्रिया होती है।",
    ...questionReferences.process,
  },
  {
    questionText: "द्रव्य को पिघलाकर किसी द्रव माध्यम में डालने की प्रक्रिया कहलाती है—",
    options: ["ढालन", "निमज्जन", "पातन", "अमृतीकरण"],
    correctAnswerIndex: 0,
    explanation: "ढालन में द्रव्य का पिघली हुई अवस्था में होना पहचान का संकेत है। निमज्जन में डुबाने की क्रिया प्रमुख होती है।",
    ...questionReferences.process,
  },
  {
    questionText: "'मर्दन' (Mardana) का सही अर्थ चुनिए।",
    options: ["सूर्य में सुखाना", "घर्षण या घोटकर सूक्ष्म करना", "ठंडे जल में रखना", "भाप से आसवन"],
    correctAnswerIndex: 1,
    explanation: "मर्दन का मुख्य आधार घर्षण या घोटना है। आसवन में वाष्प और उसके संघनन का उपयोग होता है।",
    ...questionReferences.process,
  },
  {
    questionText: "भस्म की कौन-सी परीक्षा जल की सतह पर तैरने की क्षमता देखती है?",
    options: ["रेखापूर्णता", "वारितर", "अपुनर्भव", "निश्चन्द्रत्व"],
    correctAnswerIndex: 1,
    explanation: "वारितर में भस्म के स्वयं जल की सतह पर टिकने का निरीक्षण होता है। उन्म का आकलन इसके बाद किया जाने वाला अलग परीक्षण है।",
    ...questionReferences.bhasma,
  },
  {
    questionText: "भस्म का अंगुलियों की सूक्ष्म रेखाओं में प्रवेश करना किस परीक्षा का लक्षण है?",
    options: ["रेखापूर्णता", "उन्म", "वारितर", "गतारसत्व"],
    correctAnswerIndex: 0,
    explanation: "रेखापूर्णता का संबंध कणों की सूक्ष्मता से है। भस्म अंगुली की महीन रेखाओं में भरती है।",
    ...questionReferences.bhasma,
  },
  {
    questionText: "भस्म में धात्विक चमक का अभाव किस लक्षण से व्यक्त होता है?",
    options: ["निश्चन्द्रत्व", "सुसूक्ष्मता", "उन्म", "निर्धूमत्व"],
    correctAnswerIndex: 0,
    explanation: "निश्चन्द्रत्व में धातु जैसी चमक के अभाव को देखा जाता है। यह एक पारंपरिक दृश्य परीक्षण है।",
    ...questionReferences.bhasma,
  },
  {
    questionText: "'अपुनर्भव' परीक्षा का आशय क्या है?",
    options: ["भस्म का जल में घुलना", "भस्म का पुनः मूल धातु रूप में न लौटना", "भस्म का सुगंधित होना", "भस्म का भारी होना"],
    correctAnswerIndex: 1,
    explanation: "अपुनर्भव का अर्थ निर्धारित पारंपरिक परीक्षण में मूल धात्विक अवस्था में वापस न आना है।",
    ...questionReferences.bhasma,
  },
];

const rasaParada: readonly QuizQuestion[] = [
  {
    questionText: "परद के 'अष्ट संस्कार' में संस्कारों की संख्या कितनी है?",
    options: ["5", "7", "8", "18"],
    correctAnswerIndex: 2,
    explanation: "अष्ट का अर्थ आठ है। यह नाम परद के आठ प्रारंभिक संस्कारों के समूह के लिए प्रयुक्त है।",
    ...questionReferences.parada,
  },
  {
    questionText: "परद के अष्ट संस्कारों का प्रथम संस्कार कौन-सा है?",
    options: ["स्वेदन", "मूर्छन", "दीपन", "पातन"],
    correctAnswerIndex: 0,
    explanation: "स्वेदन अष्ट संस्कारों में पहला है। मानक परीक्षा क्रम में मर्दन और मूर्छन इसके बाद आते हैं।",
    ...questionReferences.parada,
  },
  {
    questionText: "अष्ट संस्कारों में 'मर्दन' का क्रम क्या है?",
    options: ["प्रथम", "द्वितीय", "पंचम", "अष्टम"],
    correctAnswerIndex: 1,
    explanation: "मर्दन दूसरा संस्कार है। यह स्वेदन के बाद और मूर्छन से पहले आता है।",
    ...questionReferences.parada,
  },
  {
    questionText: "परद के अष्ट संस्कारों में तृतीय संस्कार है—",
    options: ["उत्थापन", "मूर्छन", "रोधन", "नियमन"],
    correctAnswerIndex: 1,
    explanation: "मूर्छन तीसरा संस्कार है। क्रम याद रखने के लिए स्वेदन → मर्दन → मूर्छन → उत्थापन का समूह उपयोगी है।",
    ...questionReferences.parada,
  },
  {
    questionText: "ऊर्ध्व, अधः और तिर्यक—ये किस प्रक्रिया के प्रमुख प्रकार हैं?",
    options: ["पातन", "मर्दन", "भावना", "अमृतीकरण"],
    correctAnswerIndex: 0,
    explanation: "ऊर्ध्व, अधः और तिर्यक पातन की दिशात्मक श्रेणियाँ हैं। नाम संकलन की दिशा बताते हैं।",
    ...questionReferences.patana,
  },
  {
    questionText: "वाष्प का ऊपर की दिशा में जाकर संघनित होना किस पातन का स्वरूप है?",
    options: ["अधःपातन", "ऊर्ध्वपातन", "तिर्यक्पातन", "निर्वाप"],
    correctAnswerIndex: 1,
    explanation: "ऊर्ध्व का अर्थ ऊपर है। ऊर्ध्वपातन में संकलन का संबंध ऊपर की दिशा से है।",
    ...questionReferences.patana,
  },
  {
    questionText: "वाष्प या पदार्थ का नीचे की दिशा में संकलन किस प्रकार के पातन से जुड़ा है?",
    options: ["ऊर्ध्वपातन", "अधःपातन", "तिर्यक्पातन", "भर्जन"],
    correctAnswerIndex: 1,
    explanation: "अधः का अर्थ नीचे है। नीचे की दिशा में संकलन अधःपातन का पहचान बिंदु है।",
    ...questionReferences.patana,
  },
  {
    questionText: "परद के अष्ट संस्कारों का अंतिम संस्कार कौन-सा है?",
    options: ["रोधन", "नियमन", "दीपन", "उत्थापन"],
    correctAnswerIndex: 2,
    explanation: "दीपन अष्ट संस्कारों का आठवाँ चरण है। नियमन सातवाँ है और दीपन से ठीक पहले आता है।",
    ...questionReferences.parada,
  },
  {
    questionText: "हिंगुल से प्राप्त परद को सामान्यतः क्या कहा जाता है?",
    options: ["हिंगुलोत्थ परद", "मृत परद", "बद्ध गंधक", "सत्त्व भस्म"],
    correctAnswerIndex: 0,
    explanation: "हिंगुलोत्थ परद नाम इसके स्रोत, हिंगुल, को दर्शाता है। यह स्रोत-आधारित पहचान है।",
    ...questionReferences.hingula,
  },
  {
    questionText: "रसशास्त्र में 'परद बन्ध' का सामान्य आशय क्या है?",
    options: ["परद को स्थिर या बद्ध अवस्था में लाना", "परद को केवल जल में रखना", "परद का रंग मापना", "परद को वनस्पति में बदलना"],
    correctAnswerIndex: 0,
    explanation: "बन्ध में मुख्य अवधारणा परद को बद्ध या स्थिर अवस्था में लाना है।",
    ...questionReferences.parada,
  },
];

const rasaKalpana: readonly QuizQuestion[] = [
  {
    questionText: "पंचविध कषाय कल्पना में निम्न में से कौन शामिल है?",
    options: ["स्वरस", "भस्म", "पिष्टि", "कुपीपाक"],
    correctAnswerIndex: 0,
    explanation: "स्वरस पाँच प्राथमिक कषाय रूपों में है। भस्म, पिष्टि और कुपीपाक इस समूह से अलग हैं।",
    ...questionReferences.kalpana,
  },
  {
    questionText: "ताजे द्रव्य को कूटकर निचोड़े गए रस को क्या कहते हैं?",
    options: ["कल्क", "स्वरस", "क्वाथ", "फाण्ट"],
    correctAnswerIndex: 1,
    explanation: "स्वरस की पहचान निकाला गया द्रव रस है। कल्क औषध द्रव्य का पेस्ट है।",
    ...questionReferences.kalpana,
  },
  {
    questionText: "पीसकर तैयार की गई गीली औषध पेस्ट कहलाती है—",
    options: ["कल्क", "हिम", "अर्क", "अवलेह"],
    correctAnswerIndex: 0,
    explanation: "कल्क में औषध द्रव्य का पिसा हुआ पेस्ट रहता है। स्वरस में निकाला गया रस प्रमुख होता है।",
    ...questionReferences.kalpana,
  },
  {
    questionText: "द्रव्य को जल के साथ उबालकर तैयार किया गया द्रव रूप है—",
    options: ["हिम", "फाण्ट", "क्वाथ", "स्वरस"],
    correctAnswerIndex: 2,
    explanation: "क्वाथ का पहचान बिंदु जल में उबालकर बनाया गया काढ़ा है। हिम शीत-संसेचन का रूप है।",
    ...questionReferences.kalpana,
  },
  {
    questionText: "बिना उबाल के ठंडे जल में निश्चित समय तक भिगोकर तैयार कल्पना कहलाती है—",
    options: ["हिम", "फाण्ट", "क्वाथ", "कल्क"],
    correctAnswerIndex: 0,
    explanation: "हिम को ठंडे जल में संसेचन से पहचाना जाता है। गर्म जल के संसेचन का रूप फाण्ट कहलाता है।",
    ...questionReferences.hima,
  },
  {
    questionText: "गर्म जल डालकर ढकने और छानने से तैयार होने वाली कल्पना कौन-सी है?",
    options: ["फाण्ट", "हिम", "स्वरस", "अर्क"],
    correctAnswerIndex: 0,
    explanation: "फाण्ट गर्म जल का संसेचन है। इसमें क्वाथ की तरह औषध द्रव्य को जल के साथ उबालना पहचान बिंदु नहीं है।",
    ...questionReferences.phanta,
  },
  {
    questionText: "निम्न में से पंचविध कषाय कल्पना का पूर्ण समूह कौन-सा है?",
    options: ["स्वरस, कल्क, क्वाथ, हिम, फाण्ट", "चूर्ण, वटी, अवलेह, आसव, अर्क", "भस्म, पिष्टि, सत्त्व, कज्जली, सिन्दूर", "तैल, घृत, वटी, पर्पटी, मलहर"],
    correctAnswerIndex: 0,
    explanation: "पाँच मूल रूप स्वरस, कल्क, क्वाथ, हिम और फाण्ट हैं। शीत और गर्म संसेचन क्रमशः हिम और फाण्ट हैं।",
    ...questionReferences.kalpana,
  },
  {
    questionText: "गाढ़ी, चाटने योग्य अर्धठोस औषध कल्पना को कहा जाता है—",
    options: ["अवलेह", "अर्क", "हिम", "क्षार"],
    correctAnswerIndex: 0,
    explanation: "अवलेह गाढ़ी और चाटने योग्य अर्धठोस कल्पना है। अर्क द्रव कल्पना है।",
    ...questionReferences.dosage,
  },
  {
    questionText: "गोली या tablet-जैसी मात्रा रूप कल्पना है—",
    options: ["वटी", "स्वरस", "क्वाथ", "फाण्ट"],
    correctAnswerIndex: 0,
    explanation: "वटी की पहचान गोली जैसे ठोस मात्रा-रूप से होती है।",
    ...questionReferences.dosage,
  },
  {
    questionText: "आसवन द्वारा प्राप्त औषधीय द्रव को सामान्यतः क्या कहा जाता है?",
    options: ["अर्क", "कल्क", "हिम", "चूर्ण"],
    correctAnswerIndex: 0,
    explanation: "अर्क आसवन से पहचाना जाता है। कल्क और हिम आसुत द्रव की श्रेणी में नहीं आते।",
    ...questionReferences.dosage,
  },
];

const rogaNidanaPanchaka: readonly QuizQuestion[] = [
  {
    questionText: "निदान पंचक में कुल कितने घटक माने जाते हैं?",
    options: ["3", "5", "6", "8"],
    correctAnswerIndex: 1,
    explanation: "पाँच घटक हैं: निदान या हेतु, पूर्वरूप, रूप, उपशय और सम्प्राप्ति।",
    ...questionReferences.nidana,
  },
  {
    questionText: "निम्न में से कौन निदान पंचक का घटक है?",
    options: ["पूर्वरूप", "दिनचर्या", "सद्वृत्त", "रसायन"],
    correctAnswerIndex: 0,
    explanation: "पूर्वरूप रोग की पूर्ण अभिव्यक्ति से पहले आने वाले संकेतों का समूह है और निदान पंचक का भाग है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "रोग उत्पन्न करने वाले कारणों को किस पद से व्यक्त किया जाता है?",
    options: ["निदान", "रूप", "उपशय", "सम्प्राप्ति"],
    correctAnswerIndex: 0,
    explanation: "इस संदर्भ में निदान का अर्थ रोगोत्पादक कारण, अर्थात् हेतु, है। सम्प्राप्ति उस कारण से रोग विकसित होने का क्रम बताती है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "रोग के पूर्ण रूप से प्रकट होने से पहले मिलने वाले संकेत कहलाते हैं—",
    options: ["रूप", "पूर्वरूप", "उपद्रव", "अरिष्ट"],
    correctAnswerIndex: 1,
    explanation: "पूर्ण अभिव्यक्ति से पहले के संकेत पूर्वरूप हैं। अभिव्यक्त रोग के स्पष्ट लक्षण रूप हैं।",
    ...questionReferences.nidana,
  },
  {
    questionText: "रोग के स्पष्ट लक्षण और चिह्न किस घटक के अंतर्गत आते हैं?",
    options: ["रूप", "निदान", "सम्प्राप्ति", "पूर्वरूप"],
    correctAnswerIndex: 0,
    explanation: "रूप, जिसे लिंग भी कहा जाता है, प्रकट रोग के पहचाने जाने वाले लक्षणों और चिह्नों को दर्शाता है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "आहार, औषध या विहार से लक्षणों में राहत या वृद्धि का परीक्षण कहलाता है—",
    options: ["उपशय-अनुपशय", "पूर्वरूप", "साध्यासाध्यता", "अरिष्ट"],
    correctAnswerIndex: 0,
    explanation: "उपशय राहत या अनुकूल प्रतिक्रिया को दर्शाता है। अनुपशय में प्रतिकूल प्रतिक्रिया या लक्षणों में वृद्धि देखी जाती है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "रोगोत्पत्ति की क्रमिक प्रक्रिया और रोग के विकास का वर्णन किससे होता है?",
    options: ["सम्प्राप्ति", "रूप", "निदान", "उपशय"],
    correctAnswerIndex: 0,
    explanation: "सम्प्राप्ति रोग बनने और विकसित होने की प्रक्रिया है। निदान यह बताता है कि उसके कारण क्या थे।",
    ...questionReferences.nidana,
  },
  {
    questionText: "निदान, पूर्वरूप, रूप, उपशय और सम्प्राप्ति—इनका संयुक्त नाम है—",
    options: ["निदान पंचक", "अष्टविध परीक्षा", "दशविध परीक्षा", "षट्क्रियाकाल"],
    correctAnswerIndex: 0,
    explanation: "इन पाँच घटकों का संयुक्त नाम निदान पंचक है। यह रोग के अध्ययन की पारंपरिक रूपरेखा है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "किस घटक से रोग के दोष-दूष्य सम्मूर्छना और विकास-क्रम को समझने में सहायता मिलती है?",
    options: ["सम्प्राप्ति", "केवल रूप", "केवल पूर्वरूप", "प्रमाण"],
    correctAnswerIndex: 0,
    explanation: "सम्प्राप्ति दोष और दूष्य की सहभागिता तथा रोग बनने के क्रम को समझाती है। रूप अभिव्यक्त लक्षण बताता है।",
    ...questionReferences.nidana,
  },
  {
    questionText: "रोग के कारण का त्याग निदान-सम्बन्धी किस मूल सिद्धांत से जुड़ा है?",
    options: ["निदान परिवर्जन", "रसायन सेवन", "दिनचर्या", "स्वप्न परीक्षा"],
    correctAnswerIndex: 0,
    explanation: "निदान परिवर्जन का अर्थ पहचाने गए रोगकारक हेतु से बचना है।",
    ...questionReferences.nidanaAvoidance,
  },
];

const rogaPariksha: readonly QuizQuestion[] = [
  {
    questionText: "त्रिविध रोगी परीक्षा में कौन-सा समूह सही है?",
    options: ["दर्शन, स्पर्शन, प्रश्न", "नाड़ी, मूत्र, मल", "हेतु, लिंग, औषध", "रस, गुण, वीर्य"],
    correctAnswerIndex: 0,
    explanation: "दर्शन, स्पर्शन और प्रश्न क्रमशः निरीक्षण, स्पर्श द्वारा परीक्षण और पूछताछ को दर्शाते हैं।",
    ...questionReferences.trividha,
  },
  {
    questionText: "रोगी का प्रत्यक्ष निरीक्षण त्रिविध परीक्षा में किसके अंतर्गत आता है?",
    options: ["दर्शन", "स्पर्शन", "प्रश्न", "अनुमान"],
    correctAnswerIndex: 0,
    explanation: "दर्शन में आँखों से दिखने वाली विशेषताओं का निरीक्षण होता है। स्पर्शन में छूकर आकलन किया जाता है।",
    ...questionReferences.trividha,
  },
  {
    questionText: "स्पर्श, तापमान और कोमलता की जांच किस परीक्षा का भाग है?",
    options: ["स्पर्शन", "दर्शन", "प्रश्न", "आप्तोपदेश"],
    correctAnswerIndex: 0,
    explanation: "स्पर्शन छूकर जाँची जाने वाली विशेषताओं की परीक्षा है, जैसे ताप या स्पर्श-संवेदनशीलता।",
    ...questionReferences.trividha,
  },
  {
    questionText: "रोग-इतिहास और लक्षणों के बारे में पूछना कहलाता है—",
    options: ["प्रश्न परीक्षा", "दर्शन परीक्षा", "स्पर्शन परीक्षा", "शब्द परीक्षा"],
    correctAnswerIndex: 0,
    explanation: "प्रश्न परीक्षा में रोगी से लक्षण, उनका समयक्रम और प्रासंगिक इतिहास पूछा जाता है।",
    ...questionReferences.trividha,
  },
  {
    questionText: "अष्टविध परीक्षा में परीक्षणों की संख्या कितनी है?",
    options: ["5", "6", "8", "10"],
    correctAnswerIndex: 2,
    explanation: "अष्टविध में आठ पारंपरिक निरीक्षण क्षेत्र होते हैं: नाड़ी, मूत्र, मल, जिह्वा, शब्द, स्पर्श, दृक् और आकृति।",
    ...questionReferences.ashtavidha,
  },
  {
    questionText: "नाड़ी, मूत्र, मल और जिह्वा किस समूह के अंग हैं?",
    options: ["अष्टविध परीक्षा", "निदान पंचक", "षट्क्रियाकाल", "पंचमहाभूत"],
    correctAnswerIndex: 0,
    explanation: "नाड़ी, मूत्र, मल और जिह्वा अष्टविध परीक्षा के चार क्षेत्र हैं। शेष चार शब्द, स्पर्श, दृक् और आकृति हैं।",
    ...questionReferences.ashtavidha,
  },
  {
    questionText: "दशविध रोगी परीक्षा में निम्न में से कौन शामिल है?",
    options: ["प्रकृति", "केवल रक्तचाप", "केवल एक्स-रे", "पंचकर्म"],
    correctAnswerIndex: 0,
    explanation: "प्रकृति दशविध रोगी परीक्षा में व्यक्ति की मूल संरचना से जुड़ा घटक है। विकृति अलग घटक है।",
    ...questionReferences.dashavidha,
  },
  {
    questionText: "धातुओं की उत्कृष्टता का परीक्षण दशविध परीक्षा में किस नाम से जाना जाता है?",
    options: ["सार", "सात्म्य", "सत्त्व", "प्रमाण"],
    correctAnswerIndex: 0,
    explanation: "सार परीक्षा में धातुओं की उत्कृष्टता से जुड़ी विशेषताएँ देखी जाती हैं। सात्म्य का संबंध अनुकूलता से है।",
    ...questionReferences.dashavidha,
  },
  {
    questionText: "अभ्यवहरण शक्ति और जरण शक्ति मिलकर किसका आकलन करते हैं?",
    options: ["आहार शक्ति", "व्यायाम शक्ति", "सत्त्व", "वय"],
    correctAnswerIndex: 0,
    explanation: "आहार शक्ति में आहार ग्रहण करने की क्षमता और उसका पाचन करने की क्षमता दोनों का विचार होता है।",
    ...questionReferences.dashavidha,
  },
  {
    questionText: "व्यक्ति के अनुकूल और अभ्यासजन्य आहार-विहार का आकलन किस पद से होता है?",
    options: ["सात्म्य", "विकृति", "सार", "संहनन"],
    correctAnswerIndex: 0,
    explanation: "सात्म्य व्यक्ति को अनुकूल या अभ्यस्त आहार-विहार से जुड़ा है। संहनन शरीर के गठन का अलग आकलन है।",
    ...questionReferences.dashavidha,
  },
];

const rogaVikriti: readonly QuizQuestion[] = [
  {
    questionText: "आयुर्वेद में 'आम' की उत्पत्ति का प्रमुख आधार सामान्यतः क्या माना जाता है?",
    options: ["अग्निमांद्य", "अत्यधिक व्यायाम", "केवल वायु", "निद्रा"],
    correctAnswerIndex: 0,
    explanation: "आम की एक शास्त्रीय व्याख्या मंद पाचन-शक्ति के कारण रस के अपूर्ण रूपांतरण से जुड़ी है।",
    ...questionReferences.ama,
  },
  {
    questionText: "चरक के अनुसार सामान्य स्रोतोदुष्टि के कितने प्रमुख प्रकार बताए जाते हैं?",
    options: ["2", "3", "4", "6"],
    correctAnswerIndex: 2,
    explanation: "चरक के इस वर्णन में चार लक्षण हैं: अतिप्रवृत्ति, संग, सिराग्रन्थि और विमार्गगमन।",
    ...questionReferences.srotas,
  },
  {
    questionText: "स्रोतस में अवरोध या रुकावट किस स्रोतोदुष्टि से संबंधित है?",
    options: ["संग", "अतिप्रवृत्ति", "विमार्गगमन", "सिराग्रन्थि"],
    correctAnswerIndex: 0,
    explanation: "संग का अर्थ स्रोतस में अवरोध या रुकावट है। अतिप्रवृत्ति में इसके विपरीत अधिक प्रवाह होता है।",
    ...questionReferences.srotas,
  },
  {
    questionText: "स्रोतस से पदार्थ का अत्यधिक प्रवाह कहलाता है—",
    options: ["अतिप्रवृत्ति", "संग", "सिराग्रन्थि", "आवरण"],
    correctAnswerIndex: 0,
    explanation: "अतिप्रवृत्ति सामान्य से अधिक प्रवाह को दर्शाती है। संग अवरोध को दर्शाता है।",
    ...questionReferences.srotas,
  },
  {
    questionText: "पदार्थ का अपने सामान्य मार्ग को छोड़कर अन्य मार्ग से जाना कहलाता है—",
    options: ["विमार्गगमन", "संग", "अतिप्रवृत्ति", "संचय"],
    correctAnswerIndex: 0,
    explanation: "विमार्गगमन का अर्थ सामान्य मार्ग से हटकर प्रवाह होना है।",
    ...questionReferences.srotas,
  },
  {
    questionText: "स्रोतस में गांठ या असामान्य संरचनात्मक परिवर्तन किस पद से व्यक्त होता है?",
    options: ["सिराग्रन्थि", "विमार्गगमन", "अतिप्रवृत्ति", "निर्वाप"],
    correctAnswerIndex: 0,
    explanation: "सिराग्रन्थि शास्त्रीय सूची में सिराओं में ग्रन्थि या गाँठ बनने का संकेत है।",
    ...questionReferences.srotas,
  },
  {
    questionText: "आयुर्वेद में रोगमार्गों की मुख्य संख्या कितनी मानी जाती है?",
    options: ["2", "3", "5", "7"],
    correctAnswerIndex: 1,
    explanation: "तीन रोगमार्ग हैं: शाखा या बाह्य, मर्म-अस्थि-सन्धि या मध्यम, और कोष्ठ या आभ्यंतर।",
    ...questionReferences.rogamarga,
  },
  {
    questionText: "षट्क्रियाकाल में दोषों का दूष्य में स्थानीयकरण किस अवस्था में होता है?",
    options: ["स्थानसंश्रय", "संचय", "प्रकोप", "भेद"],
    correctAnswerIndex: 0,
    explanation: "स्थानसंश्रय चौथी अवस्था है, जिसमें विकृत दोष किसी अनुकूल स्थल पर आश्रय लेते हैं।",
    ...questionReferences.kriyakala,
  },
  {
    questionText: "षट्क्रियाकाल की वह अवस्था जिसमें रोग के स्पष्ट लक्षण प्रकट होते हैं—",
    options: ["व्यक्ति", "प्रसार", "संचय", "स्थानसंश्रय"],
    correctAnswerIndex: 0,
    explanation: "व्यक्ति पाँचवीं अवस्था है। इसमें रोग का रूप पूरी तरह अभिव्यक्त होने लगता है।",
    ...questionReferences.kriyakala,
  },
  {
    questionText: "षट्क्रियाकाल की अंतिम अवस्था, जिसमें रोग के प्रकार या उपद्रव स्पष्ट हो सकते हैं, कहलाती है—",
    options: ["भेद", "प्रकोप", "प्रसार", "संचय"],
    correctAnswerIndex: 0,
    explanation: "भेद छठी और अंतिम अवस्था है, जिसमें रोग की विशिष्ट अवस्था या आगे का विभेद पहचाना जाता है।",
    ...questionReferences.kriyakala,
  },
];

export const SECOND_PROFESSIONAL_SUBJECTS: Record<SecondProfessionalSubject["id"], SecondProfessionalSubject> = {
  "rasa-shastra": {
    id: "rasa-shastra",
    title: "Rasa Shastra & Bhaishajya Kalpana",
    hindiTitle: "रसशास्त्र एवं भैषज्य कल्पना",
    description: "NCISM-aligned recall practice for Ayurvedic pharmaceutical terminology, Parada Samskara and foundational dosage forms.",
    subjectCode: "AyUG-RB",
    sourceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf",
    safetyNote: "Academic recall only. Mineral-metal processing belongs in regulated teaching pharmacies and laboratories; never attempt preparation or self-medication from quiz content.",
    papers: [
      { label: "Ayurvediya Aushadhi Nirmana Vigyana", curriculumPage: 6, previousPaperSlug: "papers-2023-rasa-1" },
      { label: "Ayurvediya Aushadhi Prayoga Vigyana", curriculumPage: 14, previousPaperSlug: "papers-2023-rasa-2" },
    ],
    chapters: [
      { slug: "paribhasha-bhasma-pariksha", title: "Paribhasha & Bhasma Pariksha", subtitle: "10 questions • Core process terminology", syllabusTopic: "Paper 1: Paribhasha, Prakriya and Pramanikarana", questions: rasaParibhasha },
      { slug: "parada-ashta-samskara", title: "Parada Ashta Samskara", subtitle: "10 questions • Sequence and process recall", syllabusTopic: "Paper 1: Parada Samskara and Patana", questions: rasaParada },
      { slug: "panchavidha-kashaya-kalpana", title: "Panchavidha Kashaya Kalpana", subtitle: "10 questions • Foundational dosage forms", syllabusTopic: "Paper 1: Kalpana Nirmana (primary and secondary dosage forms)", questions: rasaKalpana },
    ],
  },
  "roga-nidana": {
    id: "roga-nidana",
    title: "Roga Nidana & Vikriti Vigyana",
    hindiTitle: "रोग निदान एवं विकृति विज्ञान",
    description: "NCISM-aligned recall practice for diagnostic principles, patient examination and core Vikriti Vigyana concepts.",
    subjectCode: "AyUG-RN",
    sourceUrl: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RN.pdf",
    safetyNote: "Educational assessment only. These questions teach curriculum concepts and must not be used to diagnose or manage a patient.",
    papers: [
      { label: "Fundamental Principles of Vikriti Vigyan", curriculumPage: 12, previousPaperSlug: "papers-2023-rog-nidan-1" },
      { label: "Vyadhi Vigyan", curriculumPage: 14 },
    ],
    chapters: [
      { slug: "nidana-panchaka", title: "Nidana Panchaka", subtitle: "10 questions • Five diagnostic components", syllabusTopic: "Paper 1: Roga Nidana and clinical diagnosis", questions: rogaNidanaPanchaka },
      { slug: "rogi-roga-pariksha", title: "Rogi & Roga Pariksha", subtitle: "10 questions • Trividha, Ashtavidha and Dashavidha", syllabusTopic: "Paper 1: Pareeksha and methods of Rogi Pareeksha", questions: rogaPariksha },
      { slug: "ama-srotodushti-kriyakala", title: "Ama, Srotodushti & Kriyakala", subtitle: "10 questions • Vikriti fundamentals", syllabusTopic: "Paper 1: Dosha Vikriti, Srotodushti and Ama", questions: rogaVikriti },
    ],
  },
};

export function getSecondProfessionalSubject(id: SecondProfessionalSubject["id"]) {
  return SECOND_PROFESSIONAL_SUBJECTS[id];
}

export function getChapterPracticeSet(subjectId: SecondProfessionalSubject["id"], slug: string) {
  return SECOND_PROFESSIONAL_SUBJECTS[subjectId].chapters.find((chapter) => chapter.slug === slug);
}
