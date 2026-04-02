"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { extractDriveFileId } from "@/lib/drive-utils"
import type { Category, Recipe, EffortLevel } from "@/lib/types"

interface RecipeFormProps {
  recipe?: Recipe
}

export function RecipeForm({ recipe }: RecipeFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState(recipe?.name ?? "")
  const [description, setDescription] = useState(recipe?.description ?? "")
  const [pdfUrl, setPdfUrl] = useState(recipe?.pdf_url ?? "")
  const [imageUrl, setImageUrl] = useState(recipe?.image_url ?? "")
  const [categoryId, setCategoryId] = useState<number | "">(recipe?.category_id ?? "")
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
    setCategoryId(data.id)
    setNewCategory("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !categoryId) {
      toast.error("Name and category are required")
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
      category_id: categoryId,
      effort_level: effortLevel,
    }

    let error
    if (recipe) {
      ;({ error } = await supabase.from("recipes").update(payload).eq("id", recipe.id))
    } else {
      ;({ error } = await supabase.from("recipes").insert(payload))
    }

    setLoading(false)
    if (error) {
      toast.error(recipe ? "Failed to update recipe" : "Failed to add recipe")
      return
    }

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
        <label htmlFor="category" className="text-sm font-medium">
          Category *
        </label>
        <select
          id="category"
          required
          value={categoryId}
          onChange={(e) => setCategoryId(Number(e.target.value))}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">Select a category...</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="flex h-8 flex-1 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="Or create new category..."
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
