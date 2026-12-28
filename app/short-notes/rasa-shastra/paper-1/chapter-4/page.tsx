import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";
import { ClassicalYantraGallery } from "./ClassicalDiagrams";
import { ModernMachineryGallery } from "./ModernDiagrams";

const CLASSICAL_YANTRAS = [
  {
    name: "दोल यन्त्र",
    structure:
      "द्रव भरे पात्र के मुख पर दण्ड रखकर पोटली में बंधे द्रव्य को लटकाना (पेंदे से स्पर्श न हो) और नीचे से अग्नि देना।",
    utility: "स्वेदन (पारद शोधन, विष/खनिज शोधन)",
    correlation: "Steam / Liquid bath digestion / Reflux / Extraction setup",
  },
  {
    name: "वालुका यन्त्र",
    structure:
      "बालू (रेत) से भरे पात्र के भीतर कपड़मिट्टी लिप्त काचकूपी रखकर क्रमशः मन्द, मध्य व तीव्र अग्नि देना।",
    utility: "समान व नियंत्रित ऊष्मा (कूपीपक्व रसायन व पाक)",
    correlation: "Sand bath / Controlled uniform heating bath",
  },
  {
    name: "पुट यन्त्र",
    structure:
      "मिट्टी के दो शरावों के सम्पुट में औषध रखकर संधि-बंधन कर करीषाग्नि (उपलों) या चूल्हे पर पकाना।",
    utility: "मारण, जारण व भस्म संस्कार के लिए नियंत्रित ऊष्मा",
    correlation: "Muffle furnace / Controlled thermal treatment chamber",
  },
  {
    name: "खल्व यन्त्र",
    structure: "चिकने पत्थर, लोहा या काष्ठ से बना मर्दन पात्र (खरल) व मूसल।",
    utility: "मर्दन, भावना, कज्जली निर्माण व सूक्ष्म चूर्ण/कल्क घोटना",
    correlation: "Mortar & pestle / Triturator / End runner or Ball mill",
  },
  {
    name: "पातन यन्त्र",
    structure: "ऊर्ध्व, अधः या तिर्यक् पातन हेतु निर्मित दो पात्रों का संयोजन।",
    utility: "ऊर्ध्व पातन, अधः पातन एवं तिर्यक् पातन (पारद संस्कार)",
    correlation: "Sublimation / Distillation / Condensation apparatus",
  },
  {
    name: "दर्वीका यन्त्र",
    structure: "कछुल / कलछी जैसा लंबा डण्डा युक्त पात्र (प्रायः लोहे या तांबे का)।",
    utility: "द्रव/पाक को चलाना, घोलना, भर्जन या अल्प मात्रा में गन्धक/द्रव्य पिघलाना",
    correlation: "Stirrer / Ladle / Mixing & heating scoop",
  },
  {
    name: "उलूखल यन्त्र",
    structure: "लोहे या पत्थर की गहरी ओखली (इमामदस्ता) व भारी मूसल।",
    utility: "कठोर, रेशेदार व स्थूल द्रव्यों को आघात (Impact) द्वारा कूटकर तोड़ना",
    correlation: "Impact crusher / Disintegrator / Edge runner mill",
  },
  {
    name: "पाताल यन्त्र",
    structure:
      "भूमि में गड़े अधः पात्र पर छिद्रित जाली व उल्टा ऊर्ध्व पात्र रखकर ऊपर से अग्नि देना।",
    utility: "अधः पातन (भल्लातक तैल, काष्ठ तैल व वाष्प/द्रव का अधः संग्रहण)",
    correlation: "Downward distillation / Pyrolysis collection unit",
  },
  {
    name: "कूपी यन्त्र",
    structure: "काँच की लंबी गर्दन वाली बोतल जिस पर 7 स्तर कपड़मिट्टी लेप किया हो।",
    utility: "कूपीपक्व रसायन (जैसे: रससिन्दूर, मकरध्वज, मल्लसिन्दूर) निर्माण",
    correlation: "Controlled temperature glass/retort heating unit",
  },
  {
    name: "अर्कपातन यन्त्र",
    structure: "आसवन पात्र, शीतल जल युक्त वाष्प नली (Condenser) व ग्राहक पात्र की व्यवस्था।",
    utility: "अर्क कल्पना (सुगंधित वाष्प का आसवन व संघनन)",
    correlation: "Distillation plant / Steam distillation & condenser",
  },
  {
    name: "पिठर यन्त्र",
    structure: "बड़े मिट्टी या धातु के पिठर (घट/पात्र) व ढक्कन से युक्त व्यवस्था।",
    utility: "स्वेदन, क्वाथ/पाक या बड़े स्तर पर वाष्प व द्रव संस्कार",
    correlation: "Large boiling / steaming vessel / Kettle",
  },
  {
    name: "शराव यन्त्र",
    structure: "मिट्टी के दो शराव (कटोरे/ढक्कन) को मुख से मुख मिलाकर संधि-बंधन करना।",
    utility: "पुटपाक, मारण, भस्म निर्माण व बंद पाक व्यवस्था (शराव सम्पुट)",
    correlation: "Covered crucible / Enclosed heating vessel",
  },
  {
    name: "पालिका यन्त्र",
    structure:
      "गोलाकार लौह कटोरी (चषक) जिसमें ऊपर की ओर मुड़ा हुआ लंबा डण्डा जुड़ा हो।",
    utility: "गन्धक जारण (बलिजारण) तथा अल्प मात्रा में धातु/गन्धक द्रवण व ढालन",
    correlation: "Specialized heating ladle / Crucible spoon",
  },
  {
    name: "स्थाली यन्त्र",
    structure: "चौड़े मुख वाला गहरा मिट्टी या तांबे का पात्र (ढक्कन सहित) जिसे नीचे से अग्नि दी जाए।",
    utility: "ताम्रादि भस्म पाक, क्वाथ, स्नेह पाक व स्वेदन हेतु",
    correlation: "Boiling pan / Steam-jacketed kettle",
  },
  {
    name: "स्वेदन यन्त्र",
    structure:
      "जल/द्रव भरे घट के मुख पर वस्त्र बाँधकर उस पर औषध रखना, ऊपर शराव ढककर वाष्प देना।",
    utility: "वाष्प स्वेदन द्वारा शोधन व द्रव्य मृदुकरण",
    correlation: "Steamer / Autoclave-like steam processing unit",
  },
  {
    name: "विद्याधर यन्त्र",
    structure:
      "दो समान पात्रों को संधि-बंधित कर ऊपरी पात्र में शीतल जल भरना व निचले पात्र को अग्नि देना।",
    utility: "हिङ्गुल से पारद निष्कासन, ऊर्ध्व पातन व विशेष रस संस्कार",
    correlation: "Reflux / Sublimation condenser assembly",
  },
] as const;

const MODERN_MACHINERY = [
  {
    machine: "Grinder",
    principle: "आघात (Impact) व घर्षण (Attrition)",
    role: "सूखे द्रव्यों/कच्चे माल को पीसकर बारीक बनाना।",
  },
  {
    machine: "Disintegrator",
    principle: "उच्च गति वाले हैमर/ब्लेड से आघात (Impact)",
    role: "रेशेदार, जड़, छाल व कठोर द्रव्यों को तोड़कर महीन करना।",
  },
  {
    machine: "Pulverizer",
    principle: "Impact, Attrition व Shear",
    role: "चूर्ण निर्माण के लिए सूक्ष्म (Fine) पीसने की क्रिया।",
  },
  {
    machine: "Powder Mixer",
    principle: "Convective, Shear व Diffusive mixing",
    role: "विभिन्न चूर्णों/भस्मों का एकसमान (Homogeneous) मिश्रण।",
  },
  {
    machine: "Mechanical Sifter",
    principle: "कंपन (Vibration) / घूर्णन द्वारा कण आकार पृथक्करण",
    role: "निर्धारित जाली (Mesh) से चूर्ण छानकर एकसमान कण आकार लेना।",
  },
  {
    machine: "Ball Mill",
    principle: "Impact व Attrition (पात्र में घूमती गेंदों द्वारा)",
    role: "भस्म, खनिज व चूर्ण को अत्यंत सूक्ष्म (Micronized) करना।",
  },
  {
    machine: "Granulator",
    principle: "Wet/Dry granulation द्वारा कणिकाओं (Granules) का निर्माण",
    role: "वटी/टैबलेट संपीडन से पूर्व प्रवाह व संपीडन गुण सुधारना।",
  },
  {
    machine: "Dryer",
    principle: "ऊष्मा स्थानांतरण व वाष्पीकरण (Conduction / Convection / Vacuum)",
    role: "गीले द्रव्यों, कणिकाओं व अर्क/पाक सामग्री को सुखाना।",
  },
  {
    machine: "Tablet Compressing Machine",
    principle: "डाई (Die) व पंच (Punch) द्वारा उच्च संपीडन दाब",
    role: "निर्धारित भार व कठोरता की टैबलेट/वटी बनाना।",
  },
  {
    machine: "Pills Making Machine",
    principle: "रोलिंग / ग्रूविंग (Grooving) / मॉल्डिंग द्वारा गोल आकार देना",
    role: "गुटिका / वटी / पिल्स का बड़े पैमाने पर एकसमान निर्माण।",
  },
  {
    machine: "Coating Pan",
    principle: "घूमते पात्र में गर्म वायु व कोटिंग द्रव का छिड़काव",
    role: "वटी/टैबलेट पर शर्करा, फिल्म या सुरक्षात्मक आवरण चढ़ाना।",
  },
  {
    machine: "Polishing Pan",
    principle: "घूमते पात्र में मोम/पॉलिश द्रव्य से घर्षण व चमक देना",
    role: "कोटेड/तैयार वटी/टैबलेट पर चिकनाहट व चमक लाना।",
  },
  {
    machine: "End Runner Machine",
    principle:
      "घूमते पात्र (Rotating Mortar) व उस पर टिके भारी मूसल (Eccentric Pestle) द्वारा घर्षण (Attrition) व संपीडन (Crushing)",
    role: "खल्व यन्त्र का यांत्रिक रूप; निरंतर मर्दन, भावना व महीन पीसना।",
  },
  {
    machine: "Edge Runner Machine",
    principle: "क्षैतिज आधार पर खड़े भारी पहियों (Rollers) द्वारा संपीडन व कतरन (Crushing & Shear)",
    role: "उलूखल/खल्व का बड़े स्तर का रूप; कठोर द्रव्य पीसना व मिश्रण।",
  },
  {
    machine: "Capsule Filling Machine",
    principle: "खाली कैप्सूल शेल खोलना, पाउडर/ग्रेन्यूल्स भरना व बंद करना",
    role: "चूर्ण/संयोगों को हार्ड जिलेटिन/शाकाहारी कैप्सूल में भरना।",
  },
  {
    machine: "Ointment Mixer",
    principle: "Shear व Agitation द्वारा अर्ध-ठोस मिश्रण",
    role: "मलहम / लेप / क्रीम का एकसमान (Smooth) मिश्रण।",
  },
  {
    machine: "Tube Filling Machine",
    principle: "ट्यूब में मापी हुई मात्रा भरना व सिरा सील (Crimp/Fold) करना",
    role: "मलहम / लेप / जेल को ट्यूब में सुरक्षित पैक करना।",
  },
  {
    machine: "Sieves & Meshes",
    principle: "मानक छिद्र आकार (Mesh number — प्रति इंच छिद्र संख्या) से कण छानना",
    role: "कणों का आकार मानकीकरण (Particle size grading)।",
  },
  {
    machine: "Liquid Filling Machine",
    principle: "Volumetric / Gravity / Piston / Pump द्वारा तरल भरना",
    role: "आसव, अरिष्ट, क्वाथ, अर्क, तैल, घृत को बोतलों में भरना।",
  },
  {
    machine: "Distillation Plant",
    principle: "वाष्पीकरण (Vaporization) व संघनन (Condensation)",
    role: "अर्क व आसवन आधारित तरल उत्पादों का बड़े स्तर पर उत्पादन।",
  },
  {
    machine: "Strip Packing Machine",
    principle: "हीट-सील / कोल्ड-सील स्ट्रिप फिल्म में वटी / टैबलेट सील करना",
    role: "नमी व हवा से बचाव के लिए एकल-खुराक स्ट्रिप पैकिंग।",
  },
  {
    machine: "Pouch Filling Machine",
    principle: "पाउच बनाना, द्रव/चूर्ण भरना व सील करना",
    role: "तरल या चूर्ण उत्पादों की पाउच पैकिंग।",
  },
  {
    machine: "Pyrometer",
    principle: "तापीय विकिरण (Thermal radiation) या थर्मोकपल (Thermocouple) सिद्धांत",
    role: "उच्च ताप (भट्टी, पुट, कूपीपक्व व मफल फर्नेस आदि) का सटीक मापन।",
  },
] as const;

export default function RasaShastraPaper1Chapter4Notes() {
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

      <HandwrittenTitle badge="Paper 1 · Chapter 4">
        अध्याय 4: यन्त्रोपकरणानि-I (Equipments &amp; Machineries)
      </HandwrittenTitle>

      <div className="space-y-8">
        {/* 1. सामान्य सिद्धांत, वर्तमान उपयोग, सहसंबंध एवं उपयोगिता */}
        <NCard title="1. सामान्य सिद्धांत, वर्तमान उपयोग, सहसंबंध एवं उपयोगिता">
          <NText className="block text-lg font-bold text-[var(--theme-accent)]">
            मूल सिद्धांत (Principles Involved)
          </NText>
          <NList className="list-disc">
            <li>
              <NAccent>ऊष्मा स्थानांतरण (Heat Transfer):</NAccent> चालन
              (Conduction — वालुका/पुट/स्थाली यन्त्र), संवहन (Convection —
              दोल/स्वेदन यन्त्र में द्रव व वाष्प माध्यम), विकिरण (Radiation —
              पुट/भट्टी) तथा वाष्पीकरण-संघनन (Vaporization &amp; Condensation —
              अर्कपातन/पातन यन्त्र) पर आधारित।
            </li>
            <li>
              <NAccent>यांत्रिक बल (Mechanical Forces):</NAccent> संपीडन
              (Compression), घर्षण (Attrition/Friction — खल्व/End Runner), आघात
              (Impact — उलूखल/Disintegrator) तथा कतरन (Shear) द्वारा आकार घटाना,
              मिश्रण व संपीडन।
            </li>
            <li>
              <NAccent>पात्र-संधि व दाब नियंत्रण (Containment &amp; Vapor Control):</NAccent>{" "}
              संधि-बंधन (मुद्रांकन) द्वारा वाष्प/द्रव के अवांछित पलायन को रोकना
              और नियंत्रित पाक/आसवन करना।
            </li>
          </NList>

          <NText className="block pt-2 text-lg font-bold text-[var(--theme-accent)]">
            वर्तमान उपयोग एवं उपयोगिता (Current Utility)
          </NText>
          <NList className="list-disc">
            <li>
              <NAccent>मानकीकृत औषधि निर्माण:</NAccent> शास्त्रीय रस-संस्कार
              (शोधन, मारण, जारण, पातन, स्वेदन) तथा भैषज्य कल्पना (क्वाथ, अर्क,
              चूर्ण, वटी, स्नेह, लेप) के मानकीकृत (Standardized) निर्माण में।
            </li>
            <li>
              <NAccent>Large Scale Production में भूमिका:</NAccent> पारंपरिक
              छोटी मात्रा वाली विधियों को GMP (Good Manufacturing Practices) के
              अनुरूप तेज़, एकसमान (Uniform), स्वच्छ व बड़े पैमाने पर उत्पादन
              योग्य बनाना।
            </li>
          </NList>
        </NCard>

        {/* 2. शास्त्रीय यन्त्र */}
        <NCard title="2. शास्त्रीय यन्त्र (Classical Yantras — Syllabus List)">
          <ClassicalYantraGallery />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">यन्त्र का नाम</th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    संक्षिप्त बनावट / स्वरूप
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य उपयोग (Utility)
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    आधुनिक मशीन से सहसंबंध (Correlation)
                  </th>
                </tr>
              </thead>
              <tbody>
                {CLASSICAL_YANTRAS.map((row) => (
                  <tr
                    key={row.name}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.name}
                    </th>
                    <td className="p-3">{row.structure}</td>
                    <td className="p-3 font-medium">{row.utility}</td>
                    <td className="p-3">{row.correlation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 3. आधुनिक मशीनें एवं उपकरण */}
        <NCard title="3. आधुनिक मशीनें एवं उपकरण (Modern Machinery & Equipments)">
          <ModernMachineryGallery />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">
                    मशीन / उपकरण
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    कार्य सिद्धांत (Principle)
                  </th>
                  <th className="p-3 text-[var(--theme-accent)]">
                    मुख्य उपयोग व Large Scale Production में भूमिका
                  </th>
                </tr>
              </thead>
              <tbody>
                {MODERN_MACHINERY.map((row) => (
                  <tr
                    key={row.machine}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.machine}
                    </th>
                    <td className="p-3">{row.principle}</td>
                    <td className="p-3">{row.role}</td>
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
              परीक्षा के लिए त्वरित रिवीजन (5 Marks · MCQ + SAQ)
            </HandwrittenBox>
            <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
          </div>

          <NCard>
            <NList className="list-disc">
              <li>
                <NAccent>खल्व यन्त्र →</NAccent> End Runner / Edge Runner / Ball
                Mill (मर्दन व महीन पीसना)।
              </li>
              <li>
                <NAccent>अर्कपातन / पातन यन्त्र →</NAccent> Distillation Plant
                (वाष्पीकरण व संघनन)।
              </li>
              <li>
                <NAccent>वालुका / पुट यन्त्र →</NAccent> Controlled Heating /
                Muffle Furnace व उच्च ताप मापन हेतु Pyrometer।
              </li>
              <li>
                <NAccent>वटी / चूर्ण / द्रव निर्माण →</NAccent> Granulator,
                Tablet Compressing Machine, Coating Pan, Liquid Filling Machine।
              </li>
            </NList>
          </NCard>
        </section>

        {/* Chapter Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-[var(--theme-border)]/60 pt-6 font-sans text-sm font-bold">
          <Link
            href="/short-notes/rasa-shastra/paper-1/chapter-3"
            className="text-[var(--theme-text)] opacity-80 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
          >
            ← Chapter 3: आधारभूत सिद्धांत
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
