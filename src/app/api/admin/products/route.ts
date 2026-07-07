import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, mapProductToSupabase, type SupabaseProduct } from "@/lib/supabase/mappers"
import { products as staticProducts } from "@/data/products"
import type { CategoryId } from "@/lib/types"

function mapToMemory(body: any) {
  return {
    id: Date.now().toString(),
    name: String(body.name).trim(),
    nameEn: String(body.nameEn ?? "").trim(),
    brand: String(body.brand).trim(),
    category: String(body.category).trim() as CategoryId,
    subCategory: String(body.subCategory ?? "").trim(),
    price: Number(body.price) || 0,
    costPrice: body.costPrice ? Number(body.costPrice) : null,
    oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
    stock: Number(body.stock) || 0,
    rating: Number(body.rating) || 4.5,
    reviewCount: Number(body.reviewCount) || 0,
    badge: body.badge ? String(body.badge) : null,
    shortDesc: String(body.shortDesc ?? ""),
    description: String(body.description ?? ""),
    image: body.image ? String(body.image) : null,
    specs: JSON.stringify(body.specs ?? []),
    features: JSON.stringify(body.features ?? []),
    bestSeller: Boolean(body.bestSeller),
    isNew: Boolean(body.isNew),
    featured: Boolean(body.featured),
    slug: String(body.name).trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\u0600-\u06FF-]/g, ""),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const category = url.searchParams.get("category")
    const limit = url.searchParams.get("limit")
    const max = limit ? Number(limit) : undefined

    // Try Supabase first
    try {
      const supabase = createAdminClient()
      if (supabase) {
        let query = supabase.from("products").select("*").order("created_at", { ascending: false }).limit(max ?? 1000)
        if (category && category !== "all") {
          query = query.eq("category", category)
        }
        const { data, error } = await query
        if (!error && data && data.length > 0) {
          const products = data.map((p: unknown) => mapSupabaseProduct(p as SupabaseProduct))
          if (max) return NextResponse.json({ products: products.slice(0, max) })
          return NextResponse.json({ products })
        }
      }
    } catch {
      // fallback below
    }

    let products = staticProducts.map((p: any) => ({ ...p }))
    if (category && category !== "all") {
      products = products.filter((p: any) => p.category === category)
    }
    if (max) products = products.slice(0, max)
    return NextResponse.json({ products })
  } catch (error) {
    console.error("[admin/products GET]", error)
    return NextResponse.json({ products: staticProducts.map((p: any) => ({ ...p })) })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const required = ["name", "brand", "category", "price"]
    for (const field of required) {
      if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${field} الزامی است` }, { status: 400 })
      }
    }

    const ensureProductId = (input: any) => {
      if (!input.id || String(input.id).trim() === "") {
        input.id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      }
      if (!input.slug || String(input.slug).trim() === "") {
        input.slug = String(input.name)
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
      }
      if (!input.rating || Number(input.rating) <= 0) input.rating = 4.5
      if (input.reviewCount === undefined || input.reviewCount === null) input.reviewCount = 0
      if (!input.features || !Array.isArray(input.features)) input.features = []
      if (!input.specs || !Array.isArray(input.specs)) input.specs = []
      if (!input.tags || !Array.isArray(input.tags)) input.tags = []
      return input
    }

    // Try Supabase first
    try {
      const supabase = createAdminClient()
      if (supabase) {
        const payload = ensureProductId({ ...body })
        const mapped = mapProductToSupabase(payload)
        const { data, error } = await supabase.from("products").insert(mapped).select("*").single()
        if (!error && data) {
          const product = mapSupabaseProduct(data as SupabaseProduct)
          return NextResponse.json({ product }, { status: 201 })
        }
      }
    } catch {
      // fallback below
    }

    const payload = ensureProductId({ ...body })
    const created = mapToMemory(payload)
    return NextResponse.json({ product: created }, { status: 201 })
  } catch (error) {
    console.error("[admin/products POST]", error)
    return NextResponse.json({ error: "خطا در ایجاد محصول" }, { status: 500 })
  }
}
