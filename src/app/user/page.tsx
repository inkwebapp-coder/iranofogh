"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  User,
  LogOut,
  MapPin,
  Bell,
  Clock,
  Heart,
  Eye,
  Plus,
  Trash2,
  Star,
  Check,
  Mail,
  Phone,
  Loader2,
  Package,
  ShoppingBag,
  Crown,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { useUserStore } from "@/store/user-store"
import { useWishlistStore } from "@/store/wishlist-store"
import { useRecentlyViewedStore } from "@/store/recently-viewed-store"
import { useNotificationStore } from "@/store/notification-store"
import { cn, toPersianDigits } from "@/lib/utils"
import { Icon } from "@/components/icon"
import Image from "next/image"
import type { Order } from "@/lib/types"
import { useUIStore } from "@/store/ui-store"
import { OtpLoginModal } from "@/components/otp-login-modal"

type TabId = "orders" | "profile" | "addresses" | "notifications" | "activity"

const TABS: { id: TabId; label: string; icon: any }[] = [
  { id: "orders", label: "سفارش‌ها", icon: ShoppingBag },
  { id: "profile", label: "پروفایل", icon: User },
  { id: "addresses", label: "آدرس‌ها", icon: MapPin },
  { id: "notifications", label: "اعلان‌ها", icon: Bell },
  { id: "activity", label: "فعالیت", icon: Clock },
]

export default function UserAreaPage() {
  const router = useRouter()
  const { user, isAuthenticated, logout, updateProfile, addAddress, removeAddress, setDefaultAddress, updateNotifications, addSavedSearch, removeSavedSearch } = useUserStore()
  const [mounted, setMounted] = useState(false)

  const setOtpLoginOpen = useUIStore((s) => s.setOtpLoginOpen)

  useEffect(() => {
    setMounted(true)
  }, [])
  const wishlist = useWishlistStore((s) => s.items)
  const recentlyViewed = useRecentlyViewedStore((s) => s.items)
  const notifications = useNotificationStore((s) => s.items)

  const [activeTab, setActiveTab] = useState<TabId>("profile")
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState("")
  const [family, setFamily] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [newAddr, setNewAddr] = useState({ label: "", city: "", address: "", postalCode: "" })

  useEffect(() => {
    if (!mounted || !user) return
    if (user.addresses == null || user.notificationPrefs == null || user.savedSearches == null) {
      const safeUser = {
        ...user,
        addresses: user.addresses ?? [],
        notificationPrefs: user.notificationPrefs ?? {
          orderUpdates: true,
          priceDrops: true,
          newArrivals: false,
          newsletter: false,
          sms: true,
          email: false,
        },
        savedSearches: user.savedSearches ?? [],
      }
      useUserStore.setState({ user: safeUser })
    }
  }, [mounted, user])

  const handleLogout = () => {
    logout()
    toast.success("با موفقیت خارج شدید")
    router.replace("/")
  }

  async function handleSaveProfile() {
    setSaving(true)
    try {
      updateProfile({ name, family, phone, email })
      toast.success("پروفایل به‌روزرسانی شد")
    } catch {
      toast.error("خطا در ذخیره")
    } finally {
      setSaving(false)
    }
  }

  function handleAddAddress() {
    if (!newAddr.label || !newAddr.city || !newAddr.address) {
      toast.error("فیلدهای الزامی را پر کنید")
      return
    }
    addAddress({ ...newAddr, isDefault: (user?.addresses?.length ?? 0) === 0 })
    setNewAddr({ label: "", city: "", address: "", postalCode: "" })
    toast.success("آدرس اضافه شد")
  }

  function handleNotifChange(key: string, value: boolean) {
    updateNotifications({ [key]: value } as any)
  }

  const activityStats = useMemo(() => [
    { label: "علاقه‌مندی‌ها", value: wishlist.length, icon: Heart, color: "from-rose-500 to-red-600", href: "#wishlist" },
    { label: "بازدیدهای اخیر", value: recentlyViewed.length, icon: Eye, color: "from-purple-500 to-violet-600", href: "#recently-viewed" },
    { label: "اعلان‌ها", value: notifications.filter((n) => !n.read).length, icon: Bell, color: "from-violet-500 to-purple-600", href: "#notifications" },
  ], [wishlist.length, recentlyViewed.length, notifications])

  const rankLevel = useMemo(() => {
    const r = user?.rank ?? 1
    if (r >= 5) return { label: "الماس", cls: "bg-gradient-to-r from-violet-500 via-purple-500 to-green-500 text-white shadow-md shadow-purple-500/30" }
    if (r >= 4) return { label: "طلایی", cls: "bg-gradient-to-r from-amber-500 to-yellow-400 text-white shadow-md shadow-amber-500/30" }
    if (r >= 3) return { label: "نقره‌ای", cls: "bg-gradient-to-r from-slate-400 to-slate-300 text-slate-800" }
    if (r >= 2) return { label: "برنز", cls: "bg-gradient-to-r from-orange-600 to-orange-400 text-white" }
    return { label: "تازه‌کار", cls: "bg-gradient-to-r from-slate-200 to-slate-300 text-slate-600" }
  }, [user?.rank])

  if (!mounted) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-8 animate-spin text-violet-600" /></div>
  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-background to-muted/20 px-4" dir="rtl">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-violet-100 text-violet-600">
            <User size={40} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800">ورود به حساب کاربری</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            برای دسترسی به ناحیه کاربری، سفارش‌ها و امکانات اختصاصی لطفاً ابتدا وارد شوید یا ثبت‌نام کنید.
          </p>
          <Button onClick={() => setOtpLoginOpen(true)} className="mt-8 gap-2 bg-violet-600 text-white hover:bg-violet-700">
            ورود / ثبت‌نام
          </Button>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
            سوالی دارید؟ با ما تماس بگیرید
            <br />
            <a href="tel:02191300858" className="mt-1 inline-block font-semibold text-primary hover:underline" dir="ltr">
              ۰۲۱-۹۱۳۰۸۵۸
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" dir="rtl">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header card */}
        <Card className="mb-6 overflow-hidden border-slate-200 shadow-sm">
           <div className="h-24 bg-gradient-to-r from-violet-600 via-purple-600 to-violet-700" />
          <CardContent className="relative -mt-12 pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="flex size-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-violet-100 to-purple-100 shadow-lg">
                    <span className="text-3xl font-bold text-violet-700">
                    {user.name ? user.name.charAt(0) : user.email ? user.email.charAt(0).toUpperCase() : "?"}
                  </span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800">
                    {user.name && user.family ? `${user.name} ${user.family}` : "کاربر گرامی"}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500">
                    {user.phone ? <Phone size={14} /> : <Mail size={14} />}
                    {user.phone || user.email}
                  </p>
                  <div className="mt-1.5 inline-flex">
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold", rankLevel.cls)}>
                      <Crown size={11} />
                      {rankLevel.label}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-rose-600 hover:bg-rose-50"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                خروج
              </Button>
            </div>

            {/* Quick stats */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {activityStats.map((stat) => (
                <Card key={stat.label} title={stat.label} className="border-slate-100 bg-slate-50/60">
                  <CardContent className="flex items-center gap-3 p-3">
                    <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", stat.color)}>
                      <stat.icon size={16} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-800">{toPersianDigits(stat.value)}</p>
                      <p className="text-[10px] text-slate-500">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} className="space-y-4">
            <TabsList className="grid w-full grid-cols-6 bg-slate-100 p-1">
              {TABS.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                title={tab.label}
                className="gap-1 text-[11px] data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <tab.icon size={13} />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* PROFILE */}
          <TabsContent value="profile">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                  <User size={16} className="text-violet-600" />
                  اطلاعات شخصی
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs">نام</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">نام خانوادگی</Label>
                  <Input value={family} onChange={(e) => setFamily(e.target.value)} placeholder="نام خانوادگی" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">شماره تماس</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09123456789" dir="ltr" className="text-xs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">ایمیل</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" dir="ltr" className="text-xs" />
                </div>
                <div className="sm:col-span-2">
                  <Button size="sm" onClick={handleSaveProfile} disabled={saving} className="bg-violet-600 text-white hover:bg-violet-700">
                    {saving && <Star size={14} className="animate-spin ml-1" />}
                    ذخیره تغییرات
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ORDERS */}
          <TabsContent value="orders">
            <OrdersTab phone={user.phone} />
          </TabsContent>

          {/* ADDRESSES */}
          <TabsContent value="addresses">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin size={16} className="text-violet-600" />
                  آدرس‌های من
                </CardTitle>
              </CardHeader>
               <CardContent className="space-y-4">
                 {(user.addresses?.length ?? 0) === 0 && (
                   <p className="text-center text-xs text-slate-400 py-8">آدرسی ثبت نشده</p>
                 )}
                  {(user.addresses ?? []).map((addr) => (
                  <div key={addr.id} className="flex items-start justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700">{addr.label}</span>
                        {addr.isDefault && <Badge variant="secondary" className="text-[10px]">پیش‌فرض</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{addr.city} — {addr.address}</p>
                      <p className="text-[10px] text-slate-400">کدپستی: {addr.postalCode || "—"}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {!addr.isDefault && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDefaultAddress(addr.id)}>
                          <Check size={14} />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-rose-500" onClick={() => { removeAddress(addr.id); toast.success("آدرس حذف شد") }}>
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}

                <Separator />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-xs">عنوان (خانه/محل کار)</Label>
                    <Input value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} className="text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">شهر</Label>
                    <Input value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="text-xs" />
                  </div>
                  <div className="sm:col-span-2 space-y-2">
                    <Label className="text-xs">آدرس کامل</Label>
                    <Textarea value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} rows={2} className="text-xs" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">کدپستی</Label>
                    <Input value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} dir="ltr" className="text-xs" />
                  </div>
                  <div className="flex items-end">
                    <Button size="sm" onClick={handleAddAddress} className="gap-1.5 bg-violet-600 text-white hover:bg-violet-700">
                      <Plus size={14} />
                      افزودن آدرس
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* NOTIFICATIONS */}
          <TabsContent value="notifications">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                  <Bell size={16} className="text-violet-600" />
                  تنظیمات اعلان
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "orderUpdates", label: "به‌روزرسانی سفارش‌ها", desc: "پیامک/اعلان برای تغییر وضعیت سفارش" },
                  { key: "priceDrops", label: "کاهش قیمت", desc: "اطلاع از کاهش قیمت محصولات مورد علاقه" },
                  { key: "newArrivals", label: "محصولات جدید", desc: "اعلان برای محصولات جدید در دسته مورد علاقه" },
                  { key: "newsletter", label: "خبرنامه هفتگی", desc: "دریافت ایمیل با تخفیف‌ها و مقالات" },
                  { key: "sms", label: "پیامک تبلیغاتی", desc: "دریافت پیشنهادات ویژه از طریق پیامک" },
                  { key: "email", label: "ایمیل", desc: "دریافت اطلاعیه‌ها از طریق ایمیل" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-3">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{item.label}</p>
                      <p className="text-[10px] text-slate-400">{item.desc}</p>
                    </div>
                    <Switch
                      checked={user.notificationPrefs?.[item.key as keyof typeof user.notificationPrefs] ?? false}
                      onCheckedChange={(v) => handleNotifChange(item.key, v)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ACTIVITY */}
          <TabsContent value="activity">
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                    <Heart size={16} className="text-rose-500" />
                    علاقه‌مندی‌های اخیر
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {wishlist.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">علاقه‌مندی‌ای ثبت نشده</p>
                  ) : (
                    <div className="space-y-2">
                      {wishlist.slice(0, 5).map((item) => (
                        <div key={item.productId} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2.5">
                          <div className="flex items-center gap-2">
                            <Heart size={14} className="text-rose-400" />
                            <span className="text-xs text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{item.brand}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
                    <Eye size={16} className="text-blue-500" />
                    بازدیدهای اخیر
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentlyViewed.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">محصولی دیده نشده</p>
                  ) : (
                    <div className="space-y-2">
                      {recentlyViewed.slice(0, 5).map((item) => (
                        <div key={item.productId} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/50 p-2.5">
                          <div className="flex items-center gap-2">
                            <Eye size={14} className="text-blue-400" />
                            <span className="text-xs text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400">{item.brand}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function OrdersTab({ phone }: { phone: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch(`/api/user/orders?phone=${encodeURIComponent(phone)}`)
        if (res.ok) {
          const data = await res.json()
          setOrders(data.orders || [])
        }
      } catch {} finally {
        setLoading(false)
      }
    }
    if (phone) fetchOrders()
  }, [phone])

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: "در انتظار بررسی", cls: "bg-amber-100 text-amber-700" },
      confirmed: { label: "تأیید شده", cls: "bg-blue-100 text-blue-700" },
      shipped: { label: "ارسال شده", cls: "bg-violet-100 text-violet-700" },
      delivered: { label: "تحویل شده", cls: "bg-green-100 text-green-700" },
      cancelled: { label: "لغو شده", cls: "bg-rose-100 text-rose-700" },
    }
    const m = map[status] || { label: status, cls: "bg-slate-100 text-slate-700" }
    return <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${m.cls}`}>{m.label}</span>
  }

  if (loading) {
    return (
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-violet-600" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm text-slate-700">
          <Package size={16} className="text-violet-600" />
          سفارش‌های من
        </CardTitle>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Package size={40} className="text-slate-300" />
            <p className="text-sm text-slate-500">هیچ سفارشی ثبت نشده</p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-violet-600" dir="ltr">{order.orderId}</span>
                    {statusBadge(order.status)}
                  </div>
                  <span className="text-xs text-slate-400">{toPersianDigits(new Date(order.createdAt).toLocaleDateString("fa-IR"))}</span>
                </div>
                <div className="mt-2 space-y-1">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-slate-700">{item.name} × {toPersianDigits(item.qty)}</span>
                      <span className="text-slate-500">{toPersianDigits((item.price * item.qty).toLocaleString())} تومان</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="text-xs text-slate-500">{order.paymentMethod === "online" ? "پرداخت آنلاین" : "پرداخت در محل"}</span>
                  <span className="text-sm font-bold text-slate-800">{toPersianDigits(order.total.toLocaleString())} تومان</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
