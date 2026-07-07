"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ShoppingCart, Flame, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { Icon } from "@/components/icon"
import { ProductVisual, BrandBadge } from "@/components/product-visual"
import { Button } from "@/components/ui/button"
import { getProductsByCategory } from "@/data/products"
import { brands, categories } from "@/data/site-data"
import { cn, formatPrice, toPersianDigits } from "@/lib/utils"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import type { CategoryId } from "@/lib/types"

interface MegaMenuProps {
  category: CategoryId
  open: boolean
  onClose: () => void
}

export function MegaMenu({ category, open, onClose }: MegaMenuProps) {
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
  // Best sellers: products flagged `bestSeller` first, then by review count.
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
    onClose()
    window.location.href = `/category/${category}`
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
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="absolute right-0 top-full z-50 mt-1 w-[min(38rem,calc(100vw-2rem))]"
          onMouseLeave={onClose}
        >
          <div className="overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-xl ring-1 ring-black/5">
            <div className="grid grid-cols-1 md:grid-cols-[8.5rem_1fr_1fr]">
              {/* Left column: category info */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04, duration: 0.25 }}
                className={cn(
                  "relative flex flex-col justify-between gap-2 bg-gradient-to-br p-2.5 text-white",
                  cat.color,
                )}
              >
                <div className="relative z-10">
                  <div className="mb-1.5 inline-flex rounded-md bg-white/15 p-1 ring-1 ring-white/25 backdrop-blur-sm">
                    <Icon name={cat.icon} size={16} />
                  </div>
                  <h3 className="text-sm font-bold">{cat.name}</h3>
                  <p className="mt-0.5 text-[10px] font-medium text-white/85">
                    {cat.tagline}
                  </p>
                  <p className="mt-1.5 text-[9px] leading-3.5 text-white/80 line-clamp-3">
                    {cat.description}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={handleViewAll}
                  className="group relative z-10 w-fit gap-0.5 bg-white/95 text-slate-900 hover:bg-white"
                  size="sm"
                >
                  مشاهده همه
                  <ChevronLeft className="size-3 transition-transform group-hover:-translate-x-0.5" />
                </Button>
                {/* decorative */}
                <div className="pointer-events-none absolute -bottom-3 -left-3 opacity-15">
                  <Icon name={cat.icon} size={70} />
                </div>
              </motion.div>

              {/* Middle column: top viewed products */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.25 }}
                className="p-2.5"
              >
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                  <Icon name="Eye" size={11} />
                  محصولات پربازدید
                </p>
                <ul className="grid grid-cols-1 gap-1">
                  {topProducts.map((p, idx) => (
                    <motion.li
                      key={p.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + idx * 0.05, duration: 0.22 }}
                    >
                      <button
                        type="button"
                        onClick={() => handlePickProduct(p.id)}
                        className="group flex w-full items-center gap-1.5 rounded-md p-1 text-right transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
<div className="w-10 shrink-0 overflow-hidden rounded">
                          </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[10px] font-medium text-slate-800 group-hover:text-primary">
                            {p.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1">
                            <BrandBadge
                              brand={p.brand}
                              category={p.category}
                            />
                            <span className="text-[8px] text-amber-500">
                              ★ {toPersianDigits(p.rating.toFixed(1))}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[9px] font-bold text-primary">
                            {formatPrice(p.price)}
                          </p>
                        </div>
                      </button>
                    </motion.li>
                  ))}
                </ul>

                {/* Brand chips */}
                <div className="mt-2 border-t border-slate-100 pt-1.5">
                  <p className="mb-1 text-[9px] font-semibold text-slate-500">
                    برندها
                  </p>
                  <div className="flex flex-wrap gap-0.5">
                     {categoryBrands.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-medium text-slate-700"
                      >
                        {b.name}
                        {b.nameFa ? (
                          <span className="mr-0.5 text-slate-400">
                            ({b.nameFa})
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Right column: best sellers (NEW) */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.25 }}
                className="border-t border-slate-100 p-2.5 md:border-r md:border-t-0"
              >
                <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                  <Flame className="size-2.5 text-amber-500" />
                  پرفروش‌ترین‌ها
                </p>
                <ul className="space-y-1">
                   {bestSellers.map((p, idx) => (
                    <motion.li
                      key={p.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 + idx * 0.05, duration: 0.22 }}
                      className="group rounded-md border border-slate-100 bg-slate-50/40 p-1 transition-colors hover:border-primary/30 hover:bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => handlePickProduct(p.id)}
                        className="flex w-full items-center gap-1.5 text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded"
                      >
<div className="relative w-9 shrink-0 overflow-hidden rounded">
                          <span className="absolute right-0.5 top-0.5 grid size-3 place-items-center rounded-full bg-amber-500 text-[7px] font-bold text-white shadow-sm">
                            {toPersianDigits(idx + 1)}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-[9px] font-semibold text-slate-800 group-hover:text-primary">
                            {p.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1">
                            <BrandBadge
                              brand={p.brand}
                              category={p.category}
                            />
                          </div>
                          <p className="mt-0.5 text-[9px] font-bold text-primary">
                            {formatPrice(p.price)}
                          </p>
                        </div>
                      </button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={(e) => handleAddBestSellerToCart(e, p)}
                        className="mt-1 h-5 w-full gap-0.5 bg-gradient-to-l from-violet-600 to-purple-600 text-[8px] text-white hover:from-violet-700 hover:to-purple-700"
                      >
                        <ShoppingCart className="size-2" />
                        افزودن
                      </Button>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </div>

            {/* Promotional banner at the bottom */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.25 }}
              className="relative flex items-center justify-between gap-2 overflow-hidden bg-gradient-to-l from-amber-500 via-orange-500 to-rose-500 px-2.5 py-1.5"
            >
              {/* Decorative shapes */}
              <div className="pointer-events-none absolute -right-4 -top-6 size-12 rounded-full bg-white/15 blur-xl" />
              <div className="pointer-events-none absolute -left-2 -bottom-8 size-16 rounded-full bg-white/10 blur-2xl" />

              <div className="relative flex items-center gap-1.5 text-white">
                <span className="grid size-5 place-items-center rounded bg-white/20 ring-1 ring-white/30">
                  <Flame className="size-3" />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold leading-none">
                    تا {toPersianDigits(30)}٪ تخفیف
                  </p>
                  <p className="mt-0.5 text-[8px] text-white/90">
                    روی محصولات منتخب این دسته — فرصت محدود
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleViewAll}
                className="relative inline-flex items-center gap-0.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-amber-700 shadow-sm transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                مشاهده همه
                <ArrowLeft className="size-2.5" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
