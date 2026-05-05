import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchAuth, fetchPublic } from "@/lib/api"
import type { Announcement, ChurchEvent, Ministry } from "@/types"
import { AnnouncementStatus } from "@/types"
import { formatDateTime } from "@/lib/utils"
import { Megaphone, Calendar, Church, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Panel general" }
export const revalidate = 60

export default async function DashboardPage() {
  const session = await auth()
  const token   = session!.user.token

  const [announcements, events, ministries] = await Promise.allSettled([
    fetchAuth<Announcement[]>("/announcements", token),
    fetchPublic<ChurchEvent[]>("/events/upcoming?days=7"),
    fetchPublic<Ministry[]>("/ministries?onlyActive=true")
  ])

  const ann  = announcements.status === "fulfilled" ? announcements.value : []
  const evts = events.status       === "fulfilled" ? events.value       : []
  const mins = ministries.status   === "fulfilled" ? ministries.value   : []

  const published = ann.filter(a => a.status === AnnouncementStatus.Published).length
  const draft     = ann.filter(a => a.status === AnnouncementStatus.Draft).length

  const stats = [
    { label: "Eventos esta semana", value: evts.length, icon: Calendar,  color: "text-blue-600",  bg: "bg-blue-50"  },
    { label: "Ministerios activos", value: mins.length, icon: Church,    color: "text-brand-600", bg: "bg-brand-50" },
    { label: "Anuncios publicados", value: published,   icon: CheckCircle,color: "text-green-600",bg: "bg-green-50" },
    { label: "En borrador",         value: draft,       icon: Megaphone, color: "text-amber-600", bg: "bg-amber-50" }
  ]

  return (
    <>
      <Header
        title={`Bienvenido, ${session!.user.name.split(" ")[0]}`}
        description="Resumen general de la iglesia"
      />
      <div className="flex-1 overflow-auto p-6 space-y-6">

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label}>
              <CardContent className="flex items-center gap-4 pt-5">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Próximos eventos + Anuncios recientes */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Próximos eventos</CardTitle>
            </CardHeader>
            <CardContent>
              {evts.length === 0 ? (
                <p className="text-sm text-gray-400">No hay eventos próximos.</p>
              ) : (
                <ul className="space-y-3">
                  {evts.slice(0, 5).map(ev => (
                    <li key={ev.id} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                        <Calendar className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">{ev.title}</p>
                        <p className="text-xs text-gray-500">
                          {formatDateTime(ev.startDateTime)} · {ev.ministryName}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Anuncios recientes</CardTitle>
            </CardHeader>
            <CardContent>
              {ann.length === 0 ? (
                <p className="text-sm text-gray-400">No hay anuncios.</p>
              ) : (
                <ul className="space-y-3">
                  {ann.slice(0, 5).map(a => (
                    <li key={a.id} className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-gray-900">{a.title}</p>
                          <Badge variant={
                            a.status === AnnouncementStatus.Published ? "success"
                            : a.status === AnnouncementStatus.Draft    ? "warning"
                            : "outline"
                          }>
                            {a.statusName}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">{formatDateTime(a.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </>
  )
}
