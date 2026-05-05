import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchPublic } from "@/lib/api"
import type { Ministry } from "@/types"
import { MINISTRY_LABELS } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MinistryActions } from "@/components/ministries/MinistryActions"
import { Plus, Church } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Ministerios" }
export const revalidate = 0

export default async function MinistriosPage() {
  const session = await auth()
  const token   = session!.user.token
  const role    = session!.user.role

  let ministries: Ministry[] = []
  try {
    ministries = await fetchPublic<Ministry[]>("/ministries")
  } catch {}

  return (
    <>
      <Header
        title="Ministerios"
        description="Gestiona los ministerios de la iglesia"
        action={
          role === "Pastor" ? (
            <Button href="/ministerios/nuevo" size="sm">
              <Plus className="h-4 w-4" /> Nuevo ministerio
            </Button>
          ) : null
        }
      />
      <div className="flex-1 overflow-auto p-6">
        {ministries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <Church className="mb-3 h-10 w-10 opacity-30" />
            <p className="text-sm">No hay ministerios registrados.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map(m => (
              <Card key={m.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 truncate">{m.name}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {MINISTRY_LABELS[m.type]}
                      </p>
                    </div>
                    <Badge variant={m.isActive ? "success" : "outline"}>
                      {m.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  {m.description && (
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{m.description}</p>
                  )}
                  {role === "Pastor" && (
                    <div className="mt-3 border-t border-gray-100 pt-3">
                      <MinistryActions id={m.id} token={token} />
                    </div>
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
