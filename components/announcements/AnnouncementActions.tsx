"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AnnouncementStatus } from "@/types"
import { announcementsApi } from "@/lib/queries"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { CheckCircle, Trash2, Pencil } from "lucide-react"
import Link from "next/link"

interface Props {
  id:     string
  status: AnnouncementStatus
  role:   string
  token:  string
}

export function AnnouncementActions({ id, status, role, token }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState<"publish" | "delete" | null>(null)

  const canPublish = status === AnnouncementStatus.Draft &&
    ["Pastor", "Anciano"].includes(role)
  const canDelete  = ["Pastor"].includes(role)

  async function handlePublish() {
    setLoading("publish")
    try {
      await announcementsApi.publish(id, token)
      toast.success("Anuncio publicado")
      router.refresh()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(null)
    }
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este anuncio?")) return
    setLoading("delete")
    try {
      await announcementsApi.delete(id, token)
      toast.success("Anuncio eliminado")
      router.refresh()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="flex shrink-0 gap-2">
      <Button href={`/anuncios/${id}`} variant="ghost" size="sm">
          <Pencil className="h-4 w-4" />
      </Button>
      {canPublish && (
        <Button
          variant="outline" size="sm"
          onClick={handlePublish}
          loading={loading === "publish"}
        >
          <CheckCircle className="h-4 w-4 text-green-600" />
        </Button>
      )}
      {canDelete && (
        <Button
          variant="ghost" size="sm"
          onClick={handleDelete}
          loading={loading === "delete"}
        >
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      )}
    </div>
  )
}
