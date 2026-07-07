import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"

async function trySupabaseList(category?: string | null) {
  const supabase = createAdminClient()
  if (!supabase) return null
  let query = supabase.from("blogs").select("*").order("created_at", { ascending: false })
  if (category && category !== "all") {
    query = query.eq("category", category)
  }
  const { data, error } = await query
  if (error || !data || data.length === 0) return null
  return data
}

async function trySupabaseCreate(article: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").insert([article]).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseUpdate(slug: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").update(updates).eq("slug", slug).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseDelete(slug: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { error } = await supabase.from("blogs").delete().eq("slug", slug)
  return !error
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")

    const supabaseItems = await trySupabaseList(category)
    if (supabaseItems) {
      return NextResponse.json({ articles: supabaseItems })
    }

    let items = blogArticles
    if (category && category !== "all") {
      items = items.filter((a: any) => a.category === category)
    }
    return NextResponse.json({ articles: items })
  } catch {
    return NextResponse.json({ articles: blogArticles }, { status: 200 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const required = ["title", "slug", "content"]
    for (const field of required) {
      if (!body[field] || String(body[field]).trim() === "") {
        return NextResponse.json({ error: `فیلد ${field} الزامی است` }, { status: 400 })
      }
    }

    const article = {
      id: `blog-${Date.now()}`,
      slug: String(body.slug).trim(),
      title: String(body.title).trim(),
      excerpt: String(body.excerpt || "").trim(),
      content: String(body.content).trim(),
      category: String(body.category || "عمومی"),
      author: String(body.author || "ادمین"),
      author_role: String(body.authorRole || "نویسنده"),
      date: body.date || new Date().toLocaleDateString("fa-IR"),
      read_time: Number(body.readTime) || 5,
      icon: body.icon || "FileText",
      color: body.color || "from-primary to-violet-600",
      tags: Array.isArray(body.tags) ? body.tags : [],
      is_educational: !!body.isEducational,
      is_downloadable: !!body.isDownloadable,
      images: Array.isArray(body.images) ? body.images : [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    const supabaseResult = await trySupabaseCreate(article)
    if (supabaseResult) {
      return NextResponse.json({ article: supabaseResult }, { status: 201 })
    }

    return NextResponse.json({ article }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "خطا در ایجاد مقاله" }, { status: 500 })
  }
}
