"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { BarChart3, UtensilsCrossed } from "lucide-react"
import { supabase } from "@/lib/supabase"
import type { Category } from "@/lib/types"

interface RecipeStat {
  id: number
  name: string
  effort_level: string
  rating: number | null
  cook_count: number
  last_cooked: string | null
}

interface CategoryStat {
  name: string
  color: string
  count: number
}

export default function StatsPage() {
  const [topRecipes, setTopRecipes] = useState<RecipeStat[]>([])
  const [neverCooked, setNeverCooked] = useState<RecipeStat[]>([])
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([])
  const [effortStats, setEffortStats] = useState<{ level: string; count: number }[]>([])
  const [totalRecipes, setTotalRecipes] = useState(0)
  const [totalCooks, setTotalCooks] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      // Load all recipes with categories via junction table
      const { data: recipes } = await supabase
        .from("recipes")
        .select("id, name, effort_level, rating, recipe_categories(category_id, categories(name, color))")

      // Load all cook logs
      const { data: logs } = await supabase
        .from("cook_log")
        .select("recipe_id, cooked_on")

      if (!recipes || !logs) {
        setLoading(false)
        return
      }

      setTotalRecipes(recipes.length)
      setTotalCooks(logs.length)

      // Cook counts per recipe
      const cookCounts: Record<number, { count: number; lastCooked: string | null }> = {}
      logs.forEach((log) => {
        if (!cookCounts[log.recipe_id]) {
          cookCounts[log.recipe_id] = { count: 0, lastCooked: null }
        }
        cookCounts[log.recipe_id].count++
        if (!cookCounts[log.recipe_id].lastCooked || log.cooked_on > cookCounts[log.recipe_id].lastCooked!) {
          cookCounts[log.recipe_id].lastCooked = log.cooked_on
        }
      })

      // Build recipe stats
      const recipeStats: RecipeStat[] = recipes.map((r) => ({
        id: r.id,
        name: r.name,
        effort_level: r.effort_level,
        rating: r.rating,
        cook_count: cookCounts[r.id]?.count ?? 0,
        last_cooked: cookCounts[r.id]?.lastCooked ?? null,
      }))

      // Top cooked
      const sorted = [...recipeStats].sort((a, b) => b.cook_count - a.cook_count)
      setTopRecipes(sorted.filter((r) => r.cook_count > 0).slice(0, 10))
      setNeverCooked(sorted.filter((r) => r.cook_count === 0))

      // Category stats - count each category across all recipes (many-to-many)
      const catMap: Record<string, CategoryStat> = {}
      recipes.forEach((r) => {
        const rcs = r.recipe_categories as unknown as { category_id: number; categories: Category }[] | null
        rcs?.forEach((rc) => {
          const cat = rc.categories
          if (cat) {
            if (!catMap[cat.name]) {
              catMap[cat.name] = { name: cat.name, color: cat.color, count: 0 }
            }
            catMap[cat.name].count++
          }
        })
      })
      setCategoryStats(
        Object.values(catMap).sort((a, b) => b.count - a.count)
      )

      // Effort stats
      const effortMap: Record<string, number> = {}
      recipes.forEach((r) => {
        effortMap[r.effort_level] = (effortMap[r.effort_level] || 0) + 1
      })
      setEffortStats(
        ["Easy", "Medium", "Hard"]
          .filter((level) => effortMap[level])
          .map((level) => ({ level, count: effortMap[level] }))
      )

      setLoading(false)
    }

    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-muted rounded" />
            <div className="h-24 bg-muted rounded" />
          </div>
        </div>
      </div>
    )
  }

  const maxCookCount = topRecipes.length > 0 ? topRecipes[0].cook_count : 1

  return (
    <div className="container mx-auto px-4 py-6 space-y-8">
      <h1 className="text-2xl font-bold">Stats & Insights</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold">{totalRecipes}</p>
          <p className="text-sm text-muted-foreground">Total Recipes</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold">{totalCooks}</p>
          <p className="text-sm text-muted-foreground">Total Cooks</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold">{categoryStats.length}</p>
          <p className="text-sm text-muted-foreground">Categories</p>
        </div>
        <div className="rounded-lg border bg-card p-4 text-center">
          <p className="text-3xl font-bold">{neverCooked.length}</p>
          <p className="text-sm text-muted-foreground">Never Tried</p>
        </div>
      </div>

      {/* Most cooked */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Most Cooked Recipes
        </h2>
        {topRecipes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cook logs yet. Start cooking!</p>
        ) : (
          <div className="space-y-2">
            {topRecipes.map((recipe, i) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent/50 transition-colors"
              >
                <span className="text-lg font-bold text-muted-foreground w-6 text-right">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{recipe.name}</p>
                  <div className="mt-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${(recipe.cook_count / maxCookCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold shrink-0">
                  {recipe.cook_count}x
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Category breakdown */}
      {categoryStats.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recipes by Category</h2>
          <div className="flex flex-wrap gap-2">
            {categoryStats.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-white"
                style={{ backgroundColor: cat.color }}
              >
                {cat.name}
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs">
                  {cat.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Effort breakdown */}
      {effortStats.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recipes by Effort</h2>
          <div className="flex gap-4">
            {effortStats.map((stat) => (
              <div key={stat.level} className="text-center">
                <p className="text-2xl font-bold">{stat.count}</p>
                <p
                  className={`text-sm font-medium ${
                    stat.level === "Easy"
                      ? "text-green-600"
                      : stat.level === "Medium"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  {stat.level}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Never tried */}
      {neverCooked.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <UtensilsCrossed className="h-5 w-5" />
            Haven&apos;t Tried Yet
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {neverCooked.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="rounded-lg border p-3 hover:bg-accent/50 transition-colors"
              >
                <p className="font-medium">{recipe.name}</p>
                <p className="text-xs text-muted-foreground">{recipe.effort_level}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
