import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"

type Params = { params: Promise<{ slug: string }> }

async function trySupabaseBySlug(slug: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").select("*").eq("slug", slug).single()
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

function updateStaticArticle(slug: string, updates: Record<string, unknown>) {
  const idx = blogArticles.findIndex((a: any) => a.slug === slug)
  if (idx >= 0) {
    blogArticles[idx] = { ...blogArticles[idx], ...updates }
    return blogArticles[idx]
  }
  return null
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { slug } = await params

    const supabaseArticle = await trySupabaseBySlug(slug)
    if (supabaseArticle) {
      return NextResponse.json({ article: supabaseArticle })
    }

    const article = blogArticles.find((a: any) => a.slug === slug)
    if (!article) {
      return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 })
    }
    return NextResponse.json({ article })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت مقاله" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { slug } = await params
    const body = await request.json()

    const updates: Record<string, unknown> = {}

    if (body.title !== undefined) updates.title = String(body.title).trim()
    if (body.slug !== undefined) updates.slug = String(body.slug).trim()
    if (body.excerpt !== undefined) updates.excerpt = String(body.excerpt).trim()
    if (body.content !== undefined) updates.content = String(body.content).trim()
    if (body.category !== undefined) updates.category = String(body.category).trim()
    if (body.author !== undefined) updates.author = String(body.author).trim()
    if (body.authorRole !== undefined) updates.author_role = String(body.authorRole).trim()
    if (body.readTime !== undefined) updates.read_time = Number(body.readTime)
    if (body.icon !== undefined) updates.icon = body.icon
    if (body.color !== undefined) updates.color = body.color
    if (body.tags !== undefined) updates.tags = body.tags
    if (body.isEducational !== undefined) updates.is_educational = !!body.isEducational
    if (body.isDownloadable !== undefined) updates.is_downloadable = !!body.isDownloadable
    if (body.images !== undefined) updates.images = body.images
    updates.updated_at = new Date().toISOString()

    const supabaseResult = await trySupabaseUpdate(slug, updates)
    if (supabaseResult) {
      return NextResponse.json({ article: supabaseResult })
    }

    const updated = updateStaticArticle(slug, updates)
    if (updated) {
      return NextResponse.json({ article: updated })
    }

    return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { slug } = await params

    const deleted = await trySupabaseDelete(slug)
    if (deleted) {
      return NextResponse.json({ success: true })
    }

    const idx = blogArticles.findIndex((a: any) => a.slug === slug)
    if (idx >= 0) {
      blogArticles.splice(idx, 1)
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف مقاله" }, { status: 500 })
  }
}
