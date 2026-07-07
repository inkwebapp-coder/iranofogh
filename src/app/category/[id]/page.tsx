import { categories } from "@/data/site-data"
import { CategoryPageClient } from "./category-client"
import type { CategoryId } from "@/lib/types"

const VALID_IDS: CategoryId[] = ["projector", "security", "solar", "pc"]

export function generateStaticParams() {
  return VALID_IDS.map((id) => ({ id }))
}

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const cat = categories.find((c) => c.id === id) ?? null

  return <CategoryPageClient id={id} cat={cat} />
}
