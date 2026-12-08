import { DRAVYAGUNA_CHAPTERS, RASA_SHASTRA_CHAPTERS } from "@/data/shortNotesChapters";
import type { GuideCitation } from "./contract";

type StudyText = {
  title: string;
  summary: string;
  points: readonly string[];
  exam: string;
};

export type StudyTopic = {
  id: string;
  aliases: readonly string[];
  en: StudyText;
  hi: StudyText;
  sources: readonly GuideCitation[];
};

const basics = { title: "ATREYA Med · Ayurveda Basics", href: "/atreya/ayurveda-basics" };
const dravyaguna = { title: "NCISM · Dravyaguna Paper 1 curriculum", href: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-DG.pdf" };
const rasa = { title: "NCISM · Rasashastra Paper 1 curriculum", href: "https://ncismindia.org/NCISM_II%20BAMS_AyUG-RB.pdf#page=9" };

export const STUDY_LIBRARY: readonly StudyTopic[] = [
  {
    id: "punarvasu-atreya",
    aliases: ["punarvasu atreya", "punarvasu aatreya", "maharshi atreya", "maharishi atreya", "who was atreya", "पुनर्वसु आत्रेय", "महर्षि आत्रेय"],
    en: {
      title: "Punarvasu Atreya",
      summary: "Punarvasu Atreya is presented as a teacher of Ayurveda in the textual tradition behind the Charaka Samhita.",
      points: ["The NIIMH prologue describes Agnivesha as compiling Atreya’s teachings and Charaka as redacting that compendium."],
      exam: "Distinguish Atreya as the teacher, Agnivesha as the compiler, and Charaka as the redactor in this textual tradition.",
    },
    hi: {
      title: "पुनर्वसु आत्रेय",
      summary: "चरक संहिता की ग्रंथ-परंपरा में पुनर्वसु आत्रेय का वर्णन आयुर्वेद के आचार्य के रूप में किया गया है।",
      points: ["NIIMH की प्रस्तावना के अनुसार अग्निवेश ने आत्रेय की शिक्षाओं का संकलन किया और चरक ने उस ग्रंथ का प्रतिसंस्कार किया।"],
      exam: "ग्रंथ-परंपरा में आत्रेय की भूमिका आचार्य, अग्निवेश की संकलनकर्ता और चरक की प्रतिसंस्कारकर्ता के रूप में लिखें।",
    },
    sources: [{ title: "NIIMH · Charaka Samhita prologue", href: "https://niimh.nic.in/ebooks/ecaraka/?con=pro&mod=home" }],
  },
  {
    id: "doshas",
    aliases: ["dosha", "doshas", "tridosha", "three doshas", "vata", "vata dosha", "pitta", "kapha", "दोष", "त्रिदोष", "वात", "पित्त", "कफ"],
    en: {
      title: "The three doshas",
      summary: "Vata, Pitta and Kapha are three concepts used to describe bodily functions in classical Ayurveda.",
      points: ["Vata is associated with movement.", "Pitta is associated with transformation, including digestion in classical descriptions.", "Kapha is associated with stability and cohesion."],
      exam: "Define Tridosha and give one key association for each dosha. Describe these as concepts from Ayurveda.",
    },
    hi: {
      title: "त्रिदोष",
      summary: "वात, पित्त और कफ आयुर्वेद में शरीर की क्रियाओं का वर्णन करने वाली तीन पारंपरिक अवधारणाएँ हैं।",
      points: ["वात का संबंध गति से है।", "पित्त का संबंध परिवर्तन से है। पारंपरिक वर्णन में पाचन इसका उदाहरण है।", "कफ का संबंध स्थिरता और संरचना से है।"],
      exam: "त्रिदोष की परिभाषा लिखें और हर दोष से जुड़ी एक मुख्य क्रिया बताएँ।",
    },
    sources: [basics, { title: "WHO · International standard terminologies on Ayurveda", href: "https://www.who.int/publications/b/55789" }],
  },
  {
    id: "dinacharya",
    aliases: ["dinacharya", "dincharya", "dina charya", "daily routine", "ayurveda daily routine", "दिनचर्या"],
    en: {
      title: "Dinacharya",
      summary: "Dinacharya is the Ayurvedic concept of a daily routine.",
      points: ["The site’s guide groups daily habits around waking, hygiene, movement and rest.", "Open the Dinacharya planner to explore the routines and organise your own checklist."],
      exam: "Start with the definition, then organise your answer by parts of the day. Use the prescribed text for the sequence and terminology expected in class.",
    },
    hi: {
      title: "दिनचर्या",
      summary: "दिनचर्या का अर्थ है आयुर्वेद में वर्णित दैनिक आचरण।",
      points: ["वेबसाइट की मार्गदर्शिका में जागने, स्वच्छता, गतिविधि और विश्राम की आदतें अलग-अलग रखी गई हैं।", "अपनी सूची बनाने के लिए दिनचर्या प्लानर खोलें।"],
      exam: "पहले परिभाषा लिखें, फिर दिन के भागों के अनुसार उत्तर व्यवस्थित करें। क्रम और शब्दावली के लिए निर्धारित ग्रंथ देखें।",
    },
    sources: [{ title: "ATREYA Med · Dinacharya planner", href: "/dinacharya" }, { title: "ATREYA Med · Daily regimen", href: "/atreya/daily-regimen" }],
  },
  {
    id: "rasapanchaka",
    aliases: ["rasapanchaka", "rasa panchaka", "rasa panchak", "raspanchak", "rasapanchak", "रसपंचक", "रसपञ्चक", "रस पंचक"],
    en: {
      title: "Rasapanchaka",
      summary: "Rasapanchaka is the five-part Ayurvedic framework for describing how a substance is understood to act.",
      points: ["Rasa means taste and Guna describes qualities such as heaviness or lightness.", "Virya refers to potency, commonly discussed as heating or cooling. Vipaka is the post-digestive effect.", "Prabhava describes a specific action that the other four factors do not adequately explain."],
      exam: "For five marks, define the framework, list Rasa, Guna, Virya, Vipaka and Prabhava in order, and give one line on each. End by explaining that they are studied together.",
    },
    hi: {
      title: "रसपंचक",
      summary: "रसपंचक द्रव्य के कर्म को समझाने वाला आयुर्वेद का पाँच भागों वाला ढाँचा है।",
      points: ["रस का अर्थ स्वाद है। गुण द्रव्य की विशेषताएँ बताते हैं, जैसे गुरु या लघु।", "वीर्य द्रव्य की प्रमुख शक्ति है। विपाक पाचन के बाद का प्रभाव है।", "प्रभाव वह विशेष कर्म है जिसकी पर्याप्त व्याख्या पहले चार घटकों से नहीं होती।"],
      exam: "पाँच अंकों के लिए परिभाषा, रस–गुण–वीर्य–विपाक–प्रभाव का क्रम और हर घटक की एक पंक्ति लिखें।",
    },
    sources: [{ title: "ATREYA Med · Rasapanchaka handwritten chapter", href: DRAVYAGUNA_CHAPTERS.rasapanchaka.href }, dravyaguna],
  },
  {
    id: "shadrasa",
    aliases: ["shadrasa", "shad rasa", "shat rasa", "six tastes", "six rasa", "षड्रस", "षड् रस", "छह रस"],
    en: {
      title: "Shadrasa",
      summary: "Shadrasa refers to the six tastes described in Ayurveda.",
      points: ["Madhura is sweet, Amla is sour and Lavana is salty.", "Katu is pungent, Tikta is bitter and Kashaya is astringent."],
      exam: "Give all six in order. If asked for characteristics, group them in a table and distinguish the basic taste from its traditional associations.",
    },
    hi: {
      title: "षड्रस",
      summary: "षड्रस आयुर्वेद में वर्णित छह स्वादों का समूह है।",
      points: ["मधुर यानी मीठा, अम्ल यानी खट्टा और लवण यानी नमकीन।", "कटु यानी तीखा, तिक्त यानी कड़वा और कषाय यानी कसैला।"],
      exam: "छह रस क्रम से लिखें। विशेषताएँ पूछी जाएँ तो सारणी में रखें।",
    },
    sources: [{ title: "ATREYA Med · Shadrasa handwritten chapter", href: DRAVYAGUNA_CHAPTERS.shadrasa.href }, dravyaguna],
  },
  {
    id: "virya-vipaka-prabhava",
    aliases: ["virya", "veerya", "vipaka", "vipaak", "prabhava", "prabhav", "वीर्य", "विपाक", "प्रभाव"],
    en: {
      title: "Virya, Vipaka and Prabhava",
      summary: "These three ideas describe different aspects of a substance’s action in Dravyaguna.",
      points: ["Virya refers to potency. Ushna and Shita are common terms in the exam classification.", "Vipaka refers to the post-digestive effect. The three commonly taught categories are Madhura, Amla and Katu.", "Prabhava refers to a specific action that cannot be adequately predicted from the other factors."],
      exam: "Compare potency, post-digestive effect and specific action in three rows using your prescribed terminology.",
    },
    hi: {
      title: "वीर्य, विपाक और प्रभाव",
      summary: "द्रव्यगुण में ये तीन पद द्रव्य के कर्म के अलग-अलग पक्षों का वर्णन करते हैं।",
      points: ["वीर्य प्रमुख शक्ति है। उष्ण और शीत इसके सामान्य परीक्षा-वर्ग हैं।", "विपाक पाचन के बाद का प्रभाव है। इसके सामान्य भेद मधुर, अम्ल और कटु हैं।", "प्रभाव वह विशेष कर्म है जिसे शेष घटकों से पर्याप्त रूप से नहीं समझाया जा सकता।"],
      exam: "तीन पंक्तियों की सारणी में शक्ति, पाचन के बाद का प्रभाव और विशेष कर्म की तुलना करें।",
    },
    sources: [{ title: "ATREYA Med · Virya, Vipaka and Prabhava notes", href: DRAVYAGUNA_CHAPTERS["virya-vipaka-prabhava"].href }, dravyaguna],
  },
  {
    id: "kashaya-kalpana",
    aliases: ["panchavidha kashaya kalpana", "kashaya kalpana", "kashay kalpana", "panchvidha kashaya", "svarasa", "swarasa", "kalka", "kvatha", "kwatha", "hima kalpana", "phanta", "फाण्ट", "क्वाथ", "कषाय कल्पना", "पंचविध कषाय", "स्वरस"],
    en: {
      title: "Panchavidha Kashaya Kalpana",
      summary: "This is the classical group of five primary Ayurvedic preparation forms.",
      points: ["Svarasa is expressed juice and Kalka is a paste.", "Kvatha is a decoction. Hima is a cold infusion and Phanta is a hot infusion."],
      exam: "List Svarasa, Kalka, Kvatha, Hima and Phanta in order. For a comparison, distinguish decoction, cold infusion and hot infusion by the role of heat.",
    },
    hi: {
      title: "पंचविध कषाय कल्पना",
      summary: "यह पाँच मूल आयुर्वेदिक औषध-रूपों का पारंपरिक समूह है।",
      points: ["स्वरस निकाला हुआ रस है और कल्क पिसा हुआ लेप जैसा रूप है।", "क्वाथ काढ़े का रूप है। हिम शीत-संसेचन है और फाण्ट उष्ण-संसेचन है।"],
      exam: "स्वरस, कल्क, क्वाथ, हिम और फाण्ट क्रम से लिखें। क्वाथ, हिम और फाण्ट की तुलना में ताप की भूमिका बताएँ।",
    },
    sources: [
      { title: "ATREYA Med · Panchavidha Kashaya Kalpana notes", href: RASA_SHASTRA_CHAPTERS["panchavidha-kashaya-kalpana"].href },
      rasa,
      { title: "Charaka Samhita · Sutra Sthana 4.7", href: "https://www.carakasamhitaonline.com/index.php?title=Shadvirechanashatashritiya_Adhyaya" },
    ],
  },
  {
    id: "nidana-panchaka",
    aliases: ["nidana panchaka", "nidana panchak", "nidan panchak", "nidanapanchaka", "purvarupa", "poorvarupa", "upashaya", "samprapti", "निदान पंचक", "निदानपंचक", "पूर्वरूप", "सम्प्राप्ति", "संप्राप्ति"],
    en: {
      title: "Nidana Panchaka",
      summary: "Nidana Panchaka is a five-part framework used to study disease in classical Ayurveda.",
      points: ["Nidana is the causative factor. Purvarupa refers to early indications, and Rupa refers to features once the disease is manifest.", "Upashaya describes factors associated with relief. Samprapti describes how the condition develops in the classical framework."],
      exam: "List all five components and distinguish early indications from manifest features. Practise with the cited Roga Nidana quiz.",
    },
    hi: {
      title: "निदान पंचक",
      summary: "निदान पंचक आयुर्वेद में रोग का अध्ययन करने के पाँच अंग हैं।",
      points: ["निदान रोग का कारण है। पूर्वरूप आरंभिक संकेत हैं, जबकि रूप अभिव्यक्त रोग के चिह्न और लक्षण हैं।", "उपशय अनुकूल प्रतिक्रिया से संबंधित है। सम्प्राप्ति रोग के विकास-क्रम को बताती है।"],
      exam: "पाँचों अंग लिखें और पूर्वरूप तथा रूप का अंतर बताएँ। रोग निदान की प्रश्नावली से अभ्यास करें।",
    },
    sources: [
      { title: "ATREYA Med · Nidana Panchaka chapter quiz", href: "/mcq-practice/roga-nidana/paper-1/chapter-wise/nidana-panchaka" },
      { title: "Charaka Samhita · Jwara Nidana, Nidana Sthana 1.12", href: "https://www.carakasamhitaonline.com/index.php?title=Jwara_Nidana_Adhyaya" },
    ],
  },
  {
    id: "trividha-pariksha",
    aliases: ["trividha pariksha", "trividha rogi pariksha", "trividh pariksha", "rogi pariksha", "darshana sparshana prashna", "त्रिविध परीक्षा", "त्रिविध रोगी परीक्षा", "दर्शन स्पर्शन प्रश्न"],
    en: {
      title: "Trividha Rogi Pariksha",
      summary: "In the Ayurvedic study framework, Trividha Rogi Pariksha describes three ways of examining a patient.",
      points: ["Darshana is observation. Sparshana is examination by touch.", "Prashna is questioning, including taking the patient’s history."],
      exam: "Name all three methods and give one distinguishing feature of each.",
    },
    hi: {
      title: "त्रिविध रोगी परीक्षा",
      summary: "त्रिविध रोगी परीक्षा में रोगी के परीक्षण की तीन विधियों का वर्णन है।",
      points: ["दर्शन का अर्थ निरीक्षण है। स्पर्शन का अर्थ स्पर्श द्वारा परीक्षण है।", "प्रश्न में पूछताछ और रोगी का इतिहास लेना शामिल है।"],
      exam: "तीनों विधियों के नाम लिखें और हर विधि की एक विशेषता बताएँ।",
    },
    sources: [
      { title: "ATREYA Med · Rogi and Roga Pariksha chapter quiz", href: "/mcq-practice/roga-nidana/paper-1/chapter-wise/rogi-roga-pariksha" },
      { title: "Ashtanga Hridaya · Sutra Sthana 1.22", href: "https://www.vedicsamhita.in/ayurveda/ahrdaya/1/1" },
    ],
  },
];
