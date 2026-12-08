import { ASK_ATREYA_QUESTION_LIMIT, type GuideLanguage, type GuideMode, type GuideReply } from "./contract";
import { STUDY_LIBRARY } from "./library";

type GuideQuestion = {
  question: string;
  mode: GuideMode;
  language: GuideLanguage;
  previousTopic?: string;
};

const usageWarning = { title: "NCCIH · Ayurvedic medicine and safety", href: "https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth" };
const urgent = /\b(?:chest pain|can't breathe|cannot breathe|difficulty breathing|severe bleeding|overdos(?:e|ed)|poison(?:ing|ed)|kill myself|suicidal)\b|सीने में दर्द|साँस नहीं|सांस नहीं|आत्महत्या/i;
const careRequest = /\b(?:dosage for|what dose|how (?:much|many) (?:should|can)|can (?:i|my (?:child|mother|father|patient)) (?:take|use)|should i (?:take|use|stop|start)|which (?:medicine|herb)|(?:diagnose|prescribe|treat) (?:me|my|this|the patient)|(?:is it|which is|is .*?) safe (?:for|during|with)\s+(?:me|my|pregnancy|breastfeeding)|drug interaction|side effects?|symptoms? of|(?:cure|treatment|remedy|medication|medicine|dose) (?:for|during|with)|(?:my|i have|i am) (?:symptoms?|pain|pregnan\w*|fever|diabetes|blood pressure))\b|मेरे (?:लक्षण|मरीज)|मेरी (?:दवा|समस्या|बीमारी|रिपोर्ट)|क्या (?:मैं|मुझे).*(?:ले|दवा)|कितनी (?:खुराक|मात्रा)|गर्भावस्था|(?:इलाज|उपचार|खुराक) (?:बताएं|बताएँ|क्या)/i;
const followUp = /^(?:(?:can you|please)\s+)?(?:give (?:me )?(?:a |the )?(?:five|5)[ -]mark answer|summari[sz]e (?:that|it)|explain (?:that|it)(?: in simple words)?|explain more|shorter|tell me more|और समझाइए|आसान भाषा में समझाइए)[?.!। ]*$/i;

export function readGuideQuestion(body: unknown): GuideQuestion | null {
  if (!body || typeof body !== "object") return null;
  const { question, mode, language, previousTopic } = body as Record<string, unknown>;
  if (typeof question !== "string" || (mode !== "student" && mode !== "explorer") || (language !== "en" && language !== "hi")) return null;
  const cleaned = question.trim();
  if (cleaned.length < 2 || cleaned.length > ASK_ATREYA_QUESTION_LIMIT) return null;
  return { question: cleaned, mode, language, previousTopic: typeof previousTopic === "string" ? previousTopic.slice(0, 48) : undefined };
}

const nonWord = new RegExp("[^\\p{L}\\p{M}\\p{N}]+", "gu");

function normalise(text: string): string {
  return text.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(nonWord, " ").trim();
}

const searchableTopics = STUDY_LIBRARY.map((topic) => ({ topic, aliases: topic.aliases.map(normalise) }));

export function getStudyTopicForPath(path: string) {
  return STUDY_LIBRARY.find((topic) => topic.sources.some((source) => source.href === path));
}

export function answerFromLibrary(input: GuideQuestion): GuideReply {
  const { question, language, mode, previousTopic } = input;
  if (urgent.test(question)) {
    return {
      kind: "urgent",
      message: language === "hi"
        ? "अगर यह अभी हो रहा है, तो तुरंत स्थानीय आपातकालीन सेवा से संपर्क करें या नज़दीकी आपातकालीन विभाग जाएँ।"
        : "If this is happening now, contact your local emergency services or go to the nearest emergency department.",
      resources: [],
    };
  }
  if (careRequest.test(question)) {
    return {
      kind: "medical",
      message: language === "hi"
        ? "व्यक्तिगत निदान, दवा या खुराक के लिए किसी योग्य स्वास्थ्य पेशेवर से परामर्श करें। मैं आयुर्वेद की अवधारणाएँ और अध्ययन स्रोत समझा सकता हूँ।"
        : "For a personal diagnosis, treatment, safety decision or dose, consult a qualified healthcare professional. I can explain the related Ayurveda study concepts.",
      resources: [usageWarning],
    };
  }

  const query = ` ${normalise(question)} `;
  const matches = searchableTopics.flatMap(({ topic, aliases }) => {
    const score = Math.max(0, ...aliases.filter((alias) => query.includes(` ${alias} `)).map((alias) => alias.length));
    return score ? [{ topic, score }] : [];
  }).sort((a, b) => b.score - a.score).slice(0, 2).map(({ topic }) => topic);

  if (!matches.length && previousTopic && followUp.test(question)) {
    const topic = STUDY_LIBRARY.find(({ id }) => id === previousTopic);
    if (topic) matches.push(topic);
  }
  if (!matches.length) {
    return {
      kind: "outside-library",
      message: language === "hi"
        ? "अभी मेरी अध्ययन सामग्री में इस प्रश्न के लिए पर्याप्त स्रोत नहीं हैं। कोई दूसरा विषय पूछें या नीचे दी गई सामग्री देखें।"
        : "I don’t have enough study material to answer that yet. Try another topic or browse the material below.",
      resources: [
        { title: "Ayurveda Basics", href: "/atreya/ayurveda-basics" },
        { title: "BAMS Short Notes", href: "/short-notes" },
      ],
    };
  }

  return {
    kind: "answer",
    origin: "study-library",
    sections: matches.map((topic) => {
      const { title, summary, points, exam } = topic[language];
      return {
        topic: topic.id,
        title,
        summary,
        points: mode === "student" || /(?:five|5)[ -]mark|पाँच अंक|5 अंक/i.test(question) ? [...points, exam] : points,
        sources: topic.sources,
      };
    }),
  };
}
