import { ScrollProgress } from "@/components/scroll-progress"
import { Suspense } from "react"
import { ProductSection } from "@/components/product-section"
import { SearchModal } from "@/components/search-modal"
import { OtpLoginModal } from "@/components/otp-login-modal"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { OrderTrackingModal } from "@/components/order-tracking-modal"
import { WishlistDrawer } from "@/components/wishlist-drawer"
import { CompareDrawer } from "@/components/compare-drawer"
import { NotificationCenter } from "@/components/notification-center"
import { BackToTop } from "@/components/back-to-top"
import { ProductsContent } from "@/components/products-content"

export const metadata = {
  title: "لیست محصولات | ایران افق | Iran Ofogh",
  description: "همه محصولات ایران افق | Iran Ofogh — ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
}

export default function ProductsPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background" dir="rtl">
      <ScrollProgress />
      <main className="flex-1">
        <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>}>
          <ProductsContent />
        </Suspense>
      </main>
      <BackToTop />
      <SearchModal />
      <OtpLoginModal />
      <ProductDetailModal />
      <OrderTrackingModal />
      <WishlistDrawer />
      <CompareDrawer />
      <NotificationCenter />
    </div>
  )
}
