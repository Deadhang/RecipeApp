"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import type { CookLogWithRecipe } from "@/lib/types"

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [logs, setLogs] = useState<CookLogWithRecipe[]>([])
  const [selectedDay, setSelectedDay] = useState<number | null>(null)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfWeek(year, month)

  const loadLogs = useCallback(async () => {
    const startDate = `${year}-${String(month + 1).padStart(2, "0")}-01`
    const endDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`

    const { data } = await supabase
      .from("cook_log")
      .select("*, recipes(*)")
      .gte("cooked_on", startDate)
      .lte("cooked_on", endDate)
      .order("cooked_on")

    if (data) setLogs(data as CookLogWithRecipe[])
  }, [year, month, daysInMonth])

  useEffect(() => {
    loadLogs()
    setSelectedDay(null)
  }, [loadLogs])

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  function getLogsForDay(day: number) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return logs.filter((log) => log.cooked_on === dateStr)
  }

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  })

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const today = new Date()
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">Cooking Calendar</h1>

      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={prevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-lg font-semibold">{monthName}</h2>
        <Button variant="outline" size="icon" onClick={nextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden border">
        {dayNames.map((day) => (
          <div
            key={day}
            className="bg-muted py-2 text-center text-xs font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {/* Empty cells before first day */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="bg-background p-2 min-h-[80px]" />
        ))}
        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1
          const dayLogs = getLogsForDay(day)
          const isToday = isCurrentMonth && today.getDate() === day
          const isSelected = selectedDay === day

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(isSelected ? null : day)}
              className={cn(
                "bg-background p-2 min-h-[80px] text-left transition-colors hover:bg-accent/50",
                isSelected && "bg-accent",
                isToday && "ring-2 ring-primary ring-inset"
              )}
            >
              <span
                className={cn(
                  "text-xs font-medium",
                  isToday && "text-primary font-bold"
                )}
              >
                {day}
              </span>
              <div className="mt-1 space-y-0.5">
                {dayLogs.slice(0, 3).map((log) => (
                  <div
                    key={log.id}
                    className="text-[10px] leading-tight truncate rounded bg-primary/10 px-1 py-0.5 text-primary"
                  >
                    {log.recipes?.name ?? "Recipe"}
                  </div>
                ))}
                {dayLogs.length > 3 && (
                  <div className="text-[10px] text-muted-foreground">
                    +{dayLogs.length - 3} more
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected day detail */}
      {selectedDay && (
        <div className="rounded-lg border p-4 space-y-3">
          <h3 className="font-semibold">
            {new Date(year, month, selectedDay).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          {getLogsForDay(selectedDay).length === 0 ? (
            <p className="text-sm text-muted-foreground">No recipes cooked this day.</p>
          ) : (
            <div className="divide-y">
              {getLogsForDay(selectedDay).map((log) => (
                <div key={log.id} className="py-2">
                  <Link
                    href={`/recipes/${log.recipe_id}`}
                    className="text-sm font-medium hover:text-primary transition-colors"
                  >
                    {log.recipes?.name ?? "Unknown recipe"}
                  </Link>
                  {log.notes && (
                    <p className="text-xs text-muted-foreground mt-0.5">{log.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
