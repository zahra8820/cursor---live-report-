"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadPanel } from "@/components/UploadPanel";
import { DateRangeFilter, type DateRange } from "@/components/DateRangeFilter";
import { PeriodComparisonCard } from "@/components/PeriodComparisonCard";
import { OverviewSection } from "@/components/OverviewSection";
import { GmvSection } from "@/components/GmvSection";
import { EngagementSection } from "@/components/EngagementSection";
import { ProductSkuSection } from "@/components/ProductSkuSection";
import { SessionCompareSection } from "@/components/SessionCompareSection";
import { SummarySection } from "@/components/SummarySection";
import { AnalysisImprovementSection } from "@/components/AnalysisImprovementSection";
import { RecommendationsPanel } from "@/components/RecommendationsPanel";
import { DashboardSidebar } from "@/components/DashboardSidebar";
import { DashboardMainHeader, type MainTab } from "@/components/DashboardMainHeader";
import { CompareHostsStrip } from "@/components/CompareHostsStrip";
import { GmvTrendHeroChart } from "@/components/GmvTrendHeroChart";
import { filterByDateRange } from "@/lib/metrics";
import { createClient } from "@/lib/supabase/client";
import type { LiveSession, ProductParseResult } from "@/lib/types";

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function scrollToSection(id: string) {
  requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

export default function Home() {
  const router = useRouter();
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [productData, setProductData] = useState<ProductParseResult | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>({ from: new Date(0), to: new Date(0) });
  const [comparisonPeriod, setComparisonPeriod] = useState<{
    label: string;
    from: Date;
    to: Date;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHosts, setSelectedHosts] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<MainTab>("live");

  const filteredSessions = useMemo(() => {
    if (sessions.length === 0) return [];
    const from = dateRange.from.getTime();
    const to = dateRange.to.getTime();
    if (from === 0 && to === 0) return sessions;
    return filterByDateRange(sessions, dateRange.from, dateRange.to);
  }, [sessions, dateRange]);

  const afterSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredSessions;
    return filteredSessions.filter(
      (s) =>
        s.brandName.toLowerCase().includes(q) ||
        (s.obs?.trim().toLowerCase() ?? "").includes(q)
    );
  }, [filteredSessions, searchQuery]);

  const displaySessions = useMemo(() => {
    if (selectedHosts.length === 0) return afterSearch;
    return afterSearch.filter((s) => selectedHosts.includes(s.obs?.trim() ?? ""));
  }, [afterSearch, selectedHosts]);

  const comparisonSessions = useMemo(() => {
    if (!comparisonPeriod) return [];
    return filterByDateRange(sessions, comparisonPeriod.from, comparisonPeriod.to);
  }, [sessions, comparisonPeriod]);

  const currentRangeLabel =
    dateRange.from.getTime() > 0 && dateRange.to.getTime() > 0
      ? `${dateRange.from.getDate()} ${MONTH_NAMES[dateRange.from.getMonth()]} - ${dateRange.to.getDate()} ${MONTH_NAMES[dateRange.to.getMonth()]} ${dateRange.to.getFullYear()}`
      : "Semua data";

  const handlePrint = () => {
    window.print();
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const handleTabChange = useCallback((t: MainTab) => {
    setActiveTab(t);
    scrollToSection(t === "product" ? "product-sku" : "overview");
  }, []);

  const toggleHost = useCallback((host: string) => {
    setSelectedHosts((prev) => {
      if (prev.includes(host)) return prev.filter((h) => h !== host);
      if (prev.length >= 2) return [prev[1]!, host];
      return [...prev, host];
    });
  }, []);

  const hasData = sessions.length > 0 || (productData?.products?.length ?? 0) > 0;
  const sectionScrollClass = "scroll-mt-28";

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <div className="no-print sticky top-0 z-[60] flex items-center gap-3 border-b border-white/10 bg-[#161823] px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg border border-white/20 p-2 text-slate-200 hover:bg-white/10"
          aria-label="Buka menu"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="text-sm font-bold text-white">Live Shop · Analytics</span>
      </div>

      <div className="flex min-h-0 flex-1">
        <DashboardSidebar
          sessions={afterSearch}
          productData={productData}
          mobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />

        <main
          id="report-content"
          className="min-w-0 flex-1 bg-slate-50 py-6 pl-0 pr-0 lg:ml-[260px]"
        >
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6">
            <DashboardMainHeader
              activeTab={activeTab}
              onTabChange={handleTabChange}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              showExport={hasData}
              onExport={handlePrint}
              actions={
                <UploadPanel
                  variant="light"
                  onLiveData={setSessions}
                  onProductData={setProductData}
                />
              }
            />

            <DateRangeFilter
              sessions={sessions}
              range={dateRange}
              onRangeChange={setDateRange}
              comparisonPeriod={comparisonPeriod}
              onComparisonSelect={setComparisonPeriod}
            />

            {comparisonPeriod && comparisonSessions.length > 0 && (
              <PeriodComparisonCard
                currentSessions={displaySessions}
                compareSessions={comparisonSessions}
                currentLabel={currentRangeLabel}
                compareLabel={comparisonPeriod.label}
              />
            )}

            {activeTab === "live" && (
              <>
                <CompareHostsStrip
                  sessions={afterSearch}
                  selectedHosts={selectedHosts}
                  onToggleHost={toggleHost}
                  onClearCompare={() => setSelectedHosts([])}
                />
                <GmvTrendHeroChart sessions={afterSearch} selectedHosts={selectedHosts} />
                <div id="overview" className={sectionScrollClass}>
                  <OverviewSection sessions={displaySessions} />
                </div>
                <div id="live-performance" className={sectionScrollClass}>
                  <GmvSection sessions={displaySessions} />
                </div>
                <div id="engagement" className={sectionScrollClass}>
                  <EngagementSection sessions={displaySessions} />
                </div>
              </>
            )}

            <div id="product-sku" className={sectionScrollClass}>
              <ProductSkuSection productData={productData} />
            </div>

            {activeTab === "live" && (
              <>
                <div id="session-compare" className={sectionScrollClass}>
                  <SessionCompareSection sessions={displaySessions} />
                </div>
                <div id="summary" className={sectionScrollClass}>
                  <SummarySection sessions={displaySessions} />
                </div>
                <div id="insight" className={sectionScrollClass}>
                  <AnalysisImprovementSection sessions={displaySessions} />
                  <RecommendationsPanel sessions={displaySessions} />
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
