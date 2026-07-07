import { NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || ""
)

if (!process.env.JWT_SECRET) {
  console.warn("JWT_SECRET environment variable is not set - authentication will fail")
}

// Paths that require authentication
const protectedPaths = ["/admin", "/api/admin"]

// Paths that are public
const publicPaths = ["/api/admin/login", "/api/admin/seed", "/api/products", "/api/blog"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if path is protected
  const isProtected = protectedPaths.some((path) => pathname.startsWith(path))
  const isPublic = publicPaths.some((path) => pathname.startsWith(path))

  if (!isProtected || isPublic) {
    return NextResponse.next()
  }

  // Dev bypass for admin APIs — in production, add JWT back
  if (process.env.NODE_ENV !== "production" && pathname.startsWith("/api/admin")) {
    return NextResponse.next()
  }

  // Get token from cookie
  const token = request.cookies.get("admin-token")?.value

  if (!token) {
    // Redirect to admin login for page requests
    if (pathname.startsWith("/admin")) {
      return NextResponse.next()
    }
    // Return 401 for API requests
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    // Verify JWT token
    const { payload } = await jwtVerify(token, JWT_SECRET)
    
    // Add user info to headers for downstream use
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set("x-user-id", payload.id as string)
    requestHeaders.set("x-user-role", payload.role as string)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error) {
    // Token invalid - clear cookie and redirect
    const response = NextResponse.redirect(new URL("/admin", request.url))
    response.cookies.delete("admin-token")
    return response
  }
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
}
