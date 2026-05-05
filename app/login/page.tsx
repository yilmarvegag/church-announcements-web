import { LoginForm } from "@/components/auth/LoginForm"
import { Church } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Iniciar sesión" }

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500">
            <Church className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Ingresa para gestionar anuncios y eventos</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
