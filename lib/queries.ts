import {
  fetchPublic,
  fetchAuth,
  postAuth,
  putAuth,
  patchAuth,
  deleteAuth,
} from "./api";
import type {
  Ministry,
  ChurchEvent,
  Announcement,
  CreateMinistryRequest,
  UpdateMinistryRequest,
  CreateEventRequest,
  UpdateEventRequest,
  CreateAnnouncementRequest,
  UpdateAnnouncementRequest,
} from "@/types";

// ── Query Keys ────────────────────────────────────────────────────────────────
export const queryKeys = {
  ministries: ["ministries"] as const,
  ministry: (id: string) => ["ministries", id] as const,
  events: ["events"] as const,
  upcomingEvents: (days: number) => ["events", "upcoming", days] as const,
  eventsByMinistry: (id: string) => ["events", "ministry", id] as const,
  event: (id: string) => ["events", id] as const,
  announcements: ["announcements"] as const,
  activeAnnouncements: ["announcements", "active"] as const,
  announcement: (id: string) => ["announcements", id] as const,
};

// ── Ministerios ───────────────────────────────────────────────────────────────
export const ministriesApi = {
  getAll: (onlyActive = false, token: string) =>
    fetchAuth<Ministry[]>(
      `/ministries?onlyActive=${onlyActive}`,
      token,
    ),
  getById: (id: string) => fetchPublic<Ministry>(`/ministries/${id}`),
  create: (data: CreateMinistryRequest, token: string) =>
    postAuth<CreateMinistryRequest, string>("/ministries", data, token),
  update: (id: string, data: UpdateMinistryRequest, token: string) =>
    putAuth<UpdateMinistryRequest, Ministry>(`/ministries/${id}`, data, token),
  delete: (id: string, token: string) => deleteAuth(`/ministries/${id}`, token),
};

// ── Eventos ───────────────────────────────────────────────────────────────────
export const eventsApi = {
  getUpcoming: (days = 7) =>
    fetchPublic<ChurchEvent[]>(`/events/upcoming?days=${days}`),
  getByMinistry: (id: string) =>
    fetchPublic<ChurchEvent[]>(`/events/ministry/${id}`),
  getById: (id: string) => fetchPublic<ChurchEvent>(`/events/${id}`),
  create: (data: CreateEventRequest, token: string) =>
    postAuth<CreateEventRequest, string>("/events", data, token),
  update: (id: string, data: UpdateEventRequest, token: string) =>
    putAuth<UpdateEventRequest, ChurchEvent>(`/events/${id}`, data, token),
  delete: (id: string, token: string) => deleteAuth(`/events/${id}`, token),
};

// ── Anuncios ──────────────────────────────────────────────────────────────────
export const announcementsApi = {
  getActive: () => fetchPublic<Announcement[]>("/announcements/active"),
  getAll: (token: string) => fetchAuth<Announcement[]>("/announcements", token),
  getById: (id: string, token: string) =>
    fetchAuth<Announcement>(`/announcements/${id}`, token),
  create: (data: CreateAnnouncementRequest, token: string) =>
    postAuth<CreateAnnouncementRequest, string>("/announcements", data, token),
  update: (id: string, data: UpdateAnnouncementRequest, token: string) =>
    putAuth<UpdateAnnouncementRequest, Announcement>(
      `/announcements/${id}`,
      data,
      token,
    ),
  publish: (id: string, token: string) =>
    patchAuth<Announcement>(`/announcements/${id}/publish`, token),
  delete: (id: string, token: string) =>
    deleteAuth(`/announcements/${id}`, token),
};
