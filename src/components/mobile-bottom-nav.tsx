"use client"

import { Home, Newspaper, User } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useUIStore } from "@/store/ui-store"
import { useCartStore } from "@/store/cart-store"
import { useUserStore } from "@/store/user-store"
import { cn } from "@/lib/utils"

export function MobileBottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const setOtpLoginOpen = useUIStore((s) => s.setOtpLoginOpen)
  const isUserAuth = useUserStore((s) => s.isAuthenticated)
  const isHome = pathname === "/"

  const handleNav = (href: string) => {
    if (href === "#home") {
      if (pathname === "/") {
        window.scrollTo({ top: 0, behavior: "smooth" })
      } else {
        router.push("/")
      }
    } else if (href.startsWith("/")) {
      router.push(href)
    } else {
      const id = href.replace("#", "")
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    }
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 w-full border-t border-slate-200 bg-white/95 backdrop-blur-sm md:hidden"
      dir="rtl"
    >
      <div className={cn("flex items-center justify-between px-3 py-1", isHome ? "gap-0" : "")}>
        <button
          type="button"
          onClick={() => handleNav("/")}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 transition-colors",
            isActive("/") ? "text-violet-600" : "text-slate-500",
          )}
        >
          <Home className="size-5" />
          <span className="text-[10px] font-medium leading-none">خانه</span>
        </button>

        {isHome && (
          <>
            <Link
              href="/blog"
              title="وبلاگ ایران افق"
              className={cn(
                "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 transition-colors",
                isActive("/blog") ? "text-violet-600" : "text-slate-500",
              )}
            >
              <Newspaper className="size-5" />
              <span className="text-[10px] font-medium leading-none">وبلاگ</span>
            </Link>

            {isUserAuth ? (
              <Link
                href="/user"
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 transition-colors",
                  isActive("/user") ? "text-violet-600" : "text-slate-500",
                )}
              >
                <User className="size-5" />
                <span className="text-[10px] font-medium leading-none">حساب کاربری</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setOtpLoginOpen(true)}
                className="flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-white transition-colors hover:text-primary"
              >
                <User className="size-5" />
                <span className="text-[10px] font-medium leading-none">ورود</span>
              </button>
            )}
          </>
        )}
      </div>
    </nav>
  )
}
