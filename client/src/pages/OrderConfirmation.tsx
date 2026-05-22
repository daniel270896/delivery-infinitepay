import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle, Home, ShoppingCart } from "lucide-react";
import { useLocation } from "wouter";

export default function OrderConfirmation() {
  const [, navigate] = useLocation();
  const [orderNumber, setOrderNumber] = useState<string>("");

  useEffect(() => {
    // Get order number from URL params or generate one
    const params = new URLSearchParams(window.location.search);
    const orderNSU = params.get("order_nsu") || `ORD-${Date.now()}`;
    setOrderNumber(orderNSU);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
      <Card className="bg-slate-700/50 border-slate-600 max-w-md w-full p-8 text-center space-y-6">
        {/* Success Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-red-600/20 rounded-full blur-xl" />
            <CheckCircle className="w-20 h-20 text-red-500 relative" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Pedido Confirmado!</h1>
          <p className="text-slate-300">
            Seu pagamento foi processado com sucesso
          </p>
        </div>

        {/* Order Details */}
        <Card className="bg-slate-600/50 border-slate-500 p-4 space-y-3">
          <div>
            <p className="text-slate-400 text-sm">Número do Pedido</p>
            <p className="text-lg font-mono font-bold text-red-500">
              {orderNumber}
            </p>
          </div>
          <div className="border-t border-slate-500 pt-3">
            <p className="text-slate-400 text-sm">Status</p>
            <p className="text-green-400 font-semibold">Processando</p>
          </div>
        </Card>

        {/* Message */}
        <div className="bg-slate-600/50 border border-slate-500 rounded-lg p-4">
          <p className="text-sm text-slate-300">
            Seu pedido está sendo preparado. Você receberá uma mensagem quando
            sair para entrega.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={() => navigate("/")}
            className="w-full bg-red-600 hover:bg-red-700 gap-2"
          >
            <Home className="w-4 h-4" />
            Voltar ao Início
          </Button>
          <Button
            onClick={() => navigate("/catalog")}
            variant="outline"
            className="w-full gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Fazer Novo Pedido
          </Button>
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-400 pt-4 border-t border-slate-600">
          <p>Um email de confirmação foi enviado para você</p>
        </div>
      </Card>
    </div>
  );
}
