"use client";

import { getTopProducts } from "@/lib/metrics";
import { ChartCard } from "./ChartCard";
import type { ProductRow, ProductParseResult } from "@/lib/types";

interface ProductSkuSectionProps {
  productData: ProductParseResult | null;
}

export function ProductSkuSection({ productData }: ProductSkuSectionProps) {
  if (!productData || productData.products.length === 0) {
    return (
      <section className="mb-10">
        <h2 className="section-title">Product SKU</h2>
        <p className="text-slate-500">Upload file Product Analytics untuk melihat top produk.</p>
      </section>
    );
  }

  const top5 = getTopProducts(productData.products, "gmv", 5);
  const displayName = (p: { productName: string; productInfo: string }) =>
    p.productName || p.productInfo;
  const chartData = top5.map((p) => ({
    name: displayName(p).slice(0, 28) + (displayName(p).length > 28 ? "…" : ""),
    value: p.liveDirectGmv,
  }));
  const formatIdr = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${(v / 1e3).toFixed(0)}K`);

  return (
    <section className="mb-10">
      <h2 className="section-title">Product SKU — {productData.periodLabel}</h2>
      <p className="text-sm text-slate-600 mb-5">Top 5 produk terlaris (by GMV)</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl card-elevated overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th className="px-4 py-3 text-left font-semibold text-slate-700">No</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-700">Nama Produk</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">Live GMV</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">Orders</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-700">Sold</th>
              </tr>
            </thead>
            <tbody>
              {top5.map((p, i) => (
                <tr key={i} className="border-t border-slate-200 hover:bg-slate-50/80">
                  <td className="px-4 py-3 w-10 font-medium text-slate-600">{i + 1}</td>
                  <td className="px-4 py-3 min-w-[280px] max-w-[400px] font-medium text-slate-800" title={displayName(p)}>
                    {displayName(p)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">Rp {p.liveDirectGmv.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3 text-right">{p.liveOrders}</td>
                  <td className="px-4 py-3 text-right">{p.liveProductsSold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChartCard title="Top 5 GMV" data={chartData} formatValue={formatIdr} />
      </div>
    </section>
  );
}
