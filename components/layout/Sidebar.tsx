"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  LayoutDashboard, Church, Calendar, Megaphone,
  Users, Monitor, LogOut, ChevronRight
} from "lucide-react"
import { cn, getInitials } from "@/lib/utils"

const navItems = [
  { href: "/dashboard",   label: "Panel",        icon: LayoutDashboard },
  { href: "/ministerios", label: "Ministerios",   icon: Church },
  { href: "/eventos",     label: "Eventos",       icon: Calendar },
  { href: "/anuncios",    label: "Anuncios",      icon: Megaphone },
  { href: "/usuarios",    label: "Usuarios",      icon: Users, roles: ["Pastor"] },
  { href: "/pantalla",    label: "Pantalla TV",   icon: Monitor, external: true }
]

export function Sidebar() {
  const pathname  = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role ?? ""

  const visible = navItems.filter(item =>
    !item.roles || item.roles.includes(role)
  )

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-gray-200 bg-white">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white text-sm font-semibold">
          IA
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </p>
          <p className="text-xs text-gray-500">Sistema de anuncios</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        <ul className="space-y-0.5">
          {visible.map(({ href, label, icon: Icon, external }) => {
            const active = pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  target={external ? "_blank" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-brand-50 text-brand-600 font-medium"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  {external && <ChevronRight className="h-3 w-3 opacity-40" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer / User */}
      <div className="border-t border-gray-100 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-700">
            {session?.user?.name ? getInitials(session.user.name) : "??"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-gray-900">
              {session?.user?.name ?? "Usuario"}
            </p>
            <p className="text-xs text-gray-500">{role}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-md p-1 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
