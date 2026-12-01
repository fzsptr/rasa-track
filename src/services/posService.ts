import { MENU_ITEMS, getMenuImage } from '../data/menuData';
import type {
  CategoryFilter,
  CreateOrderPayload,
  MenuItem,
  OrderResponse,
} from '../types/pos';

/**
 * Mengambil daftar menu.
 * Saat backend Express sudah siap, cukup ganti isi fungsi ini dengan fetch('/api/menus').
 */
export async function fetchMenus(): Promise<MenuItem[]> {
  return MENU_ITEMS.map((item) => ({
    ...item,
    image: item.image ?? getMenuImage(item.name),
  }));
}

/**
 * Mengambil detail satu menu berdasarkan ID.
 */
export function getMenuById(items: MenuItem[], id: string): MenuItem | undefined {
  return items.find((item) => item.id === id);
}

/**
 * Memfilter daftar menu berdasarkan kategori dan kata kunci pencarian.
 */
export function filterMenus(
  items: MenuItem[],
  category: CategoryFilter,
  searchQuery: string,
): MenuItem[] {
  const query = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    const matchesSearch = !query || item.name.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}

/**
 * Menghitung jumlah menu per kategori untuk badge filter.
 */
export function getCategoryCounts(items: MenuItem[]): Record<CategoryFilter, number> {
  const counts: Record<CategoryFilter, number> = {
    all: items.length,
    lauk: 0,
    pendamping: 0,
    sayur: 0,
    minuman: 0,
  };

  for (const item of items) {
    counts[item.category] += 1;
  }

  return counts;
}

/**
 * Mengirim transaksi pesanan.
 * Saat backend Express sudah siap, cukup ganti isi fungsi ini dengan fetch('/api/orders', { method: 'POST', ... }).
 */
export async function submitOrder(payload: CreateOrderPayload): Promise<OrderResponse> {
  return {
    success: true,
    orderNumber: payload.orderNumber,
    createdAt: new Date().toISOString(),
  };
}
