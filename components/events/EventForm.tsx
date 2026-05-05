"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { eventsApi } from "@/lib/queries";
import type { Ministry, ChurchEvent } from "@/types";
import { EventType, EVENT_TYPE_LABELS } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, RefreshCw } from "lucide-react";
import { ApiValidationError } from "@/lib/api";
import { toUTC } from "@/lib/utils";

const schema = z
  .object({
    title: z.string().min(3, "Mínimo 3 caracteres").max(300),
    description: z.string().max(2000).optional(),
    type: z.coerce.number().min(1),
    startDateTime: z.string().min(1, "Requerido"),
    endDateTime: z.string().min(1, "Requerido"),
    location: z.string().max(500).optional(),
    ministryId: z.string().min(1, "Selecciona un ministerio"),
    isRecurring: z.boolean(),
    recurrencePattern: z.string().optional(),
  })
  .refine((d) => new Date(d.endDateTime) > new Date(d.startDateTime), {
    message: "La fecha de fin debe ser mayor a la de inicio",
    path: ["endDateTime"],
  });

type FormData = z.infer<typeof schema>;

interface Props {
  ministries: Ministry[];
  token: string;
  event?: ChurchEvent;
}

export function EventForm({ ministries, token, event }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = !!event;
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: event?.title ?? "",
      description: event?.description ?? "",
      type: event?.type ?? EventType.General,
      startDateTime: toUTC(event?.startDateTime ?? ""),
      endDateTime: toUTC(event?.endDateTime ?? ""),
      location: event?.location ?? "",
      ministryId: event?.ministryId ?? "",
      isRecurring: event?.isRecurring ?? false,
      recurrencePattern: event?.recurrencePattern ?? "",
    },
  });

  const isRecurring = watch("isRecurring");

  // Estado para errores del servidor por campo
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerErrors({});
    try {
      const payload = {
        ...data,
        startDateTime: toUTC(data.startDateTime),
        endDateTime:   toUTC(data.endDateTime),
        description: data.description || undefined,
        location: data.location || undefined,
        recurrencePattern: data.recurrencePattern || undefined,
      };

      if (isEdit) {
        await eventsApi.update(event!.id, payload, token);
        toast.success("Evento actualizado");
      } else {
        await eventsApi.create(payload, token);
        toast.success("Evento creado exitosamente");
      }
      router.push("/eventos");
      router.refresh();
    } catch (e: any) {
      if (e instanceof ApiValidationError) {
        // Mapear errores por campo para mostrarlos inline
        const fieldErrors: Record<string, string> = {};
        e.errors.forEach((err) => {
          // El backend devuelve "StartDateTime", lo convertimos a camelCase
          const key = err.field.charAt(0).toLowerCase() + err.field.slice(1);
          fieldErrors[key] = err.message;
        });
        setServerErrors(fieldErrors);
        toast.error("Corrige los errores del formulario");
      } else {
        toast.error(e.message ?? "Error al guardar");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Título */}
      <Input
        id="title"
        label="Título del evento"
        placeholder="Ej: Escuela Sabática — Lección 3"
        error={errors.title?.message}
        {...register("title")}
      />

      {/* Descripción */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Descripción (opcional)
        </label>
        <textarea
          rows={3}
          placeholder="Detalles adicionales del evento..."
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 resize-none"
          {...register("description")}
        />
      </div>

      {/* Tipo + Ministerio */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Tipo de evento
          </label>
          <select
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("type")}
          >
            {Object.entries(EVENT_TYPE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="mt-1 text-xs text-red-500">{errors.type.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Ministerio
          </label>
          <select
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("ministryId")}
          >
            <option value="">— Selecciona —</option>
            {ministries.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          {errors.ministryId && (
            <p className="mt-1 text-xs text-red-500">
              {errors.ministryId.message}
            </p>
          )}
        </div>
      </div>

      {/* Fechas */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Inicio
          </label>
          <input
            type="datetime-local"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("startDateTime")}
          />
          {(errors.startDateTime || serverErrors.startDateTime) && (
            <p className="mt-1 text-xs text-red-500">
              {errors.startDateTime?.message ?? serverErrors.startDateTime}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Fin
          </label>
          <input
            type="datetime-local"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            {...register("endDateTime")}
          />
          {(errors.endDateTime || serverErrors.endDateTime) && (
            <p className="mt-1 text-xs text-red-500">
              {errors.endDateTime?.message ?? serverErrors.endDateTime}
            </p>
          )}
        </div>
      </div>

      {/* Ubicación */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          <MapPin className="mr-1.5 inline h-4 w-4 text-gray-400" />
          Ubicación (opcional)
        </label>
        <Input
          id="location"
          placeholder="Ej: Salón principal, Templo central"
          {...register("location")}
        />
      </div>

      {/* Recurrente */}
      <Card>
        <CardContent className="pt-4 space-y-3">
          <button
            type="button"
            onClick={() => setValue("isRecurring", !isRecurring)}
            className={`flex w-full items-center justify-between rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
              isRecurring
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            <span className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              Evento recurrente
            </span>
            <span
              className={`h-5 w-9 rounded-full transition-colors ${isRecurring ? "bg-brand-500" : "bg-gray-200"}`}
            >
              <span
                className={`block h-5 w-5 translate-x-0 rounded-full bg-white shadow transition-transform ${isRecurring ? "translate-x-4" : ""}`}
              />
            </span>
          </button>

          {isRecurring && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Patrón de recurrencia
              </label>
              <select
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                {...register("recurrencePattern")}
              >
                <option value="WEEKLY">Semanal</option>
                <option value="BIWEEKLY">Quincenal</option>
                <option value="MONTHLY">Mensual</option>
              </select>
            </div>
          )}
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
          {isEdit ? "Guardar cambios" : "Crear evento"}
        </Button>
      </div>
    </form>
  );
}
