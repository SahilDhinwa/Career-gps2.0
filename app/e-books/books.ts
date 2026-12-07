import readerPages from "./reader-pages.json";

const catalog = [
  {
    id: "unspoken-aura",
    title: "The Unspoken Aura",
    coverTitle: "The Unspoken\nAura",
    subtitle: "Unlocking Your True Personality Through Communication",
    coverSubtitle: "A Guide for the Real World",
    author: "Sahil Dhinwa",
    edition: "Flagship Release",
    description: "A guide to self-reflection and building confidence through communication.",
    cover: "/e-book-covers/unspoken-aura.png",
    tone: "obsidian",
  },
  {
    id: "invisible-art",
    title: "The Invisible Art of Speaking",
    coverTitle: "The Invisible Art\nof Speaking",
    subtitle: "A Mentor’s Guide to Communication for the Ambitious",
    coverSubtitle: "A Mentor’s Guide for the Ambitious",
    author: "Sahil Dhinwa",
    edition: "Mentor’s Guide",
    description: "A guide to speaking with confidence in everyday conversations and vivas.",
    cover: "/e-book-covers/invisible-art.png",
    tone: "espresso",
  },
  {
    id: "neetu-bhaiya",
    title: "Nitu Bhaiya Ke Pohe",
    coverTitle: "Ghee Khatam",
    subtitle: "Illustrated edition",
    coverSubtitle: "Apna ghee khatam",
    author: null,
    edition: "Illustrated Edition",
    description: "An illustrated page from the original library collection.",
    cover: "/e-book-covers/neetu-bhaiya.jpg",
    tone: "saddle",
  },
] as const;

export const BOOKS = catalog.map((book) => {
  const filename = `${book.title}.pdf`;
  return {
    ...book,
    filename,
    pdf: `/e-books/pdfs/${encodeURIComponent(filename)}`,
    pages: readerPages[book.id],
  };
});

export type Book = (typeof BOOKS)[number];

export const SHELF = [
  { label: "The Unspoken Aura", volume: "I", book: BOOKS[0], tone: "obsidian" },
  { label: "Art of Speaking", volume: "II", book: BOOKS[1], tone: "obsidian" },
  { label: "The Glass World", volume: "III", book: BOOKS[0], tone: "cognac" },
  { label: "Mentor’s Code", volume: "IV", book: BOOKS[1], tone: "obsidian" },
  { label: "Ghee Khatam", volume: "V", book: BOOKS[2], tone: "saddle" },
  { label: "Nitu Bhaiya Pohe", volume: "VI", book: BOOKS[2], tone: "espresso" },
  { label: "Veblen Good", volume: "VII", book: BOOKS[0], tone: "cognac" },
  { label: "3-Second Pause", volume: "VIII", book: BOOKS[1], tone: "espresso" },
  { label: "Sawa Dosho", volume: "IX", book: BOOKS[2], tone: "saddle" },
] as const;
