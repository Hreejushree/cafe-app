import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],
  addItem: (product) => {
    set((state) => {
      const existing = state.items.find((i) => i.id === product.id)
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        }
      }
      return { items: [...state.items, { ...product, quantity: 1 }] }
    })
  },
  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((i) => i.id !== productId),
    }))
  },
  updateQuantity: (productId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.id !== productId) }
      }
      return {
        items: state.items.map((i) =>
          i.id === productId ? { ...i, quantity } : i
        ),
      }
    })
  },
  clearCart: () => set({ items: [] }),
  get cartTotal() {
    return get().items.reduce((total, item) => total + parseFloat(item.price) * item.quantity, 0)
  },
}))
