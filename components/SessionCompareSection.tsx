"use client";

import {
  getTopSessions,
  getBottomSessions,
  getHighPotentialSessions,
} from "@/lib/metrics";
import type { LiveSession } from "@/lib/types";

interface SessionCompareSectionProps {
  sessions: LiveSession[];
}

function SessionBlock({
  title,
  sessions,
  insight,
  accent,
}: {
  title: string;
  sessions: LiveSession[];
  insight: string;
  accent: string;
}) {
  return (
    <div className="flex-1 min-w-0 rounded-xl card-elevated overflow-hidden">
      <div className={`px-5 py-3 border-b border-slate-200 ${accent}`}>
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      <div className="p-4">
        <p className="text-sm text-slate-600 mb-4 leading-relaxed">{insight}</p>
        <div className="space-y-3">
          {sessions.slice(0, 3).map((s, i) => (
            <div
              key={i}
              className="text-sm border border-slate-200 rounded-lg p-3 bg-slate-50/80 hover:bg-slate-100/80 transition-colors"
            >
              <span className="font-semibold text-slate-800">
                {s.date.toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="ml-2 text-slate-600">
                GMV Rp {s.gmv.toLocaleString("id-ID")} · {s.paidOrders} order ·{" "}
                {s.newFollowers} followers
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SessionCompareSection({ sessions }: SessionCompareSectionProps) {
  if (sessions.length === 0) return null;

  const top3 = getTopSessions(sessions, "gmv", 3);
  const bottom3 = getBottomSessions(sessions, "gmv", 3);
  const highPot = getHighPotentialSessions(sessions, 3);

  return (
    <section className="mb-10">
      <h2 className="section-title">Live Time Session Performance Analysis</h2>
      <div className="flex flex-col lg:flex-row gap-6">
        <SessionBlock
          title="Top Performing (Top 3)"
          sessions={top3}
          insight="Sesi dengan GMV tertinggi. Pertahankan format & timing yang sudah terbukti efektif."
          accent="bg-emerald-50"
        />
        <SessionBlock
          title="Non Top Performing (Bottom 3)"
          sessions={bottom3}
          insight="Sesi dengan GMV terendah. Cek durasi, waktu tayang, dan pilihan produk."
          accent="bg-amber-50"
        />
        <SessionBlock
          title="High Potential"
          sessions={highPot}
          insight="Viewer tinggi tapi GMV belum optimal—potensi konversi belum tergarap maksimal."
          accent="bg-blue-50"
        />
      </div>
    </section>
  );
}
