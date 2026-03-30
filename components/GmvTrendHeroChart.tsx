"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { LiveSession } from "@/lib/types";

const COLORS = ["#2563eb", "#dc2626"];

function dayKey(d: Date) {
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

export function GmvTrendHeroChart({
  sessions,
  selectedHosts,
}: {
  sessions: LiveSession[];
  selectedHosts: string[];
}) {
  if (sessions.length === 0) return null;

  const byDay = new Map<string, { total: number; byHost: Map<string, number> }>();

  for (const s of sessions) {
    const key = dayKey(s.date);
    let row = byDay.get(key);
    if (!row) {
      row = { total: 0, byHost: new Map() };
      byDay.set(key, row);
    }
    row.total += s.gmv;
    const h = s.obs?.trim() || "_";
    row.byHost.set(h, (row.byHost.get(h) ?? 0) + s.gmv);
  }

  const sortedDays = [...byDay.keys()].sort();
  const compareHosts = selectedHosts.slice(0, 2);
  const showCompare = compareHosts.length >= 1;

  const data = sortedDays.map((k) => {
    const row = byDay.get(k)!;
    const point: Record<string, string | number> = { date: k };
    if (!showCompare || compareHosts.length === 0) {
      point.Total = row.total;
    } else {
      for (const h of compareHosts) {
        point[h] = row.byHost.get(h) ?? 0;
      }
    }
    return point;
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
      <h2 className="text-base font-bold text-slate-900 mb-1">GMV trend</h2>
      <p className="text-xs text-slate-500 mb-4">
        {compareHosts.length === 2
          ? `Per host terpilih: ${compareHosts.join(" vs ")}`
          : compareHosts.length === 1
            ? `Host: ${compareHosts[0]}`
            : "Total GMV — pilih 1–2 host di Compare mode untuk garis per seller"}
      </p>
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 24, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={{ stroke: "#cbd5e1" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickFormatter={(v) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(0)}K`)}
            />
            <Tooltip
              formatter={(v) => [`Rp ${Number(v ?? 0).toLocaleString("id-ID")}`, ""]}
              contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
            />
            <Legend />
            {!showCompare || compareHosts.length === 0 ? (
              <Line type="monotone" dataKey="Total" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} name="Total GMV" />
            ) : (
              compareHosts.map((h, i) => (
                <Line
                  key={h}
                  type="monotone"
                  dataKey={h}
                  stroke={COLORS[i % COLORS.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  name={h}
                />
              ))
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
