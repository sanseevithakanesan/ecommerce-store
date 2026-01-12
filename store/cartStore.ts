import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: number;
  title: string;
  price: number;
  discount: number;
  image: string;
  quantity: number;
  stock: number;
  slug: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getSubtotal: () => number;
  getDiscount: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) => {
        console.log('cartstore',item)
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id);
          
          if (existingItem) {
            // Update quantity if item exists
            const newQuantity = existingItem.quantity + item.quantity;
            if (newQuantity > item.stock) {
              // Show error or limit to max stock
              return {
                items: state.items.map((i) =>
                  i.id === item.id
                    ? { ...i, quantity: item.stock }
                    : i
                ),
              };
            }
            
            return {
              items: state.items.map((i) =>
                i.id === item.id
                  ? { ...i, quantity: newQuantity }
                  : i
              ),
            };
          } else {
            // Add new item
            return {
              items: [...state.items, item],
            };
          }
        });
      },
      
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      
      updateQuantity: (id, quantity) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(quantity, item.stock) }
              : item
          ),
        }));
      },
      
      clearCart: () => {
        set({ items: [] });
      },
      
      getTotal: () => {
        const items = get().items;
        return items.reduce((total, item) => {
          const discountedPrice = item.price * (1 - item.discount / 100);
          return total + discountedPrice * item.quantity;
        }, 0);
      },
      
      getSubtotal: () => {
        const items = get().items;
        return items.reduce((total, item) => {
          return total + item.price * item.quantity;
        }, 0);
      },
      
      getDiscount: () => {
        const subtotal = get().getSubtotal();
        const total = get().getTotal();
        return subtotal - total;
      },
      
      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);