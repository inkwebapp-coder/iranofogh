import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { orders as staticOrders } from "@/data/orders"
import {
  getLocalById,
  upsertLocal,
  markLocalSynced,
  stripMeta,
} from "@/lib/fallback-store"

type Params = { params: Promise<{ id: string }> }

async function trySupabaseById(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from("orders").select("*").eq("id", id).single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

async function trySupabaseUpdate(id: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from("orders").update(updates).eq("id", id).select().single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params

    const supabaseOrder = await trySupabaseById(id)
    if (supabaseOrder) {
      return NextResponse.json({ order: supabaseOrder })
    }

    const local = await getLocalById("orders", id)
    if (local) {
      return NextResponse.json({ order: stripMeta(local), localBackup: true })
    }

    const order = staticOrders.find((o: any) => o.id === id)
    if (!order) {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 })
    }

    return NextResponse.json({ order })
  } catch (error) {
    console.error("[admin/orders/[id] GET]", error)
    return NextResponse.json({ error: "خطا در دریافت سفارش" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const updates: Record<string, unknown> = {
      ...(body.status !== undefined && { status: String(body.status) }),
      ...(body.paymentMethod !== undefined && { payment_method: String(body.paymentMethod) }),
      ...(body.customerName !== undefined && { customer_name: String(body.customerName) }),
      ...(body.customerPhone !== undefined && { customer_phone: String(body.customerPhone) }),
      ...(body.customerEmail !== undefined && { customer_email: body.customerEmail ? String(body.customerEmail) : "" }),
      ...(body.address !== undefined && { shipping_address: String(body.address) }),
      ...(body.city !== undefined && { city: String(body.city) }),
      ...(body.postalCode !== undefined && { postal_code: body.postalCode ? String(body.postalCode) : null }),
      ...(body.notes !== undefined && { notes: body.notes ? String(body.notes) : null }),
      ...(body.shipping !== undefined && { shipping: Number(body.shipping) }),
      ...(body.discount !== undefined && { discount: Number(body.discount) }),
    }

    const supabaseOrder = await trySupabaseUpdate(id, updates)
    if (supabaseOrder) {
      await markLocalSynced("orders", id)
      return NextResponse.json({ order: supabaseOrder })
    }

    // Supabase unreachable: keep the edit in the local backup (unsynced).
    const existing = await getLocalById("orders", id)
    const merged: Record<string, unknown> = existing
      ? { ...stripMeta(existing), ...updates }
      : { id, ...updates }
    await upsertLocal("orders", merged, false)

    return NextResponse.json({
      order: merged,
      pendingSync: true,
      message: "تغییرات در بکاپ محلی ذخیره شد و پس از اتصال سوپابیس همگام‌سازی می‌شود.",
    })
  } catch (error) {
    console.error("[admin/orders/[id] PUT]", error)
    return NextResponse.json({ error: "خطا در به‌روزرسانی سفارش" }, { status: 500 })
  }
}
