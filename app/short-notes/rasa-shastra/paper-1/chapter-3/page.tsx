import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList } from "@/components/NoteElements";

const DRAVYA_SANGRAHA = [
  {
    point: "संग्रह स्थान",
    rule: "जाङ्गल, अनूप या साधारण देश — द्रव्य व ऋतु के अनुसार उपयुक्त स्थान चुनना; श्मशान, मार्ग, दोष-दूषित या विषैले स्थान से संग्रह न करना।",
    examPoint: "स्थान के गुणों का द्रव्य के वीर्य व गुण पर सीधा प्रभाव पड़ता है।",
  },
  {
    point: "संग्रह काल एवं ऋतु",
    rule: "औषध के अंग (मूल, पत्र, त्वक्, क्षीर, सार, फल, पुष्प) के अनुसार विशिष्ट ऋतु व समय में संग्रह।",
    examPoint: "सही ऋतु में संग्रहीत द्रव्य में सवीर्यता व गुण सर्वोत्तम होते हैं।",
  },
  {
    point: "भूमि / महाभूत प्राधान्य",
    rule: "पार्थिव, जलीय, आग्नेय, वायवीय एवं आकाशीय महाभूतों के प्रभाव के आधार पर द्रव्यों की प्रकृति व उपयोगिता समझना।",
    examPoint: "रस व भैषज्य कल्पना में खनिज व वानस्पतिक द्रव्यों की प्रकृति स्पष्ट होती है।",
  },
  {
    point: "संग्रह के सामान्य नियम",
    rule: "पूर्ण परिपक्व, स्वच्छ, रोग/कीट-रहित, दोष-रहित द्रव्यों का संग्रह; संग्रहण के समय शुचिता व विधि का पालन।",
    examPoint: "अयोग्य/अपक्व द्रव्य औषधि की गुणवत्ता घटाते हैं।",
  },
] as const;

const SAVEERYATA_AVADHI = [
  {
    form: "चूर्ण",
    shelfLife: "लगभग 2 मास",
    examPoint: "नमी व हवा से बचाकर रखना आवश्यक।",
  },
  {
    form: "गुटिका / वटी",
    shelfLife: "लगभग 1 वर्ष",
    examPoint: "शुष्क व वायुरोधी पात्र में सुरक्षित रखें।",
  },
  {
    form: "अवलेह",
    shelfLife: "लगभग 1 वर्ष",
    examPoint: "गुड़ या शर्करा के सही पाक पर निर्भर।",
  },
  {
    form: "घृत / तैल (स्नेह कल्पना)",
    shelfLife: "लगभग 1 वर्ष 4 मास",
    examPoint: "मूर्छना व उचित संग्रहण से स्थायित्व बढ़ता है।",
  },
  {
    form: "आसव / अरिष्ट (संधान कल्पना)",
    shelfLife: "पुराने होने पर गुण बढ़ते हैं",
    examPoint: "संधान पूर्ण होने के बाद समय के साथ गुण वृद्धि मानी जाती है।",
  },
  {
    form: "धातु / खनिज / भस्म / रस योग",
    shelfLife: "दीर्घकालीन / अधिक समय तक प्रभावशाली",
    examPoint: "उचित संग्रहण व नमी से बचाव के साथ लंबे समय तक उपयोगी।",
  },
  {
    form: "आधुनिक / AFI दृष्टिकोण",
    shelfLife: "निर्माण तिथि, पैकिंग, संग्रहण स्थिति व Stability के आधार पर निर्धारित",
    examPoint: "AFI एवं वर्तमान नियमों के अनुसार लेबल व Expiry/Use-before मानकों का पालन।",
  },
] as const;

const AUSHADHA_MATRA = [
  {
    factor: "व्याधि बल एवं दोष बल",
    rule: "रोग व दोषों की तीव्रता के अनुसार मात्रा कम या अधिक करना।",
    examPoint: "तीव्र व्याधि में वैद्यकीय विवेक से मात्रा समायोजन।",
  },
  {
    factor: "रोगी बल एवं अग्नि बल",
    rule: "रोगी की शारीरिक शक्ति व पाचन अग्नि के अनुसार मात्रा तय करना।",
    examPoint: "मन्दाग्नि व दुर्बल रोगी में अल्प मात्रा।",
  },
  {
    factor: "वय (आयु) एवं प्रकृति",
    rule: "बाल, युवा, वृद्ध अवस्था तथा वात-पित्त-कफ प्रकृति के अनुसार समायोजन।",
    examPoint: "बच्चों व वृद्धों में संवेदनशीलता के अनुरूप मात्रा।",
  },
  {
    factor: "कल्पना भेद",
    rule: "चूर्ण, वटी, क्वाथ, अवलेह, स्नेह, रसौषधि आदि के अनुसार विशिष्ट मात्रा।",
    examPoint: "रस व धातु योगों की मात्रा अपेक्षाकृत सूक्ष्म व नियंत्रित होती है।",
  },
] as const;

const ANUPANA_SAHAPANA = [
  {
    term: "अनुपान",
    meaning:
      "औषधि सेवन के बाद (या साथ) पिया या लिया जाने वाला द्रव/द्रव्य (जैसे: उष्ण जल, मधु, घृत, दुग्ध, क्वाथ, तक्र)।",
    benefit:
      "औषधि की क्रियाशीलता बढ़ाना, अवशोषण व रस-धातु तक पहुँच सुगम बनाना, दोष शमन।",
  },
  {
    term: "सहपान",
    meaning: "औषधि के साथ मिलाकर या साथ में लिया जाने वाला द्रव्य।",
    benefit:
      "औषधि की तीक्ष्णता कम करना, स्वाद/ग्रहण योग्य बनाना व विशिष्ट कर्म को साधना।",
  },
  {
    term: "चयन के आधार",
    meaning: "दोष, व्याधि, ऋतु, अग्नि तथा औषधि के गुणों के अनुसार अनुपान का चयन।",
    benefit: "गलत अनुपान से लाभ कम हो सकता है या दोष बढ़ सकते हैं।",
  },
] as const;

const SEVANA_KALA = [
This PDF matches **Paper 1, Chapter 3 (*Adharbhuta Siddhanta / आधारभूत सिद्धांत* — 5 Marks)** from the NCISM `AyUG-RB` syllabus, covering the five core exam areas: *Dravya Sangraha*, *Saveeryata Avadhi*, *Aushadha Matra*, *Anupana & Sahapana*, and *Sevana Kala*[cite: 12, 131, 132, 133, 134]. I fixed two minor PDF typos (`उपयोग्य` → `उपयोगी` and `लाग लाभ` → `लाभ`) in the code below[cite: 132, 133].

*(Note: Four short NCISM sub-points—**Dwiguna Mana / Ardra-Shushka rule**, **Anukta-Visheshokta Grahana**, **Aushadha Namakarana**, and **Yougika Dravya Siddhanta**—are not in this PDF[cite: 12, 131, 132, 133, 134]. Let me know if you want a quick bonus card added for those later.)*

---

### 1. Create New File: `app/short-notes/rasa-shastra/paper-1/chapter-3/page.tsx`

```tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const DRAVYA_SANGRAHA = [
  {
    topic: "संग्रह स्थान",
    rule: "जाङ्गल, अनूप या साधारण देश — द्रव्य व ऋतु के अनुसार उपयुक्त स्थान चुनना; श्मशान, मार्ग, दोष-दूषित या विषैले स्थान से संग्रह न करना।",
    examPoint: "स्थान के गुणों का द्रव्य के वीर्य व गुण पर सीधा प्रभाव पड़ता है।",
  },
  {
    topic: "संग्रह काल एवं ऋतु",
    rule: "औषध के अंग (मूल, पत्र, त्वक्, क्षीर, सार, फल, पुष्प) के अनुसार विशिष्ट ऋतु व समय में संग्रह।",
    examPoint: "सही ऋतु में संग्रहीत द्रव्य में सवीर्यता व गुण सर्वोत्तम होते हैं।",
  },
  {
    topic: "भूमि / महाभूत प्राधान्य",
    rule: "पार्थिव, जलीय, आग्नेय, वायवीय एवं आकाशीय महाभूतों के प्रभाव के आधार पर द्रव्यों की प्रकृति व उपयोगिता समझना।",
    examPoint: "रस व भैषज्य कल्पना में खनिज व वानस्पतिक द्रव्यों की प्रकृति स्पष्ट होती है।",
  },
  {
    topic: "संग्रह के सामान्य नियम",
    rule: "पूर्ण परिपक्व, स्वच्छ, रोग/कीट-रहित, दोष-रहित द्रव्यों का संग्रह; संग्रहण के समय शुचिता व विधि का पालन।",
    examPoint: "अयोग्य या अपक्व द्रव्य औषधि की गुणवत्ता घटाते हैं।",
  },
] as const;

const SAVEERYATA_AVADHI = [
  {
    kalpana: "चूर्ण",
    shelfLife: "लगभग 2 मास",
    examPoint: "नमी व हवा से बचाकर रखना आवश्यक।",
  },
  {
    kalpana: "गुटिका / वटी",
    shelfLife: "लगभग 1 वर्ष",
    examPoint: "शुष्क व वायुरोधी पात्र में सुरक्षित रखें।",
  },
  {
    kalpana: "अवलेह",
    shelfLife: "लगभग 1 वर्ष",
    examPoint: "गुड़ या शर्करा के सही पाक पर निर्भर।",
  },
  {
    kalpana: "घृत / तैल (स्नेह कल्पना)",
    shelfLife: "लगभग 1 वर्ष 4 मास",
    examPoint: "मूर्छना व उचित संग्रहण से स्थायित्व बढ़ता है।",
  },
  {
    kalpana: "आसव / अरिष्ट (संधान कल्पना)",
    shelfLife: "पुराने होने पर गुण बढ़ते हैं",
    examPoint: "संधान पूर्ण होने के बाद समय के साथ गुण वृद्धि मानी जाती है।",
  },
  {
    kalpana: "धातु / खनिज / भस्म / रस योग",
    shelfLife: "दीर्घकालीन / अधिक समय तक प्रभावशाली",
    examPoint: "उचित संग्रहण व नमी से बचाव के साथ लंबे समय तक उपयोगी।",
  },
  {
    kalpana: "आधुनिक / AFI दृष्टिकोण",
    shelfLife: "निर्माण तिथि, पैकिंग, संग्रहण स्थिति व Stability के आधार पर निर्धारित",
    examPoint: "AFI एवं वर्तमान नियमों के अनुसार लेबल व Expiry/Use-before मानकों का पालन।",
  },
] as const;

const AUSHADHA_MATRA = [
  {
    factor: "व्याधि बल एवं दोष बल",
    rule: "रोग व दोषों की तीव्रता के अनुसार मात्रा कम या अधिक करना।",
    examPoint: "तीव्र व्याधि में वैद्यकीय विवेक से मात्रा समायोजन।",
  },
  {
    factor: "रोगी बल एवं अग्नि बल",
    rule: "रोगी की शारीरिक शक्ति व पाचन अग्नि के अनुसार मात्रा तय करना।",
    examPoint: "मन्दाग्नि व दुर्बल रोगी में अल्प मात्रा।",
  },
  {
    factor: "वय (आयु) एवं प्रकृति",
    rule: "बाल, युवा, वृद्ध अवस्था तथा वात-पित्त-कफ प्रकृति के अनुसार समायोजन।",
    examPoint: "बच्चों व वृद्धों में संवेदनशीलता के अनुरूप मात्रा।",
  },
  {
    factor: "कल्पना भेद",
    rule: "चूर्ण, वटी, क्वाथ, अवलेह, स्नेह, रसौषधि आदि के अनुसार विशिष्ट मात्रा।",
    examPoint: "रस व धातु योगों की मात्रा अपेक्षाकृत सूक्ष्म व नियंत्रित होती है।",
  },
] as const;

const ANUPANA_SAHAPANA = [
  {
    term: "अनुपान",
    meaning:
      "औषधि सेवन के बाद (या साथ) पिया या लिया जाने वाला द्रव/द्रव्य (जैसे: उष्ण जल, मधु, घृत, दुग्ध, क्वाथ, तक्र)।",
    benefit:
      "औषधि की क्रियाशीलता बढ़ाना, अवशोषण व रस-धातु तक पहुँच सुगम बनाना, दोष शमन।",
  },
  {
    term: "सहपान",
    meaning: "औषधि के साथ मिलाकर या साथ में लिया जाने वाला द्रव्य।",
    benefit:
      "औषधि की तीक्ष्णता कम करना, स्वाद/ग्रहण योग्य बनाना व विशिष्ट कर्म को साधना।",
  },
  {
    term: "चयन के आधार",
    meaning: "दोष, व्याधि, ऋतु, अग्नि तथा औषधि के गुणों के अनुसार अनुपान का चयन।",
    benefit: "गलत अनुपान से लाभ कम हो सकता है या दोष बढ़ सकते हैं।",
  },
] as const;

const SEVANA_KALA = [
  {
    kala: "अभक्त (खाली पेट / प्रातः)",
    timing: "भोजन से पूर्व या खाली पेट",
    indication: "कफ दोष प्रधान रोग, बल की आवश्यकता, तीव्र क्रिया हेतु।",
  },
  {
    kala: "प्राग्भक्त (भोजन से ठीक पहले)",
    timing: "भोजन करने से तुरंत पहले",
    indication: "अपान वायु विकार, जठराग्नि दीपन व अधोभाग शुद्धि हेतु।",
  },
  {
    kala: "मध्यभक्त (भोजन के बीच में)",
    timing: "भोजन के मध्य में",
    indication: "समान वायु विकार, ग्रहणी व पाचन-संबंधी व्याधियों में।",
  },
  {
    kala: "पश्चाद्भक्त (भोजन के बाद)",
    timing: "भोजन के तुरंत बाद",
    indication: "व्यान वायु विकार, उदान या ऊर्ध्व/सामान्य दोषों के शमन हेतु।",
  },
  {
    kala: "भुक्तस्य मध्य / भुक्तस्य अन्ते",
    timing: "भोजन के मध्य या अंत में",
    indication: "प्राण या समान वात-पित्त संतुलन व पाचन सहायता हेतु।",
  },
  {
    kala: "ग्रास / ग्रासान्तर",
    timing: "भोजन के प्रत्येक कौर के साथ या कौरों के बीच",
    indication: "दीपन, अग्निमांद्य व विशेष पाचन/वाजीकरण योगों में।",
  },
  {
    kala: "मुहुर्मुहुः (बार-बार)",
    timing: "थोड़ी-थोड़ी मात्रा में बार-बार",
    indication: "श्वास, कास, तृष्णा, छर्दि, हिक्का आदि में।",
  },
  {
    kala: "निशा (रात्रि में सोते समय)",
    timing: "रात्रि में शयन के समय",
    indication: "ऊर्ध्वजत्रुगत रोग, विरेचन/मृदु कर्म या रात्रिकालीन लक्षणों में।",
  },
] as const;

export default function RasaShastraPaper1Chapter3Notes() {
  return (
    <HandwrittenCanvas layout="chapter">
      <div className="mb-6">
        <Link className="inline-flex items-center gap-2 font-sans text-base font-bold text-[var(--theme-text)] opacity-75 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100" href="/short-notes/rasa-shastra/paper-1">
          <ArrowLeft className="h-5 w-5"/> Back to Paper 1 Syllabus
        </Link>
      </div>

      <HandwrittenTitle badge="Paper 1 · Chapter 3">
        अध्याय 3: आधारभूत सिद्धांत (Adharbhuta Siddhanta)
      </HandwrittenTitle>

      <div className="space-y-8">
        {/* 1. द्रव्य संग्रह */}
        <NCard title="1. द्रव्य संग्रह (Dravya Sangraha — औषधीय द्रव्यों का संग्रहण)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">विषय / बिंदु</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    शास्त्रीय सिद्धांत एवं नियम
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    परीक्षा के लिए मुख्य बिंदु
                  </th>
                </tr>
              </thead>
              <tbody>
                {DRAVYA_SANGRAHA.map((row) => (
                  <tr
                    key={row.topic}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.topic}
                    </th>
                    <td className="p-3">{row.rule}</td>
                    <td className="p-3">{row.examPoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 2. सवीर्यता अवधि */}
        <NCard title="2. सवीर्यता अवधि (Saveeryata Avadhi — Shelf Life)">
          <NText className="mb-3 block text-base opacity-85">
            <NAccent>सवीर्यता अवधि:</NAccent> औषधि निर्माण के बाद वह अवधि जब तक
            उसका वीर्य, रस व चिकित्सकीय प्रभाव पूर्णतः सुरक्षित रहता है।
          </NText>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">
                    कल्पना / औषध प्रकार
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    शास्त्रीय सवीर्यता अवधि
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य बिंदु (परीक्षा के लिए)
                  </th>
                </tr>
              </thead>
              <tbody>
                {SAVEERYATA_AVADHI.map((row) => (
                  <tr
                    key={row.kalpana}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.kalpana}
                    </th>
                    <td className="p-3 font-semibold">{row.shelfLife}</td>
                    <td className="p-3">{row.examPoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 3. औषध मात्रा */}
        <NCard title="3. औषध मात्रा (Aushadha Matra — खुराक निर्धारण)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">निर्धारक कारक</th>
                  <th className="p-3 text-[var(--theme-accent)]">सिद्धांत / नियम</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    परीक्षा के लिए मुख्य बिंदु
                  </th>
                </tr>
              </thead>
              <tbody>
                {AUSHADHA_MATRA.map((row) => (
                  <tr
                    key={row.factor}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.factor}
                    </th>
                    <td className="p-3">{row.rule}</td>
                    <td className="p-3">{row.examPoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 4. अनुपान एवं सहपान */}
        <NCard title="4. अनुपान एवं सहपान (Anupana & Sahapana)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">पद</th>
                  <th className="p-3 text-[var(--theme-accent)]">अर्थ / परिभाषा</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य कार्य / लाभ
                  </th>
                </tr>
              </thead>
              <tbody>
                {ANUPANA_SAHAPANA.map((row) => (
                  <tr
                    key={row.term}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.term}
                    </th>
                    <td className="p-3">{row.meaning}</td>
                    <td className="p-3">{row.benefit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 5. औषध सेवन काल */}
        <NCard title="5. औषध सेवन काल (Sevana Kala — औषधि लेने का समय)">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">सेवन काल</th>
                  <th className="p-3 text-[var(--theme-accent)]">समय / स्थिति</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य उपयोग / अवस्था
                  </th>
                </tr>
              </thead>
              <tbody>
                {SEVANA_KALA.map((row) => (
                  <tr
                    key={row.kala}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.kala}
                    </th>
                    <td className="p-3 font-medium">{row.timing}</td>
                    <td className="p-3">{row.indication}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* परीक्षा के लिए त्वरित रिवीजन */}
        <section>
          <div className="mb-4 flex items-center gap-4">
            <HandwrittenBox borderColor="border-[var(--theme-accent)]" textColor="text-[var(--theme-accent)]">
              परीक्षा के लिए त्वरित रिवीजन (5 Marks · MCQ + SAQ)
            </HandwrittenBox>
            <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
          </div>

          <NCard>
            <NList className="list-disc">
              <li>
                <NAccent>शास्त्रीय सवीर्यता अवधि:</NAccent> चूर्ण (2 मास),
                वटी/अवलेह (1 वर्ष), घृत/तैल (1 वर्ष 4 मास), आसव-अरिष्ट व भस्म
                (दीर्घकालीन)।
              </li>
              <li>
                <NAccent>वात अनुसार सेवन काल:</NAccent> अपान वायु (प्राग्भक्त),
                समान वायु (मध्यभक्त), व्यान/उदान वायु (पश्चाद्भक्त), श्वास-कास
                (मुहुर्मुहुः), ऊर्ध्वजत्रुगत रोग (निशा)।
              </li>
              <li>
                <NAccent>अनुपान बनाम सहपान:</NAccent> अनुपान औषधि के साथ या बाद में
                लिया जाने वाला द्रव/द्रव्य है, जबकि सहपान औषधि के साथ मिलाकर दिया
                जाता है।
              </li>
            </NList>
          </NCard>
        </section>

        {/* Chapter Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-[var(--theme-border)]/60 pt-6 font-sans text-sm font-bold">
          <Link className="text-[var(--theme-text)] opacity-80 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100" href="/short-notes/rasa-shastra/paper-1/chapter-2">
            ← Chapter 2: परिभाषा प्रकरण
          </Link>
          <Link className="text-[var(--theme-accent)] hover:underline" href="/short-notes/rasa-shastra/paper-1">
            All Paper 1 Chapters →
          </Link>
        </div>
      </div>
    </HandwrittenCanvas>
  );
}
