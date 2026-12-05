"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Check,
  Code2,
  Terminal,
  Container,
  ArrowUpRight,
} from "lucide-react";
import { ROADMAP_LEVELS, SIDE_TRACKS } from "@/data/roadmap";
import { getLevelModules } from "@/data/modules";
import { useProgress } from "@/context/ProgressContext";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";

export function RoadmapDashboard() {
  const { getModuleStats, getLevelStats, getLastLesson } = useProgress();
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({
    "level-1": true,
    "level-2": false,
    "level-3": false,
    "level-4": false,
    "level-5": false,
    "level-6": false,
  });

  const toggleLevel = (id: string) => {
    setExpandedLevels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#16324a] bg-[#091928] px-3 py-1 font-mono text-xs text-[#38bdf8]">
          <span>~/dashboard</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Go Developer Roadmap
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Your step-by-step learning path from your first line of Go to
          production-grade backend engineering. Every level, every track.
        </p>
      </div>

      {/* Activity panel */}
      <section aria-label="Your activity" className="mb-8">
        <ActivityHeatmap />
      </section>

      {/* Collapsible Level Accordion Cards */}
      <div className="space-y-4">
        {ROADMAP_LEVELS.map((level) => {
          const modules = getLevelModules(level.id);
          const { done, total, percent } = getLevelStats(modules);
          const isExpanded = Boolean(expandedLevels[level.id]);

          return (
            <section
              key={level.id}
              className="overflow-hidden rounded-xl border border-[#16324a] bg-[#091928] transition-colors"
            >
              {/* Accordion Header */}
              <button
                type="button"
                onClick={() => toggleLevel(level.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#0c2033]/60"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#00ADD8]">
                    {level.numeral} · {level.category}
                  </div>
                  <h2 className="mt-0.5 text-lg font-bold text-white">
                    {level.title}
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-slate-400">
                  <span>
                    {modules.length} courses · {total} lessons
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? "rotate-180 text-[#00ADD8]" : ""
                    }`}
                  />
                </div>
              </button>

              {/* Expanded Body */}
              {isExpanded && (
                <div className="border-t border-[#16324a] bg-[#071726]/60 px-5 pb-5 pt-4">
                  <p className="text-sm leading-relaxed text-slate-400">
                    {level.summary}
                  </p>

                  {/* Overall Level Progress Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                      <span className="text-slate-400">
                        {modules.length} courses
                      </span>
                      <span className="text-[#38bdf8]">
                        {percent}% · {done} / {total} lessons
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#0c2033]">
                      <div
                        className="h-full rounded-full bg-[#00ADD8] transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Course / Module Rows */}
                  <div className="mt-4 divide-y divide-[#16324a] overflow-hidden rounded-xl border border-[#16324a] bg-[#091928]">
                    {modules.map((mod, modIndex) => {
                      const stats = getModuleStats(mod);
                      const isModuleComplete =
                        mod.lessons.length > 0 && stats.done === stats.total;
                      const isPopulated = mod.lessons.length > 0;
                      const savedLesson = getLastLesson(mod.slug);
                      const targetHref = isPopulated
                        ? `/learn/${mod.slug}/${
                            savedLesson ?? mod.lessons[0].slug
                          }`
                        : `/learn/${mod.slug}`;

                      const group = mod.group;
                      const showGroupHeader =
                        Boolean(group) && modules[modIndex - 1]?.group !== group;
                      const groupModules = group
                        ? modules.filter((m) => m.group === group)
                        : [];
                      const groupLessons = groupModules.reduce(
                        (sum, m) => sum + m.lessons.length,
                        0
                      );

                      return (
                        <React.Fragment key={mod.id}>
                          {showGroupHeader && (
                            <div className="flex items-center justify-between gap-3 bg-[#071726] px-4 py-2">
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {group}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {groupModules.length} chapters ·{" "}
                                {groupLessons} lessons
                              </span>
                            </div>
                          )}
                          <Link
                            href={targetHref}
                            className="group flex items-start justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-[#0c2033]"
                          >
                          <div className="flex min-w-0 items-start gap-3.5">
                            {/* Completion Status Circle */}
                            <div
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                isModuleComplete
                                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-400"
                                  : stats.done > 0
                                  ? "border-[#00ADD8] bg-[#00ADD8]/15 text-[#00ADD8]"
                                  : "border-[#16324a] bg-[#061320] text-slate-600 group-hover:border-[#00ADD8]/60"
                              }`}
                            >
                              {isModuleComplete ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-[#00ADD8]">
                                  {mod.number}
                                </span>
                                <span className="text-sm font-bold text-white group-hover:text-[#38bdf8]">
                                  {mod.title}
                                </span>
                                <span className="rounded-md border border-[#16324a] bg-[#061320] px-2 py-0.5 font-mono text-[11px] text-slate-400">
                                  {stats.total} lessons
                                </span>
                                {!isPopulated && (
                                  <span className="rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                                    Syllabus
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                                {mod.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-1 flex shrink-0 items-center gap-2">
                            {isPopulated && stats.done > 0 && (
                              <span className="hidden font-mono text-[11px] text-[#38bdf8] sm:inline">
                                {stats.done}/{stats.total}
                              </span>
                            )}
                            <ChevronRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#00ADD8]" />
                          </div>
                        </Link>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Side Tracks */}
      <section className="mt-12">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Side Tracks</h2>
            <p className="text-xs text-slate-400">
              Essential tooling, CLI workflows, and container deployment guides.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SIDE_TRACKS.map((track) => {
            const Icon =
              track.icon === "vscode"
                ? Code2
                : track.icon === "terminal"
                ? Terminal
                : Container;
            return (
              <Link
                key={track.id}
                href={track.href}
                className="group flex flex-col justify-between rounded-xl border border-[#16324a] bg-[#091928] p-4 transition-colors hover:border-[#00ADD8]/60 hover:bg-[#0c2033]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#16324a] bg-[#071726] text-[#00ADD8]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded border border-[#16324a] bg-[#061320] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                      {track.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-white group-hover:text-[#38bdf8]">
                    {track.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {track.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 font-mono text-[11px] text-[#00ADD8]">
                  <span>Open track</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
