import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { CheckCircle, Home, ShoppingCart, Clock, MapPin, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface OrderData {
  id: number;
  orderNSU: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  status: string;
  total: number;
  items: Array<{
    id: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
}

export default function OrderConfirmation() {
  const [, navigate] = useLocation();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const orderNSU = params.get("order_nsu");

        if (!orderNSU) {
          setError("Número do pedido não encontrado na URL");
          setIsLoading(false);
          return;
        }

        // Query the backend for the order using the tRPC client
        try {
          const result = await fetch(`/api/trpc/orders.getByNSU?input=${encodeURIComponent(JSON.stringify(orderNSU))}`);
          if (result.ok) {
            const data = await result.json();
            if (data.result?.data) {
              setOrder(data.result.data as unknown as OrderData);
              setIsLoading(false);
              return;
            }
          }
        } catch (fetchErr) {
          console.error("Fetch error:", fetchErr);
        }

        // If not found in backend, show error
        setError("Pedido não encontrado no sistema");
        setIsLoading(false);
        return;
      } catch (err) {
        console.error("Error loading order:", err);
        const errorMessage = err instanceof Error ? err.message : "Erro ao carregar pedido";
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    loadOrder();
  }, []);

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: "Pendente", color: "text-yellow-400" },
      paid: { label: "Pagamento Confirmado", color: "text-green-400" },
      processing: { label: "Em Preparação", color: "text-blue-400" },
      shipped: { label: "Saiu para Entrega", color: "text-purple-400" },
      delivered: { label: "Entregue", color: "text-green-500" },
      cancelled: { label: "Cancelado", color: "text-red-400" },
    };
    return statusMap[status] || { label: "Desconhecido", color: "text-gray-400" };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <Spinner className="w-12 h-12 mx-auto" />
          <p className="text-slate-300">Carregando informações do pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
        <Card className="bg-slate-700/50 border-slate-600 max-w-md w-full p-8 text-center space-y-6">
          <div className="flex justify-center">
            <AlertCircle className="w-12 h-12 text-red-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Erro ao Carregar Pedido</h1>
            <p className="text-slate-300">{error || "Pedido não encontrado"}</p>
          </div>
          <Button
            onClick={() => navigate("/")}
            className="w-full bg-red-600 hover:bg-red-700"
          >
            Voltar ao Início
          </Button>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusLabel(order.status);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-700">
        <div className="container flex items-center justify-between h-16">
          <h1 className="text-2xl font-bold text-red-500">Confirmação de Pedido</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
          >
            <Home className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="container max-w-2xl mx-auto py-8 px-4">
        {/* Success Card */}
        <Card className="bg-slate-700/50 border-slate-600 p-8 mb-6 text-center space-y-6">
          {/* Success Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-red-600/20 rounded-full blur-xl" />
              <CheckCircle className="w-20 h-20 text-red-500 relative" />
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Pedido Confirmado!</h2>
            <p className="text-slate-300">
              Seu pagamento foi processado com sucesso
            </p>
          </div>

          {/* Order Number */}
          <Card className="bg-slate-600/50 border-slate-500 p-4">
            <p className="text-slate-400 text-sm mb-1">Número do Pedido</p>
            <p className="text-2xl font-mono font-bold text-red-500">
              {order.orderNSU}
            </p>
          </Card>
        </Card>

        {/* Order Details */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Status */}
          <Card className="bg-slate-700/50 border-slate-600 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-red-500" />
              <h3 className="font-semibold">Status do Pedido</h3>
            </div>
            <p className={`text-lg font-bold ${statusInfo.color}`}>
              {statusInfo.label}
            </p>
            <p className="text-slate-400 text-sm mt-2">
              Você receberá atualizações por email
            </p>
          </Card>

          {/* Delivery Address */}
          <Card className="bg-slate-700/50 border-slate-600 p-6">
            <div className="flex items-center gap-3 mb-4">
              <MapPin className="w-5 h-5 text-red-500" />
              <h3 className="font-semibold">Endereço de Entrega</h3>
            </div>
            <p className="text-sm text-slate-300">{order.customerAddress}</p>
          </Card>
        </div>

        {/* Order Items */}
        {order.items && order.items.length > 0 && (
          <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
            <h3 className="font-semibold mb-4">Itens do Pedido</h3>
            <div className="space-y-3">
              {order.items.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex justify-between items-center pb-3 border-b border-slate-600 last:border-b-0"
                >
                  <div>
                    <p className="font-medium">Produto #{item.productId}</p>
                    <p className="text-slate-400 text-sm">
                      Quantidade: {item.quantity}
                    </p>
                  </div>
                  <p className="text-red-500 font-semibold">
                    R$ {((item.subtotal) / 100).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-600">
              <span className="font-bold">Total:</span>
              <span className="text-2xl font-bold text-red-500">
                R$ {(order.total / 100).toFixed(2)}
              </span>
            </div>
          </Card>
        )}

        {/* Customer Info */}
        <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
          <h3 className="font-semibold mb-4">Dados do Pedido</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Nome:</span>
              <span>{order.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Email:</span>
              <span>{order.customerEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Telefone:</span>
              <span>{order.customerPhone}</span>
            </div>
          </div>
        </Card>

        {/* Message */}
        <Card className="bg-green-600/20 border border-green-600/50 rounded-lg p-4 mb-6">
          <p className="text-sm text-green-200">
            ✓ Um email de confirmação foi enviado para <strong>{order.customerEmail}</strong>. 
            Você receberá atualizações sobre o status do seu pedido.
          </p>
        </Card>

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
      </div>
    </div>
  );
}
