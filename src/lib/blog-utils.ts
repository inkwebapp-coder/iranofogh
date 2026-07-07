import fs from "fs"
import path from "path"

const BLOG_DIR = path.join(process.cwd(), "public", "images", "blog")
const BSOLAR_DIR = path.join(process.cwd(), "public", "images", "b-solar")

function readDirImages(dir: string): string[] {
  try {
    return fs
      .readdirSync(dir)
      .filter((f: string) => /\.(png|jpg|jpeg|webp)$/i.test(f))
      .sort()
      .map((f: string) => {
        const rel = dir.replace(path.join(process.cwd(), "public"), "").replace(/\\/g, "/")
        return rel + "/" + f
      })
  } catch {
    return []
  }
}

function pickFromPool(slug: string, pool: string[], count: number): string[] {
  const result: string[] = []
  const used = new Set<string>()
  const base = Math.abs(slug.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0))
  for (let i = 0; i < count; i++) {
    const idx = (base + i * 7) % pool.length
    const candidate = pool[idx]
    if (!used.has(candidate)) {
      used.add(candidate)
      result.push(candidate)
    }
  }
  return result
}

export function getLocalImageForArticle(slug: string, index: number): string {
  const pool = readDirImages(BLOG_DIR)
  if (pool.length === 0) return "/images/blog/hero-projector.png"
  const idx = Math.abs(slug.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)) % pool.length
  return pool[idx]
}

export function getBlogArticleImages(
  slug: string,
  index: number,
  originalImages: string[],
): string[] {
  const blogPool = readDirImages(BLOG_DIR)
  const solarPool = readDirImages(BSOLAR_DIR)

  const result: string[] = []

  const blogPicks = pickFromPool(slug, blogPool.length > 0 ? blogPool : originalImages.length > 0 ? originalImages : ["/images/blog/blog-power-x  (1).jpg"], 2)
  for (const img of blogPicks) result.push(img)

  const solarPicks = pickFromPool(slug + "solar", solarPool.length > 0 ? solarPool : originalImages.length > 0 ? originalImages : ["/images/b-solar/blog-solar-x  (1).png"], 2)
  for (const img of solarPicks) {
    if (!result.includes(img)) result.push(img)
  }

  return result.slice(0, 4)
}
