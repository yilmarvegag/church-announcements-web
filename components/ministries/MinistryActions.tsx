"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ministriesApi } from "@/lib/queries"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Pencil, Trash2 } from "lucide-react"

export function MinistryActions({ id, token }: { id: string; token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm("¿Eliminar este ministerio?")) return
    setLoading(true)
    try {
      await ministriesApi.delete(id, token)
      toast.success("Ministerio eliminado")
      router.refresh()
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-2">
      <Button href={`/ministerios/${id}`} variant="outline" size="sm" className="flex-1">
          <Pencil className="h-3.5 w-3.5 mr-1" /> Editar
      </Button>
      
      <Button
        variant="ghost" size="sm"
        onClick={handleDelete}
        loading={loading}
      >
        <Trash2 className="h-3.5 w-3.5 text-red-500" />
      </Button>
    </div>
  )
}
