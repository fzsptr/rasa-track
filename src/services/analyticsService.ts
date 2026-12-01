import { DEFAULT_MENU_HPP, MOCK_ANALYTICS_BY_PERIOD } from '../data/analyticsData';
import { getMenuImage } from '../data/menuData';
import type { CreateOrderPayload } from '../types/pos';
import type {
  AnalyticsPeriod,
  DashboardAnalyticsResponse,
  MenuPerformanceItem,
} from '../types/analytics';

/**
 * Mengambil data dashboard analitik penjualan berdasarkan periode.
 *
 * Saat backend Express sudah siap, cukup ganti implementasi fungsi ini dengan:
 * ```ts
 * const res = await fetch(`/api/analytics?period=${period}`);
 * if (!res.ok) throw new Error('Gagal memuat data analitik');
 * return res.json();
 * ```
 * Parameter `sessionOrders` hanya digunakan untuk simulasi real-time di frontend
 * selama transaksi masih disimpan di state lokal.
 */
export async function fetchDashboardAnalytics(
  period: AnalyticsPeriod,
  sessionOrders: CreateOrderPayload[] = [],
): Promise<DashboardAnalyticsResponse> {
  const base = MOCK_ANALYTICS_BY_PERIOD[period];

  const data: DashboardAnalyticsResponse = {
    ...base,
    lastUpdated: new Date().toISOString(),
    summary: { ...base.summary },
    salesTrend: base.salesTrend.map((point) => ({ ...point })),
    topMenus: base.topMenus.map((item) => ({
      ...item,
      image: item.image ?? getMenuImage(item.name),
    })),
    lowPerformingMenus: base.lowPerformingMenus.map((item) => ({
      ...item,
      image: item.image ?? getMenuImage(item.name),
    })),
    paymentChannels: base.paymentChannels.map((ch) => ({ ...ch })),
    orderTypes: base.orderTypes.map((ot) => ({ ...ot })),
  };

  if (sessionOrders.length === 0) {
    return data;
  }

  // Simulasi sinkronisasi real-time dari transaksi Kasir sesi ini
  let extraRevenue = 0;
  let extraHpp = 0;
  let extraPortions = 0;

  const menuMap = new Map<string, MenuPerformanceItem>(
    data.topMenus.map((item) => [item.menuId, item]),
  );

  for (const order of sessionOrders) {
    extraRevenue += order.totalAmount;

    let orderHpp = 0;
    for (const item of order.items) {
      const unitHpp = DEFAULT_MENU_HPP[item.menuId] ?? Math.round(item.price * 0.55);
      const itemHpp = unitHpp * item.qty;
      const itemRevenue = item.price * item.qty;

      orderHpp += itemHpp;
      extraPortions += item.qty;

      const existing = menuMap.get(item.menuId);
      if (existing) {
        existing.portionsSold += item.qty;
        existing.revenue += itemRevenue;
        existing.hppTotal += itemHpp;
        existing.estimatedProfit += itemRevenue - itemHpp;
      }
    }
    extraHpp += orderHpp;

    const channel = data.paymentChannels.find((ch) => ch.method === order.paymentMethod);
    if (channel) {
      channel.transactions += 1;
      channel.amount += order.totalAmount;
    }

    const orderTypeStat = data.orderTypes.find((ot) => ot.orderType === order.orderType);
    if (orderTypeStat) {
      orderTypeStat.transactions += 1;
    }
  }

  data.summary.totalRevenue += extraRevenue;
  data.summary.totalHpp += extraHpp;
  data.summary.estimatedProfit = data.summary.totalRevenue - data.summary.totalHpp;
  data.summary.profitMarginPercent =
    data.summary.totalRevenue > 0
      ? Number(((data.summary.estimatedProfit / data.summary.totalRevenue) * 100).toFixed(1))
      : 0;
  data.summary.totalOrders += sessionOrders.length;
  data.summary.totalPortions += extraPortions;
  data.summary.averageOrderValue =
    data.summary.totalOrders > 0
      ? Math.round(data.summary.totalRevenue / data.summary.totalOrders)
      : 0;

  // Tambahkan ke titik tren terakhir agar grafik langsung terasa responsif
  const lastTrendPoint = data.salesTrend[data.salesTrend.length - 1];
  if (lastTrendPoint) {
    lastTrendPoint.revenue += extraRevenue;
    lastTrendPoint.profit += extraRevenue - extraHpp;
    lastTrendPoint.orders += sessionOrders.length;
  }

  // Hitung ulang persentase payment channel & order types
  const totalChannelAmount = data.paymentChannels.reduce((sum, ch) => sum + ch.amount, 0);
  for (const ch of data.paymentChannels) {
    ch.percentage =
      totalChannelAmount > 0 ? Number(((ch.amount / totalChannelAmount) * 100).toFixed(1)) : 0;
  }

  const totalOrderTypeCount = data.orderTypes.reduce((sum, ot) => sum + ot.transactions, 0);
  for (const ot of data.orderTypes) {
    ot.percentage =
      totalOrderTypeCount > 0
        ? Number(((ot.transactions / totalOrderTypeCount) * 100).toFixed(1))
        : 0;
  }

  data.topMenus.sort((a, b) => b.portionsSold - a.portionsSold);

  return data;
}
