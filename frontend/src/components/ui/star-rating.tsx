"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
}

export function StarRating({ rating, reviewCount, size = "sm", className }: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half = !filled && i < rating;
    return { filled, half };
  });

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex">
        {stars.map((star, i) => (
          <Star
            key={i}
            className={cn(
              size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4",
              star.filled
                ? "fill-white text-white"
                : star.half
                ? "fill-white/50 text-white/50"
                : "text-white/20"
            )}
          />
        ))}
      </div>
      <span className={cn("text-muted", size === "sm" ? "text-xs" : "text-sm")}>
        {rating.toFixed(1)}
        {reviewCount !== undefined && ` (${reviewCount})`}
      </span>
    </div>
  );
}
