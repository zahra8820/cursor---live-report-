"use client";

import { aggregateSessions } from "@/lib/metrics";
import {
  generateRecommendations,
  getHardSellingCaptions,
} from "@/lib/insights/id";
import type { LiveSession } from "@/lib/types";

interface RecommendationsPanelProps {
  sessions: LiveSession[];
}

export function RecommendationsPanel({ sessions }: RecommendationsPanelProps) {
  if (sessions.length === 0) return null;

  const agg = aggregateSessions(sessions);
  const recs = generateRecommendations(
    agg.avgTtr,
    agg.avgCtr,
    agg.avgCoRate,
    agg.avgAov
  );
  const captions = getHardSellingCaptions(recs);

  return (
    <section className="mb-10">
      <h2 className="section-title">Overview Recommendation</h2>
      <div className="overflow-x-auto mb-6 rounded-xl card-elevated overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Metric yang perlu di-improve</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Alasan</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-700">Cara improvement</th>
            </tr>
          </thead>
          <tbody>
            {recs.map((r, i) => (
              <tr key={i} className="border-t border-slate-200 hover:bg-slate-50/80">
                <td className="px-4 py-3 font-semibold text-slate-800">{r.metric}</td>
                <td className="px-4 py-3 text-slate-600">{r.reason}</td>
                <td className="px-4 py-3 text-slate-700">{r.strategy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p-5 rounded-xl card-elevated bg-amber-50/50">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">
          Caption untuk share ke brand
        </h3>
        <ul className="list-disc list-inside space-y-2 text-slate-700">
          {captions.map((c, i) => (
            <li key={i} className="leading-relaxed">{c}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
