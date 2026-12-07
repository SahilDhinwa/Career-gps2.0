export type ShortNoteChapter = {
  number: number;
  title: string;
  subtitle: string;
  href: string;
  paper: string;
};

export const DRAVYAGUNA_CHAPTERS = {
  "rasapanchaka": {
    number: 1,
    title: "Rasapanchaka: Complete Framework",
    subtitle: "Rasa, Guna, Virya, Vipaka and Prabhava in one comparative answer map.",
    href: "/short-notes/dravyaguna/rasapanchaka",
    paper: "Paper 1 • Fundamentals",
  },
  "shadrasa": {
    number: 2,
    title: "Shadrasa: Six Tastes",
    subtitle: "Mahabhuta composition, chief qualities, Dosha tendency and excess-use recall.",
    href: "/short-notes/dravyaguna/shadrasa",
    paper: "Paper 1 • Rasa",
  },
  "virya-vipaka-prabhava": {
    number: 3,
    title: "Virya, Vipaka & Prabhava",
    subtitle: "Definitions, classifications, distinctions and common examination comparisons.",
    href: "/short-notes/dravyaguna/virya-vipaka-prabhava",
    paper: "Paper 1 • Core Principles",
  },
  "pharmacology": {
    number: 4,
    title: "Principles of General Pharmacology",
    subtitle: "Basic dosage forms and introductory modern pharmacology terminology.",
    href: "/short-notes/dravyaguna/pharmacology",
    paper: "Paper 1 • Pharmacology",
  },
} satisfies Record<string, ShortNoteChapter>;

export const RASA_SHASTRA_CHAPTERS = {
  "prakriya-paribhasha": {
    number: 1,
    title: "Prakriya Paribhasha",
    subtitle: "Shodhana, Marana and the frequently compared pharmaceutical-process terms.",
    href: "/short-notes/rasa-shastra/prakriya-paribhasha",
    paper: "Paper 1 • Terminology",
  },
  "bhasma-pariksha": {
    number: 2,
    title: "Bhasma Pariksha",
    subtitle: "Classical examination parameters grouped for short and long answers.",
    href: "/short-notes/rasa-shastra/bhasma-pariksha",
    paper: "Paper 1 • Standardisation",
  },
  "parada-ashta-samskara": {
    number: 3,
    title: "Parada Ashta Samskara",
    subtitle: "Correct sequence, purpose and Patana types for rapid examination recall.",
    href: "/short-notes/rasa-shastra/parada-ashta-samskara",
    paper: "Paper 1 • Parada",
  },
  "panchavidha-kashaya-kalpana": {
    number: 4,
    title: "Panchavidha Kashaya Kalpana",
    subtitle: "Svarasa, Kalka, Kvatha, Hima and Phanta in a comparative answer format.",
    href: "/short-notes/rasa-shastra/panchavidha-kashaya-kalpana",
    paper: "Paper 1 • Bhaishajya Kalpana",
  },
} satisfies Record<string, ShortNoteChapter>;
