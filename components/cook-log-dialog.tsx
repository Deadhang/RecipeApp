"use client"

import { useState } from "react"
import { ChefHat } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

interface CookLogDialogProps {
  recipeId: number
  onLogged?: () => void
}

export function CookLogDialog({ recipeId, onLogged }: CookLogDialogProps) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0])
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.from("cook_log").insert({
      recipe_id: recipeId,
      cooked_on: date,
      notes: notes.trim() || null,
    })

    setLoading(false)
    if (error) {
      toast.error("Failed to log cook")
      return
    }

    toast.success("Logged! Enjoy your meal!")
    setOpen(false)
    setNotes("")
    setDate(new Date().toISOString().split("T")[0])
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
        <div className="space-y-1">
          <label htmlFor="cook-date" className="text-sm font-medium">
            Date
          </label>
          <input
            id="cook-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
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
            {loading ? "Saving..." : "Log Cook"}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
