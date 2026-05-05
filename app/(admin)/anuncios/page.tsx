import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchAuth } from "@/lib/api"
import type { Announcement } from "@/types"
import { AnnouncementStatus } from "@/types"
import { formatDateTime } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AnnouncementActions } from "@/components/announcements/AnnouncementActions"
import { Plus } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Anuncios" }
export const revalidate = 0

export default async function AnunciosPage() {
  const session = await auth()
  const token   = session!.user.token

  let announcements: Announcement[] = []
  try {
    announcements = await fetchAuth<Announcement[]>("/announcements", token)
  } catch {}

  const statusVariant = (s: AnnouncementStatus) =>
    s === AnnouncementStatus.Published ? "success"
    : s === AnnouncementStatus.Draft   ? "warning"
    : "outline"

  return (
    <>
      <Header
        title="Anuncios"
        description="Gestiona los anuncios de la iglesia"
        action={
          <Button href="/anuncios/nuevo" size="sm">
            <Plus className="h-4 w-4" /> Nuevo anuncio
          </Button>
        }
      />
      <div className="flex-1 overflow-auto p-6">
        {announcements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-sm">No hay anuncios. Crea el primero.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map(a => (
              <Card key={a.id}>
                <CardContent className="flex items-start gap-4 pt-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{a.title}</h3>
                      <Badge variant="default"
                        className={
                          a.status === AnnouncementStatus.Published
                            ? "bg-green-500 hover:bg-green-600"
                            : a.status === AnnouncementStatus.Draft
                            ? "bg-yellow-500 hover:bg-yellow-600"
                            : ""
                        }
                      >
                        {a.statusName}
                      </Badge>
                      {a.showOnScreen && <Badge variant="outline">TV</Badge>}
                      {a.showOnWeb    && <Badge variant="outline">Web</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">{a.content}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-400">
                      <span>Creado {formatDateTime(a.createdAt)}</span>
                      {a.expiresAt && <span>· Expira {formatDateTime(a.expiresAt)}</span>}
                      {a.ministryName && <span>· {a.ministryName}</span>}
                    </div>
                  </div>
                  <AnnouncementActions
                    id={a.id}
                    status={a.status}
                    role={session!.user.role}
                    token={token}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
