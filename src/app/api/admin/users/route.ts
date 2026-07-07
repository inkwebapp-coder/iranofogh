import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()
    if (!supabase) return NextResponse.json({ users: [] })
    const admin = (supabase.auth as any).admin
    if (!admin) return NextResponse.json({ users: [] })
    const { data: { users }, error } = await admin.listUsers()
    if (error) {
      return NextResponse.json({ users: [] })
    }
    const list = users.map((u) => ({
      id: u.id,
      name: u.user_metadata?.name || "",
      family: u.user_metadata?.family || "",
      phone: u.phone || u.user_metadata?.phone || "",
      email: u.email || "",
      addresses: u.user_metadata?.addresses || [],
      notificationPrefs: u.user_metadata?.notificationPrefs || {},
      savedSearches: u.user_metadata?.savedSearches || [],
      createdAt: u.created_at,
      updatedAt: u.updated_at,
    }))
    return NextResponse.json({ users: list })
  } catch {
    return NextResponse.json({ users: [] })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { id, action, banned } = body

    if (!id || !action) {
      return NextResponse.json({ error: "شناسه کاربر و عملیات الزامی است" }, { status: 400 })
    }

    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "Supabase سرویس در دسترس نیست" }, { status: 503 })
    }
    const admin = (supabase.auth as any).admin
    if (!admin) return NextResponse.json({ error: "خطا در دریافت کاربران" }, { status: 500 })
    const { data: { users }, error: fetchError } = await admin.listUsers()
    if (fetchError) {
      return NextResponse.json({ error: "خطا در دریافت کاربران" }, { status: 500 })
    }

    const user = users.find((u) => u.id === id)
    if (!user) {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 })
    }

    if (action === "ban") {
      const meta = user.user_metadata || {}
      const addresses = meta.addresses || []
      const existingIdx = addresses.findIndex((a: any) => a.label === "_ban_status")
      const banData = { label: "_ban_status", isBanned: !!banned, isDefault: false }
      if (existingIdx >= 0) {
        addresses[existingIdx] = banData
      } else {
        addresses.push(banData)
      }
      const { error: updateError } = await admin.updateUserById(id, {
        user_metadata: { ...meta, addresses },
      })
      if (updateError) {
        return NextResponse.json({ error: "خطا در به‌روزرسانی کاربر" }, { status: 500 })
      }
      return NextResponse.json({ success: true, banned: !!banned })
    }

    return NextResponse.json({ error: "عملیات نامعتبر" }, { status: 400 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی کاربر" }, { status: 500 })
  }
}
