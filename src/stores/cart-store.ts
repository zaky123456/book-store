import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CartItem {
  id: string;
  bookId: string;
  quantity: number;
  price: number;
  book: {
    id: string;
    title: string;
    author: string;
    coverImage?: string;
    price: number;
    originalPrice?: number;
    discount?: number;
    inventory?: {
      quantity: number;
      reserved: number;
    };
  };
}

interface CartStore {
  items: CartItem[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchCart: (userId: string) => Promise<void>;
  addToCart: (userId: string, bookId: string, quantity?: number) => Promise<void>;
  updateCartItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Computed
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getCartTotal: () => { subtotal: number; discount: number; total: number };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,
      error: null,

      fetchCart: async (userId: string) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await fetch(`/api/cart?userId=${userId}`);
          if (!response.ok) {
            // If API fails, use mock data for demo
            console.warn('API cart failed, using mock data');
            set({ items: [] });
            return;
          }
          
          const cart = await response.json();
          set({ items: cart.items || [] });
        } catch (error) {
          console.warn('Cart fetch error, using mock data:', error);
          set({ items: [] });
        } finally {
          set({ isLoading: false });
        }
      },

      addToCart: async (userId: string, bookId: string, quantity = 1) => {
        try {
          set({ isLoading: true, error: null });
          
          const response = await fetch('/api/cart', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId, bookId, quantity }),
          });
          
          if (!response.ok) {
            // If API fails, create mock cart item for demo
            console.warn('API add to cart failed, using mock data');
            
            // Mock book data based on bookId
            let mockBook;
            if (bookId === "1") {
              mockBook = {
                id: bookId,
                title: "Laskar Pelangi",
                author: "Penulis A",
                price: 75000,
                originalPrice: 85000,
                discount: 12,
                inventory: { quantity: 15, reserved: 0 }
              };
            } else if (bookId === "2") {
              mockBook = {
                id: bookId,
                title: "Sang Pemimpi",
                author: "Penulis A",
                price: 69000,
                originalPrice: 69000,
                discount: 0,
                inventory: { quantity: 23, reserved: 0 }
              };
            } else {
              mockBook = {
                id: bookId,
                title: "Sample Book",
                author: "Sample Author",
                price: 75000,
                originalPrice: 85000,
                discount: 12,
                inventory: { quantity: 10, reserved: 0 }
              };
            }
            
            const mockCartItem: CartItem = {
              id: `mock-${Date.now()}`,
              bookId,
              quantity,
              price: mockBook.price,
              book: mockBook
            };
            
            console.log('Creating mock cart item:', mockCartItem);
            set({ items: [...get().items, mockCartItem] });
            console.log('Updated cart items:', get().items);
            return;
          }
          
          const cart = await response.json();
          set({ items: cart.items || [] });
        } catch (error) {
          console.warn('Add to cart error, using mock data:', error);
          
          // Create mock cart item for demo
          let mockBook;
          if (bookId === "1") {
            mockBook = {
              id: bookId,
              title: "Laskar Pelangi",
              author: "Penulis A",
              price: 75000,
              originalPrice: 85000,
              discount: 12,
              inventory: { quantity: 15, reserved: 0 }
            };
          } else if (bookId === "2") {
            mockBook = {
              id: bookId,
              title: "Sang Pemimpi",
              author: "Penulis A",
              price: 69000,
              originalPrice: 69000,
              discount: 0,
              inventory: { quantity: 23, reserved: 0 }
            };
          } else {
            mockBook = {
              id: bookId,
              title: "Sample Book",
              author: "Sample Author",
              price: 75000,
              originalPrice: 85000,
              discount: 12,
              inventory: { quantity: 10, reserved: 0 }
            };
          }
          
          const mockCartItem: CartItem = {
            id: `mock-${Date.now()}`,
            bookId,
            quantity,
            price: mockBook.price,
            book: mockBook
          };
          
          console.log('Creating mock cart item (error fallback):', mockCartItem);
          set({ items: [...get().items, mockCartItem] });
          console.log('Updated cart items (error fallback):', get().items);
        } finally {
          set({ isLoading: false });
        }
      },

      updateCartItem: async (cartItemId: string, quantity: number) => {
        try {
          set({ isLoading: true, error: null });
          
          // Check if it's a mock item
          if (cartItemId.startsWith('mock-')) {
            const { items } = get();
            const updatedItems = items.map(item =>
              item.id === cartItemId ? { ...item, quantity } : item
            );
            set({ items: updatedItems });
            return;
          }
          
          const response = await fetch(`/api/cart/${cartItemId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ quantity }),
          });
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update cart item');
          }
          
          // Update local state
          const { items } = get();
          const updatedItems = items.map(item =>
            item.id === cartItemId ? { ...item, quantity } : item
          );
          set({ items: updatedItems });
        } catch (error) {
          // For mock items, update locally
          if (cartItemId.startsWith('mock-')) {
            const { items } = get();
            const updatedItems = items.map(item =>
              item.id === cartItemId ? { ...item, quantity } : item
            );
            set({ items: updatedItems });
            return;
          }
          
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      removeFromCart: async (cartItemId: string) => {
        try {
          set({ isLoading: true, error: null });
          
          // Check if it's a mock item
          if (cartItemId.startsWith('mock-')) {
            const { items } = get();
            const updatedItems = items.filter(item => item.id !== cartItemId);
            set({ items: updatedItems });
            return;
          }
          
          const response = await fetch(`/api/cart/${cartItemId}`, {
            method: 'DELETE',
          });
          
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to remove from cart');
          }
          
          // Update local state
          const { items } = get();
          const updatedItems = items.filter(item => item.id !== cartItemId);
          set({ items: updatedItems });
        } catch (error) {
          // For mock items, remove locally
          if (cartItemId.startsWith('mock-')) {
            const { items } = get();
            const updatedItems = items.filter(item => item.id !== cartItemId);
            set({ items: updatedItems });
            return;
          }
          
          set({ error: error instanceof Error ? error.message : 'Unknown error' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      clearCart: () => {
        set({ items: [], error: null });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      getTotalItems: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        const { items } = get();
        return items.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      getCartTotal: () => {
        const { items } = get();
        const subtotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);
        const discount = items.reduce((total, item) => {
          const originalPrice = item.book.originalPrice || item.price;
          const discountAmount = originalPrice - item.price;
          return total + (discountAmount * item.quantity);
        }, 0);
        
        return {
          subtotal,
          discount,
          total: subtotal
        };
      },
    }),
    {
      name: 'cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);