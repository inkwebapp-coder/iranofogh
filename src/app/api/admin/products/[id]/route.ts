import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, mapProductToSupabase, type SupabaseProduct } from "@/lib/supabase/mappers"
import { products as staticProducts } from "@/data/products"
import type { CategoryId } from "@/lib/types"

type Params = { params: Promise<{ id: string }> }

async function trySupabase(id: string) {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    const { data } = await supabase.from("products").select("*").eq("id", id).single()
    if (!data) return null
    return mapSupabaseProduct(data as SupabaseProduct)
  } catch { return null }
}

function updateStaticProduct(id: string, body: any) {
  const idx = staticProducts.findIndex((p: any) => p.id === id)
  if (idx === -1) return null
  const existing = { ...staticProducts[idx] }
  if (body.name !== undefined) existing.name = String(body.name).trim()
  if (body.nameEn !== undefined) existing.nameEn = String(body.nameEn).trim()
  if (body.brand !== undefined) existing.brand = String(body.brand).trim()
  if (body.category !== undefined) existing.category = String(body.category).trim() as CategoryId
  if (body.subCategory !== undefined) existing.subCategory = String(body.subCategory).trim()
  if (body.price !== undefined) existing.price = Number(body.price)
  if (body.costPrice !== undefined) existing.costPrice = body.costPrice ? Number(body.costPrice) : undefined
  if (body.oldPrice !== undefined) existing.oldPrice = body.oldPrice ? Number(body.oldPrice) : undefined
  if (body.stock !== undefined) existing.stock = Number(body.stock)
  if (body.badge !== undefined) existing.badge = body.badge ? String(body.badge) : undefined
  if (body.shortDesc !== undefined) existing.shortDesc = String(body.shortDesc)
  if (body.description !== undefined) existing.description = String(body.description)
  if (body.image !== undefined) existing.image = body.image ? String(body.image) : undefined
  if (body.bestSeller !== undefined) existing.bestSeller = Boolean(body.bestSeller)
  if (body.isNew !== undefined) existing.isNew = Boolean(body.isNew)
  if (body.featured !== undefined) existing.featured = Boolean(body.featured)
  if (body.flashSale !== undefined) existing.flashSale = Boolean(body.flashSale)
  staticProducts[idx] = existing
  return existing
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    const fromSupabase = await trySupabase(id)
    if (fromSupabase) return NextResponse.json({ product: fromSupabase })
    const fromMemory = staticProducts.find((p: any) => p.id === id)
    if (fromMemory) return NextResponse.json({ product: fromMemory })
    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
  } catch (error) {
    console.error("[admin/products/[id] GET]", error)
    return NextResponse.json({ error: "خطا در دریافت محصول" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const updateSupabase = async () => {
      try {
        const supabase = createAdminClient()
        if (!supabase) return null
        const mapped = mapProductToSupabase(body as any)
        const { data, error } = await supabase.from("products").update(mapped).eq("id", id).select("*").single()
        if (error || !data) return null
        return mapSupabaseProduct(data as SupabaseProduct)
      } catch { return null }
    }

    const product = await updateSupabase()
    if (product) {
      updateStaticProduct(id, body)
      return NextResponse.json({ product })
    }

    const updated = updateStaticProduct(id, body)
    if (updated) {
      return NextResponse.json({ product: updated })
    }

    return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
  } catch (error) {
    console.error("[admin/products/[id] PUT]", error)
    const msg = error instanceof Error ? error.message : String(error)
    return NextResponse.json({ error: "خطا در به‌روزرسانی محصول", detail: msg }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params
    let deleted = false

    try {
      const supabase = createAdminClient()
      if (supabase) {
        const { error } = await supabase.from("products").delete().eq("id", id)
        if (!error) deleted = true
      }
    } catch {}

    const idx = staticProducts.findIndex((p: any) => p.id === id)
    if (idx !== -1) { staticProducts.splice(idx, 1); deleted = true }

    if (!deleted) return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[admin/products/[id] DELETE]", error)
    return NextResponse.json({ error: "خطا در حذف محصول" }, { status: 500 })
  }
}
