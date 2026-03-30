"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  aggregateSessionsByBrand,
  aggregateProductsByBrand,
} from "@/lib/metrics";
import type { LiveSession, ProductParseResult } from "@/lib/types";

interface DashboardSidebarProps {
  sessions: LiveSession[];
  productData: ProductParseResult | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void | Promise<void>;
}

function NavLink({
  href,
  children,
  active,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.();
        e.preventDefault();
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      className={`
        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
        ${active
          ? "bg-emerald-500/15 text-emerald-400 border-l-2 border-emerald-500 -ml-0.5 pl-[10px]"
          : "text-slate-300 hover:bg-white/5 hover:text-white border-l-2 border-transparent"
        }
      `}
    >
      {children}
    </a>
  );
}

export function DashboardSidebar({
  sessions,
  productData,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: DashboardSidebarProps) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
  }, []);

  const liveBrands = aggregateSessionsByBrand(sessions);
  const productBrands = productData?.products?.length
    ? aggregateProductsByBrand(productData.products)
    : [];

  const close = () => onCloseMobile();

  const sidebarInner = (
    <>
      <div className="px-4 pt-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-pink-500 to-cyan-400 flex items-center justify-center text-white font-black text-xs">
            LS
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">Live Shop</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Partner Analytics</p>
          </div>
        </div>
      </div>

      <nav className="px-3 py-4 border-b border-white/10">
        <NavLink href="#overview" onClick={close}>
          Home
        </NavLink>
        <p className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Analytics
        </p>
        <div className="space-y-0.5 pl-1">
          <NavLink href="#overview" onClick={close}>
            Overview
          </NavLink>
          <NavLink href="#live-performance" active onClick={close}>
            LIVE
          </NavLink>
          <NavLink href="#engagement" onClick={close}>
            Engagement
          </NavLink>
          <NavLink href="#product-sku" onClick={close}>
            Product
          </NavLink>
          <NavLink href="#session-compare" onClick={close}>
            Session compare
          </NavLink>
          <NavLink href="#summary" onClick={close}>
            Summary
          </NavLink>
          <NavLink href="#insight" onClick={close}>
            Insight
          </NavLink>
        </div>
      </nav>

      <div className="px-4 py-3 border-b border-white/10 overflow-y-auto max-h-[22vh]">
        <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Brand (live)</h2>
        {liveBrands.length === 0 ? (
          <p className="text-xs text-slate-500">Upload data live.</p>
        ) : (
          <ul className="space-y-2">
            {liveBrands.slice(0, 6).map((b) => (
              <li key={b.brandName} className="text-xs">
                <p className="font-medium text-slate-200 truncate">{b.brandName}</p>
                <p className="text-[10px] text-slate-500">
                  {b.sessionCount} sesi · Rp {(b.gmv / 1e6).toFixed(1)}M
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 px-4 py-3">
        <h2 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
          Produk / brand
        </h2>
        {productBrands.length === 0 ? (
          <p className="text-xs text-slate-500">Upload Product SKU.</p>
        ) : (
          <ul className="space-y-2">
            {productBrands.slice(0, 5).map((b) => (
              <li
                key={b.shopName}
                className="rounded-lg bg-white/5 border border-white/10 p-2 text-xs"
              >
                <p className="font-medium text-slate-200 truncate">{b.shopName}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {b.productCount} SKU · Rp {(b.totalGmv / 1e6).toFixed(1)}M
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-4 border-t border-white/10 mt-auto">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">My account</p>
        <p className="text-xs text-slate-300 truncate mb-3">{user?.email ?? "—"}</p>
        <button
          type="button"
          onClick={() => {
            close();
            void onLogout();
          }}
          className="w-full rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
        >
          Keluar
        </button>
      </div>
    </>
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup"
          className="no-print fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`
          no-print fixed lg:fixed left-0 top-0 z-50
          h-full w-[260px] shrink-0
          flex flex-col bg-[#161823] text-slate-200 border-r border-white/10
          transition-transform duration-200 ease-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10">
          <span className="text-sm font-semibold text-white">Menu</span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-lg text-slate-400 hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">{sidebarInner}</div>
      </aside>
    </>
  );
}
