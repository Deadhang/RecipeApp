"use client"

import { useState, useEffect, use } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { RecipeForm } from "@/components/recipe-form"
import { supabase } from "@/lib/supabase"
import type { Recipe } from "@/lib/types"

export default function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("recipes")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) setRecipe(data)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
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
    <div className="container mx-auto px-4 py-6">
      <Link
        href={`/recipes/${recipe.id}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to recipe
      </Link>
      <h1 className="text-2xl font-bold mb-6">Edit Recipe</h1>
      <RecipeForm recipe={recipe} />
    </div>
  )
}
