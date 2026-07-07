import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { blogArticles } from "@/data/blog"

type Params = { params: Promise<{ id: string }> }

async function trySupabaseById(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").select("*").or(`id.eq.${id},slug.eq.${id}`).single()
  if (error || !data) return null
  return data
}

async function trySupabaseUpdate(id: string, updates: Record<string, unknown>) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { data, error } = await supabase.from("blogs").update(updates).or(`id.eq.${id},slug.eq.${id}`).select().single()
  if (error || !data) return null
  return data
}

async function trySupabaseDelete(id: string) {
  const supabase = createAdminClient()
  if (!supabase) return null
  const { error } = await supabase.from("blogs").delete().or(`id.eq.${id},slug.eq.${id}`)
  return !error
}

function mapToDownload(article: any) {
  return {
    id: article.id || article.slug,
    title: article.title,
    description: article.excerpt,
    fileUrl: article.file_url || article.fileUrl || "#",
    fileSize: article.file_size || article.fileSize || "",
    fileType: article.file_type || article.fileType || "PDF",
    icon: article.icon || "FileText",
    color: article.color || "from-primary to-violet-600",
    downloadCount: String(article.read_time || article.downloadCount || 0),
    slug: article.slug,
  }
}

function updateStaticDownload(id: string, updates: Record<string, unknown>) {
  const idx = blogArticles.findIndex((a: any) => a.id === id || a.slug === id)
  if (idx >= 0) {
    blogArticles[idx] = { ...blogArticles[idx], ...updates }
    return blogArticles[idx]
  }

  const newArticle = {
    id,
    slug: updates.slug || id,
    title: updates.title || "بدون عنوان",
    excerpt: updates.description || "",
    content: updates.description || "",
    category: "دانلود",
    author: "ادمین",
    authorRole: "مدیر سایت",
    date: (updates.date as string) || new Date().toLocaleDateString("fa-IR"),
    readTime: Number(updates.downloadCount) || 0,
    icon: (updates.icon as string) || "FileText",
    color: (updates.color as string) || "from-primary to-violet-600",
    tags: ["دانلود"],
    isEducational: false,
    isDownloadable: true,
    images: [],
    fileUrl: (updates.fileUrl as string) || "#",
    fileSize: (updates.fileSize as string) || "",
    fileType: (updates.fileType as string) || "PDF",
  } as any
  blogArticles.push(newArticle)
  return newArticle
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params

    const supabaseItem = await trySupabaseById(id)
    if (supabaseItem) {
      return NextResponse.json({ download: mapToDownload(supabaseItem) })
    }

    const article = blogArticles.find((a: any) => a.id === id || a.slug === id)
    if (!article) {
      return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })
    }

    return NextResponse.json({ download: mapToDownload(article) })
  } catch {
    return NextResponse.json({ error: "خطا در دریافت فایل" }, { status: 500 })
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params
    const body = await request.json()

    const updates: Record<string, unknown> = {}

    if (body.title !== undefined) updates.title = String(body.title).trim()
    if (body.description !== undefined) updates.excerpt = String(body.description).trim()
    if (body.fileUrl !== undefined) updates.file_url = body.fileUrl
    if (body.fileSize !== undefined) updates.file_size = body.fileSize
    if (body.fileType !== undefined) updates.file_type = body.fileType
    if (body.icon !== undefined) updates.icon = body.icon
    if (body.color !== undefined) updates.color = body.color
    if (body.downloadCount !== undefined) updates.read_time = Number(body.downloadCount)
    if (body.slug !== undefined) updates.slug = String(body.slug).trim()
    updates.updated_at = new Date().toISOString()

    const supabaseResult = await trySupabaseUpdate(id, updates)
    if (supabaseResult) {
      return NextResponse.json({ download: mapToDownload(supabaseResult) })
    }

    const updated = updateStaticDownload(id, updates)
    if (updated) {
      return NextResponse.json({ download: mapToDownload(updated) })
    }

    return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 })
  } catch {
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params

    const deleted = await trySupabaseDelete(id)
    if (deleted) {
      return NextResponse.json({ success: true })
    }

    const idx = blogArticles.findIndex((a: any) => a.id === id || a.slug === id)
    if (idx >= 0) {
      blogArticles.splice(idx, 1)
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "خطا در حذف فایل" }, { status: 500 })
  }
}
