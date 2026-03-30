"use client";

import { ChartCard } from "./ChartCard";
import type { LiveSession } from "@/lib/types";

interface EngagementSectionProps {
  sessions: LiveSession[];
}

export function EngagementSection({ sessions }: EngagementSectionProps) {
  if (sessions.length === 0) return null;

  const engagementRate = (s: LiveSession) =>
    s.totalViewers > 0
      ? ((s.share + s.newFollowers + s.commentRate) / s.totalViewers) * 100
      : 0;

  const metrics = [
    { key: "Total Viewers", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.totalViewers })) },
    { key: "Watch PV", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.watchPv })) },
    { key: "New Followers", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.newFollowers })) },
    { key: "Share", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.share })) },
    { key: "Comment Rate", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.commentRate })) },
    { key: "TTR (%)", data: sessions.map((s, i) => ({ name: String(i + 1), value: s.ttr * 100 })) },
    { key: "Engagement Rate (%)", data: sessions.map((s, i) => ({ name: String(i + 1), value: engagementRate(s) })) },
  ];

  return (
    <section className="mb-10">
      <h2 className="section-title">Engagement Performance</h2>
      <div className="overflow-x-auto mb-6 rounded-xl card-elevated overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Tanggal</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Views</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Watch PV</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">New Followers</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Share</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">TTR</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-700">Eng. Rate</th>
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
                <td className="px-4 py-3 text-right">{s.totalViewers.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{s.watchPv.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{s.newFollowers}</td>
                <td className="px-4 py-3 text-right">{s.share}</td>
                <td className="px-4 py-3 text-right">{(s.ttr * 100).toFixed(2)}%</td>
                <td className="px-4 py-3 text-right">{engagementRate(s).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {metrics.map((m) => (
          <ChartCard key={m.key} title={m.key} data={m.data} />
        ))}
      </div>
    </section>
  );
}
