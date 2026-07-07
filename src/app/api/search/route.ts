import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { products as staticProducts } from "@/data/products"

async function trySupabaseSearch(q: string, category?: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  let query = supabase.from("products").select("*")
  if (q) {
    query = query.or(`name.ilike.%${q}%,name_en.ilike.%${q}%,brand.ilike.%${q}%,sub_category.ilike.%${q}%`)
  }
  if (category && category !== "all") {
    query = query.eq("category", category)
  }
  const { data, error } = await query
  if (error || !data) return null
  return data
}

export const runtime = "nodejs"

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || ""
  const category = req.nextUrl.searchParams.get("category") || "all"
  const sort = req.nextUrl.searchParams.get("sort") || "relevance"
  const limit = Number(req.nextUrl.searchParams.get("limit") || "20")

  let results = staticProducts

  const supabaseResults = await trySupabaseSearch(q, category)
  if (supabaseResults && supabaseResults.length > 0) {
    results = supabaseResults
  } else if (q) {
    const lower = q.toLowerCase().trim()
    results = staticProducts.filter(
      (p: any) =>
        p.name?.toLowerCase().includes(lower) ||
        p.nameEn?.toLowerCase().includes(lower) ||
        p.brand?.toLowerCase().includes(lower) ||
        p.subCategory?.toLowerCase().includes(lower),
    )
    if (category && category !== "all") {
      results = results.filter((p: any) => p.category === category)
    }
  } else if (category && category !== "all") {
    results = staticProducts.filter((p: any) => p.category === category)
  }

  switch (sort) {
    case "bestseller":
      results = results.slice().sort((a: any, b: any) =>
        Number(b.bestSeller ?? false) - Number(a.bestSeller ?? false) ||
        b.reviewCount - a.reviewCount)
      break
    case "cheapest":
      results = results.slice().sort((a: any, b: any) => a.price - b.price)
      break
    case "priciest":
      results = results.slice().sort((a: any, b: any) => b.price - a.price)
      break
    case "rating":
      results = results.slice().sort((a: any, b: any) => b.rating - a.rating)
      break
    case "relevance":
    default:
      break
  }

  results = results.slice(0, limit)

  return NextResponse.json({
    success: true,
    query: q,
    count: results.length,
    results: results.map((p: any) => ({
      id: p.id,
      name: p.name,
      nameEn: p.nameEn,
      brand: p.brand,
      category: p.category,
      subCategory: p.subCategory,
      price: p.price,
      oldPrice: p.oldPrice,
      rating: p.rating,
      reviewCount: p.reviewCount,
      badge: p.badge,
      shortDesc: p.shortDesc,
      image: p.image,
    })),
  })
}
