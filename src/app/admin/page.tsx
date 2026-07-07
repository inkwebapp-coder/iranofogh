"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FileText,
  LogOut,
  Lock,
  Menu,
  X,
  Store,
  Loader2,
  Upload,
  Users,
  Tag,
  Settings,
  BarChart3,
  Calculator,
  Bot,
  Truck,
  Download,
  Sparkles,
  Database,
  Boxes,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { AdminProducts } from "@/components/admin/admin-products"
import { AdminOrders } from "@/components/admin/admin-orders"
import { AdminContent } from "@/components/admin/admin-content"
import { AdminDiscounts } from "@/components/admin/admin-discounts"
import { AdminUsers } from "@/components/admin/admin-users"
import { AdminShipping } from "@/components/admin/admin-shipping"
import { AdminPriceInquiry } from "@/components/admin/admin-price-inquiry"
import { AdminChatBot } from "@/components/admin/admin-chatbot"
import { AdminAI } from "@/components/admin/admin-ai"
import { AdminBlog } from "@/components/admin/admin-blog"
import { AdminDownloads } from "@/components/admin/admin-downloads"
import { AdminBackups } from "@/components/admin/admin-backups"
import { AdminInventory } from "@/components/admin/admin-inventory"
import { ROLE_LABELS, hasPermission } from "@/lib/rbac"
import type { Role } from "@/lib/rbac"

type TabConfigItem = {
  id: string
  label: string
  icon: React.ComponentType<{ size?: number }>
  permission?: string
}

const ALL_TABS: TabConfigItem[] = [
  { id: "dashboard", label: "داشبورد", icon: LayoutDashboard },
  { id: "products", label: "محصولات", icon: Package, permission: "products.read" },
  { id: "orders", label: "سفارش‌ها", icon: ShoppingCart, permission: "orders.read" },
  { id: "users", label: "کاربران", icon: Users, permission: "users.read" },
  { id: "discounts", label: "تخفیف‌ها", icon: Tag, permission: "discounts.read" },
  { id: "shipping", label: "ارسال", icon: Truck, permission: "settings.read" },
  { id: "pricing", label: "استعلام قیمت", icon: Calculator, permission: "products.read" },
  { id: "chatbot", label: "چت بات محصولات", icon: Bot, permission: "products.write" },
  { id: "ai-assistant", label: "هوش مصنوعی", icon: Sparkles, permission: "settings.read" },
  { id: "blog", label: "وبلاگ", icon: FileText, permission: "content.write" },
  { id: "downloads", label: "دانلودها", icon: Download, permission: "content.read" },
  { id: "backups", label: "بکاپ و همگام‌سازی", icon: Database, permission: "orders.read" },
  { id: "inventory", label: "انبارداری", icon: Boxes, permission: "products.read" },
  { id: "content", label: "محتوای سایت", icon: FileText, permission: "content.read" },
  { id: "settings", label: "تنظیمات", icon: Settings, permission: "settings.read" },
  { id: "reports", label: "گزارش‌ها", icon: BarChart3, permission: "reports.read" },
]

const SESSION_KEY = "iran-ofogh-session"
const USERNAME_PLACEHOLDER = "admin"
const PASSWORD_PLACEHOLDER = "admin123"

interface Session {
  id: string
  username: string
  role: Role
  name?: string
}

function getStoredSession(): Session | null {
  // @ts-ignore
  if (typeof window === "undefined") return null
  try {
    // @ts-ignore
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null")
  } catch {
    return null
  }
}

export default function AdminPage() {
  // @ts-ignore
  const [session, setSession] = useState<Session | null>(null)
  // @ts-ignore
  const [showLogin, setShowLogin] = useState(true)
  // @ts-ignore
  const [username, setUsername] = useState("")
  // @ts-ignore
  const [password, setPassword] = useState("")
  // @ts-ignore
  const [submitting, setSubmitting] = useState(false)
  // @ts-ignore
  const [activeTab, setActiveTab] = useState<TabId>("dashboard")
  // @ts-ignore
  const [sidebarOpen, setSidebarOpen] = useState(false)
  // @ts-ignore
  const [seeding, setSeeding] = useState(false)
  // @ts-ignore
  const [supabaseAvailable, setSupabaseAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    const s = getStoredSession()
    if (s) {
      setSession(s)
      setShowLogin(false)
    }
  }, [])

  useEffect(() => {
    if (!session) return
    let cancelled = false
    fetch("/api/admin/health")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setSupabaseAvailable(Boolean(data.supabase))
      })
      .catch(() => {
        if (!cancelled) setSupabaseAvailable(false)
      })
    return () => {
      cancelled = true
    }
  }, [session])

  const TABS = (ALL_TABS as unknown as Array<TabConfigItem>).filter((tab) =>
    tab.permission ? hasPermission(session?.role || "admin", tab.permission as any) : true,
  )

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim() || !password.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })
      if (res.ok) {
        const data = await res.json()
        const sess: Session = {
          id: data.id || "1",
          username: data.username || username,
          role: data.role || "admin",
          name: data.name,
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess))
        setSession(sess)
        setShowLogin(false)
        setUsername("")
        setPassword("")
      } else {
        const data = await res.json()
        alert(data.error || "خطا در ورود")
      }
    } catch {
      alert("خطا در ارتباط با سرور")
    }
    setSubmitting(false)
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
    setShowLogin(true)
    setActiveTab("dashboard")
    setSidebarOpen(false)
  }

  async function handleSeed() {
    if (!window.confirm("آیا از بروزرسانی محصولات از فایل استاتیک به دیتابیس مطمئن هستید؟")) return
    setSeeding(true)
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      alert(data.message || "محصولات بروزرسانی شدند")
    } catch (e) {
      alert(e instanceof Error ? e.message : "خطا در بروزرسانی")
    } finally {
      setSeeding(false)
    }
  }

  // Auto-seed when products table is empty
  useEffect(() => {
    if (!session) return
    fetch("/api/admin/products?limit=1")
      .then((r) => r.json())
      .then((data) => {
        if (!data.products?.length) {
          handleSeed()
        }
      })
      .catch(() => {})
  }, [session])

  if (showLogin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 via-slate-50 to-purple-50 p-4">
        <Card className="w-full max-w-md border-violet-200 shadow-lg">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md">
              <Lock size={24} />
            </div>
            <CardTitle className="text-xl text-violet-800">
              ورود به پنل مدیریت
            </CardTitle>
            <CardDescription className="text-slate-500">
              برای دسترسی به پنل مدیریت نام کاربری و رمز عبور را وارد کنید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="username" className="text-sm text-slate-600">
                  نام کاربری
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={USERNAME_PLACEHOLDER}
                  autoComplete="username"
                  disabled={submitting}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password" className="text-sm text-slate-600">
                  رمز عبور
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={PASSWORD_PLACEHOLDER}
                  autoComplete="current-password"
                  disabled={submitting}
                />
              </div>
              <Button
                type="submit"
                disabled={submitting || !username.trim() || !password.trim()}
                className="bg-violet-600 text-white hover:bg-violet-700"
              >
                {submitting && <Loader2 size={16} className="animate-spin" />}
                ورود
              </Button>
              <div className="text-center">
                <Link
                  href="/"
                  className="text-xs text-slate-500 transition-colors hover:text-violet-600"
                >
                  بازگشت به فروشگاه ←
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-50" dir="rtl">
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-40 flex w-64 flex-col border-l border-slate-200 bg-white shadow-lg transition-transform duration-300 md:static md:translate-x-0 md:shadow-none",
          sidebarOpen ? "translate-x-0" : "translate-x-full md:translate-x-0",
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 text-white">
              <Store size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-slate-800">
                 ایران افق | Iran Ofogh
              </span>
              <span className="text-[10px] text-slate-400">
                {ROLE_LABELS[session!.role]}
              </span>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="بستن منو"
          >
            <X size={16} />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {TABS.map((t) => {
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id)
                  setSidebarOpen(false)
                }}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-violet-50 font-semibold text-violet-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <t.icon size={18} />
                {t.label}
              </button>
            )
          })}
        </nav>

        <div className="flex flex-col gap-2 border-t border-slate-100 p-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
          >
            <Store size={14} />
            مشاهده فروشگاه
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-500 transition-colors hover:bg-rose-50"
          >
            <LogOut size={14} />
            خروج از پنل
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 md:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="باز کردن منو"
            >
              <Menu size={18} />
            </Button>
            <h1 className="text-base font-bold text-slate-800">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
            {supabaseAvailable === true && (
              <>
                <span className="size-2 rounded-full bg-emerald-500" />
                Supabase متصل
              </>
            )}
            {supabaseAvailable === false && (
              <>
                <span className="size-2 rounded-full bg-amber-500" />
                Supabase در دسترس نیست
              </>
            )}
            {supabaseAvailable === null && (
              <>
                <span className="size-2 rounded-full bg-slate-300" />
                در حال بررسی...
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSeed}
              disabled={seeding}
              className="gap-1.5 text-xs"
            >
              {seeding && <Loader2 size={12} className="animate-spin" />}
              <Upload size={12} />
              {seeding ? "در حال بروزرسانی..." : "بروزرسانی دیتابیس"}
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {activeTab === "dashboard" && <AdminDashboard />}
          {activeTab === "products" && <AdminProducts />}
          {activeTab === "orders" && <AdminOrders />}
          {activeTab === "users" && <AdminUsers />}
          {activeTab === "discounts" && <AdminDiscounts />}
          {activeTab === "shipping" && <AdminShipping />}
          {activeTab === "pricing" && <AdminPriceInquiry />}
          {activeTab === "chatbot" && <AdminChatBot />}
          {activeTab === "ai-assistant" && <AdminAI />}
          {activeTab === "blog" && <AdminBlog />}
          {activeTab === "downloads" && <AdminDownloads />}
          {activeTab === "backups" && <AdminBackups />}
          {activeTab === "inventory" && <AdminInventory />}
          {activeTab === "content" && <AdminContent />}
          {activeTab === "settings" && (
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                  <Settings size={16} className="text-violet-600" />
                  تنظیمات سایت
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                  <p className="text-sm font-medium text-slate-700">عنوان سایت</p>
                  <p className="text-[10px] text-slate-400">در سرور تنظیم می‌شود</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                  <p className="text-sm font-medium text-slate-700">لوگو و هدر</p>
                  <p className="text-[10px] text-slate-400">مدیریت رسانه‌ها از این بخش امکان‌پذیر است</p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
                  <p className="text-sm font-medium text-slate-700">تنظیمات ارسال</p>
                  <p className="text-[10px] text-slate-400">هزینه ارسال بر اساس وزن و مقصد تعریف می‌شود</p>
                </div>
              </CardContent>
            </Card>
          )}
          {activeTab === "reports" && (
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                  <BarChart3 size={16} className="text-violet-600" />
                  گزارش‌ها
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: "فروش امروز", value: "۰", color: "from-violet-500 to-purple-600" },
                     { label: "سفارش‌های جدید", value: "۰", color: "from-violet-500 to-purple-600" },
                    { label: "کاربران جدید", value: "۰", color: "from-amber-500 to-orange-600" },
                    { label: "بازدید سایت", value: "۰", color: "from-rose-500 to-pink-600" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-center">
                      <div className={`mx-auto mb-2 inline-flex size-10 items-center justify-center rounded-full bg-gradient-to-br ${s.color} text-white shadow-sm`}>
                        <BarChart3 size={16} />
                      </div>
                      <p className="text-lg font-bold text-slate-800">{s.value}</p>
                      <p className="text-[10px] text-slate-500">{s.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}