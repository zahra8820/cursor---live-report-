import type { LiveSession, ProductRow } from "@/lib/types";

export function aggregateSessions(sessions: LiveSession[]) {
  if (sessions.length === 0)
    return {
      totalGmv: 0,
      totalOrders: 0,
      totalItemsSold: 0,
      totalNewFollowers: 0,
      avgCtr: 0,
      avgTtr: 0,
      avgCoRate: 0,
      avgAov: 0,
    };

  const totalGmv = sessions.reduce((s, x) => s + x.gmv, 0);
  const totalOrders = sessions.reduce((s, x) => s + x.paidOrders, 0);
  const totalItemsSold = sessions.reduce((s, x) => s + x.paidOrders, 0);
  const totalNewFollowers = sessions.reduce((s, x) => s + x.newFollowers, 0);

  const sumCtr = sessions.reduce((s, x) => s + x.ctr, 0);
  const sumTtr = sessions.reduce((s, x) => s + x.ttr, 0);
  const sumCo = sessions.reduce((s, x) => s + x.coRate, 0);

  return {
    totalGmv,
    totalOrders,
    totalItemsSold,
    totalNewFollowers,
    avgCtr: sumCtr / sessions.length,
    avgTtr: sumTtr / sessions.length,
    avgCoRate: sumCo / sessions.length,
    avgAov: totalOrders > 0 ? totalGmv / totalOrders : 0,
  };
}

export function getTopSessions(
  sessions: LiveSession[],
  key: "gmv" | "paidOrders" | "newFollowers" | "ttr" | "ctr",
  n: number
): LiveSession[] {
  return [...sessions]
    .sort((a, b) => {
      const va = key === "gmv" ? a.gmv : key === "paidOrders" ? a.paidOrders : key === "newFollowers" ? a.newFollowers : key === "ttr" ? a.ttr : a.ctr;
      const vb = key === "gmv" ? b.gmv : key === "paidOrders" ? b.paidOrders : key === "newFollowers" ? b.newFollowers : key === "ttr" ? b.ttr : b.ctr;
      return vb - va;
    })
    .slice(0, n);
}

export function getBottomSessions(
  sessions: LiveSession[],
  key: "gmv" | "paidOrders" | "newFollowers" | "ttr" | "ctr",
  n: number
): LiveSession[] {
  return [...sessions]
    .sort((a, b) => {
      const va = key === "gmv" ? a.gmv : key === "paidOrders" ? a.paidOrders : key === "newFollowers" ? a.newFollowers : key === "ttr" ? a.ttr : a.ctr;
      const vb = key === "gmv" ? b.gmv : key === "paidOrders" ? b.paidOrders : key === "newFollowers" ? b.newFollowers : key === "ttr" ? b.ttr : b.ctr;
      return va - vb;
    })
    .slice(0, n);
}

export function getHighPotentialSessions(
  sessions: LiveSession[],
  n: number
): LiveSession[] {
  if (sessions.length === 0) return [];
  const medianGmv =
    [...sessions]
      .sort((a, b) => a.gmv - b.gmv)
      [Math.floor(sessions.length / 2)]?.gmv ?? 0;
  const medianViewers =
    [...sessions]
      .sort((a, b) => a.totalViewers - b.totalViewers)
      [Math.floor(sessions.length / 2)]?.totalViewers ?? 0;

  return [...sessions]
    .filter((s) => s.totalViewers >= medianViewers * 0.8 && s.gmv < medianGmv * 1.2)
    .sort((a, b) => b.totalViewers - a.totalViewers)
    .slice(0, n);
}

export function aggregateByPeriod(
  sessions: LiveSession[],
  period: "day" | "week" | "month"
): { label: string; gmv: number; orders: number; followers: number }[] {
  const byKey = new Map<string, { gmv: number; orders: number; followers: number }>();

  for (const s of sessions) {
    let key: string;
    const d = s.date;
    if (period === "day") {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    } else if (period === "week") {
      const start = new Date(d);
      start.setDate(d.getDate() - d.getDay());
      const wk = Math.ceil(start.getDate() / 7) || 1;
      key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-W${String(wk).padStart(2, "0")}`;
    } else {
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }

    const cur = byKey.get(key) ?? { gmv: 0, orders: 0, followers: 0 };
    cur.gmv += s.gmv;
    cur.orders += s.paidOrders;
    cur.followers += s.newFollowers;
    byKey.set(key, cur);
  }

  return [...byKey.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, v]) => ({ label, ...v }));
}

export function filterByDateRange(
  sessions: LiveSession[],
  from: Date,
  to: Date
): LiveSession[] {
  return sessions.filter((s) => {
    const t = s.date.getTime();
    return t >= from.getTime() && t <= to.getTime();
  });
}

export function getTopProducts(
  products: ProductRow[],
  sortBy: "gmv" | "orders" | "sold",
  n: number
): ProductRow[] {
  return [...products]
    .sort((a, b) => {
      if (sortBy === "gmv") return b.liveDirectGmv - a.liveDirectGmv;
      if (sortBy === "orders") return b.liveOrders - a.liveOrders;
      return b.liveProductsSold - a.liveProductsSold;
    })
    .slice(0, n);
}

export function aggregateByMonth(sessions: LiveSession[]): Map<string, { gmv: number; orders: number; followers: number }> {
  const byMonth = new Map<string, { gmv: number; orders: number; followers: number }>();
  for (const s of sessions) {
    const d = s.date;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const cur = byMonth.get(key) ?? { gmv: 0, orders: 0, followers: 0 };
    cur.gmv += s.gmv;
    cur.orders += s.paidOrders;
    cur.followers += s.newFollowers;
    byMonth.set(key, cur);
  }
  return byMonth;
}

export function comparePeriods(
  current: { gmv: number; orders: number; followers: number },
  previous: { gmv: number; orders: number; followers: number }
): { gmvChange: number; ordersChange: number; followersChange: number } {
  return {
    gmvChange: previous.gmv > 0 ? ((current.gmv - previous.gmv) / previous.gmv) * 100 : 0,
    ordersChange: previous.orders > 0 ? ((current.orders - previous.orders) / previous.orders) * 100 : 0,
    followersChange: previous.followers > 0 ? ((current.followers - previous.followers) / previous.followers) * 100 : 0,
  };
}

export interface LiveBrandSummary {
  brandName: string;
  hosts: Set<string>;
  sessionCount: number;
  gmv: number;
  orders: number;
}

export function aggregateSessionsByBrand(sessions: LiveSession[]): LiveBrandSummary[] {
  const map = new Map<string, LiveBrandSummary>();
  for (const s of sessions) {
    const key = (s.brandName || "Tanpa brand").trim() || "Tanpa brand";
    let row = map.get(key);
    if (!row) {
      row = { brandName: key, hosts: new Set(), sessionCount: 0, gmv: 0, orders: 0 };
      map.set(key, row);
    }
    row.sessionCount += 1;
    row.gmv += s.gmv;
    row.orders += s.paidOrders;
    if (s.obs?.trim()) row.hosts.add(s.obs.trim());
  }
  return [...map.values()].sort((a, b) => b.gmv - a.gmv);
}

export interface ProductBrandBreakdown {
  shopName: string;
  creatorNickname: string;
  productCount: number;
  totalGmv: number;
  totalOrders: number;
  totalSold: number;
  products: { name: string; gmv: number; orders: number }[];
}

export function aggregateProductsByBrand(products: ProductRow[]): ProductBrandBreakdown[] {
  const map = new Map<string, ProductBrandBreakdown>();
  for (const p of products) {
    const key = (p.shopName || p.creatorNickname || "Tanpa toko").trim() || "Tanpa toko";
    let row = map.get(key);
    if (!row) {
      row = {
        shopName: key,
        creatorNickname: p.creatorNickname || "",
        productCount: 0,
        totalGmv: 0,
        totalOrders: 0,
        totalSold: 0,
        products: [],
      };
      map.set(key, row);
    }
    row.productCount += 1;
    row.totalGmv += p.liveDirectGmv;
    row.totalOrders += p.liveOrders;
    row.totalSold += p.liveProductsSold;
    if (!row.creatorNickname && p.creatorNickname) row.creatorNickname = p.creatorNickname;
    row.products.push({
      name: p.productName || p.productInfo || p.productId,
      gmv: p.liveDirectGmv,
      orders: p.liveOrders,
    });
  }
  for (const row of map.values()) {
    row.products.sort((a, b) => b.gmv - a.gmv);
  }
  return [...map.values()].sort((a, b) => b.totalGmv - a.totalGmv);
}
