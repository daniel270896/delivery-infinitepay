import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { ArrowLeft, Search, Clock, CheckCircle, Truck, MapPin, AlertCircle } from "lucide-react";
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

const STATUS_TIMELINE: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pending: {
    label: "Pendente",
    icon: <Clock className="w-5 h-5" />,
    color: "text-yellow-400",
  },
  paid: {
    label: "Pagamento Confirmado",
    icon: <CheckCircle className="w-5 h-5" />,
    color: "text-green-400",
  },
  processing: {
    label: "Em Preparação",
    icon: <Clock className="w-5 h-5" />,
    color: "text-blue-400",
  },
  shipped: {
    label: "Saiu para Entrega",
    icon: <Truck className="w-5 h-5" />,
    color: "text-purple-400",
  },
  delivered: {
    label: "Entregue",
    icon: <CheckCircle className="w-5 h-5" />,
    color: "text-green-500",
  },
  cancelled: {
    label: "Cancelado",
    icon: <AlertCircle className="w-5 h-5" />,
    color: "text-red-400",
  },
};

export default function OrderTracking() {
  const [, navigate] = useLocation();
  const [orderNSU, setOrderNSU] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getOrderByNSUQuery = trpc.orders.getByNSU.useQuery(
    orderNSU,
    { enabled: false }
  );

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!orderNSU.trim()) {
      toast.error("Digite o número do pedido");
      return;
    }

    setIsSearching(true);
    setError(null);
    setOrder(null);

    try {
      const result = await getOrderByNSUQuery.refetch();
      if (result.data) {
        setOrder(result.data as unknown as OrderData);
        toast.success("Pedido encontrado!");
      } else {
        setError("Pedido não encontrado. Verifique o número e tente novamente.");
        toast.error("Pedido não encontrado");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro ao buscar pedido";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusInfo = (status: string) => {
    return STATUS_TIMELINE[status] || { label: "Desconhecido", icon: <Clock className="w-5 h-5" />, color: "text-gray-400" };
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-700">
        <div className="container flex items-center justify-between h-16">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-red-500">Rastrear Pedido</h1>
          <div className="w-20" />
        </div>
      </header>

      <div className="container max-w-2xl mx-auto py-8 px-4">
        {/* Search Form */}
        <Card className="bg-slate-700/50 border-slate-600 p-6 mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orderNSU">Número do Pedido</Label>
              <div className="flex gap-2">
                <Input
                  id="orderNSU"
                  value={orderNSU}
                  onChange={(e) => setOrderNSU(e.target.value)}
                  className="bg-slate-600 border-slate-500"
                  placeholder="Ex: ORD-1234567890"
                  disabled={isSearching}
                />
                <Button
                  type="submit"
                  disabled={isSearching}
                  className="bg-red-600 hover:bg-red-700 gap-2"
                >
                  {isSearching ? (
                    <Spinner className="w-4 h-4" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {isSearching ? "Buscando..." : "Buscar"}
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="bg-red-600/20 border border-red-600/50 p-4 mb-8">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-red-200">{error}</p>
            </div>
          </Card>
        )}

        {/* Order Details */}
        {order && (
          <>
            {/* Order Header */}
            <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
              <div className="space-y-4">
                <div>
                  <p className="text-slate-400 text-sm">Número do Pedido</p>
                  <p className="text-2xl font-mono font-bold text-red-500">
                    {order.orderNSU}
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-400 text-sm">Status</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={getStatusInfo(order.status).color}>
                        {getStatusInfo(order.status).icon}
                      </span>
                      <p className={`font-semibold ${getStatusInfo(order.status).color}`}>
                        {getStatusInfo(order.status).label}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Total</p>
                    <p className="text-2xl font-bold text-red-500">
                      R$ {(order.total / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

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
                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-600">
                  <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-slate-300">{order.customerAddress}</span>
                </div>
              </div>
            </Card>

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
              </Card>
            )}

            {/* Status Timeline */}
            <Card className="bg-slate-700/50 border-slate-600 p-6">
              <h3 className="font-semibold mb-6">Acompanhamento</h3>
              <div className="space-y-4">
                {["pending", "paid", "processing", "shipped", "delivered"].map((status, index) => {
                  const statusInfo = getStatusInfo(status);
                  const isActive = ["pending", "paid", "processing", "shipped", "delivered"].indexOf(order.status) >= index;

                  return (
                    <div key={status} className="flex gap-4">
                      {/* Timeline Line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`${
                            isActive ? statusInfo.color : "text-slate-500"
                          } p-2 rounded-full ${isActive ? "bg-slate-700/50" : "bg-slate-800/50"}`}
                        >
                          {statusInfo.icon}
                        </div>
                        {index < 4 && (
                          <div className={`w-1 h-12 ${isActive ? "bg-slate-600" : "bg-slate-800"} mt-2`} />
                        )}
                      </div>

                      {/* Status Content */}
                      <div className="pb-4">
                        <h4 className={`font-semibold ${isActive ? "text-white" : "text-slate-400"}`}>
                          {statusInfo.label}
                        </h4>
                        <p className={`text-sm ${isActive ? "text-slate-400" : "text-slate-500"}`}>
                          {isActive ? "Concluído" : "Aguardando"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </>
        )}

        {/* Empty State */}
        {!order && !error && (
          <Card className="bg-slate-700/50 border-slate-600 p-6">
            <div className="flex items-start gap-4">
              <MapPin className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold mb-2">Como Rastrear seu Pedido</h3>
                <p className="text-slate-300 text-sm">
                  Digite o número do pedido que você recebeu no email de confirmação.
                  Você poderá acompanhar o status em tempo real, desde a preparação até a entrega.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
