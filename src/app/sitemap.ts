import type { MetadataRoute } from "next";

const BASE_URL = "https://iranofogh.site";

const STATIC_ROUTES = [
  "/",
  "/products",
  "/cart",
  "/about",
  "/contact",
  "/terms",
  "/privacy",
  "/downloads",
  "/blog",
  "/blog/educational",
  "/user",
];

const CATEGORIES = ["projector", "solar", "pc", "security"] as const;

async function getProducts() {
  try {
    const res = await fetch(`${BASE_URL}/api/products`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? json : json?.products || [];
  } catch {
    return [];
  }
}

async function getBlogArticles() {
  try {
    const res = await fetch(`${BASE_URL}/api/blog`, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json) ? json : json?.articles || [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "/" ? 1 : 0.8,
  }));

  for (const cat of CATEGORIES) {
    urls.push({
      url: `${BASE_URL}/category/${cat}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    });
  }

  const [products, articles] = await Promise.all([getProducts(), getBlogArticles()]);

  for (const p of products) {
    if (p?.slug) {
      urls.push({
        url: `${BASE_URL}/products/${p.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      });
    }
  }

  for (const a of articles) {
    if (a?.slug) {
      urls.push({
        url: `${BASE_URL}/blog/${a.slug}`,
        lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      });
    }
  }

  return urls;
}
