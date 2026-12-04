"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  MessageSquare,
  Bell,
  ChevronDown,
  Check,
  Circle,
  RotateCcw,
  User,
  Activity,
} from "lucide-react";
import type { Lesson, Module } from "@/types/curriculum";
import { useProgress } from "@/context/ProgressContext";
import { CommandPalette } from "./CommandPalette";

interface NavbarProps {
  currentModule?: Module;
  currentLesson?: Lesson;
}

export function Navbar({ currentModule, currentLesson }: NavbarProps) {
  const { isCompleted, completedIds, resetProgress } = useProgress();
  const [searchOpen, setSearchOpen] = useState(false);
  const [lessonMenuOpen, setLessonMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);

  const lessonMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (lessonMenuRef.current && !lessonMenuRef.current.contains(target)) {
        setLessonMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackSent(false);
      setFeedbackText("");
      setFeedbackOpen(false);
    }, 1100);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between border-b border-[#16324a] bg-[#061320]/95 px-4 backdrop-blur-md lg:px-6">
        {/* Left: Brand + Interactive Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-md py-1 pr-1 transition-opacity hover:opacity-90"
          >
            {/* Rising bar-chart SVG icon */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="3" y="13" width="4" height="8" rx="1" fill="#1e4263" />
              <rect x="10" y="8" width="4" height="13" rx="1" fill="#38bdf8" />
              <rect x="17" y="3" width="4" height="18" rx="1" fill="#00ADD8" />
            </svg>
            <span className="text-base font-bold tracking-tight">
              <span className="text-white">LevelUp</span>
              <span className="text-[#00ADD8]">Go</span>
            </span>
          </Link>

          {currentModule && (
            <nav
              aria-label="Breadcrumb"
              className="hidden min-w-0 items-center gap-1.5 font-mono text-xs text-slate-400 md:flex"
            >
              <span className="text-slate-600">/</span>
              <Link
                href="/"
                className="rounded px-1.5 py-0.5 text-slate-300 transition-colors hover:bg-[#0c2033] hover:text-[#00ADD8]"
              >
                ~/dashboard
              </Link>
              <span className="text-slate-600">/</span>
              <span className="truncate text-slate-300">
                {currentModule.title}
              </span>

              {currentLesson && (
                <>
                  <span className="text-slate-600">/</span>
                  <div className="relative" ref={lessonMenuRef}>
                    <button
                      type="button"
                      onClick={() => setLessonMenuOpen((v) => !v)}
                      className="flex max-w-[260px] items-center gap-1 rounded-md border border-[#16324a] bg-[#091928] px-2 py-1 text-xs text-[#38bdf8] transition-colors hover:border-[#00ADD8]/60 hover:bg-[#0c2033]"
                    >
                      <span className="truncate">{currentLesson.title}</span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    </button>

                    {lessonMenuOpen && (
                      <div className="absolute left-0 top-full mt-1.5 max-h-80 w-80 overflow-y-auto rounded-xl border border-[#16324a] bg-[#091928] p-1.5 shadow-2xl">
                        <div className="px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {currentModule.number} {currentModule.title}
                        </div>
                        {currentModule.lessons.map((lesson, idx) => {
                          const active = lesson.id === currentLesson.id;
                          const done = isCompleted(lesson.id);
                          return (
                            <Link
                              key={lesson.id}
                              href={`/learn/${currentModule.slug}/${lesson.slug}`}
                              onClick={() => setLessonMenuOpen(false)}
                              className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                                active
                                  ? "bg-[#0c2033] text-[#38bdf8]"
                                  : "text-slate-300 hover:bg-[#0c2033]/70"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <span className="w-5 shrink-0 font-mono text-[11px] text-slate-500">
                                  {idx + 1}.
                                </span>
                                <span className="truncate font-sans">
                                  {lesson.title}
                                </span>
                              </span>
                              {done ? (
                                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <Circle className="h-3 w-3 shrink-0 text-slate-600" />
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </nav>
          )}
        </div>

        {/* Right: Search (Cmd+K), Feedback, Bell, Profile */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2.5 rounded-lg border border-[#16324a] bg-[#091928] px-3 py-1.5 text-xs text-slate-400 transition-colors hover:border-[#00ADD8]/50 hover:text-slate-200"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Search lessons...</span>
            <kbd className="rounded border border-[#16324a] bg-[#061320] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/activity"
            className="hidden items-center gap-1.5 rounded-lg border border-[#16324a] bg-[#091928] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white sm:flex"
          >
            <Activity className="h-3.5 w-3.5 text-[#00ADD8]" />
            <span>Activity</span>
          </Link>

          <button
            type="button"
            onClick={() => setFeedbackOpen(true)}
            className="hidden items-center gap-1.5 rounded-lg border border-[#16324a] bg-[#091928] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white sm:flex"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#00ADD8]" />
            <span>Feedback</span>
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative rounded-lg border border-[#16324a] bg-[#091928] p-1.5 text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#00ADD8]" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-[#16324a] bg-[#091928] p-3 shadow-2xl">
                <div className="mb-2 text-xs font-semibold text-white">
                  Curriculum Updates
                </div>
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="rounded-lg border border-[#16324a] bg-[#071726] p-2.5">
                    <span className="font-mono text-[#00ADD8]">Modules 1–3</span>{" "}
                    (43 interactive lessons) are live with runnable Go code and tests.
                  </div>
                  <div className="rounded-lg border border-[#16324a] bg-[#071726] p-2.5 text-slate-400">
                    All 5 Roadmap levels & 28 modules mapped.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#00ADD8]/50 bg-[#0c2033] text-xs font-semibold text-[#38bdf8] transition-colors hover:border-[#00ADD8]"
              aria-label="Profile menu"
            >
              <User className="h-4 w-4" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-[#16324a] bg-[#091928] p-3 shadow-2xl">
                <div className="border-b border-[#16324a] pb-2.5">
                  <div className="text-sm font-semibold text-white">Gopher</div>
                  <div className="font-mono text-xs text-[#38bdf8]">
                    {completedIds.size} lessons completed
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setProfileOpen(false);
                  }}
                  className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs text-rose-400 transition-colors hover:bg-[#0c2033]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset local progress
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          onClick={() => setFeedbackOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#16324a] bg-[#091928] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-white">
              Send Feedback
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Spotted a bug or want to request a Go topic? Let us know.
            </p>
            <form onSubmit={handleFeedbackSubmit} className="mt-4 space-y-3">
              <textarea
                rows={4}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Share your thoughts..."
                className="w-full rounded-lg border border-[#16324a] bg-[#071726] p-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-[#00ADD8]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(false)}
                  className="rounded-lg border border-[#16324a] px-3 py-1.5 text-xs text-slate-300 hover:bg-[#0c2033]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#00ADD8] px-3.5 py-1.5 text-xs font-semibold text-[#061320] hover:bg-[#38bdf8]"
                >
                  {feedbackSent ? "Thank you!" : "Submit Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
