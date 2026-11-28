import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://atreya-med.vercel.app";
  const lastModified = new Date();

  // 1. Core Portal, Scholar Hubs & Clinical Tools
  const coreRoutes = [
    { path: "", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/atreya", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/bams-scholar", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/bams-scholar/prof-1", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/bams-scholar/prof-3", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/bams-hub", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/bams-hub/notes", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/bams-hub/papers", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/bams-hub/practical", priority: 0.85, changeFrequency: "weekly" as const },
    {
      path: "/bams-hub/practical/rasa-shastra",
      priority: 0.8,
      changeFrequency: "monthly" as const,
    },
    { path: "/diagnosis-hub", priority: 0.95, changeFrequency: "weekly" as const },
    { path: "/pricing", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/e-books", priority: 0.8, changeFrequency: "monthly" as const },
  ];

  // 2. Mandatory Legal, Compliance & About Pages
  const legalAndInfoRoutes = [
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/refund-policy",
  ].map((path) => ({
    path,
    priority: 0.6,
    changeFrequency: "monthly" as const,
  }));

  // 3. ATREYA Global Modules & Interactive Studios
  const globalAndInteractiveRoutes = [
    "/atreya/daily-regimen",
    "/atreya/science-vault",
    "/atreya/diagnostics",
    "/atreya/gut-brain-pharmacology",
    "/atreya/gateway-curriculum",
    "/atreya/global-symposium",
    "/dinacharya",
    "/interactive-topics",
    "/interactive-topics/obesity",
    "/interactive-topics/sketchfab",
    "/interactive-topics/terrarium",
    "/interactive-topics/two-d",
  ].map((path) => ({
    path,
    priority: 0.88,
    changeFrequency: "weekly" as const,
  }));

  // 4. BAMS Handwritten Short Notes (Verified Live Routes Only)
  const shortNotesRoutes = [
    "/short-notes",
    // Agada Tantra
    "/short-notes/agada-tantra",
    "/short-notes/agada-tantra/chapter-1",
    "/short-notes/agada-tantra/chapter-2",
    "/short-notes/agada-tantra/chapter-3",
    "/short-notes/agada-tantra/chapter-3-detailed",
    "/short-notes/agada-tantra/chapter-4",
    "/short-notes/agada-tantra/chapter-5",
    "/short-notes/agada-tantra/chapter-6",
    "/short-notes/agada-tantra/chapter-7",
    "/short-notes/agada-tantra/chapter-8",
    "/short-notes/agada-tantra/chapter-9",
    "/short-notes/agada-tantra/chapter-10",
    "/short-notes/agada-tantra/chapter-11",
    "/short-notes/agada-tantra/chapter-12",
    "/short-notes/agada-tantra/chapter-12-detailed",
    "/short-notes/agada-tantra/chapter-13",
    "/short-notes/agada-tantra/chapter-15",
    "/short-notes/agada-tantra/chapter-16",
    "/short-notes/agada-tantra/chapter-18",
    "/short-notes/agada-tantra/chapter-19",
    "/short-notes/agada-tantra/chapter-20",
    "/short-notes/agada-tantra/batch-21-mcqs",
    "/short-notes/agada-tantra/batch-22-mcqs",
    "/short-notes/agada-tantra/ipc-crpc-bns-notes",
    "/short-notes/agada-tantra/pyq",
    // Charaka Samhita
    "/short-notes/charaka-samhita",
    "/short-notes/charaka-samhita/chapter-13",
    "/short-notes/charaka-samhita/chapter-14",
    "/short-notes/charaka-samhita/sharir",
    "/short-notes/charaka-samhita/sharir/chapter-1",
    "/short-notes/charaka-samhita/sharir/chapter-6",
    "/short-notes/charaka-samhita/sharir/chapter-8",
    "/short-notes/charaka-samhita/vimana",
    "/short-notes/charaka-samhita/vimana/chapter-8",
    // Dravyaguna
    "/short-notes/dravyaguna/pharmacology",
    // Roga Nidan
    "/short-notes/roga-nidan",
    "/short-notes/roga-nidan/amavata",
    "/short-notes/roga-nidan/atisara",
    "/short-notes/roga-nidan/clinical-compendium",
    "/short-notes/roga-nidan/neuro-spine",
    "/short-notes/roga-nidan/skin-diseases",
    "/short-notes/roga-nidan/systemic-disorders",
    "/short-notes/roga-nidan/tuberculosis",
    // Swasthavritta
    "/short-notes/swasth-vritta",
    "/short-notes/swasth-vritta/paper-1",
    "/short-notes/swasth-vritta/paper-1/chapter-1",
    "/short-notes/swasth-vritta/paper-1/chapter-2",
    "/short-notes/swasth-vritta/paper-1/chapter-3",
    "/short-notes/swasth-vritta/paper-1/chapter-10-naturopathy",
    "/short-notes/swasth-vritta/paper-1/chapter-10-naturopathy/part-1",
    "/short-notes/swasth-vritta/paper-1/chapter-10-naturopathy/part-2",
    "/short-notes/swasth-vritta/paper-1/chapter-10-naturopathy/part-3",
    "/short-notes/swasth-vritta/paper-2",
  ].map((path) => ({
    path,
    priority: 0.85,
    changeFrequency: "weekly" as const,
  }));

  // 5. BAMS & AIAPGET MCQ Practice Bank
  const mcqPracticeRoutes = [
    "/mcq-practice",
    // Agad Tantra MCQs
    "/mcq-practice/agad-tantra",
    "/mcq-practice/agad-tantra/ipc-crpc-sections",
    "/mcq-practice/agad-tantra/university-papers",
    "/mcq-practice/agad-tantra/university-papers/batch-2021",
    "/mcq-practice/agad-tantra/university-papers/batch-2022",
    // Charaka Samhita MCQs
    "/mcq-practice/charaka",
    "/mcq-practice/charaka/test-1",
    "/mcq-practice/charaka/test-2",
    // Dravyaguna Paper 1 & 2 MCQs
    "/mcq-practice/dravyaguna",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise/chapter-11",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise/chapter-13",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise/chapter-14",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise/chapter-15",
    "/mcq-practice/dravyaguna/paper-1/chapter-wise/chapter-16",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus/test-1",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus/test-2",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus/test-3",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus/test-4",
    "/mcq-practice/dravyaguna/paper-1/full-syllabus/test-5",
    "/mcq-practice/dravyaguna/paper-1/university-papers",
    "/mcq-practice/dravyaguna/paper-1/university-papers/batch-2021",
    "/mcq-practice/dravyaguna/paper-1/university-papers/batch-2022",
    "/mcq-practice/dravyaguna/paper-1/university-papers/batch-2023",
    "/mcq-practice/dravyaguna/paper-2/chapter-wise",
    "/mcq-practice/dravyaguna/paper-2/chapter-wise/practice-set-1",
    "/mcq-practice/dravyaguna/paper-2/full-syllabus",
    "/mcq-practice/dravyaguna/paper-2/university-papers",
    "/mcq-practice/dravyaguna/paper-2/university-papers/batch-2021",
  ].map((path) => ({
    path,
    priority: 0.8,
    changeFrequency: "weekly" as const,
  }));

  const allRoutes = [
    ...coreRoutes,
    ...legalAndInfoRoutes,
    ...globalAndInteractiveRoutes,
    ...shortNotesRoutes,
    ...mcqPracticeRoutes,
  ];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
