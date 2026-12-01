import type { MenuCategory, OrderType, PaymentMethod } from './pos';

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly';

export interface DashboardSummary {
  totalRevenue: number;
  totalHpp: number;
  estimatedProfit: number;
  profitMarginPercent: number;
  totalOrders: number;
  totalPortions: number;
  averageOrderValue: number;
  revenueGrowthPercent: number;
  portionsGrowthPercent: number;
}

export interface SalesTrendPoint {
  label: string;
  revenue: number;
  profit: number;
  orders: number;
}

export interface MenuPerformanceItem {
  menuId: string;
  name: string;
  category: MenuCategory;
  emoji: string;
  image?: string;
  portionsSold: number;
  revenue: number;
  hppTotal: number;
  estimatedProfit: number;
}

export interface PaymentChannelStat {
  method: PaymentMethod;
  label: string;
  transactions: number;
  amount: number;
  percentage: number;
}

export interface OrderTypeStat {
  orderType: OrderType;
  label: string;
  transactions: number;
  percentage: number;
}

export interface DashboardAnalyticsResponse {
  period: AnalyticsPeriod;
  periodLabel: string;
  lastUpdated: string;
  summary: DashboardSummary;
  salesTrend: SalesTrendPoint[];
  topMenus: MenuPerformanceItem[];
  lowPerformingMenus: MenuPerformanceItem[];
  paymentChannels: PaymentChannelStat[];
  orderTypes: OrderTypeStat[];
}
