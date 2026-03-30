"use client";

import { useRef } from "react";
import * as XLSX from "xlsx";
import { parseLiveWorkbook } from "@/lib/excel/liveReport";
import { parseProductWorkbook } from "@/lib/excel/productReport";
import type { LiveSession, ProductRow, ProductParseResult } from "@/lib/types";

interface UploadPanelProps {
  onLiveData: (sessions: LiveSession[]) => void;
  onProductData: (result: ProductParseResult) => void;
  variant?: "dark" | "light";
}

export function UploadPanel({ onLiveData, onProductData, variant = "dark" }: UploadPanelProps) {
  const liveRef = useRef<HTMLInputElement>(null);
  const productRef = useRef<HTMLInputElement>(null);

  const handleFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "live" | "product"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const buf = ev.target?.result;
      if (!(buf instanceof ArrayBuffer)) return;
      const wb = XLSX.read(buf, { type: "array" });
      if (type === "live") {
        const sessions = parseLiveWorkbook(wb);
        onLiveData(sessions);
      } else {
        const result = parseProductWorkbook(wb, file.name);
        onProductData(result);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  if (variant === "light") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <input ref={liveRef} type="file" accept=".xlsx,.xls" onChange={(e) => handleFile(e, "live")} className="hidden" />
        <input ref={productRef} type="file" accept=".xlsx,.xls" onChange={(e) => handleFile(e, "product")} className="hidden" />
        <button
          type="button"
          onClick={() => liveRef.current?.click()}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          title="Upload live report"
        >
          + LIVE
        </button>
        <button
          type="button"
          onClick={() => productRef.current?.click()}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          title="Upload product"
        >
          + Product
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-6 p-5 rounded-xl bg-slate-800/50 border border-slate-600/50">
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Live Streaming & Engagement
        </label>
        <input
          ref={liveRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => handleFile(e, "live")}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => liveRef.current?.click()}
          className="px-5 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-slate-100 text-sm font-medium hover:bg-slate-600 transition-colors"
        >
          Pilih File Excel
        </button>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Product SKU
        </label>
        <input
          ref={productRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => handleFile(e, "product")}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => productRef.current?.click()}
          className="px-5 py-2.5 rounded-lg bg-slate-700 border border-slate-600 text-slate-100 text-sm font-medium hover:bg-slate-600 transition-colors"
        >
          Pilih File Excel
        </button>
      </div>
    </div>
  );
}
