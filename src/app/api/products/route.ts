import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { mapSupabaseProduct, type SupabaseProduct } from "@/lib/supabase/mappers"
import { products as staticProducts } from "@/data/products"

async function trySupabaseList(category?: string | null) {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    let query = supabase.from("products").select("*").order("created_at", { ascending: false })
    if (category && category !== "all") {
      query = query.eq("category", category)
    }
    const { data, error } = await query
    if (error || !data || data.length === 0) return null
    return data.map((p: unknown) => mapSupabaseProduct(p as SupabaseProduct))
  } catch {
    return null
  }
}

async function trySupabaseSingle(key: "slug" | "id", value: string) {
  try {
    const supabase = createAdminClient()
    if (!supabase) return null
    const { data, error } = await supabase.from("products").select("*").eq(key, value).single()
    if (error || !data) return null
    return mapSupabaseProduct(data as SupabaseProduct)
  } catch {
    return null
  }
}

function getRelated(slug: string, all: any[]) {
  return all.filter((p: any) => p.slug !== slug).slice(0, 4)
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const id = searchParams.get("id")
    const slug = searchParams.get("slug")

    if (id) {
      const fromSupabase = await trySupabaseSingle("id", id)
      if (fromSupabase) return NextResponse.json({ product: fromSupabase })
      const fromMemory = staticProducts.find((p: any) => p.id === id) ?? null
      if (fromMemory) return NextResponse.json({ product: fromMemory })
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
    }

    if (slug) {
      const fromSupabase = await trySupabaseSingle("slug", slug)
      if (fromSupabase) {
        const all = (await trySupabaseList()) ?? staticProducts
        const related = getRelated(slug, all)
        return NextResponse.json({ product: fromSupabase, products: [fromSupabase, ...related] })
      }
      const fromMemory = staticProducts.find((p: any) => p.slug === slug) ?? null
      if (fromMemory) {
        const related = getRelated(slug, staticProducts)
        return NextResponse.json({ product: fromMemory, products: [fromMemory, ...related] })
      }
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 })
    }

    const fromSupabase = await trySupabaseList(category)
    if (fromSupabase) return NextResponse.json({ products: fromSupabase })

    let productsRaw = staticProducts
    if (category && category !== "all") {
      productsRaw = productsRaw.filter((p: any) => p.category === category)
    }
    return NextResponse.json({ products: productsRaw })
  } catch (error) {
    console.error("[products GET]", error)
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 })
  }
}
