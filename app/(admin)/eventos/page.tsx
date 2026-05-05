import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchPublic } from "@/lib/api"
import type { ChurchEvent } from "@/types"
import { formatDateTime } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { EventActions } from "@/components/events/EventActions"
import Link from "next/link"
import { Plus, Calendar, MapPin } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Eventos" }
export const revalidate = 0

export default async function EventosPage() {
  const session = await auth()
  const token   = session!.user.token
  const role    = session!.user.role

  const canCreate = ["Pastor", "Anciano", "Director"].includes(role)

  let events: ChurchEvent[] = []
  try {
    events = await fetchPublic<ChurchEvent[]>("/events/upcoming?days=30")
  } catch {}

  return (
    <>
      <Header
        title="Eventos"
        description="Próximos 30 días"
        action={
          canCreate ? (
            <Button href="/eventos/nuevo" size="sm">
                <Plus className="h-4 w-4" /> Nuevo evento
            </Button>
          ) : null
        }
      />
      <div className="flex-1 overflow-auto p-6">
        {events.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Calendar className="mb-3 h-10 w-10 opacity-30" />
            <p className="text-sm">No hay eventos próximos.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(ev => (
              <Card key={ev.id}>
                <CardContent className="flex items-start gap-4 pt-4">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-50">
                    <span className="text-base font-bold leading-none text-blue-600">
                      {new Date(ev.startDateTime).getDate()}
                    </span>
                    <span className="text-xs uppercase text-blue-400">
                      {new Date(ev.startDateTime).toLocaleString("es", { month: "short" })}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{ev.title}</h3>
                      <Badge variant="default">{ev.ministryName}</Badge>
                      <Badge variant="outline">{ev.typeName}</Badge>
                    </div>
                    {ev.description && (
                      <p className="mt-1 text-sm text-gray-600 line-clamp-1">{ev.description}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-gray-400">
                      <span>{formatDateTime(ev.startDateTime)}</span>
                      {ev.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />{ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                  {canCreate && (
                    <EventActions id={ev.id} token={token} role={role} />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
