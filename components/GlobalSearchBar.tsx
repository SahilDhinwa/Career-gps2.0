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

export default function GlobalSearchBar({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredResults =
    normalizedQuery
      ? SEARCH_INDEX.filter(
          (item) =>
            item.title.toLowerCase().includes(normalizedQuery) ||
            item.keywords.toLowerCase().includes(normalizedQuery) ||
            item.category.toLowerCase().includes(normalizedQuery)
        )
      : [];

  return (
    <div className={`relative z-30 w-full text-left ${compact ? "" : "mx-auto mb-8 max-w-2xl"}`}>
      {/* Main Search Input Box */}
      <div className={compact
        ? "flex min-h-[3.25rem] items-center rounded-xl border border-surfaceBorder bg-surface px-3.5 focus-within:border-primaryText focus-within:ring-1 focus-within:ring-primaryText"
        : "relative flex items-center bg-surface/95 backdrop-blur-md border-2 border-surfaceBorder focus-within:border-primary rounded-2xl shadow-md px-4 py-3 sm:py-3.5 transition-all"}>
        <Search className={`h-5 w-5 shrink-0 ${compact ? "mr-2.5 text-primaryText" : "mr-3 text-primary"}`} aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search courses and study topics"
          placeholder={compact ? "Search notes, quizzes, and topics" : "Search BAMS chapters, Dinacharya, Prakriti Quiz, or clinical modules..."}
          className={`w-full bg-transparent text-sm font-medium text-foreground focus:outline-none sm:text-base ${compact ? "min-w-0 placeholder:text-[#586a60] dark:placeholder:text-[#a8b8ae]" : "placeholder:text-foreground/45"}`}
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
      {!compact && <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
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
      </div>}

      {/* Live Dropdown Results */}
      {normalizedQuery && (
        <div className={`absolute left-0 right-0 z-50 max-h-80 divide-y divide-surfaceBorder overflow-y-auto rounded-2xl bg-surface ${compact ? "top-full mt-2 border border-surfaceBorder shadow-xl" : "top-14 mt-1 border-2 border-primary/40 shadow-2xl"}`}>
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
