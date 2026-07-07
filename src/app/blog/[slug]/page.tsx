import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { blogArticles } from "@/data/blog"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/icon"
import { cn, toPersianDigits } from "@/lib/utils"
import { getBlogArticleImages } from "@/lib/blog-utils"
import { BlogImageGallery } from "@/components/blog-image-gallery"

interface BlogPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return blogArticles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  const article = blogArticles.find((a) => a.slug === slug)
  if (!article) return { title: "مقاله یافت نشد | ایران افق | Iran Ofogh" }
  const desc = article.excerpt.length < 130
    ? `${article.excerpt} - ایران افق | Iran Ofogh، فروشگاه تخصصی ویدئو پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر با گارانتی معتبر`
    : article.excerpt.length > 320
      ? article.excerpt.slice(0, 317) + "..."
      : article.excerpt
  return {
    title: `${article.title} | ایران افق | Iran Ofogh`,
    description: desc,
  }
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params
  const article = blogArticles.find((a) => a.slug === slug)
  if (!article) return notFound()

  const heroImages = getBlogArticleImages(article.slug, blogArticles.findIndex((a) => a.id === article.id), article.images)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30" dir="rtl">
      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Hero image */}
        {heroImages[0] && (
          <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl max-w-4xl mx-auto">
            <Image
              src={heroImages[0]}
              alt={article.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {/* Header */}
        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {article.category}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="Clock" size={13} />
              {toPersianDigits(article.readTime)} دقیقه مطالعه
            </span>
            <span>{article.date}</span>
          </div>

          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{article.title}</h1>

          <div className="mt-4 flex items-center gap-3 border-b pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-bold">
              {article.author.charAt(0)}
            </div>
            <p className="text-sm font-semibold">{article.author}</p>
          </div>
        </header>

        {/* Excerpt / intro */}
        <div className="mb-10 rounded-2xl bg-primary/5 p-6 text-base leading-relaxed text-foreground/80 border-r-4 border-primary">
          {article.excerpt}
        </div>

        {/* Image gallery */}
        <BlogImageGallery
          images={heroImages}
          title={article.title}
        />

        {/* Content */}
        <div className="prose prose-neutral max-w-none mb-12">
          {article.content.split("\n").map((para, i) => (
            <p key={i} className="mb-4 text-base leading-8 text-foreground/90">
              {para}
            </p>
          ))}
        </div>

        {/* Tags */}
        <div className="mb-12 flex flex-wrap gap-2">
          {article.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">
              #{tag}
            </span>
          ))}
        </div>

        {/* Navigation between articles */}
        <nav className="rounded-2xl border bg-card p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(() => {
              const idx = blogArticles.findIndex((a) => a.id === article.id)
              const prev = blogArticles[idx - 1]
              const next = blogArticles[idx + 1]
              return (
                <>
                  {prev ? (
                    <Link
                      href={`/blog/${prev.slug}`}
                      className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50"
                    >
                      <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", prev.color)}>
                        <Icon name={(prev.icon || "FileText") as any} size={20} />
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">مقاله قبلی</p>
                        <p className="text-sm font-semibold line-clamp-1">{prev.title}</p>
                      </div>
                    </Link>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <Link
                      href={`/blog/${next.slug}`}
                      className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary/50 text-left"
                    >
                      <div className={cn("rounded-lg bg-gradient-to-br p-2 text-white", next.color)}>
                        <Icon name={(next.icon || "FileText") as any} size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">مقاله بعدی</p>
                        <p className="text-sm font-semibold line-clamp-1">{next.title}</p>
                      </div>
                    </Link>
                  ) : (
                    <span />
                  )}
                </>
              )
            })()}
          </div>
        </nav>
      </article>
    </div>
  )
}
