"use client"

import { useState, useEffect, useCallback, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { RatingStars } from "@/components/rating-stars"
import { EffortBadge } from "@/components/effort-badge"
import { CategoryBadge } from "@/components/category-badge"
import { PdfViewer } from "@/components/pdf-viewer"
import { CookLogDialog } from "@/components/cook-log-dialog"
import { supabase } from "@/lib/supabase"
import type { RecipeWithCategories, CookLog } from "@/lib/types"

export default function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const [recipe, setRecipe] = useState<RecipeWithCategories | null>(null)
  const [cookLogs, setCookLogs] = useState<CookLog[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    const [recipeRes, logsRes] = await Promise.all([
      supabase
        .from("recipes")
        .select("*, recipe_categories(category_id, categories(*))")
        .eq("id", id)
        .single(),
      supabase
        .from("cook_log")
        .select("*")
        .eq("recipe_id", id)
        .order("cooked_on", { ascending: false }),
    ])

    if (recipeRes.data) setRecipe(recipeRes.data as RecipeWithCategories)
    if (logsRes.data) setCookLogs(logsRes.data)
    setLoading(false)
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleRate(rating: number) {
    if (!recipe) return
    const { error } = await supabase
      .from("recipes")
      .update({ rating })
      .eq("id", recipe.id)

    if (error) {
      toast.error("Failed to update rating")
      return
    }
    setRecipe({ ...recipe, rating })
  }

  async function handleDelete() {
    if (!recipe) return
    if (!confirm("Are you sure you want to delete this recipe?")) return

    const { error } = await supabase.from("recipes").delete().eq("id", recipe.id)
    if (error) {
      toast.error("Failed to delete recipe")
      return
    }
    toast.success("Recipe deleted")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="aspect-video bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="container mx-auto px-4 py-6 text-center">
        <h1 className="text-2xl font-bold">Recipe not found</h1>
        <Link href="/" className="text-primary mt-2 inline-block">
          Back to recipes
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6 max-w-4xl">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to recipes
      </Link>

      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{recipe.name}</h1>
            {recipe.description && (
              <p className="text-muted-foreground">{recipe.description}</p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {recipe.recipe_categories?.map((rc) => (
                <CategoryBadge
                  key={rc.category_id}
                  name={rc.categories.name}
                  color={rc.categories.color}
                />
              ))}
              <EffortBadge level={recipe.effort_level} />
              <span className="text-sm text-muted-foreground">
                Cooked {cookLogs.length} time{cookLogs.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="icon" asChild>
              <Link href={`/recipes/${recipe.id}/edit`}>
                <Pencil className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="icon" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Rating:</span>
          <RatingStars rating={recipe.rating} onRate={handleRate} />
        </div>
      </div>

      {recipe.drive_file_id && <PdfViewer fileId={recipe.drive_file_id} />}

      <div className="space-y-4">
        <CookLogDialog recipeId={recipe.id} onLogged={loadData} />

        {cookLogs.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Cook History</h2>
            <div className="divide-y rounded-lg border">
              {cookLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium">
                      {new Date(log.cooked_on + "T00:00:00").toLocaleDateString("en-US", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    {log.notes && (
                      <p className="text-sm text-muted-foreground">{log.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
