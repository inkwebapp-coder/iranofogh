import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { orders as staticOrders } from "@/data/orders"
import {
  upsertLocal,
  markLocalSynced,
  listUnsynced,
  listAll,
  stripMeta,
} from "@/lib/fallback-store"
import { startAutoSync, flushAll } from "@/lib/auto-sync"

startAutoSync()

async function trySupabaseList(status?: string | null) {
  const supabase = createAdminClient()
  if (!supabase) return null
  try {
    let query = supabase.from("orders").select("*").order("created_at", { ascending: false })
    if (status && status !== "all") {
      query = query.eq("status", status)
    }
    const { data, error } = await query
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

async function trySupabaseCreate(order: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from("orders").insert([order]).select().single()
    if (error || !data) return null
    return data
  } catch {
    return null
  }
}

export async function GET(request: Request) {
  try {
    // Recover any locally-backed-up orders as soon as Supabase is reachable.
    void flushAll()

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")

    const supabaseOrders = await trySupabaseList(status)
    let orders: Record<string, unknown>[]

    if (supabaseOrders) {
      orders = supabaseOrders as Record<string, unknown>[]
      // Merge locally-backed-up (unsynced) orders that Supabase doesn't have yet.
      const supIds = new Set(orders.map((o) => String(o.id)))
      const unsynced = await listUnsynced("orders")
      for (const rec of unsynced) {
        if (!supIds.has(String((rec as any).id))) orders.push(stripMeta(rec as any))
      }
    } else {
      // Supabase unreachable: local store is the source of truth.
      const local = await listAll("orders")
      orders = local.length
        ? (local.map((r) => stripMeta(r)) as Record<string, unknown>[])
        : (staticOrders.map((o) => ({ ...o })) as Record<string, unknown>[])
    }

    if (status && status !== "all") {
      orders = orders.filter((o: any) => o.status === status)
    }

    return NextResponse.json({ orders, localBackup: !supabaseOrders })
  } catch (error) {
    console.error("[admin/orders GET]", error)
    return NextResponse.json({
      orders: staticOrders.map((o) => ({ ...o })),
      localBackup: true,
    })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const orderId = `IO-${Date.now().toString(36).toUpperCase()}`
    const orderPayload = {
      id: `o-${Date.now()}`,
      order_id: orderId,
      customer_name: String(body.customerName || body.customer_name || "").trim(),
      customer_phone: String(body.customerPhone || body.customer_phone || "").trim(),
      customer_email: String(body.customerEmail || body.customer_email || "").trim(),
      shipping_address: String(body.address || body.shipping_address || "").trim(),
      city: String(body.city || "").trim(),
      postal_code: String(body.postalCode || body.postal_code || "").trim(),
      notes: body.notes ? String(body.notes).trim() : null,
      items: Array.isArray(body.items) ? body.items : [],
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      shipping: Number(body.shipping) || 0,
      total: Number(body.total) || 0,
      status: "pending",
      payment_method: body.paymentMethod === "online" ? "online" : "cod",
    }

    // Persist locally first, then sync to Supabase.
    await upsertLocal("orders", orderPayload, false)
    const supabaseResult = await trySupabaseCreate(orderPayload)
    if (supabaseResult) {
      await markLocalSynced("orders", orderPayload.id)
      return NextResponse.json({ order: supabaseResult }, { status: 201 })
    }

    const localRec = await upsertLocal("orders", orderPayload, false)
    return NextResponse.json(
      {
        order: stripMeta(localRec as any),
        pendingSync: true,
        fallback: true,
        message: "سفارش در بکاپ محلی ثبت شد (سوپابیس در دسترس نیست).",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[admin/orders POST]", error)
    return NextResponse.json({ error: "خطا در ثبت سفارش" }, { status: 500 })
  }
}
