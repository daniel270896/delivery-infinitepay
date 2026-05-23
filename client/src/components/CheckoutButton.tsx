import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

interface CheckoutButtonProps {
  orderId: number;
  disabled?: boolean;
  className?: string;
}

/**
 * CheckoutButton Component
 * Handles InfinitePay checkout integration
 * 
 * Usage:
 * <CheckoutButton orderId={123} />
 */
export function CheckoutButton({ orderId, disabled = false, className }: CheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    try {
      setIsLoading(true);

      // Call backend to create checkout link
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao criar checkout");
      }

      const data = await response.json();
      const { checkout_url } = data;

      if (!checkout_url) {
        throw new Error("URL de checkout não recebida");
      }

      // Redirect to InfinitePay checkout
      window.location.href = checkout_url;
    } catch (error) {
      console.error("[CheckoutButton] Error:", error);
      toast.error(
        error instanceof Error ? error.message : "Erro ao processar pagamento"
      );
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleCheckout}
      disabled={disabled || isLoading}
      className={className}
      size="lg"
    >
      {isLoading ? (
        <>
          <Spinner className="mr-2 h-4 w-4" />
          Processando...
        </>
      ) : (
        "Pagar com InfinitePay"
      )}
    </Button>
  );
}
