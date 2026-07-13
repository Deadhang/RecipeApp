import type { Metadata } from "next"
import { NavBar } from "@/components/nav-bar"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

export const metadata: Metadata = {
  title: "Recipe Book",
  description: "Manage and discover your favorite recipes",
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <NavBar />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <Toaster />
      </body>
    </html>
  )
}
