"use client"

import { useState, useEffect, useCallback } from "react"
import { UtensilsCrossed } from "lucide-react"
import { RecipeCard } from "@/components/recipe-card"
import { RecipeFilters } from "@/components/recipe-filters"
import { supabase } from "@/lib/supabase"
import type { RecipeWithCategories, EffortLevel } from "@/lib/types"

interface Filters {
  search: string
  categoryId: number | null
  effortLevel: EffortLevel | null
  sortBy: string
}

export default function HomePage() {
  const [recipes, setRecipes] = useState<RecipeWithCategories[]>([])
  const [cookCounts, setCookCounts] = useState<Record<number, number>>({})
  const [filters, setFilters] = useState<Filters>({
    search: "",
    categoryId: null,
    effortLevel: null,
    sortBy: "name",
  })
  const [loading, setLoading] = useState(true)

  const loadRecipes = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from("recipes")
      .select("*, recipe_categories(category_id, categories(*))")

    if (filters.effortLevel) {
      query = query.eq("effort_level", filters.effortLevel)
    }
    if (filters.search) {
      query = query.ilike("name", `%${filters.search}%`)
    }

    if (filters.sortBy === "rating") {
      query = query.order("rating", { ascending: false, nullsFirst: false })
    } else if (filters.sortBy === "recent") {
      query = query.order("created_at", { ascending: false })
    } else {
      query = query.order("name")
    }

    const { data } = await query
    let filtered = (data ?? []) as RecipeWithCategories[]

    // Filter by category (client-side since it's a junction table)
    if (filters.categoryId) {
      filtered = filtered.filter((r) =>
        r.recipe_categories?.some((rc) => rc.category_id === filters.categoryId)
      )
    }

    setRecipes(filtered)

    // Load cook counts
    const { data: logs } = await supabase
      .from("cook_log")
      .select("recipe_id")

    if (logs) {
      const counts: Record<number, number> = {}
      logs.forEach((log) => {
        counts[log.recipe_id] = (counts[log.recipe_id] || 0) + 1
      })
      setCookCounts(counts)

      // Sort by most cooked if selected
      if (filters.sortBy === "cooked") {
        const sorted = [...filtered].sort(
          (a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)
        )
        setRecipes(sorted)
      }
    }
    setLoading(false)
  }, [filters])

  useEffect(() => {
    loadRecipes()
  }, [loadRecipes])

  const handleFiltersChange = useCallback((newFilters: Filters) => {
    setFilters(newFilters)
  }, [])

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Recipes</h1>
        <span className="text-sm text-muted-foreground">
          {recipes.length} recipe{recipes.length !== 1 ? "s" : ""}
        </span>
      </div>

      <RecipeFilters onFiltersChange={handleFiltersChange} />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-lg border bg-card overflow-hidden animate-pulse">
              <div className="aspect-video bg-muted" />
              <div className="p-4 space-y-2">
                <div className="h-5 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <UtensilsCrossed className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-semibold">No recipes yet</h2>
          <p className="text-muted-foreground mt-1">
            Add your first recipe to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              cookCount={cookCounts[recipe.id] || 0}
            />
          ))}
        </div>
      )}
    </div>
  )
}
