import React from "react";

type DiagramCardProps = {
  title: string;
  caption: string;
  children: React.ReactNode;
};

function DiagramCard({ title, caption, children }: DiagramCardProps) {
  return (
    <figure className="flex flex-col justify-between rounded-xl border-2 border-dashed border-[var(--theme-border)] bg-[var(--theme-accent-bg)]/30 p-3 sm:p-4">
      <div className="mb-2 text-center text-sm font-bold text-[var(--theme-accent)]">
        {title}
      </div>
      {children}
      <figcaption className="mt-2 border-t border-dashed border-[var(--theme-border)]/45 pt-2 text-center text-xs font-semibold text-[var(--theme-text)] opacity-80">
        {caption}
      </figcaption>
    </figure>
  );
}

function DolaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="दोल यन्त्र (Dola Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Vessel */}
      <path
        d="M82 68 L82 152 Q82 178 148 178 Q214 178 214 152 L214 68"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      <ellipse
        cx="148"
        cy="68"
        rx="66"
        ry="9"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Liquid inside */}
      <path
        d="M85 98 Q116 92 148 98 T211 98 L211 150 Q211 174 148 174 Q85 174 85 150 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
      />

      {/* Horizontal rod (Danda) */}
      <rect
        x="58"
        y="56"
        width="180"
        height="7"
        rx="3"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />

      {/* Thread & Pottali */}
      <line
        x1="148"
        y1="63"
        x2="148"
        y2="106"
        stroke="var(--theme-text)"
        strokeWidth="1.8"
      />
      <circle
        cx="148"
        cy="128"
        r="21"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      <path
        d="M140 107 L148 102 L156 107"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2"
      />

      {/* Flame (Agni) */}
      <path
        d="M148 186 Q162 204 156 220 Q148 226 140 220 Q134 204 148 186 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.85"
      />
      <path
        d="M126 196 Q135 208 131 220 Q124 224 120 218 Q118 206 126 196 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.55"
      />
      <path
        d="M170 196 Q178 206 176 218 Q172 224 165 220 Q161 208 170 196 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.55"
      />

      {/* Pointer lines & Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="238" y1="60" x2="250" y2="60" />
        <line x1="204" y1="100" x2="250" y2="100" />
        <line x1="170" y1="128" x2="250" y2="128" />
        <line x1="214" y1="158" x2="250" y2="158" />
        <line x1="176" y1="208" x2="250" y2="208" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="254" y="64">दण्ड (Rod)</text>
        <text x="254" y="104">द्रव / क्वाथ</text>
        <text x="254" y="132" fill="var(--theme-accent)">पोटली (औषध)</text>
        <text x="254" y="162">पात्र (Vessel)</text>
        <text x="254" y="212" fill="var(--theme-accent)">मन्द अग्नि</text>
      </g>
    </svg>
  );
}

function ValukaYantraSvg() {
  const sandDots = [
    [94, 110], [104, 128], [92, 148], [108, 162], [190, 112],
    [182, 134], [196, 152], [176, 164], [116, 102], [174, 102],
  ] as const;

  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="वालुका यन्त्र (Valuka Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Outer Sand Vessel */}
      <path
        d="M74 74 L74 152 Q74 182 144 182 Q214 182 214 152 L214 74"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      {/* Sand fill */}
      <path
        d="M77 92 L211 92 L211 150 Q211 178 144 178 Q77 178 77 150 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
      />
      {sandDots.map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="1.8"
          fill="var(--theme-border)"
          opacity="0.7"
        />
      ))}

      {/* Inner Kupi (Glass Bottle) */}
      <path
        d="M135 44 L135 88 Q116 98 116 132 Q116 164 144 164 Q172 164 172 132 Q172 98 153 88 L153 44 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />
      {/* Kapadmitti outer jacket */}
      <path
        d="M131 86 Q111 97 111 132 Q111 169 144 169 Q177 169 177 132 Q177 97 157 86"
        fill="none"
        stroke="var(--theme-text)"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* Kajjali at bottom */}
      <path
        d="M120 146 L168 146 Q165 162 144 162 Q123 162 120 146 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.65"
      />

      {/* Flame below */}
      <path
        d="M144 190 Q158 206 152 222 Q144 228 136 222 Q130 206 144 190 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.85"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="155" y1="54" x2="236" y2="54" />
        <line x1="196" y1="98" x2="236" y2="98" />
        <line x1="178" y1="130" x2="236" y2="130" />
        <line x1="162" y1="154" x2="236" y2="154" />
        <line x1="158" y1="208" x2="236" y2="208" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="240" y="58" fill="var(--theme-accent)">काचकूपी मुख</text>
        <text x="240" y="102">वालुका (रेत)</text>
        <text x="240" y="134">कपड़मिट्टी लेप</text>
        <text x="240" y="158">औषध (कज्जली)</text>
        <text x="240" y="212" fill="var(--theme-accent)">क्रमशः अग्नि</text>
      </g>
    </svg>
  );
}

function PatalaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="पाताल यन्त्र (Patala Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Ground line */}
      <line
        x1="20"
        y1="126"
        x2="228"
        y2="126"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />

      {/* Cow-dung / Fire mound around upper pot */}
      <path
        d="M52 126 Q56 64 128 38 Q200 64 204 126"
        fill="var(--theme-accent)"
        fillOpacity="0.16"
        stroke="var(--theme-accent)"
        strokeWidth="1.6"
        strokeDasharray="5 3"
      />

      {/* Inverted Upper Pot */}
      <path
        d="M110 126 L110 112 Q84 106 84 82 Q84 52 128 52 Q172 52 172 82 Q172 106 146 112 L146 126 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Perforated mesh & Sandhi-bandhana */}
      <line
        x1="108"
        y1="126"
        x2="148"
        y2="126"
        stroke="var(--theme-accent)"
        strokeWidth="3.5"
        strokeDasharray="4 3"
      />

      {/* Buried Lower Pot */}
      <path
        d="M110 126 L110 140 Q86 146 86 176 Q86 212 128 212 Q170 212 170 176 Q170 146 146 140 L146 126"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Dripping oil & collected liquid */}
      <circle cx="128" cy="146" r="2.6" fill="var(--theme-accent)" />
      <circle cx="128" cy="162" r="2.6" fill="var(--theme-accent)" />
      <path
        d="M92 192 L164 192 Q158 210 128 210 Q98 210 92 192 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.5"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="172" y1="68" x2="234" y2="68" />
        <line x1="196" y1="98" x2="234" y2="98" />
        <line x1="152" y1="126" x2="234" y2="126" />
        <line x1="170" y1="168" x2="234" y2="168" />
        <line x1="154" y1="202" x2="234" y2="202" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="238" y="72">ऊर्ध्व पात्र (औषध)</text>
        <text x="238" y="102" fill="var(--theme-accent)">उपले व अग्नि</text>
        <text x="238" y="130">भूमि स्तर व जाली</text>
        <text x="238" y="172">अधः पात्र (गड्ढा)</text>
        <text x="238" y="206" fill="var(--theme-accent)">संकलित तैल/द्रव</text>
      </g>
    </svg>
  );
}

function VidyadharaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="विद्याधर यन्त्र (Vidyadhara Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Upper Pot (Cold Water) */}
      <path
        d="M84 42 L84 96 Q84 118 138 118 Q192 118 192 96 L192 42 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.55"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      <path
        d="M87 64 Q112 59 138 64 T189 64"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="1.8"
      />

      {/* Lower Pot */}
      <path
        d="M80 112 L80 164 Q80 186 138 186 Q196 186 196 164 L196 112"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />

      {/* Sandhi-bandhana joint */}
      <rect
        x="75"
        y="108"
        width="126"
        height="8"
        rx="4"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="1.8"
      />

      {/* Sublimed deposit on upper pot bottom */}
      <path
        d="M110 120 Q138 128 166 120"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Rising vapor arrows */}
      <g stroke="var(--theme-accent)" strokeWidth="1.6">
        <line x1="120" y1="160" x2="120" y2="132" />
        <line x1="138" y1="160" x2="138" y2="132" />
        <line x1="156" y1="160" x2="156" y2="132" />
      </g>

      {/* Drug layer */}
      <path
        d="M88 166 L188 166 Q182 182 138 182 Q94 182 88 166 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.45"
      />

      {/* Flame below */}
      <path
        d="M138 192 Q152 208 146 222 Q138 228 130 222 Q124 208 138 192 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.85"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="192" y1="68" x2="222" y2="68" />
        <line x1="201" y1="112" x2="222" y2="112" />
        <line x1="166" y1="124" x2="222" y2="140" />
        <line x1="192" y1="172" x2="222" y2="172" />
        <line x1="154" y1="210" x2="222" y2="210" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="226" y="72">शीतल जल पात्र</text>
        <text x="226" y="116">संधि-बंधन</text>
        <text x="226" y="144" fill="var(--theme-accent)">ऊर्ध्व पातित द्रव्य</text>
        <text x="226" y="176">रसद्रव्य (अधः)</text>
        <text x="226" y="214" fill="var(--theme-accent)">अग्नि / चूल्हा</text>
      </g>
    </svg>
  );
}

function KhalvaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="खल्व यन्त्र (Khalva Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Stone Mortar outer */}
      <path
        d="M36 108 Q38 190 92 194 L168 194 Q222 190 224 108 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
        stroke="var(--theme-border)"
        strokeWidth="2.4"
      />
      {/* Mortar inner cavity */}
      <path
        d="M54 114 Q58 172 98 175 L162 175 Q202 172 206 114 Z"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="1.8"
      />
      {/* Powder / Kajjali */}
      <path
        d="M84 156 Q130 148 176 156 Q168 173 130 173 Q92 173 84 156 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.5"
      />

      {/* Pestle (Musala) */}
      <path
        d="M174 42 Q186 38 192 48 L152 154 Q142 164 128 158 Q118 152 124 140 Z"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />

      {/* Grinding motion cue */}
      <path
        d="M78 134 Q102 124 114 138"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="1.6"
        strokeDasharray="3 2"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="184" y1="62" x2="238" y2="62" />
        <line x1="224" y1="118" x2="238" y2="118" />
        <line x1="170" y1="162" x2="238" y2="162" />
        <line x1="184" y1="194" x2="238" y2="198" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="242" y="66" fill="var(--theme-accent)">मूसल (Pestle)</text>
        <text x="242" y="122">पत्थर/लौह खल्व</text>
        <text x="242" y="166" fill="var(--theme-accent)">मर्दन (कज्जली)</text>
        <text x="242" y="202">स्थिर आधार</text>
      </g>
    </svg>
  );
}

function ArkapatanaYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="अर्कपातन यन्त्र (Arkapatana Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Distillation pot */}
      <path
        d="M28 106 Q28 172 68 172 Q108 172 108 106 Q108 86 84 82 L84 68 L52 68 L52 82 Q28 86 28 106 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.45"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      {/* Liquid in pot */}
      <path
        d="M32 132 L104 132 Q100 168 68 168 Q36 168 32 132 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.3"
      />

      {/* Flame below pot */}
      <path
        d="M68 178 Q80 194 74 206 Q68 211 62 206 Q56 194 68 178 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.85"
      />

      {/* Condenser water tank */}
      <rect
        x="146"
        y="78"
        width="96"
        height="68"
        rx="8"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.5"
        stroke="var(--theme-border)"
        strokeWidth="2"
      />

      {/* Vapor tube through condenser */}
      <path
        d="M68 68 L68 48 L138 48 L266 146"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Receiver flask */}
      <path
        d="M276 142 L276 160 L256 206 L318 206 L298 160 L298 142 Z"
        fill="none"
        stroke="var(--theme-border)"
        strokeWidth="2.2"
      />
      <path
        d="M264 188 L310 188 L316 204 L258 204 Z"
        fill="var(--theme-accent)"
        fillOpacity="0.45"
      />
      <circle cx="287" cy="172" r="2.5" fill="var(--theme-accent)" />

      {/* Labels */}
      <g fill="var(--theme-text)" fontSize="11" fontWeight="700" textAnchor="middle">
        <text x="68" y="34">आसवन पात्र</text>
        <text x="194" y="38" fill="var(--theme-accent)">वाष्प नली (Condenser)</text>
        <text x="194" y="164">शीतल जल पात्र</text>
        <text x="68" y="226" fill="var(--theme-accent)">अग्नि (ऊष्मा)</text>
        <text x="287" y="226" fill="var(--theme-accent)">ग्राहक पात्र (अर्क)</text>
      </g>
    </svg>
  );
}

function KupiYantraSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="कूपी यन्त्र (Kupi Yantra) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Cork stopper */}
      <rect
        x="114"
        y="34"
        width="26"
        height="16"
        rx="3"
        fill="var(--theme-accent)"
        fillOpacity="0.7"
      />

      {/* Glass Kupi */}
      <path
        d="M114 50 L114 106 Q76 118 76 164 Q76 208 127 208 Q178 208 178 164 Q178 118 140 106 L140 50 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.35"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* 7-layer Kapadmitti wrap */}
      <path
        d="M108 102 Q70 116 70 164 Q70 214 127 214 Q184 214 184 164 Q184 116 146 102"
        fill="none"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
        strokeDasharray="5 3"
      />

      {/* Sublimed Rasasindura at neck */}
      <rect
        x="115"
        y="84"
        width="24"
        height="22"
        rx="4"
        fill="var(--theme-accent)"
        fillOpacity="0.55"
      />

      {/* Kajjali at base */}
      <path
        d="M84 178 L170 178 Q166 205 127 205 Q88 205 84 178 Z"
        fill="var(--theme-text)"
        fillOpacity="0.28"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="142" y1="44" x2="212" y2="44" />
        <line x1="142" y1="95" x2="212" y2="95" />
        <line x1="184" y1="148" x2="212" y2="148" />
        <line x1="168" y1="192" x2="212" y2="192" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="216" y="48">डाट / मुख (Cork)</text>
        <text x="216" y="99" fill="var(--theme-accent)">कण्ठस्थ रससिन्दूर</text>
        <text x="216" y="152">कपड़मिट्टी (7 स्तर)</text>
        <text x="216" y="196">औषध / कज्जली</text>
      </g>
    </svg>
  );
}

function SharavaSamputaSvg() {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label="शराव सम्पुट यन्त्र (Sharava Samputa) नामांकित चित्र"
      className="mx-auto h-auto w-full max-w-[360px]"
    >
      {/* Upper inverted saucer */}
      <path
        d="M48 118 Q62 66 128 66 Q194 66 208 118 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.4"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* Lower saucer */}
      <path
        d="M48 124 Q62 176 128 176 Q194 176 208 124 Z"
        fill="var(--theme-accent-bg)"
        fillOpacity="0.4"
        stroke="var(--theme-border)"
        strokeWidth="2.3"
      />

      {/* Chakrika (drug pellet inside) */}
      <ellipse
        cx="128"
        cy="144"
        rx="40"
        ry="10"
        fill="var(--theme-accent)"
        fillOpacity="0.65"
      />

      {/* Sandhi-bandhana rim seal */}
      <rect
        x="42"
        y="115"
        width="172"
        height="12"
        rx="6"
        fill="var(--theme-accent-bg)"
        stroke="var(--theme-accent)"
        strokeWidth="2.2"
      />

      {/* Labels */}
      <g stroke="var(--theme-border)" strokeWidth="1.2" strokeDasharray="3 2">
        <line x1="184" y1="84" x2="226" y2="84" />
        <line x1="214" y1="121" x2="226" y2="121" />
        <line x1="168" y1="146" x2="226" y2="152" />
        <line x1="184" y1="168" x2="226" y2="182" />
      </g>
      <g fill="var(--theme-text)" fontSize="11.5" fontWeight="700">
        <text x="230" y="88">ऊर्ध्व शराव</text>
        <text x="230" y="125" fill="var(--theme-accent)">संधि-बंधन (मुद्रा)</text>
        <text x="230" y="156" fill="var(--theme-accent)">औषध चक्रिका</text>
        <text x="230" y="186">अधः शराव</text>
      </g>
    </svg>
  );
}

export function ClassicalYantraGallery() {
  return (
    <div className="my-5 grid grid-cols-1 gap-4 md:grid-cols-2">
      <DiagramCard
        title="1. दोल यन्त्र (Dola Yantra)"
        caption="उपयोग: स्वेदन — पारद, विष व खनिज शोधन"
      >
        <DolaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="2. वालुका यन्त्र (Valuka Yantra)"
        caption="उपयोग: समान ऊष्मा द्वारा कूपीपक्व रसायन निर्माण"
      >
        <ValukaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="3. पाताल यन्त्र (Patala Yantra)"
        caption="उपयोग: अधः पातन — तैल व द्रव संग्रहण"
      >
        <PatalaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="4. विद्याधर यन्त्र (Vidyadhara Yantra)"
        caption="उपयोग: ऊर्ध्व पातन व पारद संस्कार"
      >
        <VidyadharaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="5. खल्व यन्त्र (Khalva Yantra)"
        caption="उपयोग: मर्दन, कज्जली व सूक्ष्म चूर्ण निर्माण"
      >
        <KhalvaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="6. अर्कपातन यन्त्र (Arkapatana Yantra)"
        caption="उपयोग: वाष्पीकरण व संघनन द्वारा अर्क कल्पना"
      >
        <ArkapatanaYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="7. कूपी यन्त्र (Kupi Yantra)"
        caption="उपयोग: रससिन्दूर / मल्लसिन्दूर (कूपीपक्व)"
      >
        <KupiYantraSvg />
      </DiagramCard>

      <DiagramCard
        title="8. शराव सम्पुट (Sharava Yantra)"
        caption="उपयोग: पुटपाक व भस्म मारण (बंद व्यवस्था)"
      >
        <SharavaSamputaSvg />
      </DiagramCard>
    </div>
  );
}
