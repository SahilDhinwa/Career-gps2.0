import Link from "next/link";
import GlobalSearchBar from "../components/GlobalSearchBar";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-primaryText">404 · Route not found</p>
      <h1 className="mt-3 text-3xl font-extrabold">This learning resource is unavailable</h1>
      <p className="mt-3 text-foreground/70">The link may have moved or the module may still be under review.</p>
      <div className="mt-8 w-full"><GlobalSearchBar /></div>
      <Link href="/" className="mt-6 rounded-xl bg-primary px-5 py-3 font-bold text-white">Return home</Link>
    </section>
  );
}
