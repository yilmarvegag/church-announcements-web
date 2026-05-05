import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session      = req.auth

  const adminRoutes = ["/dashboard", "/ministerios", "/eventos", "/anuncios", "/usuarios"]
  const isAdminRoute = adminRoutes.some(r => pathname.startsWith(r))

  // Sin sesión en ruta protegida → login
  if (isAdminRoute && !session) {
    const url = new URL("/login", req.url)
    url.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(url)
  }

  // Sesión existe pero el JWT del backend expiró → forzar logout
  if (session?.user?.expiresAt) {
    const expiresAt = new Date(session.user.expiresAt).getTime()
    const now       = Date.now()
    const fiveMin   = 5 * 60 * 1000

    // Si ya expiró y está en ruta protegida → logout
    if (now >= expiresAt && isAdminRoute) {
      const url = new URL("/login", req.url)
      url.searchParams.set("expired", "1")
      return NextResponse.redirect(url)
    }

    // Si expira en menos de 5 min → agregar header para que el cliente refresque
    if (expiresAt - now < fiveMin && isAdminRoute) {
      const res = NextResponse.next()
      res.headers.set("x-token-refresh", "1")
      return res
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)).*)" ]
}