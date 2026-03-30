"use client";

import type { ReactNode } from "react";

export type MainTab = "live" | "product";

interface DashboardMainHeaderProps {
  activeTab: MainTab;
  onTabChange: (t: MainTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onExport?: () => void;
  showExport?: boolean;
  actions?: ReactNode;
}

export function DashboardMainHeader({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  onExport,
  showExport,
  actions,
}: DashboardMainHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-white border-b border-slate-200 shadow-sm no-print -mx-4 px-4 sm:-mx-6 sm:px-6 py-4 mb-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">LIVE analytics</h1>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {showExport && onExport && (
              <button
                type="button"
                onClick={onExport}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Export data
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => onTabChange("live")}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
              activeTab === "live"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Semua sesi LIVE
          </button>
          <button
            type="button"
            onClick={() => onTabChange("product")}
            className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
              activeTab === "product"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Product Analytics
          </button>
        </div>
        <div className="relative max-w-xl">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari brand, host, atau kata kunci…"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
      </div>
    </div>
  );
}
