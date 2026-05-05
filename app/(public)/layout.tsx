import Link from "next/link"
import { Church } from "lucide-react"

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <Church className="h-5 w-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-gray-600">
            <Link href="/anuncios" className="hover:text-brand-600 transition-colors">Anuncios</Link>
            <Link href="/eventos"  className="hover:text-brand-600 transition-colors">Eventos</Link>
            <Link href="/login"    className="rounded-lg bg-brand-500 px-3 py-1.5 text-white hover:bg-brand-600 transition-colors">
              Ingresar
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  )
}
