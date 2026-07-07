"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { MobileNav } from "@/components/mobile-nav"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { BackToTop } from "@/components/back-to-top"
import { SiteFooter } from "@/components/site-footer"

const HIDDEN_PATHS = ["/admin", "/blog"]

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const hide = HIDDEN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const isHome = pathname === "/"

  return (
    <>
      {!hide && <SiteHeader />}
      <div className="w-full">
        {!hide && <div className="h-14 md:h-[84px]" />}
        {!hide && <MobileBottomNav />}
        <main className={hide ? "" : "pt-4 sm:pt-6 md:pt-8 pb-16 md:pb-0"}>
          {children}
        </main>
        {!hide && <MobileNav />}
        {isHome && <SiteFooter />}
        {!hide && <BackToTop />}
      </div>
    </>
  )
}
