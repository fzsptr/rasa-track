import type { CategoryOption, MenuItem } from '../types/pos';

export const IMAGE_BASE_PATH = '/images';

export const MENU_VARIANT_IMAGE_MAP: Record<string, string> = {
  // Contoh jika ada variasi menu, misal:
  // 'rendang daging|jumbo': `${IMAGE_BASE_PATH}/rendang_jumbo.png`,
  // 'es teh manis|jumbo': `${IMAGE_BASE_PATH}/es_teh_jumbo.png`,
};

export const MENU_IMAGE_MAP: Record<string, string> = {
  // Lauk Utama
  'rendang daging': `${IMAGE_BASE_PATH}/rendang.jpg`,
  'ayam pop': `${IMAGE_BASE_PATH}/ayam_pop.jpg`,
  'gulai cincang': `${IMAGE_BASE_PATH}/gulai_cincang.jpg`,
  'ayam bakar padang': `${IMAGE_BASE_PATH}/ayam_bakar.jpg`,
  'ayam gulai': `${IMAGE_BASE_PATH}/ayam_gulai.jpg`,
  'dendeng balado': `${IMAGE_BASE_PATH}/dendeng_balado.jpg`,
  'ikan tongkol balado': `${IMAGE_BASE_PATH}/tongkol_balado.jpg`,
  'telur balado': `${IMAGE_BASE_PATH}/telur_balado.jpg`,

  // Pendamping
  'nasi putih': `${IMAGE_BASE_PATH}/nasi_putih.jpg`,
  'telur dadar padang': `${IMAGE_BASE_PATH}/telur_dadar.jpg`,
  'perkedel kentang': `${IMAGE_BASE_PATH}/perkedel.jpg`,
  'kerupuk kulit / jangek': `${IMAGE_BASE_PATH}/kerupuk_jangek.jpg`,

  // Sayur & Sambal
  'gulai nangka & singkong': `${IMAGE_BASE_PATH}/gulai_nangka.jpg`,
  'sambal ijo': `${IMAGE_BASE_PATH}/sambal_ijo.jpg`,

  // Minuman
  'es teh manis': `${IMAGE_BASE_PATH}/es_teh.jpg`,
  'teh tawar hangat': `${IMAGE_BASE_PATH}/teh_tawar.jpg`,
  'es jeruk': `${IMAGE_BASE_PATH}/es_jeruk.jpg`,
  'kopi hitam': `${IMAGE_BASE_PATH}/kopi_hitam.jpg`,
};

export function getMenuImage(menuName: string, variant?: string): string | undefined {
  const menuKey = menuName.trim().toLowerCase();

  if (variant) {
    const variantKey = `${menuKey}|${variant.trim().toLowerCase()}`;
    const variantImage = MENU_VARIANT_IMAGE_MAP[variantKey];
    if (variantImage) return variantImage;
  }

  return MENU_IMAGE_MAP[menuKey] ?? undefined;
}

export const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'Semua' },
  { id: 'lauk', label: 'Lauk Utama' },
  { id: 'pendamping', label: 'Pendamping' },
  { id: 'sayur', label: 'Sayur & Sambal' },
  { id: 'minuman', label: 'Minuman' },
];

const RAW_MENU_ITEMS: Omit<MenuItem, 'image'>[] = [
  // Lauk Utama
  { id: 'rendang', name: 'Rendang Daging', category: 'lauk', price: 20000, emoji: '🥩', tag: 'Best Seller' },
  { id: 'ayam-pop', name: 'Ayam Pop', category: 'lauk', price: 18000, emoji: '🍗', tag: 'Favorit' },
  { id: 'gulai-cincang', name: 'Gulai Cincang', category: 'lauk', price: 22000, emoji: '🍲' },
  { id: 'ayam-bakar', name: 'Ayam Bakar Padang', category: 'lauk', price: 18000, emoji: '🔥' },
  { id: 'ayam-gulai', name: 'Ayam Gulai', category: 'lauk', price: 17000, emoji: '🍛' },
  { id: 'dendeng-balado', name: 'Dendeng Balado', category: 'lauk', price: 22000, emoji: '🌶️' },
  { id: 'tongkol-balado', name: 'Ikan Tongkol Balado', category: 'lauk', price: 15000, emoji: '🐟' },
  { id: 'telur-balado', name: 'Telur Balado', category: 'lauk', price: 8000, emoji: '🥚' },

  // Pendamping
  { id: 'nasi-putih', name: 'Nasi Putih', category: 'pendamping', price: 6000, emoji: '🍚' },
  { id: 'telur-dadar', name: 'Telur Dadar Padang', category: 'pendamping', price: 9000, emoji: '🍳' },
  { id: 'perkedel', name: 'Perkedel Kentang', category: 'pendamping', price: 5000, emoji: '🥔' },
  { id: 'kerupuk-jangek', name: 'Kerupuk Kulit / Jangek', category: 'pendamping', price: 5000, emoji: '🍘' },

  // Sayur & Sambal
  { id: 'gulai-nangka', name: 'Gulai Nangka & Singkong', category: 'sayur', price: 6000, emoji: '🥬' },
  { id: 'sambal-ijo', name: 'Sambal Ijo', category: 'sayur', price: 3000, emoji: '🫑' },

  // Minuman
  { id: 'es-teh', name: 'Es Teh Manis', category: 'minuman', price: 5000, emoji: '🧋', tag: 'Favorit' },
  { id: 'teh-tawar', name: 'Teh Tawar Hangat', category: 'minuman', price: 3000, emoji: '🍵' },
  { id: 'es-jeruk', name: 'Es Jeruk', category: 'minuman', price: 8000, emoji: '🍊' },
  { id: 'kopi-hitam', name: 'Kopi Hitam', category: 'minuman', price: 6000, emoji: '☕' },
];

export const MENU_ITEMS: MenuItem[] = RAW_MENU_ITEMS.map((item) => ({
  ...item,
  image: getMenuImage(item.name),
}));
