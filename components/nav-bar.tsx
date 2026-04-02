"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Shuffle, Calendar, BarChart3, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Recipes", icon: Home },
  { href: "/random", label: "Random", icon: Shuffle },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/stats", label: "Stats", icon: BarChart3 },
]

export function NavBar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop top nav */}
      <header className="hidden md:flex items-center justify-between border-b bg-background px-6 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Recipe Book
        </Link>
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
          <Link
            href="/recipes/new"
            className="ml-2 flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Recipe
          </Link>
        </nav>
      </header>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-1 text-xs transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
          <Link
            href="/recipes/new"
            className="flex flex-col items-center gap-1 px-3 py-1 text-xs text-muted-foreground"
          >
            <Plus className="h-5 w-5" />
            Add
          </Link>
        </div>
      </nav>
    </>
  )
}
