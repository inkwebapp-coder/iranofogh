import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

async function trySupabaseById(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").select("*").eq("id", id).single()
  if (error || !data) return null
  return data
}

async function trySupabaseUpdate(id: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("discounts").update(updates).eq("id", id).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseDelete(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { error } = await supabase.from("discounts").delete().eq("id", id)
  return !error
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const item = await trySupabaseById(id)
    if (item) return NextResponse.json({ discount: item })
    return NextResponse.json({ error: "تخفیف یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت تخفیف" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const updates: Record<string, unknown> = {}
    if (body.code !== undefined) updates.code = String(body.code).trim().toUpperCase()
    if (body.type !== undefined) updates.type = body.type === "flat" ? "flat" : "percent"
    if (body.value !== undefined) updates.value = Number(body.value)
    if (body.minPurchase !== undefined) updates.min_purchase = Number(body.minPurchase)
    if (body.usageLimit !== undefined) updates.usage_limit = Number(body.usageLimit)
    if (body.usedCount !== undefined) updates.used_count = Number(body.usedCount)
    if (body.active !== undefined) updates.active = !!body.active
    updates.updated_at = new Date().toISOString()

    const supabaseResult = await trySupabaseUpdate(id, updates)
    if (supabaseResult) {
      return NextResponse.json({ discount: supabaseResult })
    }

    return NextResponse.json({ error: "تخفیف یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی تخفیف" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params

    const deleted = await trySupabaseDelete(id)
    if (deleted) {
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "تخفیف یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در حذف تخفیف" }, { status: 500 })
  }
}
