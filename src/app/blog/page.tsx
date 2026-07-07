import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { blogArticles } from "@/data/blog"
import { categories } from "@/data/site-data"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { cn, toPersianDigits } from "@/lib/utils"
import { getBlogArticleImages } from "@/lib/blog-utils"

export const metadata: Metadata = {
  title: "وبلاگ | ایران افق",
  description: "مجموعه مقالات و راهنماهای تخصصی در زمینه پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر.",
}

export default function BlogPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-background to-muted/30 py-6 sm:py-10" dir="rtl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent">
               وبلاگ ایران افق
            </span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            راهنماهای تخصصی، بررسی‌های detailed و نکات کاربردی در حوزه فناوری
          </p>
        </div>

        {/* Category filter pills */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground"
          >
            همه
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary"
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Articles grid — fixed card symmetry */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {blogArticles.slice(0, 9).map((article, idx) => {
            const IconComp = article.icon || "FileText"
            const images = getBlogArticleImages(article.slug, idx, article.images)
            return (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg h-full"
              >
                {images[0] ? (
                  <div className="relative h-48 w-full shrink-0 overflow-hidden bg-muted">
                    <Image
                      src={images[0]}
                      alt={article.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div className="flex h-48 w-full items-center justify-center bg-muted shrink-0">
                    <Icon name="FileText" size={40} className="text-muted-foreground/40" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <span className="mb-2 self-start rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {article.category}
                  </span>

                  <h3 className="mb-2 text-sm font-bold leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>

                  <p className="mb-3 flex-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-[11px] text-muted-foreground">
                      {article.author.includes("(ویرایش") ? article.author.split("(ویرایش")[0].trim() : article.author}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {article.date}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {article.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-md bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
