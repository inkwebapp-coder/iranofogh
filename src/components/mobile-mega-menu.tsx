"use client"

import * as React from "react"
import { Icon } from "@/components/icon"
import { Button } from "@/components/ui/button"
import { getProductsByCategory } from "@/data/products"
import { brands, categories } from "@/data/site-data"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { toast } from "sonner"
import type { CategoryId } from "@/lib/types"

interface MobileMegaMenuProps {
  category: CategoryId
  onClose: () => void
}

export function MobileMegaMenu({ category, onClose }: MobileMegaMenuProps) {
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const setDetail = useUIStore((s) => s.setDetail)
  const addItem = useCartStore((s) => s.addItem)

  const cat = categories.find((c) => c.id === category)
  const topProducts = React.useMemo(
    () =>
      getProductsByCategory(category)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4),
    [category],
  )
  const bestSellers = React.useMemo(
    () =>
      getProductsByCategory(category)
        .sort(
          (a, b) =>
            Number(b.bestSeller ?? false) - Number(a.bestSeller ?? false) ||
            b.reviewCount - a.reviewCount,
        )
        .slice(0, 3),
    [category],
  )
  const categoryBrands = brands.filter(
    (b) => b.category === category || b.category === "multi",
  )

  const handleViewAll = () => {
    setActiveCategory(category)
    onClose()
    if (typeof window !== "undefined") {
      const el = document.getElementById("products")
      el?.scrollIntoView({ behavior: "smooth" })
    }
  }

  const handlePickProduct = (id: string) => {
    const product = getProductsByCategory(category).find((p) => p.id === id)
    if (product) {
      setDetail(product)
      onClose()
    }
  }

  const handleAddBestSellerToCart = (
    e: React.MouseEvent,
    product: (typeof bestSellers)[number],
  ) => {
    e.stopPropagation()
    addItem(product, 1)
  }

  if (!cat) return null

  return (
    <div>
      {/* Back button */}
      <div className="sticky top-0 z-10 border-b border-slate-100 bg-white p-3">
        <button
          type="button"
          onClick={() => onClose()}
          className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-primary"
        >
          <Icon name="ArrowRight" size={16} />
          بازگشت به منو
        </button>
      </div>

      {/* Category header */}
      <div className={cn("p-3 text-white", cat.color)}>
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-white/15 p-1 ring-1 ring-white/25">
            <Icon name={cat.icon} size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold">{cat.name}</h3>
            <p className="text-[10px] text-white/85">{cat.tagline}</p>
          </div>
        </div>
        <Button
          type="button"
          onClick={handleViewAll}
          className="mt-2 w-full gap-1 bg-white/95 text-slate-900 hover:bg-white text-xs"
          size="sm"
        >
          مشاهده همه محصولات
        </Button>
      </div>

      {/* Top products */}
      <div className="p-3">
        <p className="mb-2 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
          <Icon name="Eye" size={12} />
          محصولات پربازدید
        </p>
         <ul className="space-y-1.5">
           {topProducts.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => handlePickProduct(p.id)}
                className="flex w-full items-center gap-2 rounded-lg border border-slate-100 bg-white p-2 text-right transition-colors hover:border-primary/30 hover:bg-slate-50"
              >
                <div className="flex-1 min-w-0">
                  <p className="truncate text-xs font-medium text-slate-800">{p.name}</p>
                  <div className="mt-0.5 flex items-center gap-1">
                    <span className="text-[10px] text-amber-500">★ {toPersianDigits(p.rating.toFixed(1))}</span>
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-violet-600">{formatPrice(p.price)}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Brands */}
      <div className="border-t border-slate-100 p-3">
        <p className="mb-1.5 text-[10px] font-semibold text-slate-500">برندهای موجود</p>
         <div className="flex flex-wrap gap-1">
           {categoryBrands.map((b) => (
            <span
              key={b.id}
              className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700"
            >
              {b.nameFa ?? b.name}
            </span>
          ))}
        </div>
      </div>

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <div className="border-t border-slate-100 p-3">
          <p className="mb-2 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
            <Icon name="Flame" size={12} className="text-amber-500" />
            پرفروش‌ترین‌ها
          </p>
           <ul className="space-y-1.5">
             {bestSellers.map((p, idx) => (
              <li key={p.id}>
                <div className="rounded-lg border border-slate-100 bg-slate-50/40 p-2">
                  <button
                    type="button"
                    onClick={() => handlePickProduct(p.id)}
                    className="flex w-full items-center gap-2 text-right"
                  >
                    <span className="relative shrink-0">
                      <span className="absolute -top-1 -right-1 grid size-3.5 place-items-center rounded-full bg-amber-500 text-[7px] font-bold text-white">
                        {toPersianDigits(idx + 1)}
                      </span>
                      <div className="h-9 w-9 rounded bg-slate-200" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-slate-800">{p.name}</p>
                      <p className="mt-0.5 text-[10px] font-bold text-violet-600">{formatPrice(p.price)}</p>
                    </div>
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={(e) => handleAddBestSellerToCart(e, p)}
                    className="mt-1.5 h-6 w-full gap-1 bg-gradient-to-l from-violet-600 to-purple-600 text-[10px] text-white"
                  >
                    <Icon name="ShoppingCart" size={12} />
                    افزودن به سبد
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
