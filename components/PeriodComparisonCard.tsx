"use client";

import { aggregateSessions, filterByDateRange } from "@/lib/metrics";
import type { LiveSession } from "@/lib/types";

interface PeriodComparisonCardProps {
  currentSessions: LiveSession[];
  compareSessions: LiveSession[];
  currentLabel: string;
  compareLabel: string;
}

function fmt(num: number) {
  return num >= 1e6 ? `${(num / 1e6).toFixed(1)}M` : num >= 1e3 ? `${(num / 1e3).toFixed(1)}K` : String(num);
}

export function PeriodComparisonCard({
  currentSessions,
  compareSessions,
  currentLabel,
  compareLabel,
}: PeriodComparisonCardProps) {
  if (currentSessions.length === 0 && compareSessions.length === 0) return null;

  const curr = aggregateSessions(currentSessions);
  const prev = aggregateSessions(compareSessions);

  const gmvChange = prev.totalGmv > 0 ? ((curr.totalGmv - prev.totalGmv) / prev.totalGmv) * 100 : 0;
  const ordersChange = prev.totalOrders > 0 ? ((curr.totalOrders - prev.totalOrders) / prev.totalOrders) * 100 : 0;
  const followersChange = prev.totalNewFollowers > 0
    ? ((curr.totalNewFollowers - prev.totalNewFollowers) / prev.totalNewFollowers) * 100
    : 0;

  const rows = [
    { label: "GMV", curr: curr.totalGmv, prev: prev.totalGmv, change: gmvChange },
    { label: "Orders", curr: curr.totalOrders, prev: prev.totalOrders, change: ordersChange },
    { label: "Followers", curr: curr.totalNewFollowers, prev: prev.totalNewFollowers, change: followersChange },
  ];

  return (
    <div className="rounded-xl card-elevated p-6 mb-6 bg-blue-50/50 border border-blue-200">
      <h3 className="font-semibold text-slate-800 mb-4">
        Recap: {currentLabel} vs {compareLabel}
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-300">
              <th className="py-2 text-left font-semibold text-slate-700">Metric</th>
              <th className="py-2 text-right font-semibold text-slate-700">{currentLabel}</th>
              <th className="py-2 text-right font-semibold text-slate-700">{compareLabel}</th>
              <th className="py-2 text-right font-semibold text-slate-700">Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-slate-200">
                <td className="py-2 font-medium">{r.label}</td>
                <td className="py-2 text-right">
                  {r.label === "GMV" ? `Rp ${r.curr.toLocaleString("id-ID")}` : fmt(r.curr)}
                </td>
                <td className="py-2 text-right">
                  {r.label === "GMV" ? `Rp ${r.prev.toLocaleString("id-ID")}` : fmt(r.prev)}
                </td>
                <td className={`py-2 text-right font-medium ${r.change >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                  {r.change >= 0 ? "+" : ""}{r.change.toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
