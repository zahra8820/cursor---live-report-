"use client";

import { ChartCard } from "./ChartCard";
import type { LiveSession } from "@/lib/types";

interface GmvSectionProps {
  sessions: LiveSession[];
}

export function GmvSection({ sessions }: GmvSectionProps) {
  if (sessions.length === 0) return null;

  const chartData = sessions.slice(0, 15).map((s, i) => ({
    name: s.date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
    value: s.gmv,
  }));

  const metrics = [
    { key: "GMV", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.gmv })) },
    { key: "GMV/jam", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.gmvPerHour })) },
    { key: "Order", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.paidOrders })) },
    { key: "CTR (%)", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.ctr * 100 })) },
    { key: "CO (%)", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.coRate * 100 })) },
  ];

  const convRate = (s: LiveSession) =>
    s.totalViewers > 0 ? (s.paidOrders / s.totalViewers) * 100 : 0;
  const roi = (s: LiveSession) =>
    s.adsSpending > 0 ? (s.gmv / s.adsSpending) * 100 : 0;

  const allMetrics = [
    ...metrics,
    {
      key: "Conversion (%)",
      data: sessions.map((s, i) => ({ name: String(i + 1), value: convRate(s) })),
    },
    {
      key: "ROI (%)",
      data: sessions.map((s, i) => ({ name: String(i + 1), value: roi(s) })),
    },
  ];

  const formatIdr = (v: number) => `Rp ${v.toLocaleString("id-ID")}`;

  return (
    <section className="mb-10">
      <h2 className="section-title">GMV Performance</h2>
      <div className="overflow-x-auto mb-6 rounded-xl card-elevated overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Tanggal</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Duration</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">GMV</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">GMV/jam</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Order</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Item Sold</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">CTR</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">CO</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Conv</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">ROI</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s, i) => (
              <tr key={i} className="border-t border-slate-200 hover:bg-slate-50/80">
                <td className="px-4 py-3 font-medium text-slate-800">
                  {s.date.toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="px-4 py-3 text-right">{s.durationHours}h</td>
                <td className="px-4 py-3 text-right">{formatIdr(s.gmv)}</td>
                <td className="px-4 py-3 text-right">{formatIdr(s.gmvPerHour)}</td>
                <td className="px-4 py-3 text-right">{s.paidOrders}</td>
                <td className="px-4 py-3 text-right">{s.paidOrders}</td>
                <td className="px-4 py-3 text-right">{(s.ctr * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">{(s.coRate * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">{convRate(s).toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">
                  {s.adsSpending > 0 ? roi(s).toFixed(1) + "%" : "N/A"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {allMetrics.map((m) => (
          <ChartCard
            key={m.key}
            title={m.key}
            data={m.data}
            formatValue={m.key.includes("GMV") ? (v) => v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(0)}K` : String(v) : undefined}
          />
        ))}
      </div>
    </section>
  );
}
