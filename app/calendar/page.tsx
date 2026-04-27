"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import type { Recipe, CookLogWithRecipe } from "@/lib/types"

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
  const [addingMeal, setAddingMeal] = useState(false)
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([])
  const [recipeSearch, setRecipeSearch] = useState("")
  const [mealNotes, setMealNotes] = useState("")
  const [savingMeal, setSavingMeal] = useState(false)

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
    setAddingMeal(false)
  }, [loadLogs])

  async function loadRecipes() {
    const { data } = await supabase
      .from("recipes")
      .select("*")
      .order("name")
    if (data) setAllRecipes(data)
  }

  function startAddMeal() {
    setAddingMeal(true)
    setRecipeSearch("")
    setMealNotes("")
    if (allRecipes.length === 0) loadRecipes()
  }

  function cancelAddMeal() {
    setAddingMeal(false)
    setRecipeSearch("")
    setMealNotes("")
  }

  async function addMealForDay(recipeId: number) {
    if (!selectedDay) return
    setSavingMeal(true)
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`

    const { error } = await supabase.from("cook_log").insert({
      recipe_id: recipeId,
      cooked_on: dateStr,
      notes: mealNotes.trim() || null,
    })

    setSavingMeal(false)
    if (error) {
      toast.error("Failed to add meal")
      return
    }

    toast.success("Meal added!")
    setAddingMeal(false)
    setRecipeSearch("")
    setMealNotes("")
    loadLogs()
  }

  async function deleteLog(logId: number) {
    const { error } = await supabase.from("cook_log").delete().eq("id", logId)
    if (error) {
      toast.error("Failed to remove meal")
      return
    }
    toast.success("Meal removed")
    loadLogs()
  }

  const filteredRecipes = allRecipes.filter((r) =>
    r.name.toLowerCase().includes(recipeSearch.toLowerCase())
  )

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
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">
              {new Date(year, month, selectedDay).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </h3>
            {!addingMeal && (
              <Button size="sm" variant="outline" className="gap-1" onClick={startAddMeal}>
                <Plus className="h-4 w-4" />
                Add Meal
              </Button>
            )}
          </div>
          {getLogsForDay(selectedDay).length === 0 && !addingMeal && (
            <p className="text-sm text-muted-foreground">No recipes cooked this day.</p>
          )}
          {getLogsForDay(selectedDay).length > 0 && (
            <div className="divide-y">
              {getLogsForDay(selectedDay).map((log) => (
                <div key={log.id} className="py-2 flex items-start justify-between gap-2">
                  <div className="min-w-0">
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
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteLog(log.id)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Add meal picker */}
          {addingMeal && (
            <div className="space-y-3 border-t pt-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Pick a recipe</p>
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={cancelAddMeal}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search recipes..."
                  value={recipeSearch}
                  onChange={(e) => setRecipeSearch(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  autoFocus
                />
              </div>
              <textarea
                value={mealNotes}
                onChange={(e) => setMealNotes(e.target.value)}
                rows={1}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Notes (optional)"
              />
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredRecipes.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2 text-center">
                    {allRecipes.length === 0 ? "Loading recipes..." : "No recipes found"}
                  </p>
                ) : (
                  filteredRecipes.map((recipe) => (
                    <button
                      key={recipe.id}
                      onClick={() => addMealForDay(recipe.id)}
                      disabled={savingMeal}
                      className="w-full text-left rounded-md px-3 py-2 text-sm hover:bg-accent transition-colors flex items-center justify-between"
                    >
                      <span className="truncate">{recipe.name}</span>
                      <span className="text-xs text-muted-foreground shrink-0 ml-2">
                        {recipe.effort_level}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
