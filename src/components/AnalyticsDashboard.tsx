import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  UtensilsCrossed,
  Receipt,
  Banknote,
  QrCode,
  RefreshCw,
  Award,
  AlertCircle,
  Store,
  ShoppingBag,
} from 'lucide-react';
import { fetchDashboardAnalytics } from '../services/analyticsService';
import { formatRupiah } from '../utils/formatCurrency';
import type { CreateOrderPayload } from '../types/pos';
import type {
  AnalyticsPeriod,
  DashboardAnalyticsResponse,
  SalesTrendPoint,
} from '../types/analytics';

interface AnalyticsDashboardProps {
  sessionOrders: CreateOrderPayload[];
}

const PERIOD_OPTIONS: Array<{ id: AnalyticsPeriod; label: string }> = [
  { id: 'daily', label: 'Harian' },
  { id: 'weekly', label: 'Mingguan' },
  { id: 'monthly', label: 'Bulanan' },
];

function formatCompactRupiah(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return String(value);
}

function MenuThumbnail({
  name,
  emoji,
  image,
}: {
  name: string;
  emoji: string;
  image?: string;
}) {
  const [isBroken, setIsBroken] = useState(false);

  if (image && !isBroken) {
    return (
      <div className="w-8 h-8 rounded-lg bg-white border border-[#EAECEF] p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
        <img
          src={image}
          alt={name}
          onError={() => setIsBroken(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <span className="w-8 h-8 rounded-lg bg-[#F6F7F8] flex items-center justify-center text-base leading-none shrink-0">
      {emoji}
    </span>
  );
}

export default function AnalyticsDashboard({ sessionOrders }: AnalyticsDashboardProps) {
  const [period, setPeriod] = useState<AnalyticsPeriod>('daily');
  const [data, setData] = useState<DashboardAnalyticsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<SalesTrendPoint | null>(null);

  const loadAnalytics = async (selectedPeriod: AnalyticsPeriod) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchDashboardAnalytics(selectedPeriod, sessionOrders);
      setData(response);
    } catch {
      setError('Gagal memuat data analitik. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics(period);
  }, [period, sessionOrders]);

  const maxTrendRevenue = useMemo(() => {
    if (!data || data.salesTrend.length === 0) return 1;
    return Math.max(...data.salesTrend.map((p) => p.revenue), 1);
  }, [data]);

  const maxTopPortions = useMemo(() => {
    if (!data || data.topMenus.length === 0) return 1;
    return Math.max(...data.topMenus.map((m) => m.portionsSold), 1);
  }, [data]);

  if (isLoading && !data) {
    return (
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="h-10 w-64 bg-gray-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-32 bg-white border border-[#EAECEF] rounded-2xl animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-80 bg-white border border-[#EAECEF] rounded-2xl animate-pulse" />
          <div className="h-80 bg-white border border-[#EAECEF] rounded-2xl animate-pulse" />
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
          <p className="text-sm font-semibold text-gray-800">
            {error ?? 'Data analitik tidak tersedia.'}
          </p>
          <button
            type="button"
            onClick={() => loadAnalytics(period)}
            className="px-5 py-2 rounded-full bg-[#4DB82C] hover:bg-[#42A324] text-white text-xs font-semibold cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      </main>
    );
  }

  const { summary, salesTrend, topMenus, lowPerformingMenus, paymentChannels, orderTypes } = data;
  const tunaiChannel = paymentChannels.find((c) => c.method === 'tunai');
  const qrisChannel = paymentChannels.find((c) => c.method === 'qris');
  const qrisPercent = qrisChannel?.percentage ?? 0;

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
      {/* Top Bar: Title & Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">
              Dashboard Analitik Penjualan
            </h1>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Periode: <span className="font-medium text-gray-700">{data.periodLabel}</span>
            {sessionOrders.length > 0 && (
              <span className="ml-2 text-[#2F8E1A] font-medium">
                • +{sessionOrders.length} transaksi kasir sesi ini
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex bg-white border border-[#EAECEF] rounded-full p-1">
            {PERIOD_OPTIONS.map((option) => {
              const isActive = period === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPeriod(option.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#4DB82C] text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => loadAnalytics(period)}
            title="Segarkan data"
            className="p-2 rounded-full bg-white border border-[#EAECEF] text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
            aria-label="Segarkan data analitik"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Omset */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Omset</span>
            <span className="w-8 h-8 rounded-full bg-[#EDF7EA] text-[#2F8E1A] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {formatRupiah(summary.totalRevenue)}
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${
                  summary.revenueGrowthPercent >= 0 ? 'text-[#2F8E1A]' : 'text-red-600'
                }`}
              >
                {summary.revenueGrowthPercent >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {summary.revenueGrowthPercent >= 0 ? '+' : ''}
                {summary.revenueGrowthPercent}%
              </span>
              <span className="text-[11px] text-gray-400">vs periode sebelumnya</span>
            </div>
          </div>
        </div>

        {/* Card 2: Estimasi Keuntungan Bersih */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Estimasi Profit Bersih</span>
            <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {formatRupiah(summary.estimatedProfit)}
            </p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Margin {summary.profitMarginPercent}%
              </span>
              <span className="text-[11px] text-gray-400 truncate">
                HPP: {formatCompactRupiah(summary.totalHpp)}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Porsi Terjual */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Porsi Terjual</span>
            <span className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {summary.totalPortions.toLocaleString('id-ID')}{' '}
              <span className="text-sm font-medium text-gray-500">porsi</span>
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] font-semibold text-[#2F8E1A]">
                +{summary.portionsGrowthPercent}%
              </span>
              <span className="text-[11px] text-gray-400">
                • {summary.totalOrders.toLocaleString('id-ID')} transaksi
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Rata-rata Transaksi */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Rata-rata Transaksi</span>
            <span className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900">
              {formatRupiah(summary.averageOrderValue)}
            </p>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
              {orderTypes.map((ot) => (
                <span key={ot.orderType} className="inline-flex items-center gap-1">
                  {ot.orderType === 'dine-in' ? (
                    <Store className="w-3 h-3 text-gray-400" />
                  ) : (
                    <ShoppingBag className="w-3 h-3 text-gray-400" />
                  )}
                  {ot.label} {ot.percentage}%
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sales Trend Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-[#EAECEF] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Tren Omset & Estimasi Profit
              </h2>
              <p className="text-xs text-gray-500">
                Perbandingan pendapatan kotor dan estimasi margin bersih
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#4DB82C]" />
                Omset
              </span>
              <span className="inline-flex items-center gap-1.5 text-gray-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#A7E095]" />
                Profit
              </span>
            </div>
          </div>

          {/* Hover Tooltip Summary */}
          <div className="h-7 mb-2 flex items-center">
            {hoveredPoint ? (
              <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-[#F6F7F8] border border-[#EAECEF] text-xs">
                <span className="font-bold text-gray-800">{hoveredPoint.label}</span>
                <span className="text-gray-600">
                  Omset: <strong className="text-gray-900">{formatRupiah(hoveredPoint.revenue)}</strong>
                </span>
                <span className="text-[#2F8E1A]">
                  Profit: <strong>{formatRupiah(hoveredPoint.profit)}</strong>
                </span>
                <span className="text-gray-400">({hoveredPoint.orders} trx)</span>
              </div>
            ) : (
              <span className="text-[11px] text-gray-400">
                Arahkan kursor ke grafik untuk melihat detail angka
              </span>
            )}
          </div>

          {/* Chart Bars */}
          <div className="h-56 flex items-end gap-2 sm:gap-4 pt-4 pb-1 border-b border-[#EAECEF]">
            {salesTrend.map((point) => {
              const revHeight = Math.max((point.revenue / maxTrendRevenue) * 100, 6);
              const profitHeight = Math.max((point.profit / maxTrendRevenue) * 100, 4);

              return (
                <div
                  key={point.label}
                  onMouseEnter={() => setHoveredPoint(point)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2 group cursor-pointer"
                >
                  <span className="text-[10px] font-medium text-gray-400 group-hover:text-gray-700 transition-colors">
                    {formatCompactRupiah(point.revenue)}
                  </span>
                  <div className="w-full max-w-12 flex items-end justify-center gap-1 flex-1">
                    <div
                      style={{ height: `${revHeight}%` }}
                      className="flex-1 bg-[#4DB82C] group-hover:bg-[#3EA31F] rounded-t-md transition-all duration-300"
                    />
                    <div
                      style={{ height: `${profitHeight}%` }}
                      className="flex-1 bg-[#A7E095] group-hover:bg-[#8CD475] rounded-t-md transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* X-Axis Labels */}
          <div className="flex items-center gap-2 sm:gap-4 pt-2">
            {salesTrend.map((point) => (
              <div key={point.label} className="flex-1 text-center text-[11px] font-medium text-gray-500">
                {point.label}
              </div>
            ))}
          </div>
        </div>

        {/* Payment Channel Breakdown */}
        <div className="bg-white border border-[#EAECEF] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Metode Pembayaran</h2>
            <p className="text-xs text-gray-500">Rasio Tunai vs QRIS / Nontunai</p>
          </div>

          {/* SVG Donut Chart */}
          <div className="flex items-center justify-center py-2">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#4DB82C"
                  strokeWidth="4.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#0EA5E9"
                  strokeWidth="4.5"
                  strokeDasharray={`${(qrisPercent / 100) * 87.96} 87.96`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-gray-400">Total Trx</span>
                <span className="text-lg font-bold text-gray-900">
                  {summary.totalOrders.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>

          {/* Channel Details */}
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-[#F6F7F8] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#EDF7EA] text-[#2F8E1A] flex items-center justify-center shrink-0">
                  <Banknote className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800">Tunai</p>
                  <p className="text-[11px] text-gray-500">
                    {tunaiChannel?.transactions ?? 0} transaksi
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-gray-900">
                  {formatRupiah(tunaiChannel?.amount ?? 0)}
                </p>
                <p className="text-[11px] font-semibold text-[#2F8E1A]">
                  {tunaiChannel?.percentage ?? 0}%
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F6F7F8] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800">QRIS / Nontunai</p>
                  <p className="text-[11px] text-gray-500">
                    {qrisChannel?.transactions ?? 0} transaksi
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs font-bold text-gray-900">
                  {formatRupiah(qrisChannel?.amount ?? 0)}
                </p>
                <p className="text-[11px] font-semibold text-sky-600">
                  {qrisChannel?.percentage ?? 0}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Menu Performance Matrix & Low Performers + HPP Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top Performing Menus */}
        <div className="lg:col-span-2 bg-white border border-[#EAECEF] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#EDF7EA] text-[#2F8E1A] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-gray-900">Performa Menu Terlaris</h2>
                <p className="text-xs text-gray-500">
                  Peringkat menu berdasarkan volume porsi terjual & kontribusi profit
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            {topMenus.map((menu, index) => {
              const barWidth = Math.max((menu.portionsSold / maxTopPortions) * 100, 8);
              return (
                <div key={menu.menuId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-[#F6F7F8] text-gray-600 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <MenuThumbnail name={menu.name} emoji={menu.emoji} image={menu.image} />
                      <span className="font-semibold text-gray-800 truncate">{menu.name}</span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-gray-900">
                        {menu.portionsSold} porsi
                      </span>
                      <span className="hidden sm:inline text-gray-500">
                        {formatRupiah(menu.revenue)}
                      </span>
                      <span className="text-[11px] font-semibold text-[#2F8E1A] bg-[#EDF7EA] px-2 py-0.5 rounded-full">
                        +{formatCompactRupiah(menu.estimatedProfit)}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#F1F3F5] overflow-hidden">
                    <div
                      style={{ width: `${barWidth}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        index === 0 ? 'bg-[#4DB82C]' : 'bg-[#7ED163]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Performing Menus + Profit & HPP Estimator Card */}
        <div className="space-y-4">
          <div className="bg-white border border-[#EAECEF] rounded-2xl p-5">
            <h2 className="text-sm font-bold text-gray-900">Ringkasan Profit & HPP</h2>
            <p className="text-xs text-gray-500 mb-4">
              Estimasi margin berdasarkan HPP per menu
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Omset Kotor</span>
                <span className="font-semibold text-gray-900">
                  {formatRupiah(summary.totalRevenue)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Estimasi Total HPP</span>
                <span className="font-semibold text-red-600">
                  - {formatRupiah(summary.totalHpp)}
                </span>
              </div>
              <div className="border-t border-[#EAECEF] pt-2.5 flex items-center justify-between">
                <span className="font-bold text-gray-800">Estimasi Laba Bersih</span>
                <span className="font-bold text-[#2F8E1A] text-sm">
                  {formatRupiah(summary.estimatedProfit)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAECEF] rounded-2xl p-5">
            <h2 className="text-sm font-bold text-gray-900">Menu Kurang Diminati</h2>
            <p className="text-xs text-gray-500 mb-3">
              Rekomendasi evaluasi stok & promosi
            </p>

            <div className="space-y-2.5">
              {lowPerformingMenus.map((menu) => (
                <div
                  key={menu.menuId}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F6F7F8]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MenuThumbnail name={menu.name} emoji={menu.emoji} image={menu.image} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">
                        {menu.name}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {formatRupiah(menu.revenue)}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold shrink-0">
                    {menu.portionsSold} porsi
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
