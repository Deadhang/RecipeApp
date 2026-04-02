import Link from "next/link"
import { UtensilsCrossed } from "lucide-react"
import { cn } from "@/lib/utils"
import { RatingStars } from "@/components/rating-stars"
import { EffortBadge } from "@/components/effort-badge"
import { CategoryBadge } from "@/components/category-badge"
import type { RecipeWithCategories } from "@/lib/types"

interface RecipeCardProps {
  recipe: RecipeWithCategories
  cookCount?: number
}

export function RecipeCard({ recipe, cookCount = 0 }: RecipeCardProps) {
  return (
    <Link href={`/recipes/${recipe.id}`} className="group block">
      <div className="overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md">
        {recipe.image_url ? (
          <div className="aspect-video overflow-hidden bg-muted">
            <img
              src={recipe.image_url}
              alt={recipe.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="aspect-video flex items-center justify-center bg-muted">
            <UtensilsCrossed className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold leading-tight line-clamp-1 group-hover:text-primary transition-colors">
            {recipe.name}
          </h3>
          {recipe.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {recipe.description}
            </p>
          )}
          <div className="flex items-center gap-1.5 flex-wrap">
            {recipe.recipe_categories?.map((rc) => (
              <CategoryBadge
                key={rc.category_id}
                name={rc.categories.name}
                color={rc.categories.color}
              />
            ))}
            <EffortBadge level={recipe.effort_level} />
          </div>
          <div className="flex items-center justify-between pt-1">
            <RatingStars rating={recipe.rating} size="sm" />
            <span
              className={cn(
                "text-xs",
                cookCount > 0
                  ? "text-muted-foreground"
                  : "text-muted-foreground/50"
              )}
            >
              {cookCount > 0
                ? `Cooked ${cookCount}x`
                : "Not yet cooked"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
