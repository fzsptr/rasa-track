import { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Banknote,
  QrCode,
  ShoppingBag,
  Utensils,
  UtensilsCrossed,
  MessageSquarePlus,
  RotateCcw,
  X,
} from 'lucide-react';
import type { CartItem, OrderType, PaymentMethod } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

const QUICK_AMOUNTS = [20000, 50000, 100000] as const;

interface OrderPanelProps {
  orderNumber: number;
  cart: CartItem[];
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onUpdateQty: (id: string, nextQty: number) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckout: (cashReceived: number) => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function OrderPanel({
  orderNumber,
  cart,
  orderType,
  onOrderTypeChange,
  paymentMethod,
  onPaymentMethodChange,
  onUpdateQty,
  onUpdateNote,
  onRemoveItem,
  onClearCart,
  onCheckout,
  isMobileOpen,
  onCloseMobile,
}: OrderPanelProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [customCash, setCustomCash] = useState<string | null>(null);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const cashInputValue =
    cart.length === 0 ? '' : (customCash ?? String(totalPrice));
  const numericCash = Number(cashInputValue) || 0;
  const change = numericCash - totalPrice;
  const canCheckout =
    cart.length > 0 && (paymentMethod === 'qris' || numericCash >= totalPrice);

  const handleCheckoutClick = () => {
    if (!canCheckout) return;
    onCheckout(paymentMethod === 'tunai' ? numericCash : totalPrice);
    setCustomCash(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`${
          isMobileOpen ? 'fixed inset-x-0 bottom-0 top-12 z-40 flex rounded-t-2xl' : 'hidden'
        } lg:static lg:flex w-full lg:w-[370px] xl:w-[400px] bg-white lg:border-l border-[#EAECEF] flex-col shrink-0 shadow-2xl lg:shadow-none`}
      >
        {/* Order Header & Mode Toggle */}
        <div className="p-4 border-b border-[#F1F2F4] space-y-3 shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Pesanan #{orderNumber}
              </h2>
              <p className="text-xs text-gray-500">
                {totalItems > 0 ? `${totalItems} item dipilih` : 'Belum ada pesanan'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onClearCart();
                    setCustomCash(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg lg:hidden cursor-pointer"
                aria-label="Tutup panel pesanan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Dine In vs Takeaway */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#F6F7F8] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => onOrderTypeChange('dine-in')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                orderType === 'dine-in'
                  ? 'bg-white text-[#35941D] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              Makan di Tempat
            </button>
            <button
              type="button"
              onClick={() => onOrderTypeChange('takeaway')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                orderType === 'takeaway'
                  ? 'bg-white text-[#35941D] shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Bungkus
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 divide-y divide-[#F1F2F4]">
          {cart.length === 0 ? (
            <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center py-6">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF7EA] text-[#4DB82C] flex items-center justify-center mb-2.5">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-gray-600">Pilih menu terlebih dahulu</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Klik kartu menu untuk menambahkan ke pesanan
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const isEditing = editingNoteId === item.id;

              return (
                <div key={item.id} className="py-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        {formatRupiah(item.price)} × {item.qty}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center border border-[#EAECEF] rounded-lg bg-[#F6F7F8]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty - 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#35941D] hover:bg-white rounded-l-lg transition-colors cursor-pointer"
                          aria-label={`Kurangi ${item.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-gray-800">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.qty + 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:text-[#35941D] hover:bg-white rounded-r-lg transition-colors cursor-pointer"
                          aria-label={`Tambah ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="w-20 text-right">
                        <p className="text-xs font-bold text-gray-800">
                          {formatRupiah(item.price * item.qty)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Per-Item Note */}
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={item.note ?? ''}
                        onChange={(e) => onUpdateNote(item.id, e.target.value)}
                        onBlur={() => setEditingNoteId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') setEditingNoteId(null);
                        }}
                        placeholder="Catatan menu (mis. kuah pisah, pedas)..."
                        className="flex-1 px-2.5 py-1 text-xs bg-[#F6F7F8] border border-[#4DB82C] rounded-md focus:outline-none placeholder:text-gray-400"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(item.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-[#35941D] transition-colors cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3 h-3 shrink-0" />
                      <span>
                        {item.note ? `Catatan: ${item.note}` : 'Tambah catatan'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary & Smart Payment Selector */}
        <div className="p-4 border-t border-[#EAECEF] bg-[#F6F7F8]/60 space-y-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
              Metode Pembayaran
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onPaymentMethodChange('tunai')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  paymentMethod === 'tunai'
                    ? 'bg-[#EDF7EA] border-[#4DB82C] text-[#35941D]'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <Banknote className="w-4 h-4" />
                Tunai
              </button>
              <button
                type="button"
                onClick={() => onPaymentMethodChange('qris')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  paymentMethod === 'qris'
                    ? 'bg-[#EDF7EA] border-[#4DB82C] text-[#35941D]'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <QrCode className="w-4 h-4" />
                QRIS
              </button>
            </div>
          </div>

          {paymentMethod === 'tunai' && cart.length > 0 && (
            <div className="space-y-2 pt-1">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Uang Diterima (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cashInputValue}
                  onChange={(e) => setCustomCash(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold text-gray-900 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-[#4DB82C]"
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCustomCash(null)}
                  className="py-1.5 px-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-semibold text-gray-700 cursor-pointer"
                >
                  Uang Pas
                </button>
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCustomCash(String(amt))}
                    className="py-1.5 px-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-semibold text-gray-700 cursor-pointer"
                  >
                    {amt / 1000}rb
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white border border-gray-200">
                <span className="text-xs font-semibold text-gray-600">Kembalian</span>
                <span
                  className={`text-sm font-bold ${
                    change >= 0 ? 'text-[#35941D]' : 'text-red-600'
                  }`}
                >
                  {change >= 0 ? formatRupiah(change) : 'Uang kurang'}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-semibold text-gray-600">Total Tagihan</span>
            <span className="text-xl font-extrabold text-gray-900">
              {formatRupiah(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!canCheckout}
            onClick={handleCheckoutClick}
            className="w-full py-3 rounded-full bg-[#4DB82C] hover:bg-[#42A324] disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold text-sm shadow-xs transition-all cursor-pointer disabled:cursor-not-allowed active:scale-[0.99]"
          >
            Bayar Sekarang
          </button>
        </div>
      </aside>
    </>
  );
}
