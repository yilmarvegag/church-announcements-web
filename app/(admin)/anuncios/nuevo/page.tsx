import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchPublic } from "@/lib/api"
import type { Ministry } from "@/types"
import { AnnouncementForm } from "@/components/announcements/AnnouncementForm"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Nuevo anuncio" }

export default async function NuevoAnuncioPage() {
  const session    = await auth()
  const token      = session!.user.token
  let ministries: Ministry[] = []
  try { ministries = await fetchPublic<Ministry[]>("/ministries?onlyActive=true") } catch {}

  return (
    <>
      <Header title="Nuevo anuncio" description="Crea un anuncio en borrador" />
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-2xl">
          <AnnouncementForm ministries={ministries} token={token} />
        </div>
      </div>
    </>
  )
}