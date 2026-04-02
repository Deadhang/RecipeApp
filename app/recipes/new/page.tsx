import { RecipeForm } from "@/components/recipe-form"

export default function NewRecipePage() {
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Add Recipe</h1>
      <RecipeForm />
    </div>
  )
}
