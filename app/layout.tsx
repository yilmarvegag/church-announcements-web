import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "@/styles/globals.css"
import { Providers } from "@/lib/providers"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Iglesia Adventista"

export const metadata: Metadata = {
  title: {
    template: `%s | ${appName}`,
    default: appName
  },
  description: "Sistema de anuncios, eventos y ministerios",
  keywords: ["iglesia", "adventista", "anuncios", "eventos"],
  openGraph: {
    title: appName,
    description: "Sistema de anuncios y eventos de la iglesia adventista",
    type: "website"
  }
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
