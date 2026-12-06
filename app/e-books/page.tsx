import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";

const books = [
  {
    id: "unspoken-aura",
    title: "The Unspoken Aura",
    description: "A guide to self-reflection and building confidence through communication.",
    cover: "/e-book-covers/unspoken-aura.png",
    pages: "10 pages",
  },
  {
    id: "invisible-art",
    title: "The Invisible Art of Speaking",
    description: "A mentor’s guide to speaking with confidence in everyday conversations and vivas.",
    cover: "/e-book-covers/invisible-art.png",
    pages: "16 pages",
  },
  {
    id: "neetu-bhaiya",
    title: "Nitu Bhaiya Ke Pohe",
    description: "An illustrated page from the original library collection.",
    cover: "/e-book-covers/neetu-bhaiya.jpg",
    pages: "1 page",
  },
] as const;

export default function EBooksPage() {
  return (
    <section aria-labelledby="ebooks-heading" className="site-container-wide py-[clamp(2.25rem,5vw,4.75rem)]">
      <header className="mb-8 sm:mb-10">
        <h1 id="ebooks-heading" className="font-heading text-[clamp(2rem,5vw,3.75rem)] font-bold leading-tight">E-book Library</h1>
        <p className="mt-3 max-w-xl text-foreground/75">Read the original PDFs in your browser or download a copy to keep.</p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => {
          const filename = `${book.title}.pdf`;
          const pdf = `/e-books/pdfs/${encodeURIComponent(filename)}`;
          return (
            <li key={book.id} id={book.id} className="scroll-mt-24">
              <article className="site-panel flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[5/4] border-b border-surfaceBorder bg-[#e5e9e0] dark:bg-[#1a261e]">
                  <Image
                    src={book.cover}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 92vw"
                    className="object-contain p-4 drop-shadow-md sm:p-6"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs font-semibold text-foreground/70">PDF · {book.pages}</p>
                  <h2 className="mt-2 font-heading text-2xl font-bold leading-snug">{book.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/75">{book.description}</p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <a href={pdf} target="_blank" rel="noopener" aria-label={`Read PDF for ${book.title} (opens in a new tab)`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-bold text-white hover:bg-primaryHover">
                      Read PDF <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                    <a href={pdf} download={filename} aria-label={`Download ${book.title} PDF`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-surfaceBorder px-3.5 text-sm font-semibold text-primaryText hover:border-primaryText">
                      Download <Download size={16} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
