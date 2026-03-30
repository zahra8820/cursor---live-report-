"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

interface ChartCardProps {
  title: string;
  data: { name: string; value: number }[];
  type?: "bar" | "line";
  formatValue?: (v: number) => string;
}

const defaultFormat = (v: number) =>
  v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${(v / 1e3).toFixed(1)}K` : String(v);

export function ChartCard({
  title,
  data,
  type = "bar",
  formatValue = defaultFormat,
}: ChartCardProps) {
  const chartData = (data ?? []).map((d) => ({
    ...d,
    name: d.name.length > 14 ? d.name.slice(0, 12) + "…" : d.name,
  }));
  if (chartData.length === 0)
    return (
      <div className="min-h-[320px] rounded-xl card-elevated p-5 flex flex-col">
        <h3 className="text-base font-semibold text-slate-700 mb-2">{title}</h3>
        <div className="flex-1 flex items-center justify-center bg-slate-50 rounded-lg">
          <p className="text-slate-500 text-sm">Tidak ada data</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-[320px] rounded-xl card-elevated p-5 flex flex-col">
      <h3 className="text-base font-semibold text-slate-800 mb-3 truncate">{title}</h3>
      <div className="flex-1 min-h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          {type === "line" ? (
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickFormatter={formatValue}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
                formatter={(v) => [formatValue(Number(v) || 0), title]}
                labelStyle={{ fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#1e40af"
                strokeWidth={2.5}
                dot={{ fill: "#1e40af", r: 3 }}
                activeDot={{ r: 5, stroke: "#1e40af", strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickFormatter={formatValue}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
                formatter={(v) => [formatValue(Number(v) || 0), title]}
                labelStyle={{ fontWeight: 600 }}
              />
              <Bar
                dataKey="value"
                fill="#1e40af"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
