"use client";

import React, { useMemo, useRef, useState } from "react";
import { useProgress } from "@/context/ProgressContext";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WEEKDAY_NAMES = [
  "Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday",
];
const DAY_LABELS: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };

// XP per lesson completion
const XP_PER_LESSON = 15;
const DAILY_XP_GOAL = 15;

// How many weeks of history the grid shows
const WEEKS = 26;
const TOOLTIP_MAX_WIDTH = 320;

function getIntensity(xp: number): 0 | 1 | 2 | 3 | 4 {
  // xp is always a multiple of XP_PER_LESSON, so each step below is roughly
  // one, two, three or four-plus lessons finished that day.
  if (xp <= 0) return 0;
  if (xp <= 15) return 1;
  if (xp <= 30) return 2;
  if (xp <= 45) return 3;
  return 4;
}

const INTENSITY_COLORS: Record<number, string> = {
  0: "#0e2f4b",
  1: "#0a4f6e",
  2: "#00789c",
  3: "#00add8",
  4: "#8fe3f5",
};

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDay(d: Date): string {
  return `${WEEKDAY_NAMES[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function describeDay(xp: number): string {
  if (xp <= 0) return "No completions";
  const count = Math.max(1, Math.round(xp / XP_PER_LESSON));
  return `${count} completion${count === 1 ? "" : "s"}`;
}

type HeatCell = {
  date: Date;
  key: string;
  xp: number;
  intensity: 0 | 1 | 2 | 3 | 4;
  isToday: boolean;
  isFuture: boolean;
};

type Hover = {
  cell: HeatCell;
  tipX: number;
  tipY: number;
  tipWidth: number;
  arrowX: number;
};

export function ActivityHeatmap() {
  const { completedIds, completionDates } = useProgress();
  const gridRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<Hover | null>(null);

  // XP earned per calendar day, taken from the real completion dates that
  // ProgressContext records when a lesson is finished.
  // Lessons completed before dates were recorded have no day to sit on, so
  // they stay out of the grid (they still count in "Completions").
  const activityMap = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    completedIds.forEach((id) => {
      const day = completionDates[id];
      if (!day) return;
      map[day] = (map[day] ?? 0) + XP_PER_LESSON;
    });
    return map;
  }, [completedIds, completionDates]);

  // Build WEEKS of grid ending today, plus a month label on the week each
  // month starts in.
  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = toDateKey(today);

    // Start on the Sunday of the week (WEEKS - 1) weeks ago
    const start = new Date(today);
    start.setDate(start.getDate() - (WEEKS - 1) * 7 - today.getDay());

    const weeksArr: HeatCell[][] = [];
    const labels: { label: string; col: number }[] = [];
    let seenMonth = -1;

    for (let w = 0; w < WEEKS; w++) {
      const week: HeatCell[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const key = toDateKey(date);
        const xp = activityMap[key] ?? 0;
        week.push({
          date,
          key,
          xp,
          intensity: getIntensity(xp),
          isToday: key === todayKey,
          isFuture: date.getTime() > today.getTime(),
        });
      }

      // Label the week the month actually starts in (the week holding the
      // 1st), otherwise a month that begins mid-week never gets a label.
      // The first column falls back to the month of its own first day.
      const monthStart = week.find((c) => c.date.getDate() === 1);
      const weekMonth = monthStart
        ? monthStart.date.getMonth()
        : week[0].date.getMonth();
      if (weekMonth !== seenMonth) {
        seenMonth = weekMonth;
        labels.push({ label: MONTHS[weekMonth], col: w });
      }
      weeksArr.push(week);
    }
    return { weeks: weeksArr, monthLabels: labels };
  }, [activityMap]);

  // Stats
  const todayKey = toDateKey(new Date());
  const todayXP = activityMap[todayKey] ?? 0;
  const totalCompletions = completedIds.size;

  const { currentStreak, bestStreak } = useMemo(() => {
    const DAY = 24 * 60 * 60 * 1000;
    // Date keys are YYYY-MM-DD, so string order is date order. Parse them as
    // UTC midnight so daylight saving cannot make a day 23 or 25 hours long.
    const toUtcDay = (key: string) => {
      const [y, m, d] = key.split("-").map(Number);
      return Date.UTC(y, m - 1, d);
    };

    const activeDays = Object.keys(activityMap)
      .filter((key) => activityMap[key] > 0)
      .sort();

    // Longest run of consecutive active days, all time.
    let best = 0;
    let run = 0;
    let previous: number | null = null;
    for (const key of activeDays) {
      const day = toUtcDay(key);
      run = previous !== null && day - previous === DAY ? run + 1 : 1;
      if (run > best) best = run;
      previous = day;
    }

    // The current streak counts back from today. An empty today does not
    // break it, so a streak that runs up to yesterday still shows.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let current = 0;
    const start = (activityMap[toDateKey(today)] ?? 0) > 0 ? 0 : 1;
    for (let i = start; i <= 3650; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      if ((activityMap[toDateKey(d)] ?? 0) === 0) break;
      current++;
    }

    return { currentStreak: current, bestStreak: best };
  }, [activityMap]);

  const showTooltip = (cell: HeatCell, el: HTMLElement) => {
    const wrap = gridRef.current;
    if (!wrap) return;
    const wrapRect = wrap.getBoundingClientRect();
    const cellRect = el.getBoundingClientRect();

    const tipWidth = Math.min(TOOLTIP_MAX_WIDTH, wrapRect.width);
    const half = tipWidth / 2;
    const rawX = cellRect.left + cellRect.width / 2 - wrapRect.left;
    const tipX = Math.min(Math.max(rawX, half), Math.max(half, wrapRect.width - half));

    setHover({
      cell,
      tipX,
      tipY: cellRect.top - wrapRect.top,
      tipWidth,
      arrowX: Math.min(Math.max(rawX - (tipX - half), 16), tipWidth - 16),
    });
  };

  return (
    <div className="relative rounded-2xl border border-[#112d44] bg-[#061f35] p-4 sm:p-5">
      {/* Header */}
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Your activity</h2>
        <span className="text-xs text-slate-400">Last 6 months</span>
      </div>

      {/* Stat cards */}
      <div className="mb-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: "Current streak", value: `${currentStreak} days` },
          { label: "Best streak",    value: `${bestStreak} days` },
          { label: "Completions",    value: String(totalCompletions) },
          { label: "Today",          value: `${todayXP} / ${DAILY_XP_GOAL} XP` },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-[#0e283e] bg-[#041c30] px-4 py-[18px]"
          >
            <div className="text-xs leading-5 text-slate-400">{label}</div>
            <div className="mt-1 text-xl font-bold leading-7 text-white">{value}</div>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="relative" ref={gridRef}>
        <div className="overflow-x-auto pb-1">
          <div
            className="grid min-w-[540px] gap-1"
            style={{ gridTemplateColumns: `auto repeat(${WEEKS}, minmax(0, 1fr))` }}
          >
            {/* Month labels */}
            {monthLabels.map(({ label, col }) => (
              <div
                key={`${label}-${col}`}
                className="text-[11px] leading-4 text-slate-400"
                style={{
                  gridColumnStart: col + 2,
                  gridRowStart: 1,
                  minWidth: 0,
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </div>
            ))}

            {/* Day-of-week labels (0 = Sunday) */}
            {Object.entries(DAY_LABELS).map(([d, label]) => (
              <div
                key={d}
                className="self-center pr-1.5 text-right text-[11px] leading-4 text-slate-500"
                style={{ gridColumnStart: 1, gridRowStart: Number(d) + 2 }}
              >
                {label}
              </div>
            ))}

            {/* Day cells */}
            {weeks.map((week, wi) =>
              week.map((cell, di) => {
                const isHovered = hover?.cell.key === cell.key;
                return (
                  <div
                    key={cell.key}
                    role="img"
                    aria-label={`${formatDay(cell.date)}: ${describeDay(cell.xp)}`}
                    className="aspect-square w-full rounded-[6px]"
                    style={{
                      gridColumnStart: wi + 2,
                      gridRowStart: di + 2,
                      backgroundColor: INTENSITY_COLORS[cell.intensity],
                      boxShadow: cell.isToday ? "inset 0 0 0 1px #8fe3f5" : undefined,
                      outline: isHovered ? "1px solid #e2e8f0" : undefined,
                      outlineOffset: isHovered ? 1 : 0,
                      cursor: cell.isFuture ? "default" : "pointer",
                    }}
                    onMouseEnter={
                      cell.isFuture
                        ? undefined
                        : (e) => showTooltip(cell, e.currentTarget)
                    }
                    onMouseLeave={cell.isFuture ? undefined : () => setHover(null)}
                  />
                );
              })
            )}
          </div>
        </div>

        {hover && (
          <div
            className="pointer-events-none absolute z-20 rounded-xl border border-[#1d3b53] bg-[#0b2942] px-4 py-3 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.9)]"
            style={{
              left: hover.tipX,
              top: hover.tipY,
              width: hover.tipWidth,
              transform: "translate(-50%, calc(-100% - 10px))",
            }}
          >
            <div className="text-sm font-semibold text-white">
              {formatDay(hover.cell.date)}
            </div>
            <div className="mt-0.5 text-[13px] text-slate-400">
              {describeDay(hover.cell.xp)}
            </div>
            <span
              className="absolute h-2.5 w-2.5 rounded-[2px] border-b border-r border-[#1d3b53] bg-[#0b2942]"
              style={{
                left: hover.arrowX,
                bottom: -5,
                transform: "translateX(-50%) rotate(45deg)",
              }}
            />
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3.5 flex items-center justify-end gap-1.5">
        <span className="text-[11px] text-slate-400">Less</span>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-3 w-3 rounded-[3px]"
            style={{ backgroundColor: INTENSITY_COLORS[i] }}
          />
        ))}
        <span className="text-[11px] text-slate-400">More</span>
      </div>
    </div>
  );
}
