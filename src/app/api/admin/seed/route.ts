import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { products as seedData } from "@/data/products"

export async function POST() {
  try {
    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ error: "Supabase سرویس در دسترس نیست" }, { status: 503 })
    }

    try {
      await supabase.from("products").delete()
    } catch {}

    const rows = seedData.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      name_en: p.nameEn ?? "",
      brand: p.brand,
      category: p.category,
      sub_category: p.subCategory ?? "",
      price_toman: p.price,
      old_price_toman: p.oldPrice ?? null,
      rating: p.rating ?? 4.5,
      review_count: p.reviewCount ?? 0,
      stock: p.stock ?? 0,
      badge: p.badge ?? null,
      short_desc: p.shortDesc ?? "",
      image: p.image ?? null,
      features: p.features ?? [],
      specs: p.specs ?? [],
      tags: p.tags ?? [],
      best_seller: p.bestSeller ?? false,
      is_new: p.isNew ?? false,
      featured: p.featured ?? false,
      flash_sale: (p as any).flashSale ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }))

    const { error } = await supabase.from("products").upsert(rows, { onConflict: "slug" })
    if (error) throw error

    return NextResponse.json({ message: `${rows.length} محصول با موفقیت سید شد.` })
  } catch (error: any) {
    console.error("[admin/seed POST]", error)
    const msg = error?.message ?? error?.error_description ?? error?.msg ?? String(error)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
