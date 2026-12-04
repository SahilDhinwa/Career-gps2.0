"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, Sparkles, X } from "lucide-react";
import { SEARCHABLE_ROUTES } from "../lib/content/routes";
import { trackProductEvent } from "../lib/analytics/client";

export const SEARCH_INDEX = SEARCHABLE_ROUTES.map((route) => ({
  title: route.title,
  category: route.category,
  keywords: route.keywords.join(" "),
  href: route.path,
}));

const QUICK_SUGGESTIONS = [
  { label: "📒 Short notes", href: "/short-notes" },
  { label: "☀️ Dinacharya guide", href: "/dinacharya" },
  { label: "📝 MCQ practice", href: "/mcq-practice" },
];

export default function GlobalSearchBar() {
  const [query, setQuery] = useState("");

  const filteredResults =
    query.trim().length > 0
      ? SEARCH_INDEX.filter(
          (item) =>
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.keywords.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase())
        )
      : [];

  return (
    <div className="w-full max-w-2xl mx-auto mb-8 relative z-30 text-left">
      {/* Main Search Input Box */}
      <div className="relative flex items-center bg-surface/95 backdrop-blur-md border-2 border-surfaceBorder focus-within:border-primary rounded-2xl shadow-md px-4 py-3 sm:py-3.5 transition-all">
        <Search className="w-5 h-5 text-primary shrink-0 mr-3" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search BAMS chapters, Dinacharya, Prakriti Quiz, or clinical modules..."
          className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-foreground/45 focus:outline-none font-medium"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="p-1 rounded-lg text-foreground/50 hover:text-foreground transition-colors cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Access Pills Underneath Search Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/50 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-primary" /> Quick Jump:
        </span>
        {QUICK_SUGGESTIONS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="text-xs font-bold px-3 py-1 rounded-full bg-surface/80 border border-surfaceBorder hover:border-primary text-foreground/80 hover:text-primary transition-all shadow-2xs"
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* Live Dropdown Results */}
      {query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-14 mt-1 bg-surface border-2 border-primary/40 rounded-2xl shadow-2xl overflow-hidden z-50 divide-y divide-surfaceBorder max-h-80 overflow-y-auto">
          {filteredResults.length > 0 ? (
            filteredResults.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => trackProductEvent({ name: "search", route: item.href })}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-primary/10 transition-colors"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-primary font-semibold mt-0.5">
                    {item.category}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-primary shrink-0 ml-3" />
              </Link>
            ))
          ) : (
            <div className="px-5 py-4 text-center text-xs sm:text-sm text-foreground/60">
              No matching topics found for &ldquo;{query}&rdquo;. Try searching{" "}
              <strong>Swasthavritta</strong>, <strong>Dinacharya</strong>, or{" "}
              <strong>Dravyaguna</strong>.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
