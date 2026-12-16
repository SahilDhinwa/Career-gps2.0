import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const WORD_DERIVATIONS = [
  {
    term: "परिभाषा",
    meaning: "परि + भाष् + अप् (जो शास्त्र के गूढ़/संक्षिप्त वचनों को स्पष्ट करे)",
    examPoint: "ग्रंथों में प्रयुक्त संक्षिप्त पारिभाषिक शब्दों का यथार्थ अर्थ स्पष्ट करना।",
  },
  {
    term: "औषध",
    meaning: "ओषधि + अण् (जो व्याधि का शमन करे)",
    examPoint: "रोग निवारक द्रव्य या औषधि पदार्थ।",
  },
  {
    term: "भेषज",
    meaning: "भिषक् + अण् / भेष (भय/रोग दूर करने वाला)",
    examPoint: "जो रोग या व्याधि के भय को दूर करे।",
  },
  {
    term: "कल्पना",
    meaning: "क्लृप् + ल्युट् (विधान/निर्माण प्रक्रिया)",
    examPoint: "मूल द्रव्य को संस्कार द्वारा विशिष्ट औषध रूप (dosage form) में ढालना।",
  },
  {
    term: "कषाय",
    meaning: "कष + घञ् (निचोड़ना/पकाना/संस्कारित द्रव्य)",
    examPoint: "औषध द्रव्य का संस्कारित रूप (पञ्चविध कषाय कल्पना का आधार)।",
  },
  {
    term: "पञ्चकषाय योनि",
    meaning: "स्वरस, कल्क, श्रृत (क्वाथ), शीत (हिम), फाण्ट",
    examPoint: "ये पाँच मूल कल्पनाएँ हैं जिनसे अन्य उपकल्पनाएँ बनती हैं।",
  },
  {
    term: "संस्कार",
    meaning: "सम् + कृ + घञ् (गुणान्तराधानम्)",
    examPoint: "द्रव्य के स्वाभाविक गुणों में वृद्धि, अशुद्धि निवारण या नवीन गुण उत्पन्न करना।",
  },
] as const;

const DRAVYA_VARGAS = [
  {
    group: "रस",
    count: "पारद (Mercury)",
    examples: "पारद (Hg)",
    role: "रसशास्त्र का मुख्य द्रव्य; देहवाद व लोहवाद में सर्वोपरि।",
  },
  {
    group: "महारस",
    count: "8 द्रव्य",
    examples: "अभ्रक, वैक्रान्त, माक्षिक, विमल, शिलाजीत, सस्यक, चपला, रसक",
    role: "पारद के समान गुण वाले; पारद बंधन व औषध निर्माण में सहायक।",
  },
  {
    group: "उपरस",
    count: "8 द्रव्य",
    examples: "गन्धक, गैरिक, कासीस, काङ्क्षी (स्फटिका), हरताल, मनःशिला, अञ्जन, कम्पिल्लक",
    role: "महारस के पूरक/समान गुण वाले खनिज व रस द्रव्य।",
  },
  {
    group: "साधारण रस",
    count: "8 द्रव्य",
    examples: "कम्पिल्लक, गौरीपाषाण, नवसादर, कपर्दिका, अग्निजार, गिरिसिन्दूर, हिङ्गुल, मृद्दारशृङ्ग",
    role: "रसकर्म, बंधन तथा विविध व्याधियों में उपयोगी।",
  },
  {
    group: "धातु",
    count: "7 द्रव्य",
    examples: "स्वर्ण, रजत, ताम्र, लोह, नाग, वङ्ग, यशद",
    role: "धात्विक चमक, आघातवर्धनीयता व तन्यता युक्त तत्व।",
  },
  {
    group: "उपधातु",
    count: "7 द्रव्य",
    examples: "माक्षिक, विमल, सस्यक, चपला, रसक, गैरिक, काङ्क्षी",
    role: "धातुओं के समान गुण परंतु पूर्ण धातु नहीं।",
  },
  {
    group: "रत्न",
    count: "9 मुख्य रत्न",
    examples: "माणिक्य, मुक्ता, प्रवाल, तार्क्ष्य (पन्ना), पुष्पराग, वज्र, नील, गोमेद, वैडूर्य",
    role: "रसायन, वाजीकरण, ओजवर्धन तथा विशेष रोगों में प्रयुक्त।",
  },
  {
    group: "उपरत्न",
    count: "रत्नों के विकल्प/सहायक",
    examples: "वैक्रान्त, सूर्यकान्त, चन्द्रकान्त, फिरोजा, राजवर्त, तुवरि आदि",
    role: "रत्नों के समान या सहायक मणियाँ।",
  },
  {
    group: "सुधा वर्ग",
    count: "चूना/कैल्शियम प्रधान",
    examples: "सुधा (चूना), शङ्ख, शुक्ति, कपर्दिका, गोदन्ती, समुद्रफेन",
    role: "कैल्शियम/क्षारीय गुण युक्त; अम्लपित्त, अस्थि व श्वास-कास में उपयोगी।",
  },
  {
    group: "सिकता वर्ग",
    count: "बालू/सिलिका वर्ग",
    examples: "सिकता (रेत/बालू), वैडूर्य, व्योमाश्म",
    role: "बालू स्नान/पुट व खनिज संवर्धन में प्रयुक्त।",
  },
  {
    group: "लवण वर्ग",
    count: "लवण समूह",
    examples: "सैन्धव, सौवर्चल, विड, सामुद्र, औद्भिद, रोमक",
    role: "दीपन, पाचन, शोधन व द्रुति/सत्त्वपातन में सहायक।",
  },
  {
    group: "विष",
    count: "तीव्र विष (9)",
    examples: "वत्सनाभ, कालकूट, हलाहल आदि",
    role: "अत्यन्त तीव्र विषैले द्रव्य; शोधन के बाद औषधि में प्रयुक्त।",
  },
  {
    group: "उपविष",
    count: "अपेक्षाकृत मृदु विष (11–13)",
    examples: "अर्क, स्नुही, लाङ्गली, धत्तूर, भङ्गा, गुञ्जा, भल्लातक, करवीर, जयपाल, चित्रक, अहिफेन",
    role: "शोधन के उपरांत विविध योगों में प्रयुक्त।",
  },
  {
    group: "कज्जली",
    count: "पारद + गन्धक मिश्रण",
    examples: "शुद्ध पारद व शुद्ध गन्धक को बिना द्रव डाले खल्व में मर्दन कर बना कृष्ण चूर्ण",
    role: "खरलीय रसायन व पारद योगों की आधारभूत कल्पना।",
  },
  {
    group: "मित्रपञ्चक",
    count: "5 द्रव्य समूह",
    examples: "घृत, मधु, गुड़, टङ्कण, क्षार",
    role: "अपुनर्भव परीक्षा, धातु/भस्म संस्कार व द्रावण में सहायक।",
  },
  {
    group: "द्रावक गण",
    count: "द्रावण में सहायक गण",
    examples: "घृत, मधु, गुड़, टङ्कण, क्षार (आचार्य मतानुसार)",
    role: "धातु/खनिज की द्रुति व सत्त्वपातन में द्रव रूप लाने में सहायक।",
  },
] as const;

const SPECIAL_DRAVYAS = [
  {
    category: "सन्दिग्ध द्रव्य (Controversial)",
    dravyas: "वैक्रान्त, चपला, रसाञ्जन, पुष्पाञ्जन, वह्निजार, गिरिसिन्दूर, कङ्कुष्ठ",
    fact: "इनकी शास्त्रीय पहचान या स्रोत को लेकर आचार्यों व आधुनिक विज्ञान में मतभेद है।",
  },
  {
    category: "अनुपलब्ध द्रव्य (Not Available)",
    dravyas: "रसक (कुछ विशेष भेद), सौवीराञ्जन",
    fact: "वर्तमान में प्रामाणिक रूप से दुर्लभ या अनुपलब्ध माने जाते हैं।",
  },
  {
    category: "कृत्रिम द्रव्य (Artificial)",
    dravyas: "सस्यक, गन्धक, कासीस, रसाञ्जन, हिङ्गुल (तथा सिन्दूर, मृद्दारशृङ्ग)",
    fact: "प्रयोगशाला या रसशाला प्रक्रिया द्वारा कृत्रिम रूप से बनाए जा सकते हैं।",
  },
  {
    category: "प्रतिनिधि द्रव्य (Substitute)",
    dravyas: "वज्र के अभाव में वैक्रान्त; सुवर्ण के अभाव में सुवर्ण माक्षिक",
    fact: "मुख्य द्रव्य के अभाव में समान गुण-कर्म वाला विकल्प द्रव्य।",
  },
] as const;

const PRAKRIYA_PARIBHASHA = [
  {
    process: "शोधन",
    methods:
      "सामान्य व विशेष शोधन; विधियाँ: स्वेदन, मर्दन, ढालन, निर्वाप, निर्जलीकरण, निमज्जन, भावना, भर्जन",
    summary: "दोष व विषाक्तता दूर कर द्रव्य को मारण या चिकित्सा योग्य बनाना।",
  },
  {
    process: "मारण",
    methods: "अग्निपाक, पुटपाक, कूपीपक्व, भानुपाक, स्वाङ्ग शीत",
    summary: "शोधित द्रव्य को भावना व अग्नि/पुट से सूक्ष्म व स्थिर भस्म में परिवर्तित करना।",
  },
  {
    process: "अमृतीकरण",
    methods: "घृत, मधु, शर्करा, क्वाथ आदि के साथ पुट",
    summary: "भस्म की शेष अग्नि-तीक्ष्णता या दोष को शांत कर गुण बढ़ाना।",
  },
  {
    process: "लोहितीकरण",
    methods: "गन्धक, रस, कल्क आदि के साथ अग्नि संस्कार",
    summary: "भस्म/धातु को स्थिर, रक्ताभ या विशिष्ट गुणयुक्त बनाना।",
  },
  {
    process: "सत्त्वपातन",
    methods: "शुद्धावर्त, बीजावर्त, मूषा व द्रावक/क्षार प्रयोग",
    summary: "खनिज/अयस्क से तीव्र अग्नि द्वारा शुद्ध धातु/सत्त्व निकालना।",
  },
  {
    process: "द्रुति",
    methods: "द्रुति लक्षण",
    summary: "धातु/खनिज को बिना भार क्षय किए द्रावक गण व अग्नि से द्रव रूप में लाना।",
  },
  {
    process: "पारद संस्कार",
    methods:
      "अष्टसंस्कार: स्वेदन, मर्दन, मूर्च्छन, उत्थापन, पातन (ऊर्ध्व, अधः, तिर्यक्), रोधन, नियामन, दीपन; साथ में जारण, मूर्च्छन, पारद बन्ध",
    summary: "पारद के दोष दूर करना, जारण द्वारा धातु/सत्त्व ग्रस्त कराना व बन्ध द्वारा स्थिर करना।",
  },
] as const;

const BHASMA_PARIKSHAS = [
  {
    test: "ग्राह्याग्राह्यत्व",
    method: "उत्तम (ग्राह्य) व दोषयुक्त/अयोग्य (अग्राह्य) द्रव्य की पहचान",
    result: "औषधि निर्माण से पूर्व गुणवत्ता जांच का प्रथम चरण।",
  },
  {
    test: "सिद्धि लक्षण",
    method: "प्रक्रिया पूर्ण होने के शास्त्रीय संकेत",
    result: "यह सुनिश्चित करना कि निर्माण या संस्कार सही ढंग से संपन्न हुआ।",
  },
  {
    test: "वारितर",
    method: "शांत जल पर भस्म डालना",
    result: "भस्म जल पर तैरती है।",
  },
  {
    test: "रेखापूर्णता",
    method: "तर्जनी व अँगूठे के बीच भस्म मलना",
    result: "अँगुली की रेखाओं में पूर्णतः भर जाती है।",
  },
  {
    test: "उन्नम (Unama)",
    method: "वारितर भस्म पर चावल (तण्डुल) रखना",
    result: "चावल का दाना भी तैरता रहता है।",
  },
  {
    test: "श्लक्ष्णत्व",
    method: "स्पर्श द्वारा चिकनाहट की जांच",
    result: "कण अत्यंत चिकने (smooth) प्रतीत होते हैं।",
  },
  {
    test: "सूक्ष्म",
    method: "कणों का अत्यंत महीन होना",
    result: "सूक्ष्मता के कारण शीघ्र अवशोषण व क्रियाशीलता।",
  },
  {
    test: "अञ्जन सन्निभ",
    method: "काजल/अञ्जन के समान कोमल व सूक्ष्म",
    result: "नेत्र या सूक्ष्म क्रिया के अनुरूप कोमलता।",
  },
  {
    test: "दन्ताग्रे न कचकचा भवति",
    method: "दांतों के अग्रभाग पर रखने पर किरकिराहट न होना",
    result: "कणों में पथरीलापन या कर्कशता का अभाव।",
  },
  {
    test: "वर्ण",
    method: "निर्धारित रंग का होना",
    result: "प्रत्येक भस्म का विशिष्ट व स्थिर वर्ण (जैसे ताम्र, स्वर्ण, लोह भस्म का निर्धारित रंग)।",
  },
  {
    test: "अवामि",
    method: "भस्म सेवन के बाद वमन (उल्टी) न होना",
    result: "आमाशय में क्षोभ या वमन कारक दोष का अभाव।",
  },
  {
    test: "अपुनर्भव",
    method: "भस्म + मित्रपञ्चक को पुट देना",
    result: "पुनः मूल धातु नहीं बनती।",
  },
  {
    test: "निरुत्थ",
    method: "भस्म + रजत (चाँदी) को अग्नि देना",
    result: "रजत के भार में वृद्धि नहीं होती।",
  },
  {
    test: "गत रसत्त्व",
    method: "स्वाभाविक अवांछित रस/दोष का नष्ट होना",
    result: "अवांछित स्वाद/दोष का निवारण।",
  },
  {
    test: "निश्चन्द्रत्व",
    method: "तेज धूप में भस्म देखना",
    result: "कोई चमक (चन्द्रिका) नहीं दिखती।",
  },
  {
    test: "निरम्लत्व",
    method: "अम्ल द्रव्य के साथ अभिक्रिया/अम्लता दोष का अभाव",
    result: "अम्ल के साथ अवांछित प्रतिक्रिया न होना।",
  },
  {
    test: "निर्धूमत्व",
    method: "अग्नि या परीक्षण में धुआँ न निकलना",
    result: "कार्बनिक/अस्थिर अशुद्धि के जलने से धुएँ का अभाव।",
  },
  {
    test: "जिह्वाग्रे अदाह्यमानत्व",
    method: "जिह्वा के अग्रभाग पर जलन (दाह) न होना",
    result: "तीक्ष्णता/दाहक गुण का शांत होना।",
  },
  {
    test: "दधि / निम्बु परीक्षा",
    method: "दही या नींबू रस के साथ परीक्षण",
    result: "रंग या गुण में अवांछित विकृति (जैसे नीला/हरापन) न आना।",
  },
] as const;

const PURAKA_AND_MANA = [
  {
    unit: "रुद्र भाग",
    value: "1/3 (एक-तिहाई) भाग",
    note: "विशिष्ट अनुपात/गणना में प्रयुक्त पूरक पारिभाषिक मान।",
  },
  {
    unit: "धन्वन्तरी भाग",
    value: "1/2 (आधा) भाग",
    note: "विशिष्ट अनुपात/गणना में प्रयुक्त पूरक पारिभाषिक मान।",
  },
  {
    unit: "1 गुञ्जा (रत्ती)",
    value: "~125 mg (0.125 g)",
    note: "शास्त्रीय सूक्ष्म तौल मान।",
  },
  {
    unit: "1 माष",
    value: "~1 g (1000 mg)",
    note: "लगभग 8 गुञ्जा।",
  },
  {
    unit: "1 कर्ष / तोला / अक्ष",
    value: "~12 g (AFI अनुसार 10–12 g)",
    note: "सामान्य औषध मात्रा मान।",
  },
  {
    unit: "1 पल",
    value: "~48 g",
    note: "4 कर्ष; स्नेह/अवलेह/क्वाथ हेतु।",
  },
  {
    unit: "1 कुडव",
    value: "~192 g या ml",
    note: "4 पल; द्रव/शुष्क माप।",
  },
  {
    unit: "1 प्रस्थ",
    value: "~768 g या ml",
    note: "4 कुडव।",
  },
  {
    unit: "1 आढक",
    value: "~3.072 kg या L",
    note: "4 प्रस्थ।",
  },
  {
    unit: "1 द्रोण",
    value: "~12.288 kg या L",
    note: "4 आढक।",
  },
  {
    unit: "काल मान (Essential Kala-mana)",
    value: "निमेष, काष्ठा, कला, मुहूर्त, प्रहर (याम), अहोरात्र आदि",
    note: "पाककाल, स्वेदन/मर्दन समय एवं औषध सेवन काल के निर्धारण में उपयोगी।",
  },
] as const;

export default function RasaShastraPaper1Chapter2Notes() {
  return (
    <HandwrittenCanvas layout="chapter">
      <div className="mb-6">
        <Link
          href="/short-notes/rasa-shastra/paper-1"
          className="inline-flex items-center gap-2 font-sans text-base font-bold text-[var(--theme-text)] opacity-75 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
        >
          <ArrowLeft className="h-5 w-5" /> Back to Paper 1 Syllabus
        </Link>
      </div>

      <HandwrittenTitle badge="Paper 1 · Chapter 2">
        अध्याय 2: परिभाषा (Paribhasha — NCISM Complete Table Notes)
      </HandwrittenTitle>

      <div className="space-y-8">
        {/* 1. परिभाषा का महत्व एवं शब्द व्युत्पत्ति */}
        <NCard title="1. परिभाषा का महत्व एवं शब्द व्युत्पत्ति (Word Derivation)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">पद (Term)</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    व्युत्पत्ति / शास्त्रीय अर्थ
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य बिंदु (परीक्षा के लिए)
                  </th>
                </tr>
              </thead>
              <tbody>
                {WORD_DERIVATIONS.map((row) => (
                  <tr
                    key={row.term}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.term}
                    </th>
                    <td className="p-3">{row.meaning}</td>
                    <td className="p-3">{row.examPoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 2A. द्रव्य / वर्ग परिभाषा */}
        <NCard title="2A. द्रव्य / वर्ग परिभाषा — मुख्य वर्ग (Dravya / Varga Paribhasha)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">वर्ग (Group)</th>
                  <th className="p-3 text-[var(--theme-accent)]">संख्या / स्वरूप</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य उदाहरण (परीक्षा के लिए)
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य विशेषता / कार्य
                  </th>
                </tr>
              </thead>
              <tbody>
                {DRAVYA_VARGAS.map((row) => (
                  <tr
                    key={row.group}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.group}
                    </th>
                    <td className="p-3 font-semibold">{row.count}</td>
                    <td className="p-3">{row.examples}</td>
                    <td className="p-3">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 2B. विशेष द्रव्य */}
        <NCard title="2B. विशेष द्रव्य — सन्दिग्ध, अनुपलब्ध, कृत्रिम एवं प्रतिनिधि">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">श्रेणी (Category)</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    सिलेबस के अनुसार निर्धारित द्रव्य
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    परीक्षा के लिए मुख्य तथ्य
                  </th>
                </tr>
              </thead>
              <tbody>
                {SPECIAL_DRAVYAS.map((row) => (
                  <tr
                    key={row.category}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.category}
                    </th>
                    <td className="p-3 font-medium">{row.dravyas}</td>
                    <td className="p-3">{row.fact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 3. प्रक्रिया परिभाषा */}
        <NCard title="3. प्रक्रिया परिभाषा — शोधन, मारण, सत्त्वपातन, द्रुति एवं पारद संस्कार">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">प्रक्रिया</th>
                  <th className="p-3 text-[var(--theme-accent)]">प्रकार / विधियाँ</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    संक्षिप्त अर्थ एवं मुख्य बिंदु
                  </th>
                </tr>
              </thead>
              <tbody>
                {PRAKRIYA_PARIBHASHA.map((row) => (
                  <tr
                    key={row.process}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.process}
                    </th>
                    <td className="p-3">{row.methods}</td>
                    <td className="p-3">{row.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 4. प्रमाणीकरण परिभाषा */}
        <NCard title="4. प्रमाणीकरण परिभाषा — ग्राह्याग्राह्यत्व, सिद्धि लक्षण एवं भस्म परीक्षा">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">परीक्षण / पद</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    परीक्षण विधि / अर्थ
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    सिद्ध अवस्था या महत्व
                  </th>
                </tr>
              </thead>
              <tbody>
                {BHASMA_PARIKSHAS.map((row) => (
                  <tr
                    key={row.test}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.test}
                    </th>
                    <td className="p-3">{row.method}</td>
                    <td className="p-3">{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 5. पूरक परिभाषा एवं मान परिभाषा */}
        <NCard title="5. पूरक परिभाषा एवं मान परिभाषा (Puraka & Mana Paribhasha)">
          <NText className="mb-3 block text-base opacity-85">
            <NAccent>AFI रूपांतरण नियम:</NAccent> 1 गुञ्जा ≈ 125 mg · 8 गुञ्जा = 1 माष ·
            12 माष = 1 कर्ष (~12 g) · 4 कर्ष = 1 पल (~48 g) · 4 पल = 1 कुडव (~192 g/ml) ·
            4 कुडव = 1 प्रस्थ · 4 प्रस्थ = 1 आढक · 4 आढक = 1 द्रोण।
          </NText>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">विषय / इकाई</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    विवरण / रूपांतरण मान
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    परीक्षा के लिए मुख्य बिंदु
                  </th>
                </tr>
              </thead>
              <tbody>
                {PURAKA_AND_MANA.map((row) => (
                  <tr
                    key={row.unit}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.unit}
                    </th>
                    <td className="p-3 font-semibold">{row.value}</td>
                    <td className="p-3">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* परीक्षा के लिए त्वरित रिवीजन */}
        <section>
          <div className="mb-4 flex items-center gap-4">
            <HandwrittenBox
              borderColor="border-[var(--theme-accent)]"
              textColor="text-[var(--theme-accent)]"
            >
              परीक्षा के लिए त्वरित रिवीजन (10 Marks · MCQ + SAQ)
            </HandwrittenBox>
            <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
          </div>

          <NCard>
            <NList className="list-disc">
              <li>
                <NAccent>प्रमुख वर्ग संख्या:</NAccent> महारस (8), उपरस (8), साधारण रस (8),
                धातु (7), उपधातु (7), मुख्य रत्न (9)।
              </li>
              <li>
                <NAccent>पारद अष्टसंस्कार क्रम:</NAccent> स्वेदन → मर्दन → मूर्च्छन →
                उत्थापन → पातन → रोधन → नियामन → दीपन।
              </li>
              <li>
                <NAccent>उच्च-प्राथमिकता भस्म परीक्षाएँ:</NAccent> वारितर, रेखापूर्णता,
                उन्नम, अपुनर्भव, निरुत्थ, निश्चन्द्रत्व, दधि/निम्बु परीक्षा।
              </li>
              <li>
                <NAccent>प्रतिनिधि द्रव्य:</NAccent> वज्र के अभाव में वैक्रान्त; सुवर्ण के
                अभाव में सुवर्ण माक्षिक।
              </li>
            </NList>
          </NCard>
        </section>

        {/* Chapter Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-[var(--theme-border)]/60 pt-6 font-sans text-sm font-bold">
          <Link
            href="/short-notes/rasa-shastra/paper-1/chapter-1"
            className="text-[var(--theme-text)] opacity-80 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
          >
            ← Chapter 1: इतिहास, रसशाला एवं भेषजागार
          </Link>
          <Link
            href="/short-notes/rasa-shastra/paper-1"
            className="text-[var(--theme-accent)] hover:underline"
          >
            All Paper 1 Chapters →
          </Link>
        </div>
      </div>
    </HandwrittenCanvas>
  );
}
