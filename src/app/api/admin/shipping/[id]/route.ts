import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

type Params = { params: Promise<{ id: string }> }

async function trySupabaseById(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").select("*").eq("id", id).single()
  if (error || !data) return null
  return data
}

async function trySupabaseUpdate(id: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("shipping_methods").update(updates).eq("id", id).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseDelete(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { error } = await supabase.from("shipping_methods").delete().eq("id", id)
  return !error
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const item = await trySupabaseById(id)
    if (item) return NextResponse.json({ method: item })
    return NextResponse.json({ error: "روش حمل یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت روش حمل" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const updates: Record<string, unknown> = {}
    if (body.name !== undefined) updates.name = String(body.name).trim()
    if (body.cost !== undefined) updates.cost = Number(body.cost)
    if (body.freeThreshold !== undefined) updates.free_threshold = Number(body.freeThreshold)
    if (body.estimatedDays !== undefined) updates.estimated_days = String(body.estimatedDays).trim()
    if (body.active !== undefined) updates.active = !!body.active
    updates.updated_at = new Date().toISOString()

    const supabaseResult = await trySupabaseUpdate(id, updates)
    if (supabaseResult) {
      return NextResponse.json({ method: supabaseResult })
    }

    return NextResponse.json({ error: "روش حمل یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی روش حمل" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params

    const deleted = await trySupabaseDelete(id)
    if (deleted) {
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "روش حمل یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در حذف روش حمل" }, { status: 500 })
  }
}
