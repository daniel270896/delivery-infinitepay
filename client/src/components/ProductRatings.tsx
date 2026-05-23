import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface ProductRatingsProps {
  productId: number;
  orderId: number;
  productName: string;
  onSuccess?: () => void;
}

export function ProductRatings({
  productId,
  orderId,
  productName,
  onSuccess,
}: ProductRatingsProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createRating = trpc.productRatings.create.useMutation();
  const getAverage = trpc.productRatings.getAverageRating.useQuery(productId);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Por favor, selecione uma classificação");
      return;
    }

    setIsSubmitting(true);
    try {
      await createRating.mutateAsync({
        productId,
        orderId,
        rating,
        comment: comment || undefined,
      });

      toast.success("Obrigado por avaliar este produto!");

      // Reset form
      setRating(0);
      setComment("");
      getAverage.refetch();
      onSuccess?.();
    } catch (error: any) {
      toast.error(
        error.message || "Erro ao enviar avaliação. Tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="space-y-2">
        <h3 className="font-semibold text-lg">{productName}</h3>
        {getAverage.data !== undefined && getAverage.data > 0 && (
          <p className="text-sm text-muted-foreground">
            Classificação média: {getAverage.data.toFixed(1)} ⭐
          </p>
        )}
      </div>

      {/* Star Rating */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Como você avalia este produto?</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoveredRating(value)}
              onMouseLeave={() => setHoveredRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                size={32}
                className={`${
                  value <= (hoveredRating || rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Comment */}
      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium">
          Deixe um comentário (opcional)
        </label>
        <Textarea
          id="comment"
          placeholder="Compartilhe sua experiência com este produto..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          className="resize-none"
          rows={3}
        />
        <p className="text-xs text-muted-foreground">
          {comment.length}/500 caracteres
        </p>
      </div>

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || rating === 0}
        className="w-full"
      >
        {isSubmitting ? "Enviando..." : "Enviar Avaliação"}
      </Button>
    </div>
  );
}
