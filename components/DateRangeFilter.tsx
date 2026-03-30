"use client";

import { useEffect } from "react";
import type { LiveSession } from "@/lib/types";

export interface DateRange {
  from: Date;
  to: Date;
}

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function toInputDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseInputDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

interface DateRangeFilterProps {
  sessions: LiveSession[];
  range: DateRange;
  onRangeChange: (range: DateRange) => void;
  comparisonPeriod?: { label: string; from: Date; to: Date } | null;
  onComparisonSelect?: (period: { label: string; from: Date; to: Date } | null) => void;
}

export function DateRangeFilter({
  sessions,
  range,
  onRangeChange,
  comparisonPeriod,
  onComparisonSelect,
}: DateRangeFilterProps) {
  const minDate = sessions.length > 0
    ? new Date(Math.min(...sessions.map((s) => s.date.getTime())))
    : new Date();
  const maxDate = sessions.length > 0
    ? new Date(Math.max(...sessions.map((s) => s.date.getTime())))
    : new Date();

  useEffect(() => {
    if (sessions.length > 0 && range.from.getTime() === 0 && range.to.getTime() === 0) {
      const to = new Date(maxDate);
      to.setHours(23, 59, 59, 999);
      onRangeChange({ from: minDate, to });
    }
  }, [sessions.length, minDate.getTime(), maxDate.getTime()]);

  const setPreset = (preset: "7d" | "month" | "lastMonth" | "all") => {
    const now = new Date(maxDate);
    now.setHours(23, 59, 59, 999);
    if (preset === "all") {
      const to = new Date(maxDate);
      to.setHours(23, 59, 59, 999);
      onRangeChange({ from: minDate, to });
      onComparisonSelect?.(null);
      return;
    }
    const from = new Date(now);
    if (preset === "7d") {
      from.setDate(from.getDate() - 6);
      from.setHours(0, 0, 0, 0);
    } else if (preset === "month") {
      from.setDate(1);
      from.setHours(0, 0, 0, 0);
    } else {
      from.setMonth(from.getMonth() - 1);
      from.setDate(1);
      from.setHours(0, 0, 0, 0);
      const to = new Date(from);
      to.setMonth(to.getMonth() + 1);
      to.setDate(0);
      to.setHours(23, 59, 59, 999);
      onRangeChange({ from, to });
      onComparisonSelect?.(null);
      return;
    }
    const to = new Date(now);
    to.setHours(23, 59, 59, 999);
    onRangeChange({ from, to });
    onComparisonSelect?.(null);
  };

  const months = new Map<string, { from: Date; to: Date }>();
  for (const s of sessions) {
    const d = s.date;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!months.has(key)) {
      const from = new Date(d.getFullYear(), d.getMonth(), 1);
      const to = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      months.set(key, { from, to });
    }
  }
  const monthList = [...months.entries()].sort((a, b) => b[0].localeCompare(a[0]));

  if (sessions.length === 0) return null;

  const fmtSlash = (d: Date) =>
    `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
  const rangeSummary =
    range.from.getTime() > 0 && range.to.getTime() > 0
      ? `${fmtSlash(range.from)} – ${fmtSlash(range.to)}`
      : "";

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-sm mb-6">
      <div className="flex items-center gap-2 text-sm text-slate-600 shrink-0">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-hidden>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Rentang tanggal</p>
          <p className="font-medium text-slate-800">{rangeSummary || "Pilih preset"}</p>
        </div>
      </div>
      <div className="h-8 w-px bg-slate-200 hidden sm:block" />
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Preset</span>
        <button
          type="button"
          onClick={() => setPreset("7d")}
          className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
        >
          7 hari
        </button>
        <button
          type="button"
          onClick={() => setPreset("month")}
          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
        >
          Bulan ini
        </button>
        <button
          type="button"
          onClick={() => setPreset("lastMonth")}
          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
        >
          Bulan lalu
        </button>
        <button
          type="button"
          onClick={() => setPreset("all")}
          className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
        >
          Semua
        </button>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Dari</span>
          <input
            type="date"
            value={toInputDate(range.from)}
            min={toInputDate(minDate)}
            max={toInputDate(maxDate)}
            onChange={(e) =>
              onRangeChange({
                ...range,
                from: parseInputDate(e.target.value),
              })
            }
            className="px-2 py-1.5 rounded border border-slate-300 text-sm"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Sampai</span>
          <input
            type="date"
            value={toInputDate(range.to)}
            min={toInputDate(minDate)}
            max={toInputDate(maxDate)}
            onChange={(e) => {
              const d = parseInputDate(e.target.value);
              d.setHours(23, 59, 59, 999);
              onRangeChange({ ...range, to: d });
            }}
            className="px-2 py-1.5 rounded border border-slate-300 text-sm"
          />
        </label>
      </div>
      {monthList.length >= 2 && onComparisonSelect && (
        <div className="flex items-center gap-2 flex-wrap border-l border-slate-300 pl-4">
          <span className="text-sm font-semibold text-slate-700">Bandingkan:</span>
          <select
            value={comparisonPeriod?.label ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              if (!v) {
                onComparisonSelect(null);
                return;
              }
              const period = months.get(v);
              if (period)
                onComparisonSelect({
                  label: `${MONTH_NAMES[period.from.getMonth()]} ${period.from.getFullYear()}`,
                  from: period.from,
                  to: period.to,
                });
            }}
            className="px-3 py-1.5 rounded border border-slate-300 text-sm bg-white"
          >
            <option value="">-- Pilih periode --</option>
            {monthList.map(([key, { from, to }]) => {
              const label = `${MONTH_NAMES[from.getMonth()]} ${from.getFullYear()}`;
              return (
                <option key={key} value={key}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>
      )}
    </div>
  );
}
