"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "@/lib/types"
import { useUIStore } from "@/store/ui-store"

export interface CartItem {
  id: string
  productId: string
  name: string
  nameEn: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  image?: string
  qty: number
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  addItem: (product: Product, qty?: number) => void
  removeItem: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  clear: () => void
  setOpen: (open: boolean) => void
  toggle: () => void
  totalItems: () => number
  totalPrice: () => number
  totalSavings: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (product, qty = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === product.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === product.id ? { ...i, qty: i.qty + qty } : i,
              ),
              isOpen: true,
            }
          }
          return {
          items: [
                ...state.items,
                {
                  id: `${product.id}-${Date.now()}`,
                  productId: product.id,
                  name: product.name,
                  nameEn: product.nameEn,
                  brand: product.brand,
                  category: product.category,
                  subCategory: product.subCategory,
                  price: product.price,
                  oldPrice: product.oldPrice,
                  image: product.image,
                  qty,
                },
              ],
            isOpen: true,
          }
        })
        // Bridge to the UI store so the cart drawer (which reads ui-store) opens
        useUIStore.getState().setCartOpen(true)
      },
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),
      updateQty: (productId, qty) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, qty) } : i))
            .filter((i) => i.qty > 0),
        })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ isOpen: open }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
      totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
      totalPrice: () => get().items.reduce((sum, i) => sum + i.price * i.qty, 0),
      totalSavings: () =>
        get().items.reduce(
          (sum, i) => sum + (i.oldPrice ? (i.oldPrice - i.price) * i.qty : 0),
          0,
        ),
    }),
    { name: "iran-ofogh-cart" },
  ),
)
