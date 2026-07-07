"use client"

import * as React from "react"

import { ScrollProgress } from "@/components/scroll-progress"
import { HeroSlider } from "@/components/hero-slider"
import { TrustBadges } from "@/components/trust-badges"
import { ProductCarousel } from "@/components/product-carousel"
import { ProductSection } from "@/components/product-section"
import { AboutSection } from "@/components/about-section"
import { ServicesSection } from "@/components/services-section"
import { SearchModal } from "@/components/search-modal"
import { OtpLoginModal } from "@/components/otp-login-modal"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { OrderTrackingModal } from "@/components/order-tracking-modal"
import { WishlistDrawer } from "@/components/wishlist-drawer"
import { CompareDrawer } from "@/components/compare-drawer"
import { NotificationCenter } from "@/components/notification-center"
import { BackToTop } from "@/components/back-to-top"

import { FaqSection } from "@/components/faq-section"

import { FlashSaleSection } from "@/components/flash-sale-section"

export default function Home() {
  const [discounted, setDiscounted] = React.useState<any[]>([])
  const [newProducts, setNewProducts] = React.useState<any[]>([])
  const [featured, setFeatured] = React.useState<any[]>([])

  const refreshHomeProducts = React.useCallback(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        const items = data.products ?? []
        setDiscounted(
          items
            .filter((p: any) => p.oldPrice && p.oldPrice > p.price)
            .slice(0, 4),
        )
        setNewProducts(items.filter((p: any) => p.isNew).slice(0, 8))
        setFeatured(items.filter((p: any) => p.featured).slice(0, 8))
      })
      .catch((err) => console.error("[homepage] products fetch failed:", err))
  }, [])

  React.useEffect(() => {
    refreshHomeProducts()
    const handler = () => refreshHomeProducts()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
    }
  }, [refreshHomeProducts])

  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <ScrollProgress />
      <main className="flex-1">
        {/* Hero */}
        <section id="home">
          <HeroSlider />
        </section>

         {/* Spacer */}
         <div className="h-6" />

          {/* Amazing discount section with timer */}
          {discounted.length > 0 && (
            <FlashSaleSection products={discounted} />
          )}

          {/* Main products section with filters (id="products") */}
         <ProductSection />

        {/* New arrivals carousel */}
        {newProducts.length > 0 && (
          <ProductCarousel
            title="جدیدترین محصولات"
            subtitle="تازه‌های رسیداده‌شده به فروشگاه"
            products={newProducts}
            icon="Sparkles"
          />
        )}

        {/* Services */}
        <ServicesSection />

        {/* Featured carousel */}
        {featured.length > 0 && (
          <ProductCarousel
            title="انتخاب ایران افق | Iran Ofogh"
            subtitle="محصولات منتخب و حرفه‌ای"
            products={featured}
            icon="Crown"
          />
         )}

        
        {/* About (moved before footer) */}
        <AboutSection />

        <FaqSection />

</main>

      {/* Overlays & interactive layers */}
      <SearchModal />
      <OtpLoginModal />
      <ProductDetailModal />
      <OrderTrackingModal />
      <WishlistDrawer />
      <CompareDrawer />
      <NotificationCenter />
      <BackToTop />
    </div>
  )
}
