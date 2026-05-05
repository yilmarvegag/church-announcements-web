"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { eventsApi } from "@/lib/queries"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Pencil, Trash2 } from "lucide-react"

interface Props { id: string; token: string; role: string }

export function EventActions({ id, token, role }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const canDelete = ["Pastor", "Anciano"].includes(role)

  async function handleDelete() {
    if (!confirm("¿Eliminar este evento?")) return
    setLoading(true)
    try {
      await eventsApi.delete(id, token)
      toast.success("Evento eliminado")
      router.refresh()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex shrink-0 gap-2">
      <Button href={`/eventos/${id}`} variant="ghost" size="sm">
        <Pencil className="h-4 w-4" />
      </Button>
      {canDelete && (
        <Button variant="ghost" size="sm" onClick={handleDelete} loading={loading}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      )}
    </div>
  )
}
