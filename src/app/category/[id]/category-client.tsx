"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { categories } from "@/data/site-data"
import { ProductCard } from "@/components/product-card"
import { ScrollProgress } from "@/components/scroll-progress"
import { SearchModal } from "@/components/search-modal"
import { OtpLoginModal } from "@/components/otp-login-modal"
import { ProductDetailModal } from "@/components/product-detail-modal"
import { OrderTrackingModal } from "@/components/order-tracking-modal"
import { WishlistDrawer } from "@/components/wishlist-drawer"
import { CompareDrawer } from "@/components/compare-drawer"
import { NotificationCenter } from "@/components/notification-center"
import { BackToTop } from "@/components/back-to-top"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Product } from "@/lib/types"
import type { CategoryId } from "@/lib/types"

const VALID_IDS: CategoryId[] = ["projector", "security", "solar", "pc"]

interface CategoryPageClientProps {
  id: string
  cat: {
    id: string
    name: string
    description: string
    color: string
  } | null
}

export function CategoryPageClient({ id, cat }: CategoryPageClientProps) {
  const router = useRouter()
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)

  const loadCategory = React.useCallback(() => {
    if (!id || !VALID_IDS.includes(id as CategoryId)) return
    setLoading(true)
    fetch(`/api/products?category=${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  React.useEffect(() => {
    loadCategory()
    const handler = () => loadCategory()
    if (typeof window !== "undefined") {
      window.addEventListener("products-changed", handler as EventListener)
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("products-changed", handler as EventListener)
      }
    }
  }, [loadCategory])

  if (!cat) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-lg text-muted-foreground">دسته‌بندی یافت نشد</p>
          <Button onClick={() => router.push("/")}>بازگشت به صفحه اصلی</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background" dir="rtl">
      <ScrollProgress />
      <main className="flex-1">
        {/* Hero */}
        <section className={`relative overflow-hidden bg-gradient-to-br ${cat.color} px-4 py-12 sm:py-16`}>
          <div className="mx-auto max-w-7xl">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/")}
              className="mb-4 h-7 gap-1 px-2 text-xs text-slate-900 hover:bg-black/10"
            >
              <ArrowLeft size={14} className="ml-1" />
              بازگشت
            </Button>
            <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{cat.name}</h1>
            <p className="mt-2 max-w-2xl text-base text-white/80">{cat.description}</p>
          </div>
        </section>

        {/* Products */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-lg text-muted-foreground">محصولی در این دسته‌بندی یافت نشد</p>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-muted-foreground">{products.length} محصول</p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {products.map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 4} />
                ))}
              </div>
            </>
          )}
        </section>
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
