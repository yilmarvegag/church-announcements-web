import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://localhost:7100"

if (process.env.NODE_ENV === "development") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"
}

async function callApi(path: string, body: object, token?: string) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method:  "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(body)
  })
  return { res, json: await res.json() }
}

function decodeJwt(token: string) {
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    return JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"))
  } catch { return null }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email:    { label: "Email",      type: "email" },
        password: { label: "Contraseña", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        try {
          const { res, json } = await callApi("/auth/login", {
            email:    credentials.email,
            password: credentials.password
          })

          if (!res.ok || !json?.data?.token) {
            console.error("[auth] Login fallido:", res.status, json?.message)
            return null
          }

          const payload = decodeJwt(json.data.token)
          if (!payload) return null

          const role =
            payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
            payload.role ?? "Miembro"

          return {
            id:        payload.sub ?? "",
            email:     payload.email ?? credentials.email,
            name:      payload.fullName ?? payload.email,
            role:      Array.isArray(role) ? role[0] : role,
            token:     json.data.token,
            expiresAt: json.data.expiresAt
          }
        } catch (err) {
          console.error("[auth] Error en authorize:", err)
          return null
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Login inicial — guardar datos del usuario
      if (user) {
        token.id        = (user as any).id
        token.role      = (user as any).role
        token.jwtToken  = (user as any).token
        token.expiresAt = (user as any).expiresAt
        return token
      }

      // En cada request — verificar si el token está por expirar
      const expiresAt  = new Date(token.expiresAt as string).getTime()
      const now        = Date.now()
      const tenMin     = 10 * 60 * 1000

      // Si expira en menos de 10 min → intentar refresh automático
      if (expiresAt - now < tenMin && now < expiresAt) {
        try {
          const { res, json } = await callApi(
            "/auth/refresh",
            {},
            token.jwtToken as string
          )
          if (res.ok && json?.data?.token) {
            token.jwtToken  = json.data.token
            token.expiresAt = json.data.expiresAt
            console.log("[auth] Token renovado automáticamente")
          }
        } catch {
          console.error("[auth] Fallo en refresh automático")
        }
      }

      // Si ya expiró → invalidar sesión
      if (now >= expiresAt) {
        console.warn("[auth] Token expirado — cerrando sesión")
        return { ...token, error: "TokenExpired" }
      }

      return token
    },
    async session({ session, token }) {
      session.user.id        = token.id as string
      session.user.role      = token.role as string
      session.user.token     = token.jwtToken as string
      session.user.expiresAt = token.expiresAt as string
      // Propagar error al cliente para que muestre modal de re-login
      if (token.error) (session as any).error = token.error
      return session
    }
  },
  pages:   { signIn: "/login", error: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8 horas máximo
  debug:   process.env.NODE_ENV === "development"
})