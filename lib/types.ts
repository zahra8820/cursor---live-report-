export interface LiveSession {
  brandName: string;
  obs: string;
  durationHours: number;
  date: Date;
  totalViewers: number;
  watchPv: number;
  avgDuration: number;
  commentRate: number;
  newFollowers: number;
  share: number;
  createdOrders: number;
  paidOrders: number;
  averagePrice: number;
  ctr: number;
  coRate: number;
  ttr: number;
  gmv: number;
  gmvPerHour: number;
  adsSpending: number;
  views?: number;
  trafficGmv?: number;
}

export interface ProductRow {
  creatorUsername: string;
  creatorNickname: string;
  productId: string;
  productName: string;
  productInfo: string;
  shopName: string;
  level1Category: string;
  level2Category: string;
  liveDirectGmv: number;
  liveOrders: number;
  liveProductsSold: number;
}

export interface ProductParseResult {
  products: ProductRow[];
  periodLabel: string;
}
