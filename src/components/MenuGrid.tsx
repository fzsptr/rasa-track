import { useMemo, useState } from 'react';
import { Search, X, Check, ChevronDown, Plus, Bell } from 'lucide-react';
import { CATEGORIES } from '../data/menuData';
import { getCategoryCounts } from '../services/posService';
import type { CategoryFilter, MenuItem } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

interface MenuGridProps {
  items: MenuItem[];
  allItems: MenuItem[];
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  cartMap: Record<string, number>;
  cartLength: number;
  onAddItem: (item: MenuItem) => void;
  onSaveOrder: () => void;
  onCheckout: () => void;
}

export default function MenuGrid({
  items,
  allItems,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartMap,
  cartLength,
  onAddItem,
  onSaveOrder,
  onCheckout,
}: MenuGridProps) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const categoryCounts = useMemo(() => getCategoryCounts(allItems), [allItems]);

  return (
    <section className="flex-1 flex flex-col min-w-0 bg-[#F6F7F8] overflow-hidden">
      {/* Search Bar & Category Pills */}
      <div className="px-3.5 sm:px-5 pt-3.5 sm:pt-4 pb-3 space-y-3 shrink-0">
        <div className="relative bg-white rounded-lg border border-[#EAECEF] flex items-center">
          <Search className="w-4 h-4 text-gray-400 ml-3.5 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari menu di sini"
            className="w-full px-3 py-2.5 text-[13px] bg-transparent focus:outline-none placeholder:text-gray-400"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="mr-3 text-gray-400 hover:text-gray-600 cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <div className="pr-3 pl-2 border-l border-[#EAECEF] text-gray-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EDF7EA] text-[#35941D] border-[#52BA2F]'
                    : 'bg-white text-gray-500 border-[#E5E7EB] hover:border-gray-300'
                }`}
              >
                {isActive && <Check className="w-3.5 h-3.5 text-[#4DB82C]" />}
                <span>
                  {cat.label} ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid */}
      <div className="flex-1 overflow-y-auto px-3.5 sm:px-5 pb-4">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12">
            <p className="text-sm font-medium text-gray-500">Menu tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5">
            {items.map((item) => {
              const qtyInCart = cartMap[item.id] || 0;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onAddItem(item)}
                  className={`relative bg-white rounded-xl p-3.5 text-center transition-all cursor-pointer flex flex-col items-center justify-between border shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-sm active:scale-[0.98] ${
                    qtyInCart > 0
                      ? 'border-[#4DB82C] ring-1 ring-[#4DB82C]/30'
                      : 'border-transparent hover:border-gray-200'
                  }`}
                >
                  {qtyInCart > 0 && (
                    <span className="absolute top-2 right-2 min-w-5 h-5 px-1.5 rounded-full bg-[#4DB82C] text-white text-[11px] font-bold flex items-center justify-center">
                      {qtyInCart}
                    </span>
                  )}

                  <div className="w-full h-20 flex items-center justify-center mb-2">
                    {item.image && !brokenImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-5xl select-none" role="img" aria-label={item.name}>
                        {item.emoji}
                      </span>
                    )}
                  </div>

                  <div className="w-full">
                    <h3 className="text-[13px] font-semibold text-gray-800 leading-snug line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="text-[12px] text-gray-500 mt-0.5">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </button>
              );
            })}

            {/* Add Placeholder Tile like reference */}
            <div className="bg-white rounded-xl p-3.5 flex items-center justify-center min-h-[142px] border border-transparent shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-[#4DB82C]">
              <Plus className="w-7 h-7 stroke-[2.5]" />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar matching reference (Desktop) */}
      <div className="hidden lg:flex px-5 py-3.5 items-center justify-end gap-3 shrink-0">
        <div className="flex-1 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={cartLength === 0}
            onClick={onSaveOrder}
            className="px-6 py-2.5 rounded-full bg-[#F5B400] hover:bg-[#E0A400] disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold text-[13px] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Simpan pesanan
          </button>

          <button
            type="button"
            disabled={cartLength === 0}
            onClick={onCheckout}
            className="px-16 py-2.5 rounded-full bg-[#4DB82C] hover:bg-[#42A324] disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold text-[13px] transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
          >
            Bayar
          </button>
        </div>

        <div className="w-10 h-10 rounded-full bg-[#E5E7EB] text-gray-600 flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" />
        </div>
      </div>
    </section>
  );
}
