import { useEffect, useMemo, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import Sidebar, { type NavSection } from './components/Sidebar';
import Header from './components/Header';
import OrderPanel from './components/OrderPanel';
import MenuGrid from './components/MenuGrid';
import PaymentModal from './components/PaymentModal';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { MENU_ITEMS } from './data/menuData';
import { fetchMenus, filterMenus, submitOrder } from './services/posService';
import { formatRupiah } from './utils/formatCurrency';
import type {
  CartItem,
  CategoryFilter,
  CreateOrderPayload,
  MenuItem,
  OrderType,
  PaymentMethod,
} from './types/pos';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('kasir');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  const [isMobileCartOpen, setIsMobileCartOpen] = useState<boolean>(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('tunai');
  const [orderNumber, setOrderNumber] = useState<number>(101);
  const [savedCount, setSavedCount] = useState<number>(0);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [sessionOrders, setSessionOrders] = useState<CreateOrderPayload[]>([]);

  useEffect(() => {
    fetchMenus().then(setMenuItems);
  }, []);

  const filteredItems = useMemo(
    () => filterMenus(menuItems, selectedCategory, searchQuery),
    [menuItems, selectedCategory, searchQuery],
  );

  const cartMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[item.id] = item.qty;
    }
    return map;
  }, [cart]);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart],
  );

  const handleAddItem = (menuItem: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === menuItem.id);
      if (existing) {
        return prev.map((item) =>
          item.id === menuItem.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { ...menuItem, qty: 1 }];
    });
  };

  const handleUpdateQty = (id: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: nextQty } : item)),
    );
  };

  const handleUpdateNote = (id: string, note: string) => {
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note } : item)),
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleSaveOrder = () => {
    if (cart.length === 0) return;
    setSavedCount((prev) => prev + 1);
    setCart([]);
    setOrderNumber((prev) => prev + 1);
  };

  const handleConfirmPayment = async () => {
    const payload: CreateOrderPayload = {
      orderNumber,
      orderType,
      paymentMethod,
      items: cart.map((item) => ({
        menuId: item.id,
        name: item.name,
        price: item.price,
        qty: item.qty,
        note: item.note,
      })),
      totalAmount,
    };

    await submitOrder(payload);

    setSessionOrders((prev) => [...prev, payload]);
    setIsPaymentModalOpen(false);
    setIsMobileCartOpen(false);
    setCart([]);
    setOrderNumber((prev) => prev + 1);
  };

  return (
    <div className="h-dvh flex bg-[#F6F7F8] overflow-hidden">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          savedCount={savedCount}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        {activeNav === 'kasir' ? (
          <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
            <MenuGrid
              items={filteredItems}
              allItems={menuItems}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              cartMap={cartMap}
              cartLength={cart.length}
              onAddItem={handleAddItem}
              onSaveOrder={handleSaveOrder}
              onCheckout={() => setIsPaymentModalOpen(true)}
            />

            <OrderPanel
              orderNumber={orderNumber}
              cart={cart}
              orderType={orderType}
              onOrderTypeChange={setOrderType}
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              onUpdateQty={handleUpdateQty}
              onUpdateNote={handleUpdateNote}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onCheckout={() => {
                setIsMobileCartOpen(false);
                setIsPaymentModalOpen(true);
              }}
              isMobileOpen={isMobileCartOpen}
              onCloseMobile={() => setIsMobileCartOpen(false)}
            />

            {/* Mobile Sticky Cart Bar */}
            <div className="lg:hidden bg-white border-t border-[#EAECEF] px-4 py-3 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsMobileCartOpen(true)}
                className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#EDF7EA] text-[#35941D] flex items-center justify-center relative shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#4DB82C] text-white text-[10px] font-bold flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500 truncate">
                    {totalItems > 0 ? `${totalItems} item dipilih` : 'Belum ada pesanan'}
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {formatRupiah(totalAmount)}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileCartOpen(true)}
                className="px-5 py-2.5 rounded-full bg-[#4DB82C] hover:bg-[#42A324] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Lihat Pesanan
              </button>
            </div>
          </main>
        ) : activeNav === 'dashboard' ? (
          <AnalyticsDashboard sessionOrders={sessionOrders} />
        ) : (
          <main className="flex-1 flex items-center justify-center p-6">
            <div className="bg-white border border-[#EAECEF] rounded-2xl p-8 max-w-md w-full text-center space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4DB82C]">
                Dalam Pengembangan
              </p>
              <h2 className="text-lg font-bold text-gray-900">
                {activeNav === 'riwayat' && 'Riwayat Penjualan'}
                {activeNav === 'menu-hpp' && 'Manajemen Menu & HPP'}
              </h2>
              <p className="text-sm text-gray-500">
                Modul ini akan terhubung dengan backend Express saat pengembangan sprint berikutnya.
              </p>
              <button
                type="button"
                onClick={() => setActiveNav('kasir')}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#4DB82C] hover:bg-[#42A324] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Kembali ke Kasir
              </button>
            </div>
          </main>
        )}
      </div>

      <PaymentModal
        key={`${isPaymentModalOpen}-${totalAmount}-${paymentMethod}`}
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        totalAmount={totalAmount}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        orderType={orderType}
        orderNumber={orderNumber}
        onConfirmPayment={handleConfirmPayment}
      />
    </div>
  );
}
