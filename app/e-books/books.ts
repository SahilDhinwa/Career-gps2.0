import readerPages from "./reader-pages.json";

const catalog = [
  {
    id: "unspoken-aura",
    title: "The Unspoken Aura",
    subtitle: "Unlocking Your True Personality Through Communication",
    description: "A guide to self-reflection and building confidence through communication.",
    cover: "/e-book-covers/unspoken-aura.png",
    tone: "obsidian",
  },
  {
    id: "invisible-art",
    title: "The Invisible Art of Speaking",
    subtitle: "A Mentor’s Guide to Communication for the Ambitious",
    description: "A guide to speaking with confidence in everyday conversations and vivas.",
    cover: "/e-book-covers/invisible-art.png",
    tone: "espresso",
  },
  {
    id: "neetu-bhaiya",
    title: "Nitu Bhaiya Ke Pohe",
    subtitle: "Illustrated edition",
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
  { label: "The Unspoken Aura", book: BOOKS[0], tone: "obsidian" },
  { label: "Art of Speaking", book: BOOKS[1], tone: "obsidian" },
  { label: "The Glass World", book: BOOKS[0], tone: "cognac" },
  { label: "Mentor’s Code", book: BOOKS[1], tone: "obsidian" },
  { label: "Ghee Khatam", book: BOOKS[2], tone: "saddle" },
  { label: "Nitu Bhaiya Pohe", book: BOOKS[2], tone: "espresso" },
  { label: "Veblen Good", book: BOOKS[0], tone: "cognac" },
  { label: "3-Second Pause", book: BOOKS[1], tone: "espresso" },
  { label: "Sawa Dosho", book: BOOKS[2], tone: "saddle" },
] as const;
