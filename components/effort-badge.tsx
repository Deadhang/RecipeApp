import { cn } from "@/lib/utils"
import type { EffortLevel } from "@/lib/types"

const effortConfig: Record<EffortLevel, { label: string; className: string }> = {
  Easy: { label: "Easy", className: "bg-green-100 text-green-800" },
  Medium: { label: "Medium", className: "bg-yellow-100 text-yellow-800" },
  Hard: { label: "Hard", className: "bg-red-100 text-red-800" },
}

interface EffortBadgeProps {
  level: EffortLevel
  className?: string
}

export function EffortBadge({ level, className }: EffortBadgeProps) {
  const config = effortConfig[level]
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}
