import { fetchPublic } from "@/lib/api"
import type { Announcement, ChurchEvent } from "@/types"
import { formatDate, formatDateTime } from "@/lib/utils"
import { Calendar, Megaphone, MapPin, Clock, Church } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Inicio",
  description: "Anuncios y eventos de nuestra iglesia adventista"
}
export const revalidate = 60

export default async function HomePage() {
  const [announcements, events] = await Promise.allSettled([
    fetchPublic<Announcement[]>("/announcements/active"),
    fetchPublic<ChurchEvent[]>("/events/upcoming?days=14")
  ])

  const ann  = announcements.status === "fulfilled" ? announcements.value : []
  const evts = events.status        === "fulfilled" ? events.value        : []

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-12">

      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 px-8 py-12 text-white text-center">
        <h1 className="text-3xl font-bold">Bienvenidos a nuestra iglesia</h1>
        <p className="mt-3 text-brand-100">
          Encuentra los anuncios, eventos y programas de nuestra congregación adventista
        </p>
      </section>

      {/* Anuncios activos */}
      {ann.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-semibold text-gray-900">Anuncios</h2>
            </div>
            <Link href="/anuncios" className="text-sm text-brand-600 hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ann.slice(0, 6).map(a => (
              <Card key={a.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">{a.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 line-clamp-3">{a.content}</p>
                  {a.expiresAt && (
                    <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
                      <Clock className="h-3 w-3" />
                      <span>Hasta {formatDate(a.expiresAt)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Próximos eventos */}
      {evts.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Próximos eventos</h2>
          </div>
          <div className="space-y-3">
            {evts.map(ev => (
              <Card key={ev.id}>
                <CardContent className="flex items-start gap-4 pt-4">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-50">
                    <span className="text-lg font-bold leading-none text-blue-600">
                      {new Date(ev.startDateTime).getDate()}
                    </span>
                    <span className="text-xs uppercase text-blue-400">
                      {new Date(ev.startDateTime).toLocaleString("es", { month: "short" })}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-900">{ev.title}</h3>
                      <Badge variant="default">{ev.ministryName}</Badge>
                    </div>
                    {ev.description && (
                      <p className="mt-1 text-sm text-gray-600 line-clamp-2">{ev.description}</p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDateTime(ev.startDateTime)}
                      </span>
                      {ev.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {ann.length === 0 && evts.length === 0 && (
        <div className="py-16 text-center text-gray-400">
          <Church className="mx-auto h-12 w-12 mb-4 opacity-30" />
          <p>No hay anuncios ni eventos publicados aún.</p>
        </div>
      )}
    </div>
  )
}
