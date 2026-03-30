"use client";

import type { LiveSession } from "@/lib/types";

function initials(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[0]![0] + p[1]![0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
}

interface CompareHostsStripProps {
  sessions: LiveSession[];
  selectedHosts: string[];
  onToggleHost: (host: string) => void;
  onClearCompare: () => void;
}

export function CompareHostsStrip({
  sessions,
  selectedHosts,
  onToggleHost,
  onClearCompare,
}: CompareHostsStripProps) {
  const hosts = [...new Set(sessions.map((s) => s.obs?.trim()).filter(Boolean))] as string[];

  if (hosts.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-800">Compare mode:</span> Pilih satu atau lebih host
          untuk memfilter data.{" "}
          {selectedHosts.length > 0 && (
            <span className="text-emerald-600 font-medium">({selectedHosts.length} dipilih)</span>
          )}
        </p>
        {selectedHosts.length > 0 && (
          <button
            type="button"
            onClick={onClearCompare}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            Keluar compare
          </button>
        )}
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-thin">
        {hosts.map((host) => {
          const selected = selectedHosts.includes(host);
          return (
            <button
              key={host}
              type="button"
              onClick={() => onToggleHost(host)}
              className={`
                flex shrink-0 items-center gap-3 rounded-xl border-2 px-4 py-3 min-w-[200px] text-left transition-all
                ${selected
                  ? "border-emerald-500 bg-emerald-50/80 shadow-sm ring-1 ring-emerald-200"
                  : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                }
              `}
            >
              <div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0
                  ${selected ? "bg-emerald-600" : "bg-slate-400"}
                `}
              >
                {initials(host)}
              </div>
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800 truncate">@{host}</p>
                {selected && <span className="text-emerald-600 text-lg shrink-0" aria-hidden>✓</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
