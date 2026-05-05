import { auth } from "@/lib/auth"
import { Header } from "@/components/layout/Header"
import { fetchAuth, fetchPublic } from "@/lib/api"
import type { Ministry } from "@/types"
import { EventForm } from "@/components/events/EventForm"
import type { Metadata } from "next"
import { ministriesApi } from "@/lib/queries"

export const metadata: Metadata = { title: "Nuevo evento" }

export default async function NuevoEventoPage() {
  const session = await auth()
  const token   = session!.user.token
  let ministries: Ministry[] = []
  try { ministries = await ministriesApi.getAll(true, token) } catch {}

  return (
    <>
      <Header title="Nuevo evento" description="Programa un evento para tu ministerio" />
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-2xl">
          <EventForm ministries={ministries} token={token} />
        </div>
      </div>
    </>
  )
}