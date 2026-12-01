export type MenuCategory = 'lauk' | 'pendamping' | 'sayur' | 'minuman';

export type CategoryFilter = 'all' | MenuCategory;

export interface CategoryOption {
  id: CategoryFilter;
  label: string;
}

export interface CategoryStyle {
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
  cardTint: string;
  dot: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  emoji: string;
  image?: string;
  tag?: string;
}

export interface CartItem extends MenuItem {
  qty: number;
  note?: string;
}

export type OrderType = 'dine-in' | 'takeaway';

export type PaymentMethod = 'tunai' | 'qris';

export interface CreateOrderPayload {
  orderNumber: number;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  items: Array<{
    menuId: string;
    name: string;
    price: number;
    qty: number;
    note?: string;
  }>;
  totalAmount: number;
}

export interface OrderResponse {
  success: boolean;
  orderNumber: number;
  createdAt: string;
}
