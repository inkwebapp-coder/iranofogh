"use client"

import * as React from "react"
import { motion } from "framer-motion"

import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icon"
import { ProductCard } from "@/components/product-card"
import { ProductCountdown } from "@/components/product-countdown"

interface FlashSaleSectionProps {
  products: Product[]
  className?: string
}

export function FlashSaleSection({ products, className }: FlashSaleSectionProps) {
  if (products.length === 0) return null

  return (
    <section className={cn("w-full", className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Single continuous frame for the whole flash sale */}
        <div dir="rtl" className="relative rounded-2xl border-2 border-[#E31E24] bg-white overflow-hidden shadow-sm">
          {/* Red header banner */}
          <div className="flex items-center justify-between gap-3 bg-[#E31E24] px-3 py-2.5 sm:px-5 sm:py-3">
            <div className="flex items-center gap-2">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
                <Icon name="Flame" size={18} className="text-[#E31E24]" />
              </div>
              <h2 className="text-sm font-black text-white sm:text-base [-webkit-text-stroke:1px_rgba(255,255,255,0.2)]">
                تخفیف شگفت‌انگیز
              </h2>
            </div>
            <ProductCountdown />
          </div>

          {/* Products — horizontal scroll on mobile, 4-col grid on desktop */}
          <div className="p-2 sm:p-4">
            <div className="flex gap-2 overflow-x-auto overflow-y-hidden sm:grid sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
               {products.map((p) => (
                 <motion.div
                   key={p.id}
                   initial={{ opacity: 0, y: 10 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   viewport={{ once: true, margin: "-40px" }}
                   transition={{ duration: 0.3 }}
                   className="w-[240px] shrink-0 sm:w-auto sm:shrink"
                 >
                   <div className="fx-hover-shine-card">
                     <ProductCard product={p} className="border-red-200" flashSale />
                   </div>
                 </motion.div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
