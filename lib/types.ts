export type EffortLevel = 'Easy' | 'Medium' | 'Hard'

export interface Category {
  id: number
  name: string
  color: string
  sort_order: number
  created_at: string
}

export interface Recipe {
  id: number
  name: string
  description: string | null
  pdf_url: string | null
  drive_file_id: string | null
  image_url: string | null
  category_id: number
  effort_level: EffortLevel
  rating: number | null
  created_at: string
  updated_at: string
}

export interface RecipeWithCategory extends Recipe {
  categories: Category
}

export interface RecipeWithStats extends RecipeWithCategory {
  cook_count: number
  last_cooked: string | null
}

export interface CookLog {
  id: number
  recipe_id: number
  cooked_on: string
  notes: string | null
  created_at: string
}

export interface CookLogWithRecipe extends CookLog {
  recipes: Recipe
}
