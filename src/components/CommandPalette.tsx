"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BookOpen, Layers, CornerDownLeft, X } from "lucide-react";
import { MODULES, getAllLessonsFlat } from "@/data/modules";
import { useProgress } from "@/context/ProgressContext";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface SearchItem {
  kind: "module" | "lesson";
  id: string;
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { isCompleted } = useProgress();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allItems = useMemo<SearchItem[]>(() => {
    const modItems: SearchItem[] = MODULES.map((m) => ({
      kind: "module",
      id: m.id,
      title: `${m.number} ${m.title}`,
      subtitle:
        m.lessons.length > 0
          ? `${m.lessons.length} interactive lessons`
          : `${m.plannedLessonCount} lessons · Coming soon`,
      href:
        m.lessons.length > 0
          ? `/learn/${m.slug}/${m.lessons[0].slug}`
          : `/learn/${m.slug}`,
      badge: m.lessons.length > 0 ? "Module" : "Planned",
    }));

    const lessonItems: SearchItem[] = getAllLessonsFlat().map((l) => ({
      kind: "lesson",
      id: l.lessonId,
      title: l.lessonTitle,
      subtitle: `${l.moduleNumber} ${l.moduleTitle}`,
      href: `/learn/${l.moduleSlug}/${l.lessonSlug}`,
      badge: isCompleted(l.lessonId) ? "Completed" : "Lesson",
    }));

    return [...lessonItems, ...modItems];
  }, [isCompleted]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [allItems, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      navigateTo(filtered[activeIndex].href);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[#16324a] bg-[#091928] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-[#16324a] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[#00ADD8]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any module or lesson (e.g., variables, switch, defer)..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-[#0c2033] hover:text-slate-200"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No matching modules or lessons found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={`${item.kind}-${item.id}`}
                  type="button"
                  onClick={() => navigateTo(item.href)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[#0c2033] text-white"
                      : "text-slate-300 hover:bg-[#0c2033]/60"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.kind === "module" ? (
                      <Layers className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                    ) : (
                      <BookOpen className="h-4 w-4 shrink-0 text-[#00ADD8]" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {item.title}
                      </div>
                      <div className="truncate font-mono text-xs text-slate-400">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                        item.badge === "Completed"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                          : "border-[#16324a] bg-[#071726] text-slate-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                    {active && (
                      <CornerDownLeft className="h-3.5 w-3.5 text-[#00ADD8]" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#16324a] bg-[#071726] px-4 py-2 font-mono text-[11px] text-slate-400">
          <span>↑↓ Navigate · ↵ Open</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
