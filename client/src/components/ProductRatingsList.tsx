import { useEffect, useState } from "react";
import { Star, User } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";

interface ProductRatingsListProps {
  productId: number;
}

export function ProductRatingsList({ productId }: ProductRatingsListProps) {
  const { data: ratings, isLoading } =
    trpc.productRatings.getByProductId.useQuery(productId);
  const { data: average } =
    trpc.productRatings.getAverageRating.useQuery(productId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (!ratings || ratings.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      {average !== undefined && average > 0 && (
        <div className="bg-accent/10 p-4 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  size={20}
                  className={
                    i <= Math.round(average)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }
                />
              ))}
            </div>
            <span className="font-semibold">{average.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">
              ({ratings.length} {ratings.length === 1 ? "avaliação" : "avaliações"})
            </span>
          </div>
        </div>
      )}

      {/* Ratings List */}
      <div className="space-y-3">
        {ratings.map((rating) => (
          <div key={rating.id} className="border rounded-lg p-4 space-y-2">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <User size={16} />
                </div>
                <div>
                  <p className="font-medium text-sm">Cliente</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(rating.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i <= rating.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                ))}
              </div>
            </div>

            {/* Comment */}
            {rating.comment && (
              <p className="text-sm text-foreground leading-relaxed">
                {rating.comment}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
