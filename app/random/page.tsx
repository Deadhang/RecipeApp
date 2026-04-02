"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Shuffle, UtensilsCrossed } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RecipeCard } from "@/components/recipe-card"
import { supabase } from "@/lib/supabase"
import type { RecipeWithCategories, Category, EffortLevel } from "@/lib/types"

export default function RandomPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [maxEffort, setMaxEffort] = useState<EffortLevel | null>(null)
  const [selected, setSelected] = useState<RecipeWithCategories | null>(null)
  const [cookCount, setCookCount] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [noRecipes, setNoRecipes] = useState(false)

  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        if (data) setCategories(data)
      })
  }, [])

  async function pickRandom() {
    setSpinning(true)
    setNoRecipes(false)

    let query = supabase.from("recipes").select("*, recipe_categories(category_id, categories(*))")

    if (maxEffort) {
      const effortOrder: EffortLevel[] = ["Easy", "Medium", "Hard"]
      const maxIndex = effortOrder.indexOf(maxEffort)
      const allowed = effortOrder.slice(0, maxIndex + 1)
      query = query.in("effort_level", allowed)
    }

    const { data } = await query
    let filtered = (data ?? []) as RecipeWithCategories[]

    // Filter by category client-side (junction table)
    if (categoryId) {
      filtered = filtered.filter((r) =>
        r.recipe_categories?.some((rc) => rc.category_id === categoryId)
      )
    }

    if (filtered.length === 0) {
      setSelected(null)
      setNoRecipes(true)
      setSpinning(false)
      return
    }

    // Simulate a brief "spinning" effect
    const finalIndex = Math.floor(Math.random() * filtered.length)
    let count = 0
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * filtered.length)
      setSelected(filtered[randomIndex])
      count++
      if (count > 8) {
        clearInterval(interval)
        setSelected(filtered[finalIndex])
        setSpinning(false)

        // Load cook count for selected recipe
        supabase
          .from("cook_log")
          .select("id", { count: "exact" })
          .eq("recipe_id", filtered[finalIndex].id)
          .then(({ count: c }) => {
            setCookCount(c ?? 0)
          })
      }
    }, 100)
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <h1 className="text-2xl font-bold">Random Recipe Picker</h1>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <select
          value={categoryId ?? ""}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)}
          className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">Any Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={maxEffort ?? ""}
          onChange={(e) => setMaxEffort((e.target.value as EffortLevel) || null)}
          className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">Any Effort</option>
          <option value="Easy">Easy only</option>
          <option value="Medium">Easy + Medium</option>
          <option value="Hard">All levels</option>
        </select>
      </div>

      <div className="flex flex-col items-center gap-6">
        <Button
          size="lg"
          onClick={pickRandom}
          disabled={spinning}
          className="gap-2 text-lg px-8 py-6"
        >
          <Shuffle className={`h-5 w-5 ${spinning ? "animate-spin" : ""}`} />
          {spinning ? "Picking..." : "Pick Random Recipe!"}
        </Button>

        {noRecipes && (
          <div className="text-center py-8">
            <UtensilsCrossed className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">
              No recipes match your filters. Try adjusting them!
            </p>
          </div>
        )}

        {selected && !spinning && (
          <div className="w-full max-w-sm space-y-4">
            <RecipeCard recipe={selected} cookCount={cookCount} />
            <div className="text-center">
              <Link href={`/recipes/${selected.id}`}>
                <Button variant="outline">View Recipe</Button>
              </Link>
            </div>
          </div>
        )}

        {selected && spinning && (
          <div className="w-full max-w-sm opacity-50 transition-opacity">
            <RecipeCard recipe={selected} />
          </div>
        )}
      </div>
    </div>
  )
}
