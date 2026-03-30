"use client";

import {
  aggregateSessions,
  getTopSessions,
  getBottomSessions,
  getHighPotentialSessions,
} from "@/lib/metrics";
import { generateRecommendations } from "@/lib/insights/id";
import type { LiveSession } from "@/lib/types";

const BENCHMARK_CTR = 21.94;
const BENCHMARK_TTR = 3.86;
const BENCHMARK_CO = 3.63;

interface AnalysisImprovementSectionProps {
  sessions: LiveSession[];
}

export function AnalysisImprovementSection({ sessions }: AnalysisImprovementSectionProps) {
  if (sessions.length === 0) return null;

  const agg = aggregateSessions(sessions);
  const recs = generateRecommendations(
    agg.avgTtr,
    agg.avgCtr,
    agg.avgCoRate,
    agg.avgAov
  );
  const top3 = getTopSessions(sessions, "gmv", 3);
  const bottom3 = getBottomSessions(sessions, "gmv", 3);
  const highPot = getHighPotentialSessions(sessions, 3);

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (agg.avgCtr * 100 >= BENCHMARK_CTR) strengths.push(`CTR ${(agg.avgCtr * 100).toFixed(2)}% memenuhi benchmark`);
  else weaknesses.push(`CTR ${(agg.avgCtr * 100).toFixed(2)}% di bawah benchmark (${BENCHMARK_CTR}%)`);

  if (agg.avgTtr * 100 >= BENCHMARK_TTR) strengths.push(`TTR ${(agg.avgTtr * 100).toFixed(2)}% memenuhi benchmark`);
  else weaknesses.push(`TTR ${(agg.avgTtr * 100).toFixed(2)}% di bawah benchmark (${BENCHMARK_TTR}%)`);

  if (agg.avgCoRate * 100 >= BENCHMARK_CO) strengths.push(`CO Rate ${(agg.avgCoRate * 100).toFixed(2)}% solid`);
  else weaknesses.push(`CO Rate ${(agg.avgCoRate * 100).toFixed(2)}% perlu ditingkatkan`);

  if (top3.length > 0)
    strengths.push(
      `Top performa: ${top3
        .map((s) => `${s.date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })} (Rp ${(s.gmv / 1e6).toFixed(1)}M)`)
        .join(", ")}`
    );

  if (bottom3.length > 0)
    weaknesses.push(
      `Sesi low: ${bottom3
        .map((s) => `${s.date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}`)
        .join(", ")} — evaluasi durasi & timing`
    );

  if (highPot.length > 0)
    weaknesses.push(
      `High potential belum tergarap: ${highPot.length} sesi dengan viewer tinggi tapi konversi rendah`
    );

  if (strengths.length === 0) strengths.push("Data tersedia untuk analisis lanjut.");
  if (weaknesses.length === 0) weaknesses.push("Performa overall mendekati benchmark.");

  const actions = recs
    .filter((r) => r.metric !== "Performa")
    .map((r) => ({ metric: r.metric, action: r.strategy }));

  return (
    <section className="mb-10">
      <h2 className="section-title">Analisa Data & Improvement</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="rounded-xl card-elevated p-6 bg-emerald-50/50 border-l-4 border-l-emerald-600">
          <h3 className="font-semibold text-emerald-800 mb-3">Yang Bagus</h3>
          <ul className="space-y-2 text-slate-700">
            {strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-600 mt-0.5">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl card-elevated p-6 bg-amber-50/50 border-l-4 border-l-amber-600">
          <h3 className="font-semibold text-amber-800 mb-3">Yang Perlu Ditingkatkan</h3>
          <ul className="space-y-2 text-slate-700">
            {weaknesses.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-600 mt-0.5">!</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl card-elevated p-6 bg-slate-50">
        <h3 className="font-semibold text-slate-800 mb-4">Action yang Harus Dilihat</h3>
        <div className="space-y-4">
          {actions.length > 0 ? (
            actions.map((a, i) => (
              <div key={i} className="border-l-4 border-l-blue-600 pl-4 py-2">
                <p className="font-medium text-slate-800">{a.metric}</p>
                <p className="text-slate-600 text-sm mt-1">{a.action}</p>
              </div>
            ))
          ) : (
            <p className="text-slate-600">
              Pertahankan performa saat ini. Monitoring berkala untuk early detection penurunan.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
