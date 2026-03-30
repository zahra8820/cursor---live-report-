"use client";

import { useState } from "react";
import {
  filterByDateRange,
  aggregateByPeriod,
} from "@/lib/metrics";
import { ChartCard } from "./ChartCard";
import type { LiveSession } from "@/lib/types";

type PeriodFilter = "day" | "week" | "month" | "custom";
const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: "day", label: "Per hari" },
  { value: "week", label: "Per minggu" },
  { value: "month", label: "Per bulan" },
];

interface SummarySectionProps {
  sessions: LiveSession[];
}

export function SummarySection({ sessions }: SummarySectionProps) {
  const [period, setPeriod] = useState<PeriodFilter>("day");

  if (sessions.length === 0) return null;

  const filtered =
    period === "custom"
      ? sessions
      : filterByDateRange(
          sessions,
          new Date(Math.min(...sessions.map((s) => s.date.getTime()))),
          new Date(Math.max(...sessions.map((s) => s.date.getTime())))
        );

  const aggregated =
    period !== "custom"
      ? aggregateByPeriod(filtered, period as "day" | "week" | "month")
      : [];

  const chartData = aggregated.map((a) => ({
    name: a.label,
    value: a.gmv,
  }));

  const last7 =
    aggregated.length >= 2
      ? aggregated.slice(-2).map((a) => ({
          label: a.label,
          gmv: a.gmv,
          orders: a.orders,
        }))
      : [];

  const insight =
    period === "week" && last7.length === 2
      ? `Perbandingan 2 minggu terakhir: GMV ${last7[1]!.gmv > last7[0]!.gmv ? "naik" : "turun"} ${Math.abs(((last7[1]!.gmv - last7[0]!.gmv) / (last7[0]!.gmv || 1)) * 100).toFixed(1)}%.`
      : period === "month" && aggregated.length >= 2
        ? `Perbandingan bulanan: ${aggregated[aggregated.length - 1]!.gmv > (aggregated[aggregated.length - 2]?.gmv ?? 0) ? "trend naik" : "perlu evaluasi strategi"} dalam periode ini.`
        : "Breakdown data berdasarkan periode terpilih.";

  return (
    <section className="mb-10">
      <h2 className="section-title">Summary & Insight Analysis</h2>
      <div className="flex flex-wrap gap-2 mb-5">
        {PERIOD_OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => setPeriod(o.value)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              period === o.value
                ? "bg-slate-900 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="mb-6">
        <ChartCard
          title="GMV per Periode"
          data={chartData}
          type="line"
          formatValue={(v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(0)}K`)}
        />
      </div>
      <div className="overflow-x-auto mb-6 rounded-xl card-elevated overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Periode</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">GMV</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Orders</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Followers</th>
            </tr>
          </thead>
          <tbody>
            {aggregated.map((a, i) => (
              <tr key={i} className="border-t border-slate-200 hover:bg-slate-50/80">
                <td className="px-4 py-3 font-medium">{a.label}</td>
                <td className="px-4 py-3 text-right">Rp {a.gmv.toLocaleString("id-ID")}</td>
                <td className="px-4 py-3 text-right">{a.orders}</td>
                <td className="px-4 py-3 text-right">{a.followers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-5 rounded-xl card-elevated bg-blue-50/30">
        <h3 className="text-sm font-semibold text-slate-800 mb-2">Insight</h3>
        <p className="text-slate-600 leading-relaxed">{insight}</p>
      </div>
    </section>
  );
}
