"use client"

import { useState } from "react"
import { ChefHat, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

interface CookLogDialogProps {
  recipeId: number
  onLogged?: () => void
}

export function CookLogDialog({ recipeId, onLogged }: CookLogDialogProps) {
  const [open, setOpen] = useState(false)
  const [dates, setDates] = useState<string[]>(() => [new Date().toISOString().split("T")[0]])
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)

  function addDate() {
    // Default new date to the day after the last selected date
    const lastDate = dates[dates.length - 1]
    const next = new Date(lastDate + "T00:00:00")
    next.setDate(next.getDate() + 1)
    setDates([...dates, next.toISOString().split("T")[0]])
  }

  function removeDate(index: number) {
    if (dates.length <= 1) return
    setDates(dates.filter((_, i) => i !== index))
  }

  function updateDate(index: number, value: string) {
    const updated = [...dates]
    updated[index] = value
    setDates(updated)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (dates.length === 0) return
    setLoading(true)

    const rows = dates.map((date) => ({
      recipe_id: recipeId,
      cooked_on: date,
      notes: notes.trim() || null,
    }))

    const { error } = await supabase.from("cook_log").insert(rows)

    setLoading(false)
    if (error) {
      toast.error("Failed to log cook")
      return
    }

    const msg = dates.length === 1
      ? "Logged! Enjoy your meal!"
      : `Logged for ${dates.length} days! Enjoy your meals!`
    toast.success(msg)
    setOpen(false)
    setNotes("")
    setDates([new Date().toISOString().split("T")[0]])
    onLogged?.()
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className="gap-2">
        <ChefHat className="h-4 w-4" />
        I Made This!
      </Button>
    )
  }

  return (
    <div className="rounded-lg border bg-card p-4 space-y-4">
      <h3 className="font-semibold">Log a Cook</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Date{dates.length > 1 ? "s" : ""}
          </label>
          {dates.map((date, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => updateDate(i, e.target.value)}
                className="flex h-9 flex-1 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
              {dates.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => removeDate(i)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addDate}>
            + Add another date
          </Button>
          <p className="text-xs text-muted-foreground">
            Made enough for multiple nights? Add more dates above.
          </p>
        </div>
        <div className="space-y-1">
          <label htmlFor="cook-notes" className="text-sm font-medium">
            Notes (optional)
          </label>
          <textarea
            id="cook-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="flex min-h-[40px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="e.g. Doubled the garlic, turned out great!"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Saving..." : dates.length > 1 ? `Log ${dates.length} Cooks` : "Log Cook"}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
