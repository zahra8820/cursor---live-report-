"use client";

import { aggregateSessions } from "@/lib/metrics";
import { formatOverviewInsight } from "@/lib/insights/id";
import type { LiveSession } from "@/lib/types";

interface OverviewSectionProps {
  sessions: LiveSession[];
}

export function OverviewSection({ sessions }: OverviewSectionProps) {
  if (sessions.length === 0) {
    return (
      <section className="mb-8">
        <h2 className="section-title">Overview</h2>
        <p className="text-slate-500">Upload file live streaming untuk melihat ringkasan.</p>
      </section>
    );
  }

  const agg = aggregateSessions(sessions);
  const insight = formatOverviewInsight(
    agg.totalGmv,
    agg.totalOrders,
    agg.avgCtr,
    agg.avgTtr,
    agg.avgCoRate
  );

  const cards = [
    {
      label: "GMV",
      value: `Rp ${agg.totalGmv.toLocaleString("id-ID")}`,
      accent: "border-l-4 border-l-blue-600",
    },
    {
      label: "Items Sold",
      value: agg.totalItemsSold.toLocaleString(),
      accent: "border-l-4 border-l-emerald-600",
    },
    {
      label: "CTR",
      value: `${(agg.avgCtr * 100).toFixed(2)}%`,
      accent: "border-l-4 border-l-violet-600",
    },
    {
      label: "TTR",
      value: `${(agg.avgTtr * 100).toFixed(2)}%`,
      accent: "border-l-4 border-l-amber-600",
    },
  ];

  return (
    <section className="mb-10">
      <h2 className="section-title">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`rounded-xl card-elevated p-5 flex flex-col justify-between min-h-[120px] ${c.accent}`}
          >
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{c.label}</span>
            <span className="text-xl font-bold text-slate-900 mt-1">{c.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 p-5 rounded-xl card-elevated bg-slate-50/50">
        <h3 className="text-sm font-semibold text-slate-700 mb-2">Interpretasi</h3>
        <p className="text-slate-600 leading-relaxed">{insight}</p>
      </div>
    </section>
  );
}
