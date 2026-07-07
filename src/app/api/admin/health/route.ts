import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()
    if (!supabase) {
      return NextResponse.json({ supabase: false, configured: false })
    }

    const start = Date.now()
    const { error } = await supabase.from("products").select("id").limit(1)
    const latency = Date.now() - start

    if (error || latency > 3000) {
      return NextResponse.json({ supabase: false, configured: true, latency })
    }

    return NextResponse.json({ supabase: true, configured: true, latency })
  } catch {
    return NextResponse.json({ supabase: false })
  }
}
