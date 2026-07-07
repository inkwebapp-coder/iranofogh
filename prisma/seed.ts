/**
 * Seed script — populates Product and SiteContent tables.
 *
 * Run with: bun run prisma/seed.ts
 */
import { PrismaClient } from "@prisma/client"
import { products } from "../src/data/products"

const prisma = new PrismaClient()

const defaultContent: { [key: string]: string } = {
  hero_title_1: "ایران افق",
  hero_subtitle_1: "مرجع تخصصی پروژکتور، دوربین مداربسته، برق خورشیدی و قطعات کامپیوتر",
  hero_title_2: "برق خورشیدی پایدار",
  hero_subtitle_2: "پنل، اینورتر و باتری با گارانتی معتبر و راندمان بالا",
  hero_title_3: "دوربین مداربسته داهوا",
  hero_subtitle_3: "نصب و پشتیبانی حرفه‌ای دوربین‌های هوشمند داهوا",
  announcement: "ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان | پشتیبانی ۲۴ ساعته",
  about_title: "درباره ایران افق",
  about_text:
    "ایران افق با بیش از یک دهه تجربه در حوزه فناوری، ارائه‌دهنده تخصصی ویدئو پروژکتور، دوربین مداربسته داهوا، برق خورشیدی و قطعات کامپیوتر با گارانتی معتبر و پشتیبانی حرفه‌ای در سراسر کشور است.",
  footer_description:
    "ایران افق — همراه شما در دنیای فناوری. ارائه محصولات اصل با گارانتی و خدمات پس از فروش.",
}

async function main() {
  console.log("🌱 Seeding database...")

  // --- Admin ---
  console.log("→ Creating admin user...")
  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: "admin123",
      role: "super_admin",
    },
  })
  console.log("  Admin: admin / admin123")

  // --- Products ---
  console.log(`→ Upserting ${products.length} products...`)
  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      update: {
        name: p.name,
        nameEn: p.nameEn ?? "",
        brand: p.brand,
        category: p.category,
        subCategory: p.subCategory,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        stock: p.stock,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge ?? null,
        shortDesc: p.shortDesc ?? "",
        description: p.shortDesc ?? "",
        image: p.image ?? null,
        specs: JSON.stringify(p.specs ?? []),
        features: JSON.stringify(p.features ?? []),
        bestSeller: Boolean(p.bestSeller),
        isNew: Boolean(p.isNew),
        featured: Boolean(p.featured),
      },
      create: {
        id: p.id,
        name: p.name,
        nameEn: p.nameEn ?? "",
        brand: p.brand,
        category: p.category,
        subCategory: p.subCategory,
        price: p.price,
        oldPrice: p.oldPrice ?? null,
        stock: p.stock,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge ?? null,
        shortDesc: p.shortDesc ?? "",
        description: p.shortDesc ?? "",
        image: p.image ?? null,
        specs: JSON.stringify(p.specs ?? []),
        features: JSON.stringify(p.features ?? []),
        bestSeller: Boolean(p.bestSeller),
        isNew: Boolean(p.isNew),
        featured: Boolean(p.featured),
      },
    })
  }

  // --- SiteContent ---
  console.log("→ Upserting site content...")
  for (const [key, value] of Object.entries(defaultContent)) {
    await prisma.siteContent.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    })
  }

  console.log("✅ Seed complete!")
  console.log(`   - Products: ${products.length}`)
  console.log(`   - Site content keys: ${Object.keys(defaultContent).length}`)
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
