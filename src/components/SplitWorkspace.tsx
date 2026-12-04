"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Lightbulb,
  Wand2,
  RotateCcw,
  Play,
  Send,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  XCircle,
  Loader2,
  Terminal,
} from "lucide-react";
import type { Lesson, LessonTest, Module } from "@/types/curriculum";
import { useProgress } from "@/context/ProgressContext";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#071726] font-mono text-xs text-slate-400">
      Loading Go editor...
    </div>
  ),
});

interface SplitWorkspaceProps {
  mod: Module;
  lesson: Lesson;
  lessonIndex: number;
}

interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  compileErrors: string;
  elapsedMs: number;
  source?: string;
}

interface TestEvaluation {
  test: LessonTest;
  passed: boolean;
  detail: string;
}

function evaluateTests(
  tests: LessonTest[],
  stdout: string,
  code: string,
  compileOk: boolean
): TestEvaluation[] {
  return tests.map((test) => {
    if (!compileOk) {
      return {
        test,
        passed: false,
        detail: "Skipped due to compilation/runtime error",
      };
    }
    const normalizedOut = stdout.replace(/\r\n/g, "\n").trim();
    if (test.type === "stdout_exact") {
      const passed = normalizedOut === test.expected.trim();
      return {
        test,
        passed,
        detail: passed
          ? "Matched exact output"
          : `Expected ${JSON.stringify(test.expected.trim())}, got ${JSON.stringify(normalizedOut)}`,
      };
    }
    if (test.type === "stdout_contains") {
      const passed = normalizedOut.includes(test.expected);
      return {
        test,
        passed,
        detail: passed
          ? "Output contained expected text"
          : `Output did not contain ${JSON.stringify(test.expected)}`,
      };
    }
    if (test.type === "stdout_regex") {
      const re = new RegExp(test.expected, "m");
      const passed = re.test(normalizedOut);
      return {
        test,
        passed,
        detail: passed
          ? "Matched pattern"
          : `Output did not match /${test.expected}/`,
      };
    }
    if (test.type === "code_contains") {
      const passed = code.includes(test.expected);
      return {
        test,
        passed,
        detail: passed
          ? "Code check passed"
          : `Code must include ${JSON.stringify(test.expected)}`,
      };
    }
    return { test, passed: false, detail: "Unknown test type" };
  });
}

function GopherMascot() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="9" cy="9" r="4" fill="#38bdf8" />
      <circle cx="27" cy="9" r="4" fill="#38bdf8" />
      <circle cx="9" cy="9" r="2" fill="#0c2033" />
      <circle cx="27" cy="9" r="2" fill="#0c2033" />
      <rect x="7" y="7" width="22" height="24" rx="11" fill="#00ADD8" />
      <circle cx="13.5" cy="15" r="3.5" fill="#ffffff" />
      <circle cx="22.5" cy="15" r="3.5" fill="#ffffff" />
      <circle cx="14.2" cy="15" r="1.5" fill="#061320" />
      <circle cx="23.2" cy="15" r="1.5" fill="#061320" />
      <ellipse cx="18" cy="19.5" rx="3.2" ry="2.2" fill="#fde68a" />
      <ellipse cx="18" cy="18.3" rx="1.6" ry="1.1" fill="#061320" />
      <rect x="16.4" y="20.6" width="1.4" height="2.2" rx="0.4" fill="#ffffff" />
      <rect x="18.2" y="20.6" width="1.4" height="2.2" rx="0.4" fill="#ffffff" />
    </svg>
  );
}

const GO_TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`[^`]*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(package|import|func|return|if|else|for|range|switch|case|default|break|continue|goto|defer|go|select|chan|const|var|type|struct|interface|map|fallthrough)\b|\b(true|false|nil|iota)\b|\b(int|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|uintptr|float32|float64|complex64|complex128|string|bool|byte|rune|error|any)\b|\b(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?|0[xX][0-9a-fA-F_]+|0[bB][01_]+)\b/g;

function highlightGo(source: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  GO_TOKEN.lastIndex = 0;

  while ((match = GO_TOKEN.exec(source)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }
    const [text, comment, str, keyword, literal, type, number] = match;
    const className = comment
      ? "text-slate-500 italic"
      : str
      ? "text-cyan-200"
      : keyword
      ? "text-sky-400 font-semibold"
      : literal
      ? "text-amber-300"
      : type
      ? "text-[#00ADD8]"
      : number
      ? "text-amber-300"
      : "";
    nodes.push(
      <span key={`${match.index}-${text.length}`} className={className}>
        {text}
      </span>
    );
    lastIndex = match.index + text.length;
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }
  return nodes;
}

const markdownComponents: React.ComponentProps<typeof ReactMarkdown>["components"] = {
  pre({ children }) {
    const first = React.Children.toArray(children)[0];
    const childClass =
      React.isValidElement(first) && typeof first.props.className === "string"
        ? first.props.className
        : "";
    const isGo = childClass.includes("language-go");

    if (!isGo) {
      return (
        <pre className="my-4 overflow-x-auto rounded-lg border border-[#16324a] bg-[#071726] p-3.5 font-mono text-[12px] leading-relaxed text-slate-300">
          {children}
        </pre>
      );
    }

    return (
      <div className="my-4 overflow-hidden rounded-lg border border-[#16324a] bg-[#071726]">
        <div className="flex items-center gap-2 border-b border-[#16324a] bg-[#091928] px-3.5 py-2 font-mono text-[11px] text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#00ADD8]" />
          <span>example.go</span>
        </div>
        <pre className="!my-0 !rounded-none !border-0 !bg-transparent p-3.5 overflow-x-auto">
          {children}
        </pre>
      </div>
    );
  },
  code({ className, children, ...props }) {
    if (!className?.includes("language-")) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return <code className={className}>{highlightGo(String(children))}</code>;
  },
};

export function SplitWorkspace({
  mod,
  lesson,
  lessonIndex,
}: SplitWorkspaceProps) {
  const { isCompleted, markComplete, setLastLesson } = useProgress();
  const [code, setCode] = useState(lesson.starterCode);
  const [showingSolution, setShowingSolution] = useState(false);
  const [vimMode, setVimMode] = useState(false);
  const [activeTab, setActiveTab] = useState<"OUTPUT" | "TESTS">("OUTPUT");
  const [mobilePane, setMobilePane] = useState<"LESSON" | "CODE">("LESSON");

  const [revealedHints, setRevealedHints] = useState(0);
  const [takeawayOpen, setTakeawayOpen] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [testResults, setTestResults] = useState<TestEvaluation[] | null>(null);
  const [submitBanner, setSubmitBanner] = useState<
    "passed" | "failed" | null
  >(null);

  const [leftWidthPct, setLeftWidthPct] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    setCode(lesson.starterCode);
    setShowingSolution(false);
    setRunResult(null);
    setTestResults(null);
    setSubmitBanner(null);
    setActiveTab("OUTPUT");
    setRevealedHints(0);
    setTakeawayOpen(false);
    setLastLesson(mod.slug, lesson.slug);
  }, [lesson.id, lesson.slug, lesson.starterCode, mod.slug, setLastLesson]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(70, Math.max(30, pct)));
    };
    const onMouseUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const executeCode = useCallback(
    async (isSubmit: boolean) => {
      setIsRunning(true);
      setSubmitBanner(null);
      try {
        const res = await fetch("/api/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = (await res.json()) as RunResult;
        setRunResult(data);

        if (isSubmit) {
          const evals = evaluateTests(
            lesson.tests,
            data.stdout ?? "",
            code,
            Boolean(data.ok)
          );
          setTestResults(evals);
          setActiveTab("TESTS");
          const allPassed = evals.every((e) => e.passed);
          if (allPassed) {
            markComplete(lesson.id);
            setSubmitBanner("passed");
          } else {
            setSubmitBanner("failed");
          }
        } else {
          setActiveTab("OUTPUT");
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to contact Go runner";
        setRunResult({
          ok: false,
          stdout: "",
          stderr: "",
          compileErrors: message,
          elapsedMs: 0,
        });
        setActiveTab("OUTPUT");
      } finally {
        setIsRunning(false);
      }
    },
    [code, lesson.id, lesson.tests, markComplete]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (!isRunning) {
          void executeCode(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [executeCode, isRunning]);

  const handleFormat = async () => {
    setIsFormatting(true);
    try {
      const res = await fetch("/api/format", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { formatted?: string; error?: string };
      if (data.formatted && !data.error) {
        setCode(data.formatted);
      } else if (data.error) {
        setRunResult({
          ok: false,
          stdout: "",
          stderr: "",
          compileErrors: data.error,
          elapsedMs: 0,
        });
        setActiveTab("OUTPUT");
      }
    } finally {
      setIsFormatting(false);
    }
  };

  const handleToggleSolution = () => {
    if (showingSolution) {
      setCode(lesson.starterCode);
      setShowingSolution(false);
    } else {
      setCode(lesson.solutionCode);
      setShowingSolution(true);
    }
  };

  const handleReset = () => {
    setCode(lesson.starterCode);
    setShowingSolution(false);
    setRunResult(null);
    setTestResults(null);
    setSubmitBanner(null);
  };

  const prevLesson = lessonIndex > 0 ? mod.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex < mod.lessons.length - 1 ? mod.lessons[lessonIndex + 1] : null;

  const totalHints = lesson.hints.length;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-[#061320]">
      {/* Mobile Pane Switcher */}
      <div className="flex border-b border-[#16324a] bg-[#091928] lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("LESSON")}
          className={`flex-1 py-2.5 text-xs font-semibold tracking-wide ${
            mobilePane === "LESSON"
              ? "border-b-2 border-[#00ADD8] text-[#00ADD8]"
              : "text-slate-400"
          }`}
        >
          Lesson
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("CODE")}
          className={`flex-1 py-2.5 text-xs font-semibold tracking-wide ${
            mobilePane === "CODE"
              ? "border-b-2 border-[#00ADD8] text-[#00ADD8]"
              : "text-slate-400"
          }`}
        >
          Code & Console
        </button>
      </div>

      {/* Main Split Container */}
      <div
        ref={containerRef}
        className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row lg:gap-0"
      >
        {/* LEFT PANE: Explanation Card */}
        <section
          className={`flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#16324a] bg-[#091928] lg:flex-none ${
            mobilePane === "LESSON" ? "flex-1" : "hidden lg:flex"
          }`}
          style={{ flexBasis: `${leftWidthPct}%` }}
        >
          {/* Scrollable Lesson Prose */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
            <div className="mb-3 flex items-center gap-2 font-mono text-[11px] text-slate-400">
              <span className="rounded border border-[#16324a] bg-[#071726] px-2 py-0.5 text-[#38bdf8]">
                {mod.number} · {mod.title}
              </span>
              <span>
                Lesson {lessonIndex + 1} of {mod.lessons.length}
              </span>
              {isCompleted(lesson.id) && (
                <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Completed
                </span>
              )}
            </div>

            <article className="lesson-markdown">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {lesson.explanationMarkdown}
              </ReactMarkdown>
            </article>

            {/* >_ Exercise Callout Card */}
            <div className="mt-6">
              <div className="mb-2.5 flex items-center gap-2 font-mono text-sm font-bold text-white">
                <span className="text-[#00ADD8]">&gt;_</span>
                <span>Exercise</span>
              </div>
              <div className="rounded-lg border border-[#16324a] border-l-2 border-l-[#00ADD8] bg-[#071726] p-4">
                <div className="lesson-markdown !text-sm">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {lesson.exercise}
                  </ReactMarkdown>
                </div>
              </div>
            </div>

            {/* Stuck? Reveal a hint to help you. */}
            {totalHints > 0 && (
              <div className="mt-6">
                <div className="mb-2 font-mono text-xs font-semibold text-slate-200">
                  Stuck? Reveal a hint to help you.
                </div>
                <div className="rounded-lg border border-[#16324a] bg-[#071726] p-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-slate-400">
                      Hints ({revealedHints}/{totalHints})
                    </span>
                    <button
                      type="button"
                      disabled={revealedHints >= totalHints}
                      onClick={() =>
                        setRevealedHints((h) => Math.min(totalHints, h + 1))
                      }
                      className="font-mono text-xs font-semibold text-[#00ADD8] transition-colors hover:text-[#38bdf8] disabled:cursor-default disabled:text-slate-500"
                    >
                      {revealedHints >= totalHints
                        ? "All hints revealed"
                        : "Reveal hint"}
                    </button>
                  </div>

                  {revealedHints > 0 && (
                    <div className="mt-3 space-y-2 border-t border-[#16324a] pt-3">
                      {lesson.hints.slice(0, revealedHints).map((hint, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 rounded-md border border-[#16324a]/70 bg-[#091928] px-3 py-2 text-xs leading-relaxed text-slate-300"
                        >
                          <span className="font-mono font-semibold text-[#38bdf8]">
                            #{idx + 1}
                          </span>
                          <span>{hint}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Key Takeaway Collapsible Card */}
            <div className="mt-6">
              <div className="mb-2 font-mono text-xs font-semibold text-slate-200">
                Key Takeaway
              </div>
              <button
                type="button"
                onClick={() => setTakeawayOpen((o) => !o)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#16324a] bg-[#071726] px-4 py-3 text-left transition-colors hover:border-[#00ADD8]/50"
              >
                <div className="flex items-center gap-3">
                  <GopherMascot />
                  <span className="font-mono text-xs text-slate-300">
                    {takeawayOpen ? "Hide key takeaway" : "Click to reveal"}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    takeawayOpen ? "rotate-180 text-[#00ADD8]" : ""
                  }`}
                />
              </button>
              {takeawayOpen && (
                <div className="mt-2 rounded-lg border border-[#00ADD8]/30 bg-[#0c2033]/70 px-4 py-3 text-xs leading-relaxed text-slate-200">
                  {lesson.keyTakeaway}
                </div>
              )}
            </div>

            {/* Next Up */}
            {nextLesson && (
              <div className="mt-8 border-t border-[#16324a] pt-5">
                <div className="mb-2.5 font-mono text-xs font-semibold text-slate-400">
                  Next Up
                </div>
                <Link
                  href={`/learn/${mod.slug}/${nextLesson.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-[#16324a] bg-[#071726] px-4 py-3 transition-colors hover:border-[#00ADD8]/50"
                >
                  <span className="text-sm font-medium text-slate-200 group-hover:text-white">
                    {nextLesson.title}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-[#00ADD8]" />
                </Link>
              </div>
            )}
          </div>

          {/* Pinned Footer Bar */}
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[#16324a] bg-[#071726] px-4 py-3">
            {prevLesson ? (
              <Link
                href={`/learn/${mod.slug}/${prevLesson.slug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#16324a] bg-[#091928] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-[#16324a]/50 px-3 py-1.5 text-xs text-slate-600">
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </span>
            )}

            {/* Clickable Progress Dots */}
            <div
              className="flex max-w-[50%] flex-wrap items-center justify-center gap-1.5"
              aria-label="Lesson progress"
            >
              {mod.lessons.map((l, idx) => {
                const isCurrent = l.id === lesson.id;
                const done = isCompleted(l.id);
                return (
                  <Link
                    key={l.id}
                    href={`/learn/${mod.slug}/${l.slug}`}
                    title={`${idx + 1}. ${l.title}`}
                    className={`h-2.5 w-2.5 rounded-full transition-all ${
                      isCurrent
                        ? "scale-125 bg-[#00ADD8] ring-2 ring-[#00ADD8]/30"
                        : done
                        ? "bg-emerald-400 hover:scale-110"
                        : "border border-[#1e4263] bg-[#091928] hover:border-[#38bdf8]"
                    }`}
                  />
                );
              })}
            </div>

            {nextLesson ? (
              <Link
                href={`/learn/${mod.slug}/${nextLesson.slug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#16324a] bg-[#091928] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border border-[#00ADD8]/40 bg-[#00ADD8]/10 px-3 py-1.5 text-xs font-medium text-[#38bdf8] transition-colors hover:bg-[#00ADD8]/20"
              >
                <span>Roadmap</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </footer>
        </section>

        {/* DRAG HANDLE (Desktop only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={() => {
            draggingRef.current = true;
            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
          }}
          className="hidden w-3 shrink-0 cursor-col-resize items-center justify-center lg:flex"
        >
          <div className="h-12 w-1 rounded-full bg-[#16324a] transition-colors hover:bg-[#00ADD8]" />
        </div>

        {/* RIGHT PANE: Stacked Code Editor + Console */}
        <section
          className={`flex min-h-0 flex-1 flex-col gap-3 ${
            mobilePane === "CODE" ? "flex" : "hidden lg:flex"
          }`}
        >
          {/* Top Card: Monaco Code Editor */}
          <div className="flex min-h-0 flex-[3] flex-col overflow-hidden rounded-xl border border-[#16324a] bg-[#071726]">
            {/* Editor Toolbar */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#16324a] bg-[#091928] px-4 py-2">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                <span className="h-2 w-2 rounded-full bg-[#00ADD8]" />
                <span>main.go</span>
                {vimMode && (
                  <span className="rounded bg-[#00ADD8]/15 px-1.5 py-0.5 text-[10px] text-[#38bdf8]">
                    VIM
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setVimMode((v) => !v)}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] transition-colors ${
                    vimMode
                      ? "border-[#00ADD8] bg-[#00ADD8]/15 text-[#38bdf8]"
                      : "border-[#16324a] bg-[#071726] text-slate-400 hover:text-slate-200"
                  }`}
                  title="Toggle Vim keybindings indicator"
                >
                  Vim
                </button>
                <button
                  type="button"
                  onClick={handleToggleSolution}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    showingSolution
                      ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                      : "border-[#16324a] bg-[#071726] text-slate-300 hover:border-[#00ADD8]/50 hover:text-white"
                  }`}
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>{showingSolution ? "Starter" : "Solution"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleFormat}
                  disabled={isFormatting}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#16324a] bg-[#071726] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white disabled:opacity-50"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Format</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#16324a] bg-[#071726] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-[#00ADD8]/50 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Monaco Editor Instance */}
            <div className="min-h-0 flex-1">
              <MonacoEditor
                height="100%"
                language="go"
                value={code}
                onChange={(val) => setCode(val ?? "")}
                theme="levelupgo-navy"
                beforeMount={(monaco) => {
                  monaco.editor.defineTheme("levelupgo-navy", {
                    base: "vs-dark",
                    inherit: true,
                    rules: [
                      { token: "keyword", foreground: "38bdf8", fontStyle: "bold" },
                      { token: "type", foreground: "00ADD8" },
                      { token: "string", foreground: "a5f3fc" },
                      { token: "number", foreground: "fbbf24" },
                      { token: "comment", foreground: "64748b", fontStyle: "italic" },
                    ],
                    colors: {
                      "editor.background": "#071726",
                      "editorGutter.background": "#071726",
                      "editorLineNumber.foreground": "#334e68",
                      "editorLineNumber.activeForeground": "#38bdf8",
                      "editor.lineHighlightBackground": "#0c2033",
                      "editorCursor.foreground": "#00ADD8",
                      "editor.selectionBackground": "#16324a",
                    },
                  });
                }}
                options={{
                  fontFamily: "var(--font-mono), JetBrains Mono, monospace",
                  fontSize: 13.5,
                  lineHeight: 22,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 14, bottom: 14 },
                  automaticLayout: true,
                  tabSize: 4,
                  insertSpaces: false,
                  renderLineHighlight: "line",
                  cursorBlinking: "smooth",
                }}
              />
            </div>
          </div>

          {/* Bottom Card: Output & Tests Console */}
          <div className="flex min-h-[210px] flex-[2] flex-col overflow-hidden rounded-xl border border-[#16324a] bg-[#091928]">
            {/* Console Header Bar */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#16324a] px-4">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => setActiveTab("OUTPUT")}
                  className={`border-b-2 py-2.5 font-mono text-xs font-semibold tracking-wider transition-colors ${
                    activeTab === "OUTPUT"
                      ? "border-[#00ADD8] text-[#00ADD8]"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  OUTPUT
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("TESTS")}
                  className={`flex items-center gap-1.5 border-b-2 py-2.5 font-mono text-xs font-semibold tracking-wider transition-colors ${
                    activeTab === "TESTS"
                      ? "border-[#00ADD8] text-[#00ADD8]"
                      : "border-transparent text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <span>TESTS</span>
                  <span className="rounded bg-[#0c2033] px-1.5 py-0.5 text-[10px] text-slate-300">
                    {lesson.tests.length}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 py-1.5">
                <button
                  type="button"
                  onClick={() => void executeCode(false)}
                  disabled={isRunning}
                  title="Run code (Cmd/Ctrl + Enter)"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#16324a] bg-[#071726] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#00ADD8]/60 hover:text-white disabled:opacity-50"
                >
                  {isRunning ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00ADD8]" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-[#00ADD8]" />
                  )}
                  <span>Run</span>
                </button>
                <button
                  type="button"
                  onClick={() => void executeCode(true)}
                  disabled={isRunning}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#00ADD8] px-3.5 py-1.5 text-xs font-bold text-[#061320] transition-colors hover:bg-[#38bdf8] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit</span>
                </button>
              </div>
            </div>

            {/* Terminal Body */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#071726] p-4 font-mono text-xs leading-relaxed">
              {activeTab === "OUTPUT" ? (
                !runResult ? (
                  <div className="flex h-full flex-col justify-center text-slate-500">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Terminal className="h-3.5 w-3.5 text-[#00ADD8]" />
                      <span>$ go run main.go</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Run your code (⌘/Ctrl + Enter) to see stdout, stderr, and
                      compile diagnostics.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>$ go run main.go</span>
                      <span>
                        {runResult.elapsedMs}ms
                        {runResult.source ? ` · ${runResult.source}` : ""}
                      </span>
                    </div>
                    {runResult.compileErrors && (
                      <pre className="whitespace-pre-wrap rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-300">
                        {runResult.compileErrors}
                      </pre>
                    )}
                    {runResult.stdout && (
                      <pre className="whitespace-pre-wrap text-slate-100">
                        {runResult.stdout}
                      </pre>
                    )}
                    {runResult.stderr && (
                      <pre className="whitespace-pre-wrap text-amber-300">
                        {runResult.stderr}
                      </pre>
                    )}
                    {!runResult.compileErrors &&
                      !runResult.stdout &&
                      !runResult.stderr && (
                        <div className="text-slate-500">
                          (Program exited with no output)
                        </div>
                      )}
                  </div>
                )
              ) : (
                <div className="space-y-2.5">
                  {submitBanner === "passed" && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 font-sans text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        All checks passed! Lesson marked complete.
                      </span>
                    </div>
                  )}
                  {submitBanner === "failed" && (
                    <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-sans text-xs font-medium text-rose-300">
                      <XCircle className="h-4 w-4 shrink-0" />
                      <span>
                        Some checks failed. Review the details below and try
                        again.
                      </span>
                    </div>
                  )}

                  {lesson.tests.map((test, idx) => {
                    const evalResult = testResults?.[idx];
                    return (
                      <div
                        key={test.id}
                        className="flex items-start justify-between gap-3 rounded-lg border border-[#16324a] bg-[#091928] p-3"
                      >
                        <div className="min-w-0">
                          <div className="font-sans text-xs font-medium text-slate-200">
                            {test.description}
                          </div>
                          {evalResult && (
                            <div
                              className={`mt-1 text-[11px] ${
                                evalResult.passed
                                  ? "text-emerald-400"
                                  : "text-rose-400"
                              }`}
                            >
                              {evalResult.detail}
                            </div>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            !evalResult
                              ? "bg-[#0c2033] text-slate-400"
                              : evalResult.passed
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-rose-500/15 text-rose-400"
                          }`}
                        >
                          {!evalResult
                            ? "Pending"
                            : evalResult.passed
                            ? "Pass"
                            : "Fail"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
