import { fetchPublic } from "@/lib/api"
import type { Announcement, ChurchEvent } from "@/types"
import type { Metadata } from "next"
import { ScreenClient } from "@/components/screen/ScreenClient"

export const metadata: Metadata = { title: "Pantalla TV" }
export const revalidate = 30

export default async function PantallaPage() {
  const [announcements, events] = await Promise.allSettled([
    fetchPublic<Announcement[]>("/announcements/active"),
    fetchPublic<ChurchEvent[]>("/events/upcoming?days=7")
  ])

  const ann  = announcements.status === "fulfilled" ? announcements.value : []
  const evts = events.status        === "fulfilled" ? events.value        : []

  return <ScreenClient announcements={ann} events={evts} />
}
