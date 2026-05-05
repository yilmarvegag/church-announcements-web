// ── Enums (espejo exacto del backend) ─────────────────────────────────────────
export enum MinistryType {
  ChoirAndWorship        = 1,
  SabbathSchool          = 2,
  Preaching              = 3,
  YouthSociety           = 4,
  ElderMinistry          = 5,
  WomenMinistry          = 6,
  GeneralAnnouncements   = 7
}

export enum AnnouncementStatus {
  Draft     = 1,
  Published = 2,
  Archived  = 3
}

export enum EventType {
  Worship      = 1,
  Preaching    = 2,
  SabbathSchool = 3,
  Youth        = 4,
  Women        = 5,
  Elders       = 6,
  Choir        = 7,
  General      = 8,
  Evangelism   = 9
}

// ── API wrapper (espejo de Response<T> del backend) ───────────────────────────
export interface ApiResponse<T> {
  type:     string
  title:    string
  status:   number
  message:  string
  instance: string
  data?:    T
  errors?:  ApiError[]
}

export interface ApiError {
  field:   string
  message: string
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface AuthResponse {
  token:     string
  expiresAt: string
}

export interface RegisterRequest {
  firstName:   string
  lastName:    string
  email:       string
  password:    string
  phoneNumber: string
  role:        string
}

export interface LoginRequest {
  email:    string
  password: string
}

// ── Ministerios ───────────────────────────────────────────────────────────────
export interface Ministry {
  id:           string
  name:         string
  description?: string
  type:         MinistryType
  typeName:     string
  leaderUserId: string
  isActive:     boolean
  createdAt:    string
}

export interface CreateMinistryRequest {
  name:         string
  description?: string
  type:         MinistryType
  leaderUserId: string
}

export interface UpdateMinistryRequest {
  name:         string
  description?: string
  leaderUserId: string
  isActive:     boolean
}

// ── Eventos ───────────────────────────────────────────────────────────────────
export interface ChurchEvent {
  id:                string
  title:             string
  description?:      string
  type:              EventType
  typeName:          string
  startDateTime:     string
  endDateTime:       string
  location?:         string
  createdByUserId:   string
  isRecurring:       boolean
  recurrencePattern?: string
  ministryId:        string
  ministryName:      string
  createdAt:         string
}

export interface CreateEventRequest {
  title:              string
  description?:       string
  type:               EventType
  startDateTime:      string
  endDateTime:        string
  location?:          string
  ministryId:         string
  isRecurring:        boolean
  recurrencePattern?: string
}

export interface UpdateEventRequest {
  title:              string
  description?:       string
  type:               EventType
  startDateTime:      string
  endDateTime:        string
  location?:          string
  isRecurring:        boolean
  recurrencePattern?: string
}

// ── Anuncios ──────────────────────────────────────────────────────────────────
export interface Announcement {
  id:                string
  title:             string
  content:           string
  status:            AnnouncementStatus
  statusName:        string
  publishedAt?:      string
  expiresAt?:        string
  createdByUserId:   string
  approvedByUserId?: string
  showOnScreen:      boolean
  showOnWeb:         boolean
  displayOrder:      number
  imageUrl?:         string
  ministryId?:       string
  ministryName?:     string
  createdAt:         string
}

export interface CreateAnnouncementRequest {
  title:        string
  content:      string
  expiresAt?:   string
  showOnScreen: boolean
  showOnWeb:    boolean
  displayOrder: number
  imageUrl?:    string
  ministryId?:  string
}

export interface UpdateAnnouncementRequest {
  title:        string
  content:      string
  expiresAt?:   string
  showOnScreen: boolean
  showOnWeb:    boolean
  displayOrder: number
  imageUrl?:    string
}

// ── Session (NextAuth) ────────────────────────────────────────────────────────
export interface UserSession {
  id:       string
  email:    string
  fullName: string
  role:     string
  token:    string
}

// ── Helpers ───────────────────────────────────────────────────────────────────
export const MINISTRY_LABELS: Record<MinistryType, string> = {
  [MinistryType.ChoirAndWorship]:      "Coro y Alabanza",
  [MinistryType.SabbathSchool]:        "Escuela Sabática",
  [MinistryType.Preaching]:            "Predicaciones",
  [MinistryType.YouthSociety]:         "Soc. de Jóvenes (SJA)",
  [MinistryType.ElderMinistry]:        "Ministerio de Ancianos",
  [MinistryType.WomenMinistry]:        "Ministerio de Mujeres",
  [MinistryType.GeneralAnnouncements]: "Anuncios Generales"
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  [EventType.Worship]:      "Culto",
  [EventType.Preaching]:    "Predicación",
  [EventType.SabbathSchool]:"Escuela Sabática",
  [EventType.Youth]:        "Jóvenes",
  [EventType.Women]:        "Mujeres",
  [EventType.Elders]:       "Ancianos",
  [EventType.Choir]:        "Coro",
  [EventType.General]:      "General",
  [EventType.Evangelism]:   "Evangelismo"
}

export const STATUS_LABELS: Record<AnnouncementStatus, string> = {
  [AnnouncementStatus.Draft]:     "Borrador",
  [AnnouncementStatus.Published]: "Publicado",
  [AnnouncementStatus.Archived]:  "Archivado"
}

export const ROLES = ["Pastor", "Anciano", "Director", "Miembro"] as const
export type Role = typeof ROLES[number]
