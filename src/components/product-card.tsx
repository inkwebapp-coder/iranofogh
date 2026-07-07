"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Star, Eye } from "lucide-react"
import { toast } from "sonner"

import type { Product } from "@/lib/types"
import {
  cn,
  toPersianDigits,
  formatPrice,
  discountPercent,
} from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Icon } from "@/components/icon"
import { ProductVisual } from "@/components/product-visual"
import { ProductCountdown } from "@/components/product-countdown"
import { useCartStore } from "@/store/cart-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useRecentlyViewedStore } from "@/store/recently-viewed-store"
import { useUIStore } from "@/store/ui-store"
import { useShallow } from "zustand/react/shallow"
import Link from "next/link"

interface ProductCardProps {
  product: Product
  className?: string
  flashSale?: boolean
  priority?: boolean
}

export function ProductCard({ product, className, flashSale, priority }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const setDetail = useUIStore((s) => s.setDetail)

  const inWishlist = useWishlistStore(
    useShallow((s) => s.items.some((i) => i.productId === product.id)),
  )
  const toggleWishlist = useWishlistStore((s) => s.toggleItem)

  const addRecentlyViewed = useRecentlyViewedStore((s) => s.add)

  const discount = discountPercent(product.price, product.oldPrice)
  const outOfStock = product.stock <= 0

  React.useEffect(() => {
    const data = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.shortDesc,
      image: product.image ? `https://iranofogh.site${product.image}` : undefined,
      sku: product.id,
      brand: { "@type": "Brand", name: product.brand },
      category: product.category,
      offers: {
        "@type": "Offer",
        url: `https://iranofogh.site/products/${product.slug}`,
        priceCurrency: "IRR",
        price: product.price,
        availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        seller: { "@type": "Organization", name: "ایران افق | Iran Ofogh" },
      },
      ...(product.rating
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.rating,
              reviewCount: product.reviewCount ?? 0,
              bestRating: 5,
              worstRating: 1,
            },
          }
        : {}),
    }
    const el = document.createElement("script")
    el.type = "application/ld+json"
    el.textContent = JSON.stringify(data)
    document.head.appendChild(el)
    return () => { document.head.removeChild(el) }
  }, [product.id])

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (outOfStock) return
    addItem(product, 1)
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDetail(product)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const wasIn = inWishlist
    toggleWishlist(product)
    toast.success(wasIn ? "از علاقه‌مندی‌ها حذف شد" : "به علاقه‌مندی‌ها اضافه شد")
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      className="block h-full w-[96%] mx-auto"
      onClick={() => {
        addRecentlyViewed({
          productId: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          subCategory: product.subCategory,
          price: product.price,
          oldPrice: product.oldPrice,
        })
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        className={cn(
          "group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-300",
          "hover:border-primary/40 hover:shadow-md",
          className,
        )}
      >
        {/* Visual */}
        <div className="relative overflow-hidden">
          <ProductVisual
            category={product.category}
            brand={product.brand}
            name={product.name}
            subCategory={product.subCategory}
            image={product.image}
            size="md"
            priority={priority}
            className="rounded-t-2xl transition-transform duration-500 ease-out group-hover:scale-110"
          />

          {/* Quick View — top-left, always visible on mobile, hover-revealed on desktop */}
          <button
            type="button"
            onClick={handleQuickView}
            aria-label="نمایش سریع محصول"
            title="نمایش سریع"
            className="absolute left-3 top-3 z-10 flex size-9 items-center justify-center rounded-full border border-white/50 bg-white/85 text-slate-700 shadow-sm backdrop-blur-sm opacity-100 transition-all duration-300 hover:bg-white hover:text-primary active:scale-95 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Eye size={16} />
          </button>

          {/* Out-of-stock overlay */}
          {outOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
                ناموجود
              </span>
            </div>
          )}

          {/* Add-to-cart — hover-revealed on desktop */}
          <div className="hidden sm:flex absolute inset-x-0 bottom-0 z-10 items-center justify-center bg-gradient-to-t from-black/60 to-transparent pb-3 pt-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 translate-y-full">
            <Button
              type="button"
              onClick={handleAddToCart}
              disabled={outOfStock}
              size="sm"
              className={cn(
                "flex items-center gap-1.5 shadow-lg transition-transform active:scale-95",
                flashSale
                  ? "bg-emerald-500 text-white hover:bg-emerald-600"
                  : "bg-white text-slate-900 hover:bg-slate-100",
              )}
            >
              <Icon name="ShoppingCart" size={16} />
              {outOfStock ? "ناموجود" : "افزودن به سبد خرید"}
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-2 p-4">
         {/* Name + wishlist */}
         <div className="flex items-start justify-between gap-2">
           <h3 className="line-clamp-2 min-h-[2.5rem] text-sm sm:text-base font-medium leading-snug transition-colors group-hover:text-primary">
             {product.name}
           </h3>
           <Tooltip>
             <TooltipTrigger asChild>
               <button
                 type="button"
                 onClick={handleWishlist}
                 aria-label="افزودن به علاقه‌مندی"
                 className={cn(
                   "shrink-0 flex size-9 items-center justify-center rounded-full border transition-all duration-300 hover:bg-slate-50",
                   inWishlist ? "border-primary text-primary bg-primary/5" : "border-border text-muted-foreground",
                 )}
               >
                 <Icon
                   name="Heart"
                   size={16}
                   className={inWishlist ? "fill-destructive text-destructive" : ""}
                 />
               </button>
             </TooltipTrigger>
             <TooltipContent side="top">
               {inWishlist ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
             </TooltipContent>
           </Tooltip>
          </div>

         {/* Discount badge */}
         {discount > 0 && (
           <div className="flex items-center gap-1.5">
             <span className="rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
               ٪{toPersianDigits(discount)} تخفیف
             </span>
           </div>
         )}

         {/* Brand + subCategory */}
         <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
           <span className="font-semibold text-foreground/80">
             {product.brand}
           </span>
           <span className="text-muted-foreground/50">•</span>
           <span>{product.subCategory}</span>
         </div>

         {/* Rating — simple */}
        <div className="flex items-center gap-1.5 text-xs text-amber-600">
          <Star className="size-3.5 fill-current" />
          <span className="font-semibold">
            {toPersianDigits(product.rating.toFixed(1))}
          </span>
          <span className="text-muted-foreground">
            ({toPersianDigits(product.reviewCount)} نظر)
          </span>
        </div>

        {/* Price */}
        <div className="mt-1 flex flex-wrap items-end gap-2">
          <span className="text-lg font-bold text-violet-600">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && product.oldPrice > product.price && (
            <span className="text-xs text-muted-foreground line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Per-product countdown — flash sale only */}
        {flashSale && (
          <ProductCountdown
            compact
            storageKey={`flash-${product.id}`}
            initialDurationMs={4 * 60 * 60 * 1000 + (product.id.length * 37 * 1000) % (6 * 60 * 60 * 1000)}
            className="mt-2 w-full"
          />
        )}

        {/* Add to cart — mobile: below price with blue border; desktop: hover image button remains omitted here */}
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock}
          size="sm"
          className={cn(
            "flex items-center justify-center gap-2 border-2 border-blue-500 bg-blue-50 text-blue-700 transition-colors hover:bg-blue-100 active:scale-95 sm:hidden",
            flashSale && "border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
            outOfStock && "border-slate-200 bg-slate-100 text-slate-400",
          )}
        >
          <Icon name="ShoppingCart" size={16} />
          {outOfStock ? "ناموجود" : "افزودن به سبد خرید"}
        </Button>
      </div>
    </motion.div>
    </Link>
  )
}

