import { useCallback, useRef } from "react";
import { toast } from "sonner";

export function useCartAnimation() {
  const cartRef = useRef<HTMLDivElement>(null);

  const animateAddToCart = useCallback(
    (productName: string, quantity: number = 1) => {
      // Mostrar toast de sucesso
      toast.success(`${quantity}x ${productName} adicionado ao carrinho! 🛒`);

      // Animar o carrinho
      if (cartRef.current) {
        const animation = cartRef.current.animate(
          [
            { transform: "scale(1)", opacity: 1 },
            { transform: "scale(1.1)", opacity: 1 },
            { transform: "scale(1)", opacity: 1 },
          ],
          {
            duration: 400,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
          }
        );

        animation.onfinish = () => {
          animation.cancel();
        };
      }
    },
    []
  );

  const animateRemoveFromCart = useCallback(
    (productName: string) => {
      toast.error(`${productName} removido do carrinho`);
    },
    []
  );

  const animateUpdateQuantity = useCallback(
    (productName: string, newQuantity: number) => {
      toast.success(`${productName}: ${newQuantity}x`);
    },
    []
  );

  return {
    cartRef,
    animateAddToCart,
    animateRemoveFromCart,
    animateUpdateQuantity,
  };
}
