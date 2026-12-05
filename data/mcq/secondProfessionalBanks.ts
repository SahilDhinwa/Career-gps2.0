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
  chapters: readonly ChapterPracticeSet[];
};

const rasaParibhasha: readonly QuizQuestion[] = [
  {
    questionText: "रसशास्त्र में 'शोधन' (Shodhana) का प्राथमिक उद्देश्य क्या है?",
    options: ["केवल रंग बदलना", "द्रव्य का निर्धारित शुद्धिकरण और आगे की प्रक्रिया के लिए संस्कार", "द्रव्य को मीठा बनाना", "केवल चूर्ण बनाना"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "'मारण' (Marana) शब्द किस प्रक्रिया से संबंधित है?",
    options: ["द्रव्य का आसवन", "धातु-मिनरल द्रव्य को भस्म रूप में परिवर्तित करना", "केवल धुलाई", "औषधि का संग्रह"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "द्रव्य को किसी द्रव माध्यम के साथ बार-बार घोटने की प्रक्रिया कहलाती है—",
    options: ["भावना", "निर्वाप", "पातन", "छेदन"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "तप्त द्रव्य को निर्धारित द्रव माध्यम में बुझाने की प्रक्रिया का नाम क्या है?",
    options: ["निर्वाप", "मर्दन", "स्वेदन", "भर्जन"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "द्रव्य को पिघलाकर किसी द्रव माध्यम में डालने की प्रक्रिया कहलाती है—",
    options: ["ढालन", "निमज्जन", "पातन", "अमृतीकरण"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "'मर्दन' (Mardana) का सही अर्थ चुनिए।",
    options: ["सूर्य में सुखाना", "घर्षण या घोटकर सूक्ष्म करना", "ठंडे जल में रखना", "भाप से आसवन"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "भस्म की कौन-सी परीक्षा जल की सतह पर तैरने की क्षमता देखती है?",
    options: ["रेखापूर्णता", "वारितर", "अपुनर्भव", "निश्चन्द्रत्व"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "भस्म का अंगुलियों की सूक्ष्म रेखाओं में प्रवेश करना किस परीक्षा का लक्षण है?",
    options: ["रेखापूर्णता", "उन्म", "वारितर", "गतारसत्व"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "भस्म में धात्विक चमक का अभाव किस लक्षण से व्यक्त होता है?",
    options: ["निश्चन्द्रत्व", "सुसूक्ष्मता", "उन्म", "निर्धूमत्व"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "'अपुनर्भव' परीक्षा का आशय क्या है?",
    options: ["भस्म का जल में घुलना", "भस्म का पुनः मूल धातु रूप में न लौटना", "भस्म का सुगंधित होना", "भस्म का भारी होना"],
    correctAnswerIndex: 1,
  },
];

const rasaParada: readonly QuizQuestion[] = [
  {
    questionText: "परद के 'अष्ट संस्कार' में संस्कारों की संख्या कितनी है?",
    options: ["5", "7", "8", "18"],
    correctAnswerIndex: 2,
  },
  {
    questionText: "परद के अष्ट संस्कारों का प्रथम संस्कार कौन-सा है?",
    options: ["स्वेदन", "मूर्छन", "दीपन", "पातन"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "अष्ट संस्कारों में 'मर्दन' का क्रम क्या है?",
    options: ["प्रथम", "द्वितीय", "पंचम", "अष्टम"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "परद के अष्ट संस्कारों में तृतीय संस्कार है—",
    options: ["उत्थापन", "मूर्छन", "रोधन", "नियमन"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "ऊर्ध्व, अधः और तिर्यक—ये किस प्रक्रिया के प्रमुख प्रकार हैं?",
    options: ["पातन", "मर्दन", "भावना", "अमृतीकरण"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "वाष्प का ऊपर की दिशा में जाकर संघनित होना किस पातन का स्वरूप है?",
    options: ["अधःपातन", "ऊर्ध्वपातन", "तिर्यक्पातन", "निर्वाप"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "वाष्प या पदार्थ का नीचे की दिशा में संकलन किस प्रकार के पातन से जुड़ा है?",
    options: ["ऊर्ध्वपातन", "अधःपातन", "तिर्यक्पातन", "भर्जन"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "परद के अष्ट संस्कारों का अंतिम संस्कार कौन-सा है?",
    options: ["रोधन", "नियमन", "दीपन", "उत्थापन"],
    correctAnswerIndex: 2,
  },
  {
    questionText: "हिंगुल से प्राप्त परद को सामान्यतः क्या कहा जाता है?",
    options: ["हिंगुलोत्थ परद", "मृत परद", "बद्ध गंधक", "सत्त्व भस्म"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रसशास्त्र में 'परद बन्ध' का सामान्य आशय क्या है?",
    options: ["परद को स्थिर या बद्ध अवस्था में लाना", "परद को केवल जल में रखना", "परद का रंग मापना", "परद को वनस्पति में बदलना"],
    correctAnswerIndex: 0,
  },
];

const rasaKalpana: readonly QuizQuestion[] = [
  {
    questionText: "पंचविध कषाय कल्पना में निम्न में से कौन शामिल है?",
    options: ["स्वरस", "भस्म", "पिष्टि", "कुपीपाक"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "ताजे द्रव्य को कूटकर निचोड़े गए रस को क्या कहते हैं?",
    options: ["कल्क", "स्वरस", "क्वाथ", "फाण्ट"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "पीसकर तैयार की गई गीली औषध पेस्ट कहलाती है—",
    options: ["कल्क", "हिम", "अर्क", "अवलेह"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "द्रव्य को जल के साथ उबालकर तैयार किया गया द्रव रूप है—",
    options: ["हिम", "फाण्ट", "क्वाथ", "स्वरस"],
    correctAnswerIndex: 2,
  },
  {
    questionText: "बिना उबाल के ठंडे जल में निश्चित समय तक भिगोकर तैयार कल्पना कहलाती है—",
    options: ["हिम", "फाण्ट", "क्वाथ", "कल्क"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "गर्म जल डालकर ढकने और छानने से तैयार होने वाली कल्पना कौन-सी है?",
    options: ["फाण्ट", "हिम", "स्वरस", "अर्क"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "निम्न में से पंचविध कषाय कल्पना का पूर्ण समूह कौन-सा है?",
    options: ["स्वरस, कल्क, क्वाथ, हिम, फाण्ट", "चूर्ण, वटी, अवलेह, आसव, अर्क", "भस्म, पिष्टि, सत्त्व, कज्जली, सिन्दूर", "तैल, घृत, वटी, पर्पटी, मलहर"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "गाढ़ी, चाटने योग्य अर्धठोस औषध कल्पना को कहा जाता है—",
    options: ["अवलेह", "अर्क", "हिम", "क्षार"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "गोली या tablet-जैसी मात्रा रूप कल्पना है—",
    options: ["वटी", "स्वरस", "क्वाथ", "फाण्ट"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "आसवन द्वारा प्राप्त औषधीय द्रव को सामान्यतः क्या कहा जाता है?",
    options: ["अर्क", "कल्क", "हिम", "चूर्ण"],
    correctAnswerIndex: 0,
  },
];

const rogaNidanaPanchaka: readonly QuizQuestion[] = [
  {
    questionText: "निदान पंचक में कुल कितने घटक माने जाते हैं?",
    options: ["3", "5", "6", "8"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "निम्न में से कौन निदान पंचक का घटक है?",
    options: ["पूर्वरूप", "दिनचर्या", "सद्वृत्त", "रसायन"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोग उत्पन्न करने वाले कारणों को किस पद से व्यक्त किया जाता है?",
    options: ["निदान", "रूप", "उपशय", "सम्प्राप्ति"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोग के पूर्ण रूप से प्रकट होने से पहले मिलने वाले संकेत कहलाते हैं—",
    options: ["रूप", "पूर्वरूप", "उपद्रव", "अरिष्ट"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "रोग के स्पष्ट लक्षण और चिह्न किस घटक के अंतर्गत आते हैं?",
    options: ["रूप", "निदान", "सम्प्राप्ति", "पूर्वरूप"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "आहार, औषध या विहार से लक्षणों में राहत या वृद्धि का परीक्षण कहलाता है—",
    options: ["उपशय-अनुपशय", "पूर्वरूप", "साध्यासाध्यता", "अरिष्ट"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोगोत्पत्ति की क्रमिक प्रक्रिया और रोग के विकास का वर्णन किससे होता है?",
    options: ["सम्प्राप्ति", "रूप", "निदान", "उपशय"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "निदान, पूर्वरूप, रूप, उपशय और सम्प्राप्ति—इनका संयुक्त नाम है—",
    options: ["निदान पंचक", "अष्टविध परीक्षा", "दशविध परीक्षा", "षट्क्रियाकाल"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "किस घटक से रोग के दोष-दूष्य सम्मूर्छना और विकास-क्रम को समझने में सहायता मिलती है?",
    options: ["सम्प्राप्ति", "केवल रूप", "केवल पूर्वरूप", "प्रमाण"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोग के कारण का त्याग निदान-सम्बन्धी किस मूल सिद्धांत से जुड़ा है?",
    options: ["निदान परिवर्जन", "रसायन सेवन", "दिनचर्या", "स्वप्न परीक्षा"],
    correctAnswerIndex: 0,
  },
];

const rogaPariksha: readonly QuizQuestion[] = [
  {
    questionText: "त्रिविध रोगी परीक्षा में कौन-सा समूह सही है?",
    options: ["दर्शन, स्पर्शन, प्रश्न", "नाड़ी, मूत्र, मल", "हेतु, लिंग, औषध", "रस, गुण, वीर्य"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोगी का प्रत्यक्ष निरीक्षण त्रिविध परीक्षा में किसके अंतर्गत आता है?",
    options: ["दर्शन", "स्पर्शन", "प्रश्न", "अनुमान"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "स्पर्श, तापमान और कोमलता की जांच किस परीक्षा का भाग है?",
    options: ["स्पर्शन", "दर्शन", "प्रश्न", "आप्तोपदेश"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "रोग-इतिहास और लक्षणों के बारे में पूछना कहलाता है—",
    options: ["प्रश्न परीक्षा", "दर्शन परीक्षा", "स्पर्शन परीक्षा", "शब्द परीक्षा"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "अष्टविध परीक्षा में परीक्षणों की संख्या कितनी है?",
    options: ["5", "6", "8", "10"],
    correctAnswerIndex: 2,
  },
  {
    questionText: "नाड़ी, मूत्र, मल और जिह्वा किस समूह के अंग हैं?",
    options: ["अष्टविध परीक्षा", "निदान पंचक", "षट्क्रियाकाल", "पंचमहाभूत"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "दशविध रोगी परीक्षा में निम्न में से कौन शामिल है?",
    options: ["प्रकृति", "केवल रक्तचाप", "केवल एक्स-रे", "पंचकर्म"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "धातुओं की उत्कृष्टता का परीक्षण दशविध परीक्षा में किस नाम से जाना जाता है?",
    options: ["सार", "सात्म्य", "सत्त्व", "प्रमाण"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "अभ्यवहरण शक्ति और जरण शक्ति मिलकर किसका आकलन करते हैं?",
    options: ["आहार शक्ति", "व्यायाम शक्ति", "सत्त्व", "वय"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "व्यक्ति के अनुकूल और अभ्यासजन्य आहार-विहार का आकलन किस पद से होता है?",
    options: ["सात्म्य", "विकृति", "सार", "संहनन"],
    correctAnswerIndex: 0,
  },
];

const rogaVikriti: readonly QuizQuestion[] = [
  {
    questionText: "आयुर्वेद में 'आम' की उत्पत्ति का प्रमुख आधार सामान्यतः क्या माना जाता है?",
    options: ["अग्निमांद्य", "अत्यधिक व्यायाम", "केवल वायु", "निद्रा"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "चरक के अनुसार सामान्य स्रोतोदुष्टि के कितने प्रमुख प्रकार बताए जाते हैं?",
    options: ["2", "3", "4", "6"],
    correctAnswerIndex: 2,
  },
  {
    questionText: "स्रोतस में अवरोध या रुकावट किस स्रोतोदुष्टि से संबंधित है?",
    options: ["संग", "अतिप्रवृत्ति", "विमार्गगमन", "सिराग्रन्थि"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "स्रोतस से पदार्थ का अत्यधिक प्रवाह कहलाता है—",
    options: ["अतिप्रवृत्ति", "संग", "सिराग्रन्थि", "आवरण"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "पदार्थ का अपने सामान्य मार्ग को छोड़कर अन्य मार्ग से जाना कहलाता है—",
    options: ["विमार्गगमन", "संग", "अतिप्रवृत्ति", "संचय"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "स्रोतस में गांठ या असामान्य संरचनात्मक परिवर्तन किस पद से व्यक्त होता है?",
    options: ["सिराग्रन्थि", "विमार्गगमन", "अतिप्रवृत्ति", "निर्वाप"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "आयुर्वेद में रोगमार्गों की मुख्य संख्या कितनी मानी जाती है?",
    options: ["2", "3", "5", "7"],
    correctAnswerIndex: 1,
  },
  {
    questionText: "षट्क्रियाकाल में दोषों का दूष्य में स्थानीयकरण किस अवस्था में होता है?",
    options: ["स्थानसंश्रय", "संचय", "प्रकोप", "भेद"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "षट्क्रियाकाल की वह अवस्था जिसमें रोग के स्पष्ट लक्षण प्रकट होते हैं—",
    options: ["व्यक्ति", "प्रसार", "संचय", "स्थानसंश्रय"],
    correctAnswerIndex: 0,
  },
  {
    questionText: "षट्क्रियाकाल की अंतिम अवस्था, जिसमें रोग के प्रकार या उपद्रव स्पष्ट हो सकते हैं, कहलाती है—",
    options: ["भेद", "प्रकोप", "प्रसार", "संचय"],
    correctAnswerIndex: 0,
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
    chapters: [
      { slug: "paribhasha-bhasma-pariksha", title: "Paribhasha & Bhasma Pariksha", subtitle: "10 questions • Core process terminology", syllabusTopic: "Paper 1: Paribhasha, Prakriya and Pramanikarana", questions: rasaParibhasha },
      { slug: "parada-ashta-samskara", title: "Parada Ashta Samskara", subtitle: "10 questions • Sequence and process recall", syllabusTopic: "Paper 1: Parada Samskara and Patana", questions: rasaParada },
      { slug: "panchavidha-kashaya-kalpana", title: "Panchavidha Kashaya Kalpana", subtitle: "10 questions • Foundational dosage forms", syllabusTopic: "Bhaishajya Kalpana fundamentals", questions: rasaKalpana },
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
