import { BLOG_DESCRIPTION, BLOG_PATH, DINACHARYA_GUIDE } from "./blog";
import { GLOBAL_HUB_DESCRIPTION, GLOBAL_HUB_PATH, GLOBAL_HUB_TITLE } from "./ayurveda-starter";
import { BIO_SIMULATOR_DESCRIPTION, BIO_SIMULATOR_PATH, BIO_SIMULATOR_TITLE } from "./bio-simulator";
import { AYURVEDA_HISTORY_DESCRIPTION, AYURVEDA_HISTORY_PATH, AYURVEDA_HISTORY_TITLE } from "./ayurveda-history";

export type RouteStatus = "public" | "authenticated" | "paid" | "suspended" | "legacy";
export type RouteCategory = "core" | "study" | "quiz" | "legal" | "account";

export interface ContentRoute {
  path: `/${string}` | "/";
  canonical?: `/${string}` | "/";
  title: string;
  description: string;
  category: RouteCategory;
  status: RouteStatus;
  subject?: string;
  professionalYear?: 1 | 2 | 3;
  language?: "en" | "hi" | "sa" | "mixed";
  updatedAt?: `${number}-${number}-${number}`;
  keywords: readonly string[];
  sitemap?: { priority: number; changeFrequency: "weekly" | "monthly" };
}

export const CONTENT_ROUTES = [
  { path: "/", title: "ATREYA Med", description: "BAMS study tools, quizzes and educational Ayurveda resources.", category: "core", status: "public", keywords: ["BAMS", "Ayurveda", "study"], sitemap: { priority: 1, changeFrequency: "weekly" } },
  { path: "/bams-scholar", title: "BAMS Scholar Hub", description: "Navigate BAMS professional subjects and study resources.", category: "study", status: "public", keywords: ["BAMS syllabus", "NCISM"], sitemap: { priority: .9, changeFrequency: "weekly" } },
  { path: "/bams-hub", title: "BAMS Second Professional Hub", description: "Study modules for the second BAMS professional curriculum.", category: "study", status: "public", keywords: ["Dravyaguna", "Roga Nidana", "Agada Tantra"], sitemap: { priority: .9, changeFrequency: "weekly" } },
  { path: "/short-notes", title: "BAMS Short Notes", description: "Concise educational notes organized by BAMS subject.", category: "study", status: "public", keywords: ["short notes", "revision"], sitemap: { priority: .9, changeFrequency: "weekly" } },
  { path: "/short-notes/agada-tantra", title: "Agada Tantra Notes", description: "Educational Agada Tantra chapter notes and revision material.", category: "study", status: "public", keywords: ["Agada Tantra", "toxicology"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/short-notes/charaka-samhita", title: "Charaka Samhita Notes", description: "Study notes for selected Charaka Samhita chapters.", category: "study", status: "public", keywords: ["Charaka Samhita"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/short-notes/dravyaguna", title: "Dravyaguna Short Notes", description: "Exam-focused Dravyaguna notes mapped to the second-professional curriculum.", category: "study", status: "public", subject: "Dravyaguna Vigyan", professionalYear: 2, language: "mixed", keywords: ["Dravyaguna", "Rasapanchaka", "Shadrasa"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/short-notes/rasa-shastra", title: "Rasashastra Short Notes", description: "Exam-focused Rasashastra and Bhaishajya Kalpana revision chapters.", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "mixed", keywords: ["Rasashastra", "Bhaishajya Kalpana", "Bhasma Pariksha"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/short-notes/rasa-shastra/paper-1", title: "Rasashastra Paper 1 Notes", description: "Ayurvediya Aushadhi Nirmana Vigyana — 14 NCISM syllabus chapters for BAMS Second Professional.", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "mixed", keywords: ["Rasashastra Paper 1", "Aushadhi Nirmana Vigyana", "AyUG-RB"], sitemap: { priority: .8, changeFrequency: "weekly" } },
  { path: "/short-notes/rasa-shastra/paper-1/chapter-1", title: "Rasashastra Paper 1 Chapter 1: Itihasa, Rasashala & Bheshajagara", description: "अध्याय 1: रसशास्त्र एवं भैषज्य कल्पना का इतिहास, रसशाला का अष्ट-दिशा कार्य विभाजन, रस-मण्डप एवं भेषजागार।", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "hi", keywords: ["Rasashastra Chapter 1", "रसशास्त्र इतिहास", "भैषज्य कल्पना", "रसशाला", "रस-मण्डप", "भेषजागार", "कषाय कल्पना"], sitemap: { priority: .8, changeFrequency: "monthly" } },
  { path: "/short-notes/rasa-shastra/paper-1/chapter-2", title: "Rasashastra Paper 1 Chapter 2: Paribhasha (Terminology)", description: "अध्याय 2: परिभाषा — शब्द व्युत्पत्ति, द्रव्य/वर्ग परिभाषा, शोधन-मारण, पारद अष्टसंस्कार, भस्म परीक्षा एवं मान परिभाषा।", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "hi", keywords: ["Rasashastra Chapter 2", "Paribhasha", "परिभाषा", "महारस", "उपरस", "भस्म परीक्षा", "मान परिभाषा", "पारद अष्टसंस्कार"], sitemap: { priority: .8, changeFrequency: "monthly" } },
  { path: "/short-notes/rasa-shastra/paper-1/chapter-3", title: "Rasashastra Paper 1 Chapter 3: Adharbhuta Siddhanta", description: "अध्याय 3: आधारभूत सिद्धांत — द्रव्य संग्रह, सवीर्यता अवधि (Shelf Life), औषध मात्रा, अनुपान-सहपान एवं औषध सेवन काल।", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "hi", keywords: ["Rasashastra Chapter 3", "Adharbhuta Siddhanta", "आधारभूत सिद्धांत", "द्रव्य संग्रह", "सवीर्यता अवधि", "औषध मात्रा", "अनुपान", "सेवन काल"], sitemap: { priority: .8, changeFrequency: "monthly" } },
  { path: "/short-notes/rasa-shastra/paper-2", title: "Rasashastra Paper 2 Notes", description: "Ayurvediya Aushadhi Prayoga Vigyana — 12 NCISM syllabus chapters for BAMS Second Professional.", category: "study", status: "public", subject: "Rasashastra evam Bhaishajya Kalpana", professionalYear: 2, language: "mixed", keywords: ["Rasashastra Paper 2", "Aushadhi Prayoga Vigyana", "Aushadhi Kalpa"], sitemap: { priority: .8, changeFrequency: "weekly" } },{ path: "/short-notes/roga-nidan", title: "Roga Nidana Notes", description: "Roga Nidana educational notes for BAMS revision.", category: "study", status: "public", keywords: ["Roga Nidana", "pathology"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/short-notes/swasth-vritta", title: "Swasthavritta Notes", description: "Swasthavritta study notes and chapter guides.", category: "study", status: "public", keywords: ["Swasthavritta", "public health"], sitemap: { priority: .85, changeFrequency: "weekly" } },
  { path: "/mcq-practice", title: "BAMS MCQ Practice", description: "Practice educational multiple-choice questions by BAMS subject.", category: "quiz", status: "public", keywords: ["BAMS MCQ", "quiz"], sitemap: { priority: .9, changeFrequency: "weekly" } },
  { path: "/mcq-practice/charaka", title: "Charaka Samhita MCQs", description: "Practice Charaka Samhita revision questions.", category: "quiz", status: "public", keywords: ["Charaka MCQ"], sitemap: { priority: .8, changeFrequency: "weekly" } },
  { path: "/mcq-practice/dravyaguna", title: "Dravyaguna MCQs", description: "Practice Dravyaguna revision questions.", category: "quiz", status: "public", keywords: ["Dravyaguna MCQ"], sitemap: { priority: .8, changeFrequency: "weekly" } },
  { path: "/interactive-topics", title: "Interactive Learning Topics", description: "Explore available interactive educational modules.", category: "study", status: "public", keywords: ["interactive learning"], sitemap: { priority: .75, changeFrequency: "monthly" } },
  { path: "/interactive-topics/obesity", title: "Obesity Learning Module", description: "An educational overview of obesity mechanisms.", category: "study", status: "public", keywords: ["obesity", "metabolism"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: BIO_SIMULATOR_PATH, title: BIO_SIMULATOR_TITLE, description: BIO_SIMULATOR_DESCRIPTION, category: "study", status: "public", language: "en", keywords: ["bio-twin simulator", "Dinacharya", "physiology"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: "/dinacharya", title: "Dinacharya Planner", description: "Build a daily plan, set reminders, and study morning and evening Ayurvedic routines.", category: "study", status: "public", keywords: ["Dinacharya", "daily routine", "checklist", "planner"], sitemap: { priority: .75, changeFrequency: "monthly" } },
  { path: BLOG_PATH, title: "Ayurveda Blog", description: BLOG_DESCRIPTION, category: "study", status: "public", language: "en", keywords: ["Ayurveda blog", "beginner guides"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: DINACHARYA_GUIDE.path, title: DINACHARYA_GUIDE.title, description: DINACHARYA_GUIDE.description, category: "study", status: "public", language: "en", keywords: ["Dinacharya for beginners", "daily routine", "Ayurveda"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: GLOBAL_HUB_PATH, title: GLOBAL_HUB_TITLE, description: GLOBAL_HUB_DESCRIPTION, category: "study", status: "public", language: "en", keywords: ["Ayurveda for beginners", "Ayurveda Global", "Dinacharya"], sitemap: { priority: .75, changeFrequency: "monthly" } },
  { path: AYURVEDA_HISTORY_PATH, title: AYURVEDA_HISTORY_TITLE, description: AYURVEDA_HISTORY_DESCRIPTION, category: "study", status: "public", language: "en", keywords: ["Ayurveda history", "Punarvasu Atreya", "Charaka Samhita", "Sushruta Samhita", "Ashtanga Hridaya"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: "/atreya/ayurveda-basics", title: "Ayurveda Basics: The Three Doshas", description: "A free English lesson on Vata, Pitta and Kapha and how to read traditional Ayurveda terminology.", category: "study", status: "public", language: "en", keywords: ["Ayurveda basics", "dosha", "tridosha", "Vata", "Pitta", "Kapha"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: "/ask-atreya", title: "Ask Atreya", description: "An Ayurveda and BAMS study guide with cited answers.", category: "study", status: "public", language: "mixed", keywords: ["ayurveda questions", "study guide", "Punarvasu Atreya"], sitemap: { priority: .7, changeFrequency: "monthly" } },
  { path: "/pricing", title: "ATREYA Med Pro Passes", description: "Compare duration-based Pro access passes and included features.", category: "core", status: "public", keywords: ["pricing", "Pro pass"], sitemap: { priority: .8, changeFrequency: "monthly" } },
  { path: "/about", title: "About ATREYA Med", description: "Learn about the ATREYA Med educational platform.", category: "core", status: "public", keywords: ["about"], sitemap: { priority: .5, changeFrequency: "monthly" } },
  { path: "/contact", title: "Contact ATREYA Med", description: "Contact ATREYA Med support.", category: "core", status: "public", keywords: ["support"], sitemap: { priority: .5, changeFrequency: "monthly" } },
  { path: "/privacy-policy", title: "Privacy Policy", description: "How ATREYA Med collects, uses and retains data.", category: "legal", status: "public", keywords: ["privacy"], sitemap: { priority: .4, changeFrequency: "monthly" } },
  { path: "/terms", title: "Terms and Conditions", description: "Terms governing use of ATREYA Med.", category: "legal", status: "public", keywords: ["terms"], sitemap: { priority: .4, changeFrequency: "monthly" } },
  { path: "/refund-policy", title: "Refund Policy", description: "Refund, cancellation and access-revocation terms.", category: "legal", status: "public", keywords: ["refund"], sitemap: { priority: .4, changeFrequency: "monthly" } },
  { path: "/accessibility", title: "Accessibility Statement", description: "ATREYA Med accessibility commitments, limitations and feedback route.", category: "legal", status: "public", keywords: ["accessibility"], sitemap: { priority: .4, changeFrequency: "monthly" } },
  { path: "/e-books", title: "E-book Library", description: "Read and download free PDFs, including The Unspoken Aura and The Invisible Art of Speaking.", category: "study", status: "public", keywords: ["e-books", "communication", "PDF"], sitemap: { priority: .65, changeFrequency: "monthly" } },
  { path: "/interactive-topics/sketchfab", title: "3D Botanical Studio", description: "Suspended pending rights verification.", category: "study", status: "suspended", keywords: ["3D", "botanical"] },
] as const satisfies readonly ContentRoute[];

export const PUBLIC_ROUTES = CONTENT_ROUTES.filter((route) => route.status === "public");
export const SEARCHABLE_ROUTES = PUBLIC_ROUTES.filter((route) => route.category !== "legal");
