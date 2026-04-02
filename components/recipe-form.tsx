"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { extractDriveFileId } from "@/lib/drive-utils"
import type { Category, Recipe, EffortLevel } from "@/lib/types"

interface RecipeFormProps {
  recipe?: Recipe
  initialCategoryIds?: number[]
}

export function RecipeForm({ recipe, initialCategoryIds = [] }: RecipeFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState(recipe?.name ?? "")
  const [description, setDescription] = useState(recipe?.description ?? "")
  const [pdfUrl, setPdfUrl] = useState(recipe?.pdf_url ?? "")
  const [imageUrl, setImageUrl] = useState(recipe?.image_url ?? "")
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>(initialCategoryIds)
  const [effortLevel, setEffortLevel] = useState<EffortLevel>(recipe?.effort_level ?? "Medium")
  const [newCategory, setNewCategory] = useState("")

  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        if (data) setCategories(data)
      })
  }, [])

  function toggleCategory(id: number) {
    setSelectedCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  async function handleAddCategory() {
    if (!newCategory.trim()) return
    const { data, error } = await supabase
      .from("categories")
      .insert({ name: newCategory.trim(), color: "#6B7280", sort_order: categories.length + 1 })
      .select()
      .single()
    if (error) {
      toast.error("Failed to add category")
      return
    }
    setCategories([...categories, data])
    setSelectedCategoryIds([...selectedCategoryIds, data.id])
    setNewCategory("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Name is required")
      return
    }
    if (selectedCategoryIds.length === 0) {
      toast.error("Select at least one category")
      return
    }

    setLoading(true)
    const driveFileId = pdfUrl ? extractDriveFileId(pdfUrl) : null

    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      pdf_url: pdfUrl.trim() || null,
      drive_file_id: driveFileId,
      image_url: imageUrl.trim() || null,
      effort_level: effortLevel,
    }

    let recipeId: number
    if (recipe) {
      const { error } = await supabase.from("recipes").update(payload).eq("id", recipe.id)
      if (error) {
        toast.error("Failed to update recipe")
        setLoading(false)
        return
      }
      recipeId = recipe.id

      // Replace categories: delete old, insert new
      await supabase.from("recipe_categories").delete().eq("recipe_id", recipeId)
    } else {
      const { data, error } = await supabase.from("recipes").insert(payload).select().single()
      if (error) {
        toast.error("Failed to add recipe")
        setLoading(false)
        return
      }
      recipeId = data.id
    }

    // Insert category links
    const categoryRows = selectedCategoryIds.map((categoryId) => ({
      recipe_id: recipeId,
      category_id: categoryId,
    }))
    const { error: catError } = await supabase.from("recipe_categories").insert(categoryRows)
    if (catError) {
      toast.error("Failed to save categories")
      setLoading(false)
      return
    }

    setLoading(false)
    toast.success(recipe ? "Recipe updated!" : "Recipe added!")
    router.push("/")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm font-medium">
          Recipe Name *
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="e.g. Grandma's Lasagna"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="A short description of the recipe..."
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="pdfUrl" className="text-sm font-medium">
          Google Drive PDF Link
        </label>
        <input
          id="pdfUrl"
          type="url"
          value={pdfUrl}
          onChange={(e) => setPdfUrl(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="https://drive.google.com/file/d/.../view"
        />
        <p className="text-xs text-muted-foreground">
          Paste the sharing link from Google Drive. The PDF must be shared as &quot;Anyone with the link&quot;.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="imageUrl" className="text-sm font-medium">
          Image URL (optional)
        </label>
        <input
          id="imageUrl"
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="https://example.com/photo.jpg"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Categories *</label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isSelected = selectedCategoryIds.includes(cat.id)
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium border transition-colors ${
                  isSelected
                    ? "text-white border-transparent"
                    : "bg-background text-muted-foreground border-input hover:bg-accent"
                }`}
                style={isSelected ? { backgroundColor: cat.color } : undefined}
              >
                {cat.name}
                {isSelected && <X className="h-3 w-3" />}
              </button>
            )
          })}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAddCategory()
              }
            }}
            className="flex h-8 flex-1 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="Create new category..."
          />
          <Button type="button" variant="outline" size="sm" onClick={handleAddCategory}>
            Add
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Effort Level</label>
        <div className="flex gap-2">
          {(["Easy", "Medium", "Hard"] as EffortLevel[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setEffortLevel(level)}
              className={`rounded-md px-4 py-2 text-sm font-medium border transition-colors ${
                effortLevel === level
                  ? level === "Easy"
                    ? "bg-green-100 text-green-800 border-green-300"
                    : level === "Medium"
                    ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                    : "bg-red-100 text-red-800 border-red-300"
                  : "bg-background text-muted-foreground border-input hover:bg-accent"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : recipe ? "Update Recipe" : "Add Recipe"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
