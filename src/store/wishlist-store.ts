"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product } from "@/lib/types"

export interface WishlistItem {
  productId: string
  name: string
  brand: string
  category: string
  subCategory: string
  price: number
  oldPrice?: number
  addedAt: number
}

interface WishlistState {
  items: WishlistItem[]
  isOpen: boolean
  toggleItem: (product: Product) => void
  removeItem: (productId: string) => void
  clear: () => void
  has: (productId: string) => boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      toggleItem: (product) =>
        set((state) => {
          const exists = state.items.some((i) => i.productId === product.id)
          if (exists) {
            return { items: state.items.filter((i) => i.productId !== product.id) }
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                name: product.name,
                brand: product.brand,
                category: product.category,
                subCategory: product.subCategory,
                price: product.price,
                oldPrice: product.oldPrice,
                addedAt: Date.now(),
              },
            ],
          }
        }),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
      has: (productId) => get().items.some((i) => i.productId === productId),
      setOpen: (open) => set({ isOpen: open }),
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    { name: "iran-ofogh-wishlist" },
  ),
)
