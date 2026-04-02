"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface RatingStarsProps {
  rating: number | null
  onRate?: (rating: number) => void
  size?: "sm" | "md" | "lg"
}

const sizeClasses = {
  sm: "h-3.5 w-3.5",
  md: "h-5 w-5",
  lg: "h-6 w-6",
}

export function RatingStars({ rating, onRate, size = "md" }: RatingStarsProps) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onRate}
          onClick={() => onRate?.(star)}
          className={cn(
            "transition-colors",
            onRate
              ? "cursor-pointer hover:text-yellow-400"
              : "cursor-default"
          )}
        >
          <Star
            className={cn(
              sizeClasses[size],
              rating && star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground/30"
            )}
          />
        </button>
      ))}
    </div>
  )
}
