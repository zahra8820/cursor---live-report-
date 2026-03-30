import * as XLSX from "xlsx";
import type { WorkBook } from "xlsx";
import type { ProductRow, ProductParseResult } from "@/lib/types";

function parseGmvIdr(val: unknown): number {
  if (val == null || val === "") return 0;
  const str = String(val)
    .replace(/Rp\s*/gi, "")
    .replace(/\./g, "")
    .replace(",", ".")
    .trim();
  const num = parseFloat(str);
  return Number.isNaN(num) ? 0 : Math.round(num);
}

function findColumnIndex(row: unknown[], names: string[]): number {
  for (const name of names) {
    const idx = row.findIndex(
      (c) => String(c || "").trim().toLowerCase().includes(name.toLowerCase())
    );
    if (idx >= 0) return idx;
  }
  return -1;
}

function getCell(row: unknown[], col: number): unknown {
  if (col < 0 || col >= row.length) return null;
  return row[col];
}

function parsePeriodFromFilename(filename: string): string {
  const match = filename.match(/(\d{8})_(\d{8})/);
  if (match) {
    const [_, start, end] = match;
    return `${start} - ${end}`;
  }
  return "Periode export";
}

export function parseProductWorkbook(
  workbook: WorkBook,
  filename?: string
): ProductParseResult {
  const sheetName =
    workbook.SheetNames.find(
      (n) =>
        n.toLowerCase().includes("product") && n.toLowerCase().includes("analytics")
    ) ?? workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return { products: [], periodLabel: "Periode export" };

  const raw = XLSX.utils.sheet_to_json(sheet as XLSX.WorkSheet, {
    header: 1,
  }) as unknown[][];
  if (!Array.isArray(raw) || raw.length < 2) {
    return { products: [], periodLabel: parsePeriodFromFilename(filename ?? "") };
  }

  const headerRow = raw[0] as unknown[];
  const col = (names: string[]) => findColumnIndex(headerRow, names);

  const idx = {
    creatorUser: col(["creator username", "creatorusername"]),
    creatorNick: col(["creator nickname", "creatornickname"]),
    productId: col(["product id", "productid"]),
    productName: col(["product name", "productname", "product name"]),
    productInfo: col(["product info", "productinfo"]),
    shopName: col(["shop name", "shopname"]),
    level1: col(["level 1 category", "level1category"]),
    level2: col(["level 2 category", "level2category"]),
    liveGmv: col(["live direct gmv", "livedirectgmv"]),
    liveOrders: col(["live orders", "liveorders"]),
    liveSold: col(["live products sold", "liveproductssold"]),
  };

  const products: ProductRow[] = [];

  for (let i = 1; i < raw.length; i++) {
    const row = raw[i] as unknown[];
    if (!Array.isArray(row)) continue;

    const productId = getCell(row, idx.productId);
    if (productId == null && getCell(row, idx.liveGmv) == null) continue;

    const productInfo = String(getCell(row, idx.productInfo) ?? "").trim();
    const productName =
      idx.productName >= 0
        ? String(getCell(row, idx.productName) ?? "").trim()
        : productInfo;

    products.push({
      creatorUsername: String(getCell(row, idx.creatorUser) ?? "").trim(),
      creatorNickname: String(getCell(row, idx.creatorNick) ?? "").trim(),
      productId: String(productId ?? "").replace(/\s/g, "").trim(),
      productName: productName || productInfo,
      productInfo,
      shopName: String(getCell(row, idx.shopName) ?? "").trim(),
      level1Category: String(getCell(row, idx.level1) ?? "").trim(),
      level2Category: String(getCell(row, idx.level2) ?? "").trim(),
      liveDirectGmv: parseGmvIdr(getCell(row, idx.liveGmv)),
      liveOrders: Math.max(0, Number(getCell(row, idx.liveOrders)) || 0),
      liveProductsSold: Math.max(0, Number(getCell(row, idx.liveSold)) || 0),
    });
  }

  return {
    products,
    periodLabel: filename ? parsePeriodFromFilename(filename) : "Periode export",
  };
}
