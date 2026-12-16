import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  HandwrittenCanvas,
  HandwrittenTitle,
  HandwrittenBox,
} from "@/components/HandwrittenCanvas";
import { NAccent, NCard, NList, NText } from "@/components/NoteElements";

const RASASHASTRA_HISTORY = [
  {
    era: "वैदिक काल",
    texts: "ऋग्वेद, अथर्ववेद",
    contribution:
      "हिरण्य (स्वर्ण), अयस (लोहा), त्रपु (वंग), मणि-रत्न का वर्णन; पारद का चिकित्सकीय प्रयोग नहीं।",
  },
  {
    era: "संहिता काल",
    texts: "चरक, सुश्रुत, वाग्भट",
    contribution:
      "लोह, ताम्र, शिलाजीत, गंधक, माक्षिक का प्रयोग; अयस्कृति (भस्म का प्रारंभिक रूप)।",
  },
  {
    era: "नागार्जुन काल (8वीं शताब्दी ई.)",
    texts: "आचार्य नागार्जुन (रसरत्नाकर, कक्षपुटतन्त्र)",
    contribution:
      "रसशास्त्र के प्रवर्तक; पारद संस्कार, बंध, देहवाद-लोहवाद सिद्धांत।",
  },
  {
    era: "संग्रह काल (11वीं–16वीं शताब्दी)",
    texts:
      "रसहृदयतन्त्र (गोविन्द भगवत्पाद), रसार्णव, रसरत्नसमुच्चय (वाग्भट), रसेन्द्र चिन्तामणि (ढुण्ढुकनाथ)",
    contribution:
      "रसरत्नसमुच्चय में रसशाला, यन्त्र, मूषा, पुट तथा द्रव्य वर्ग का व्यवस्थित वर्णन।",
  },
  {
    era: "आधुनिक काल",
    texts: "रस तरंगिणी (सदानन्द शर्मा, 20वीं शताब्दी), AFI, API",
    contribution:
      "मीट्रिक रूपांतरण, आधुनिक भौतिक-रासायनिक परीक्षण तथा मानक औषधि निर्माण।",
  },
] as const;

const BHAISHAJYA_HISTORY = [
  {
    era: "वैदिक काल",
    contribution: "सोम रस निर्माण",
    points: "जल और अग्नि द्वारा औषधि संस्कार।",
  },
  {
    era: "चरक संहिता",
    contribution: "पञ्चविध कषाय कल्पना (5)",
    points: "स्वरस, कल्क, श्रृत (क्वाथ), शीत (हिम), फाण्ट; 50 महाकषाय।",
  },
  {
    era: "सुश्रुत संहिता",
    contribution: "षड्विध कषाय कल्पना (6)",
    points: "पञ्चविध में क्षीर को जोड़ा गया।",
  },
  {
    era: "काश्यप संहिता",
    contribution: "सप्तविध कषाय कल्पना (7)",
    points: "चूर्ण तथा अभिषव को जोड़ा गया।",
  },
  {
    era: "शार्ङ्गधर संहिता",
    contribution: "मध्यकाल का आधारभूत ग्रंथ",
    points: "मान परिभाषा, स्नेह, संधान, वटी, अवलेह, अर्क का विधि-विधान।",
  },
  {
    era: "आधुनिक काल",
    contribution: "AFI तथा API",
    points: "मानकीकृत निर्माण तथा गुणवत्ता नियंत्रण।",
  },
] as const;

const RASASHALA_DIRECTIONS = [
  {
    direction: "उत्तर (N)",
    dept: "वेध कर्म संस्कार",
    work: "विशिष्ट रस-कर्म / संस्कार",
  },
  {
    direction: "ईशान (NE)",
    dept: "सिद्ध औषध संग्रह",
    work: "तैयार औषधियों का भंडारण (भेषजागार)",
  },
  {
    direction: "पूर्व (E)",
    dept: "रस भैरव",
    work: "रस लिंग / शिव स्थापना-पूजन",
  },
  {
    direction: "आग्नेय (SE)",
    dept: "अग्निकर्म",
    work: "भट्टी, पुट, ऊष्मा संबंधी कार्य",
  },
  {
    direction: "दक्षिण (S)",
    dept: "पाषाण कर्म",
    work: "कूटने, पीटने एवं घोटने (खल्व / मर्दन) का प्रबंध",
  },
  {
    direction: "नैर्ऋत्य (SW)",
    dept: "शस्त्र कर्म",
    work: "काटने, छीलने तथा शस्त्र संबंधी कार्य",
  },
  {
    direction: "पश्चिम (W)",
    dept: "प्रक्षालन कर्म",
    work: "द्रव्यों को धोने का कार्य",
  },
  {
    direction: "वायव्य (NW)",
    dept: "शोषण",
    work: "द्रव्यों एवं उपकरणों को सुखाने का कार्य",
  },
] as const;

function RasashalaDiagram() {
  const cells = [
    { x: 24, y: 54, dir: "वायव्य (NW)", title: "शोषण कर्म", sub: "द्रव्य व उपकरण सुखाना", accent: false },
    { x: 242, y: 54, dir: "उत्तर (N)", title: "वेध कर्म संस्कार", sub: "विशिष्ट रस-कर्म", accent: false },
    { x: 460, y: 54, dir: "ईशान (NE)", title: "सिद्ध औषध संग्रह", sub: "भेषजागार (भंडारण)", accent: true },
    { x: 24, y: 182, dir: "पश्चिम (W)", title: "प्रक्षालन कर्म", sub: "द्रव्यों को धोना", accent: false },
    { x: 242, y: 182, dir: "मध्य भाग", title: "रस-मण्डप", sub: "रसशाला का केंद्र", accent: true },
    { x: 460, y: 182, dir: "पूर्व (E)", title: "रस भैरव", sub: "रस लिंग / शिव पूजन", accent: false },
    { x: 24, y: 310, dir: "नैर्ऋत्य (SW)", title: "शस्त्र कर्म", sub: "काटना, छीलना", accent: false },
    { x: 242, y: 310, dir: "दक्षिण (S)", title: "पाषाण कर्म", sub: "खल्व / मर्दन, कूटना", accent: false },
    { x: 460, y: 310, dir: "आग्नेय (SE)", title: "अग्निकर्म", sub: "भट्टी, पुट व ऊष्मा", accent: false },
  ] as const;

  return (
    <figure className="my-4 rounded-xl border-2 border-dashed border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/35 p-3 sm:p-4">
      <svg
        viewBox="0 0 680 450"
        role="img"
        aria-label="रसशाला निर्माण — अष्ट-दिशा कार्य विभाजन चित्र"
        className="mx-auto h-auto w-full max-w-[660px]"
      >
        <text
          x="340"
          y="28"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="16"
          fontWeight="700"
        >
          रसशाला निर्माण — अष्ट-दिशा कार्य विभाजन
        </text>

        <rect
          x="12"
          y="42"
          width="656"
          height="392"
          rx="14"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="2"
          strokeDasharray="7 5"
        />

        {cells.map((cell) => (
          <g key={cell.dir}>
            <rect
              x={cell.x}
              y={cell.y}
              width="196"
              height="112"
              rx="12"
              fill={cell.accent ? "var(--theme-accent-bg)" : "none"}
              stroke={cell.accent ? "var(--theme-accent)" : "var(--theme-border)"}
              strokeWidth={cell.accent ? "2.4" : "1.7"}
            />
            <text
              x={cell.x + 98}
              y={cell.y + 30}
              textAnchor="middle"
              fill="var(--theme-accent)"
              fontSize="12"
              fontWeight="700"
            >
              {cell.dir}
            </text>
            <text
              x={cell.x + 98}
              y={cell.y + 61}
              textAnchor="middle"
              fill="var(--theme-text)"
              fontSize="15"
              fontWeight="700"
            >
              {cell.title}
            </text>
            <text
              x={cell.x + 98}
              y={cell.y + 88}
              textAnchor="middle"
              fill="var(--theme-text)"
              opacity="0.82"
              fontSize="12"
            >
              {cell.sub}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 text-center text-xs font-bold text-[var(--theme-text)] opacity-80">
        चित्र 1: रसशाला का अष्ट-दिशा कार्य विभाजन (रसरत्नसमुच्चय अनुसार)
      </figcaption>
    </figure>
  );
}

function RasaMandapaDiagram() {
  const vertices = [
    { x: 404, y: 222, w: 120, label: "1. पूर्व (वज्र)" },
    { x: 334, y: 344, w: 118, label: "2. वैक्रान्त" },
    { x: 186, y: 344, w: 112, label: "3. लौह" },
    { x: 112, y: 222, w: 112, label: "4. अभ्रक" },
    { x: 186, y: 100, w: 116, label: "5. सस्यक" },
    { x: 334, y: 100, w: 128, label: "6. भूनाग सत्त्व" },
  ] as const;

  return (
    <figure className="my-4 rounded-xl border-2 border-dashed border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/35 p-3 sm:p-4">
      <svg
        viewBox="0 0 680 420"
        role="img"
        aria-label="रस-मण्डप षट्कोणीय विन्यास एवं ईशान कोण भेषजागार चित्र"
        className="mx-auto h-auto w-full max-w-[660px]"
      >
        <text
          x="340"
          y="28"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="16"
          fontWeight="700"
        >
          रस-मण्डप (षट्कोणीय विन्यास) एवं भेषजागार
        </text>

        {/* Left Main Box: Rasamandapa */}
        <rect
          x="16"
          y="46"
          width="464"
          height="356"
          rx="14"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="1.8"
          strokeDasharray="6 5"
        />

        {/* Hexagon */}
        <polygon
          points="382,222 320,328 196,328 134,222 196,116 320,116"
          fill="var(--theme-accent-bg)"
          fillOpacity="0.45"
          stroke="var(--theme-accent)"
          strokeWidth="2.4"
        />

        {/* Center Khalva Circle */}
        <circle
          cx="258"
          cy="222"
          r="58"
          fill="var(--theme-accent-bg)"
          stroke="var(--theme-accent)"
          strokeWidth="2.4"
        />
        <text
          x="258"
          y="214"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="13"
          fontWeight="700"
        >
          माणिक्य / लौह खरल
        </text>
        <text
          x="258"
          y="236"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="12"
          fontWeight="700"
        >
          (पारद युक्त)
        </text>

        {/* 6 Hexagonal Nodes */}
        {vertices.map((node) => (
          <g key={node.label}>
            <rect
              x={node.x - node.w / 2}
              y={node.y - 17}
              width={node.w}
              height="34"
              rx="10"
              fill="var(--theme-accent-bg)"
              stroke="var(--theme-border)"
              strokeWidth="1.8"
            />
            <text
              x={node.x}
              y={node.y + 5}
              textAnchor="middle"
              fill="var(--theme-text)"
              fontSize="13"
              fontWeight="700"
            >
              {node.label}
            </text>
          </g>
        ))}

        <text
          x="248"
          y="390"
          textAnchor="middle"
          fill="var(--theme-text)"
          opacity="0.82"
          fontSize="12"
          fontWeight="600"
        >
          आसपास: महारस · उपरस · साधारण रस विन्यास
        </text>

        {/* Right Side Callouts */}
        <rect
          x="496"
          y="46"
          width="168"
          height="136"
          rx="12"
          fill="var(--theme-accent-bg)"
          stroke="var(--theme-accent)"
          strokeWidth="2"
        />
        <text
          x="580"
          y="74"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="13"
          fontWeight="700"
        >
          भेषजागार (ईशान कोण)
        </text>
        <text
          x="580"
          y="102"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="12"
        >
          तैयार औषधियों का संग्रह
        </text>
        <text
          x="580"
          y="126"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="11.5"
        >
          नमी, ताप, धूल व कीट से रक्षा
        </text>
        <text
          x="580"
          y="152"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="12"
          fontWeight="700"
        >
          सवीर्यता अवधि का ध्यान
        </text>

        <rect
          x="496"
          y="202"
          width="168"
          height="92"
          rx="12"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="1.8"
        />
        <text
          x="580"
          y="232"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="13"
          fontWeight="700"
        >
          पूर्व दिशा
        </text>
        <text
          x="580"
          y="258"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="13"
          fontWeight="700"
        >
          रस लिंग स्थापना
        </text>
        <text
          x="580"
          y="279"
          textAnchor="middle"
          fill="var(--theme-text)"
          opacity="0.8"
          fontSize="11.5"
        >
          (रस भैरव पूजन)
        </text>

        <rect
          x="496"
          y="314"
          width="168"
          height="88"
          rx="12"
          fill="none"
          stroke="var(--theme-border)"
          strokeWidth="1.8"
        />
        <text
          x="580"
          y="342"
          textAnchor="middle"
          fill="var(--theme-accent)"
          fontSize="12.5"
          fontWeight="700"
        >
          रसशाला स्थान चयन
        </text>
        <text
          x="580"
          y="366"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="11.5"
        >
          निरुपद्रव स्थान व शुद्ध जल
        </text>
        <text
          x="580"
          y="386"
          textAnchor="middle"
          fill="var(--theme-text)"
          fontSize="11.5"
        >
          (कूप, नदी, तड़ाग के निकट)
        </text>
      </svg>
      <figcaption className="mt-2 text-center text-xs font-bold text-[var(--theme-text)] opacity-80">
        चित्र 2: रस-मण्डप का षट्कोणीय विन्यास तथा ईशान कोण में भेषजागार
      </figcaption>
    </figure>
  );
}

export default function RasaShastraChapter1Notes() {
  return (
    <HandwrittenCanvas layout="chapter">
      <div className="mb-6">
        <Link
          href="/short-notes/rasa-shastra"
          className="inline-flex items-center gap-2 font-sans text-base font-bold text-[var(--theme-text)] opacity-75 transition-colors hover:text-[var(--theme-accent)] hover:opacity-100"
        >
          <ArrowLeft className="h-5 w-5" /> Back to Rasashastra Index
        </Link>
      </div>

      <HandwrittenTitle badge="Chapter 1 · AyUG-RB">
        अध्याय 1: रसशास्त्र एवं भैषज्य कल्पना का इतिहास, रसशाला तथा भेषजागार
      </HandwrittenTitle>

      <div className="space-y-8">
        {/* 1. रसशास्त्र का इतिहास */}
        <NCard title="1. रसशास्त्र का इतिहास">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">काल / युग</th>
                  <th className="p-3 text-[var(--theme-accent)]">प्रमुख ग्रंथ / आचार्य</th>
                  <th className="p-3 text-[var(--theme-accent)]">मुख्य योगदान</th>
                </tr>
              </thead>
              <tbody>
                {RASASHASTRA_HISTORY.map((row) => (
                  <tr
                    key={row.era}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold">{row.era}</th>
                    <td className="p-3 italic">{row.texts}</td>
                    <td className="p-3">{row.contribution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 2. भैषज्य कल्पना का इतिहास */}
        <NCard title="2. भैषज्य कल्पना का इतिहास">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">काल / ग्रंथ</th>
                  <th className="p-3 text-[var(--theme-accent)]">कषाय कल्पना / योगदान</th>
                  <th className="p-3 text-[var(--theme-accent)]">मुख्य बिंदु</th>
                </tr>
              </thead>
              <tbody>
                {BHAISHAJYA_HISTORY.map((row) => (
                  <tr
                    key={row.era}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold">{row.era}</th>
                    <td className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.contribution}
                    </td>
                    <td className="p-3">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 3. रसशाला निर्माण — दिशा अनुसार कार्य विभाजन */}
        <NCard title="3. रसशाला निर्माण — दिशा अनुसार कार्य विभाजन">
          <NText className="block text-lg">
            <NAccent>स्थान:</NAccent> <em>निरुपद्रव</em> (बाधा-रहित स्थान), शुद्ध जल (
            <em>कूप</em>, <em>नदी</em>, <em>तड़ाग</em>) तथा औषधीय द्रव्यों के निकट।
          </NText>

          <RasashalaDiagram />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">दिशा</th>
                  <th className="p-3 text-[var(--theme-accent)]">कर्म / विभाग</th>
                  <th className="p-3 text-[var(--theme-accent)]">कार्य</th>
                </tr>
              </thead>
              <tbody>
                {RASASHALA_DIRECTIONS.map((row) => (
                  <tr
                    key={row.direction}
                    className="border-b border-[var(--theme-border)]/45 align-top"
                  >
                    <th className="p-3 font-bold">{row.direction}</th>
                    <td className="p-3 font-bold text-[var(--theme-accent)]">
                      {row.dept}
                    </td>
                    <td className="p-3">{row.work}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NCard>

        {/* 4. रस-मण्डप एवं भेषजागार */}
        <NCard title="4. रस-मण्डप एवं भेषजागार">
          <RasaMandapaDiagram />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-base text-[var(--theme-text)]">
              <thead>
                <tr className="border-b-2 border-[var(--theme-border)]">
                  <th className="p-3 text-[var(--theme-accent)]">विभाग</th>
                  <th className="p-3 text-[var(--theme-accent)]">स्थान / विन्यास</th>
                  <th className="p-3 text-[var(--theme-accent)]">मुख्य बिंदु</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--theme-border)]/45 align-top">
                  <th className="p-3 font-bold">रस-मण्डप</th>
                  <td className="p-3">
                    <em>रसशाला</em> के मध्य भाग में
                  </td>
                  <td className="p-3">
                    मध्य में <em>माणिक्य</em> / <em>लौह खरल (पारद युक्त)</em>,{" "}
                    <em>पूर्व</em> में <em>रस लिंग</em> तथा आसपास <em>महारस</em>,{" "}
                    <em>उपरस</em>, <em>साधारण रस</em> और षट्कोणीय (1.{" "}
                    <em>पूर्व (वज्र)</em>, 2. <em>वैक्रान्त</em>, 3. <em>लौह</em>, 4.{" "}
                    <em>अभ्रक</em>, 5. <em>सस्यक</em>, 6. <em>भूनाग सत्त्व</em>)
                    विन्यास।
                  </td>
                </tr>
                <tr className="align-top">
                  <th className="p-3 font-bold">भेषजागार</th>
                  <td className="p-3">
                    <em>ईशान</em> कोण (उत्तर-पूर्व) में
                  </td>
                  <td className="p-3">
                    तैयार औषधियों का सुरक्षित भंडारण; <em>नमी</em>, <em>ताप</em>,{" "}
                    <em>धूल</em> और <em>कीटों</em> से बचाव; <em>सवीर्यता अवधि</em> का
                    ध्यान।
                  </td>
                </tr>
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
              परीक्षा के लिए त्वरित रिवीजन
            </HandwrittenBox>
            <div className="flex-grow border-b-2 border-dashed border-[var(--theme-border)] opacity-60" />
          </div>

          <NCard>
            <NList className="list-disc">
              <li>
                <NAccent>कषाय कल्पना संख्या:</NAccent> चरक (5), सुश्रुत (6), काश्यप (7)।
              </li>
              <li>
                <NAccent>महत्वपूर्ण ग्रंथकार:</NAccent> <em>रसरत्नसमुच्चय</em> (वाग्भट),{" "}
                <em>रस तरंगिणी</em> (सदानन्द शर्मा), <em>रसहृदयतन्त्र</em> (गोविन्द
                भगवत्पाद), <em>शार्ङ्गधर संहिता</em> (शार्ङ्गधर)।
              </li>
              <li>
                <NAccent>अवश्य बनाने योग्य चित्र:</NAccent> <em>रसशाला</em> का अष्ट-दिशा
                कार्य विभाजन और <em>रस-मण्डप</em> विन्यास।
              </li>
            </NList>
          </NCard>
        </section>
      </div>
    </HandwrittenCanvas>
  );
}
