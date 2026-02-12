export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: 'food' | 'drink' | 'snack' | 'custom';
  image: string;
  stock: number;
}

export interface CartItem extends MenuItem {
  qty: number;
}

export interface Order {
  id: string;
  date: string; // ISO String
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'qris';
  cashReceived: number;
  change: number;
}

export interface SavedCart {
  id: string;
  items: CartItem[];
  customerName?: string; // Optional identifier
  date: Date;
}