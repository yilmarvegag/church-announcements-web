"use client";

import { useState, useEffect } from "react";
import type { Announcement, ChurchEvent } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { Clock, MapPin, Calendar, RefreshCw } from "lucide-react";

interface ScreenClientProps {
  announcements: Announcement[];
  events: ChurchEvent[];
}

export function ScreenClient({ announcements, events }: ScreenClientProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [time, setTime] = useState(new Date());

  // Combinar slides: anuncios + eventos
  const slides = [
    ...announcements.map((a) => ({ type: "announcement" as const, data: a })),
    ...events.map((e) => ({ type: "event" as const, data: e })),
  ];

  // Auto-rotar cada 8 segundos
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % slides.length);
    }, 8_000);
    return () => clearInterval(interval);
  }, [slides.length]);

  // Reloj en tiempo real
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1_000);
    return () => clearInterval(interval);
  }, []);

  // Auto-reload cada 5 minutos para obtener anuncios frescos
  useEffect(() => {
    const timeout = setTimeout(() => window.location.reload(), 5 * 60 * 1_000);
    return () => clearTimeout(timeout);
  }, []);

  if (slides.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-gray-900 text-white">
        <div className="text-6xl font-bold">
          {time.toLocaleTimeString("es", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
        <p className="mt-4 text-xl text-gray-400">No hay anuncios activos</p>
      </div>
    );
  }

  const current = slides[currentIndex];

  return (
    <div className="relative h-screen overflow-hidden bg-gray-900 text-white">
      {/* Reloj */}
      <div className="absolute right-8 top-6 text-right z-10">
        <div className="text-4xl font-bold tabular-nums">
          {time.toLocaleTimeString("es", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
        <div className="text-sm text-gray-400 capitalize">
          {time.toLocaleDateString("es", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </div>
      </div>

      {/* Indicadores */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentIndex ? "w-8 bg-white" : "w-2 bg-white/30"
              }`}
            />
          ))}
        </div>
      )}

      {/* Refresh indicator */}
      <div className="absolute left-6 top-6 z-10 flex items-center gap-1.5 text-gray-500 text-xs">
        <RefreshCw className="h-3 w-3" />
        <span>Auto-actualiza cada 5 min</span>
      </div>

      {/* Slide actual */}
      <div
        key={currentIndex}
        className="flex h-full flex-col items-center justify-center px-16 animate-fade-in"
      >
        {current.type === "announcement" ? (
          <AnnouncementSlide data={current.data} />
        ) : (
          <EventSlide data={current.data} />
        )}
      </div>
    </div>
  );
}

function AnnouncementSlide({ data }: { data: Announcement }) {
  return (
    <div className="w-full max-w-4xl text-center">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-brand-500/20 px-4 py-1.5 text-brand-300 text-sm">
        <span className="h-2 w-2 rounded-full bg-brand-400 animate-pulse" />
        Anuncio
      </div>
      <h1 className="mb-6 text-5xl font-bold leading-tight">{data.title}</h1>
      <p className="text-xl text-gray-300 leading-relaxed">{data.content}</p>
      {data.expiresAt && (
        <div className="mt-8 flex items-center justify-center gap-2 text-gray-500">
          <Clock className="h-4 w-4" />
          <span className="text-sm">
            Válido hasta {formatDateTime(data.expiresAt)}
          </span>
        </div>
      )}
    </div>
  );
}

function EventSlide({ data }: { data: ChurchEvent }) {
  return (
    <div className="w-full max-w-4xl text-center">
      <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-4 py-1.5 text-blue-300 text-sm">
        <Calendar className="h-4 w-4" />
        {data.ministryName}
      </div>
      <h1 className="mb-6 text-5xl font-bold leading-tight">{data.title}</h1>
      {data.description && (
        <p className="mb-8 text-xl text-gray-300 leading-relaxed line-clamp-3">
          {data.description}
        </p>
      )}
      <div className="flex items-center justify-center gap-8 text-gray-400">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-400" />
          <span>{formatDateTime(data.startDateTime)}</span>
        </div>
        {data.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-400" />
            <span>{data.location}</span>
          </div>
        )}
      </div>
    </div>
  );
}
