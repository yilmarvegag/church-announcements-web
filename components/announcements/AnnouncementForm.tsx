"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { announcementsApi } from "@/lib/queries"
import type { Ministry, Announcement } from "@/types"
import { MinistryType } from "@/types"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Monitor, Globe, Calendar, AlignLeft, Hash } from "lucide-react"

const schema = z.object({
  title:        z.string().min(3, "Mínimo 3 caracteres").max(300),
  content:      z.string().min(10, "Mínimo 10 caracteres").max(5000),
  expiresAt:    z.string().optional(),
  showOnScreen: z.boolean(),
  showOnWeb:    z.boolean(),
  displayOrder: z.coerce.number().min(0),
  ministryId:   z.string().optional()
})

type FormData = z.infer<typeof schema>

interface Props {
  ministries:   Ministry[]
  token:        string
  announcement?: Announcement  // si viene → modo edición
}

export function AnnouncementForm({ ministries, token, announcement }: Props) {
  const router  = useRouter()
  const [loading, setLoading] = useState(false)
  const isEdit = !!announcement

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title:        announcement?.title        ?? "",
      content:      announcement?.content      ?? "",
      expiresAt:    announcement?.expiresAt    ? announcement.expiresAt.slice(0, 10) : "",
      showOnScreen: announcement?.showOnScreen ?? true,
      showOnWeb:    announcement?.showOnWeb    ?? true,
      displayOrder: announcement?.displayOrder ?? 0,
      ministryId:   announcement?.ministryId   ?? ""
    }
  })

  const showOnScreen = watch("showOnScreen")
  const showOnWeb    = watch("showOnWeb")

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      const payload = {
        ...data,
        expiresAt:  data.expiresAt ? new Date(data.expiresAt).toISOString() : undefined,
        ministryId: data.ministryId || undefined
      }

      if (isEdit) {
        await announcementsApi.update(announcement!.id, payload, token)
        toast.success("Anuncio actualizado")
      } else {
        await announcementsApi.create(payload, token)
        toast.success("Anuncio creado como borrador")
      }
      router.push("/anuncios")
      router.refresh()
    } catch (e: any) {
      toast.error(e.message ?? "Error al guardar")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      {/* Título */}
      <Input
        id="title"
        label="Título"
        placeholder="Ej: Campaña evangelística — Esperanza Viva"
        error={errors.title?.message}
        {...register("title")}
      />

      {/* Contenido */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          <AlignLeft className="mr-1.5 inline h-4 w-4 text-gray-400" />
          Contenido
        </label>
        <textarea
          rows={5}
          placeholder="Escribe el anuncio completo aquí..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
          {...register("content")}
        />
        {errors.content && <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>}
      </div>

      {/* Fila: Fecha expiración + Orden */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            <Calendar className="mr-1.5 inline h-4 w-4 text-gray-400" />
            Expira el (opcional)
          </label>
          <input
            type="date"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("expiresAt")}
          />
        </div>
        <Input
          id="displayOrder"
          type="number"
          min="0"
          label="Orden de visualización"
          placeholder="0"
          error={errors.displayOrder?.message}
          {...register("displayOrder")}
        />
      </div>

      {/* Ministerio */}
      {ministries.length > 0 && (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Ministerio (opcional)
          </label>
          <select
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("ministryId")}
          >
            <option value="">— General (sin ministerio) —</option>
            {ministries.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Visibilidad */}
      <Card>
        <CardContent className="pt-4">
          <p className="mb-3 text-sm font-medium text-gray-700">Mostrar en</p>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setValue("showOnScreen", !showOnScreen)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                showOnScreen
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
              }`}
            >
              <Monitor className="h-4 w-4" />
              Pantalla TV
            </button>
            <button
              type="button"
              onClick={() => setValue("showOnWeb", !showOnWeb)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
                showOnWeb
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-200 bg-white text-gray-500 hover:border-gray-300"
              }`}
            >
              <Globe className="h-4 w-4" />
              Sitio web
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Acciones */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => router.back()}
        >
          Cancelar
        </Button>
        <Button type="submit" className="flex-1" loading={loading}>
          {isEdit ? "Guardar cambios" : "Crear anuncio"}
        </Button>
      </div>
    </form>
  )
}