"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { Module } from "@/types/curriculum";

const STORAGE_KEY = "levelupgo_progress_v1";

interface ProgressState {
  completedIds: string[];
  completionDates: Record<string, string>; // lessonId -> ISO date string (YYYY-MM-DD)
  lastLessonByModule: Record<string, string>;
}

interface ProgressContextValue {
  completedIds: Set<string>;
  completionDates: Record<string, string>;
  isCompleted: (lessonId: string) => boolean;
  markComplete: (lessonId: string) => void;
  setLastLesson: (moduleSlug: string, lessonSlug: string) => void;
  getLastLesson: (moduleSlug: string) => string | undefined;
  getModuleStats: (mod: Module) => {
    done: number;
    total: number;
    percent: number;
  };
  getLevelStats: (modules: Module[]) => {
    done: number;
    total: number;
    percent: number;
  };
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>({
    completedIds: [],
    completionDates: {},
    lastLessonByModule: {},
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        setState({
          completedIds: Array.isArray(parsed.completedIds)
            ? parsed.completedIds
            : [],
          completionDates:
            parsed.completionDates &&
            typeof parsed.completionDates === "object"
              ? parsed.completionDates
              : {},
          lastLessonByModule:
            parsed.lastLessonByModule &&
            typeof parsed.lastLessonByModule === "object"
              ? parsed.lastLessonByModule
              : {},
        });
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const completedSet = React.useMemo(
    () => new Set(state.completedIds),
    [state.completedIds]
  );

  const isCompleted = useCallback(
    (lessonId: string) => completedSet.has(lessonId),
    [completedSet]
  );

  const markComplete = useCallback((lessonId: string) => {
    setState((prev) => {
      if (prev.completedIds.includes(lessonId)) return prev;
      const today = new Date();
      const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      return {
        ...prev,
        completedIds: [...prev.completedIds, lessonId],
        completionDates: { ...prev.completionDates, [lessonId]: dateKey },
      };
    });
  }, []);

  const setLastLesson = useCallback(
    (moduleSlug: string, lessonSlug: string) => {
      setState((prev) => {
        if (prev.lastLessonByModule[moduleSlug] === lessonSlug) return prev;
        return {
          ...prev,
          lastLessonByModule: {
            ...prev.lastLessonByModule,
            [moduleSlug]: lessonSlug,
          },
        };
      });
    },
    []
  );

  const getLastLesson = useCallback(
    (moduleSlug: string) => state.lastLessonByModule[moduleSlug],
    [state.lastLessonByModule]
  );

  const getModuleStats = useCallback(
    (mod: Module) => {
      const total = mod.lessons.length || mod.plannedLessonCount;
      const done = mod.lessons.filter((l) => completedSet.has(l.id)).length;
      const percent = total > 0 ? Math.round((done / total) * 100) : 0;
      return { done, total, percent };
    },
    [completedSet]
  );

  const getLevelStats = useCallback(
    (modules: Module[]) => {
      let done = 0;
      let total = 0;
      for (const m of modules) {
        total += m.lessons.length || m.plannedLessonCount;
        done += m.lessons.filter((l) => completedSet.has(l.id)).length;
      }
      const percent = total > 0 ? Math.round((done / total) * 100) : 0;
      return { done, total, percent };
    },
    [completedSet]
  );

  const resetProgress = useCallback(() => {
    setState({ completedIds: [], completionDates: {}, lastLessonByModule: {} });
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        completedIds: completedSet,
        completionDates: state.completionDates,
        isCompleted,
        markComplete,
        setLastLesson,
        getLastLesson,
        getModuleStats,
        getLevelStats,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return ctx;
}
