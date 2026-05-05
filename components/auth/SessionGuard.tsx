"use client"

import { useSession, signOut } from "next-auth/react"
import { useEffect, useCallback, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

export function SessionGuard() {
  const { data: session, status } = useSession()
  const router                    = useSearchParams()
  const expired                   = router?.get("expired")
  const [shown, setShown]         = useState(false)

  // Mostrar aviso si viene de redirect por expiración
  useEffect(() => {
    if (expired === "1" && !shown) {
      setShown(true)
      toast.error("Tu sesión expiró. Por favor inicia sesión nuevamente.")
    }
  }, [expired, shown])

  const handleExpired = useCallback(async () => {
    toast.error("Tu sesión expiró. Serás redirigido al login.")
    await signOut({ callbackUrl: "/login?expired=1" })
  }, [])

  useEffect(() => {
    if (status !== "authenticated") return

    // El callback de session propagó el error de token expirado
    if ((session as any)?.error === "TokenExpired") {
      handleExpired()
      return
    }

    if (!session?.user?.expiresAt) return

    const expiresAt = new Date(session.user.expiresAt).getTime()
    const now       = Date.now()
    const remaining = expiresAt - now

    if (remaining <= 0) {
      handleExpired()
      return
    }

    // Agendar logout automático cuando expire
    const timeout = setTimeout(handleExpired, remaining)
    return () => clearTimeout(timeout)
  }, [session, status, handleExpired])

  // Aviso 5 minutos antes de expirar
  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.expiresAt) return

    const expiresAt = new Date(session.user.expiresAt).getTime()
    const warnAt    = expiresAt - 5 * 60 * 1000
    const delay     = warnAt - Date.now()

    if (delay <= 0) return

    const timeout = setTimeout(() => {
      toast.warning("Tu sesión expira en 5 minutos.", {
        duration: 10_000,
        action: {
          label: "Renovar",
          onClick: () => window.location.reload()
        }
      })
    }, delay)

    return () => clearTimeout(timeout)
  }, [session, status])

  return null // componente invisible
}