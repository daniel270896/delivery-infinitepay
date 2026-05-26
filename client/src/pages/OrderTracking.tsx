import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search, Clock, CheckCircle, Truck, MapPin, AlertCircle, Package } from "lucide-react";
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

const STATUS_TIMELINE: Record<string, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  pending: {
    label: "Pendente",
    icon: <Clock className="w-5 h-5" />,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  paid: {
    label: "Pagamento Confirmado",
    icon: <CheckCircle className="w-5 h-5" />,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  processing: {
    label: "Em Preparacao",
    icon: <Package className="w-5 h-5" />,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  shipped: {
    label: "Saiu para Entrega",
    icon: <Truck className="w-5 h-5" />,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  delivered: {
    label: "Entregue",
    icon: <CheckCircle className="w-5 h-5" />,
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
  cancelled: {
    label: "Cancelado",
    icon: <AlertCircle className="w-5 h-5" />,
    color: "text-red-400",
    bg: "bg-red-500/10",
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
      toast.error("Digite o numero do pedido");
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
        setError("Pedido nao encontrado. Verifique o numero e tente novamente.");
        toast.error("Pedido nao encontrado");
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
    return STATUS_TIMELINE[status] || { label: "Desconhecido", icon: <Clock className="w-5 h-5" />, color: "text-white/40", bg: "bg-white/5" };
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/5">
        <div className="container flex items-center justify-between h-16 max-w-4xl mx-auto px-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2 text-white/60 hover:text-white hover:bg-white/5"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <h1 className="text-xl font-bold">
            <span className="text-white">Rastrear</span>
            <span className="text-red-500"> Pedido</span>
          </h1>
          <div className="w-20" />
        </div>
      </header>

      <div className="relative container max-w-2xl mx-auto py-8 px-4">
        {/* Search Form */}
        <Card className="glass-card border-white/5 p-6 mb-8 rounded-2xl">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orderNSU" className="text-white/60">Numero do Pedido</Label>
              <div className="flex gap-2">
                <Input
                  id="orderNSU"
                  value={orderNSU}
                  onChange={(e) => setOrderNSU(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 h-12 rounded-xl focus:border-red-500/50"
                  placeholder="Ex: ORD-1234567890"
                  disabled={isSearching}
                />
                <Button
                  type="submit"
                  disabled={isSearching}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 gap-2 px-6 rounded-xl h-12"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden sm:inline">{isSearching ? "Buscando..." : "Buscar"}</span>
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="glass-card border-red-500/20 p-4 mb-8 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-500/10">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <p className="text-red-400">{error}</p>
            </div>
          </Card>
        )}

        {/* Order Details */}
        {order && (
          <>
            {/* Order Header */}
            <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
              <div className="space-y-4">
                <div>
                  <p className="text-white/40 text-sm">Numero do Pedido</p>
                  <p className="text-2xl font-mono font-bold text-gradient-primary">
                    {order.orderNSU}
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-white/40 text-sm mb-2">Status</p>
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${getStatusInfo(order.status).bg}`}>
                        <span className={getStatusInfo(order.status).color}>
                          {getStatusInfo(order.status).icon}
                        </span>
                      </div>
                      <p className={`font-semibold ${getStatusInfo(order.status).color}`}>
                        {getStatusInfo(order.status).label}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-white/40 text-sm mb-2">Total</p>
                    <p className="text-2xl font-bold text-gradient-primary">
                      R$ {(order.total / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Customer Info */}
            <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
              <h3 className="font-semibold mb-4 text-white">Dados do Pedido</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/40">Nome:</span>
                  <span className="text-white">{order.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Email:</span>
                  <span className="text-white">{order.customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Telefone:</span>
                  <span className="text-white">{order.customerPhone}</span>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                  <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span className="text-white/70">{order.customerAddress}</span>
                </div>
              </div>
            </Card>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
                <h3 className="font-semibold mb-4 text-white">Itens do Pedido</h3>
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="flex justify-between items-center pb-3 border-b border-white/5 last:border-b-0"
                    >
                      <div>
                        <p className="font-medium text-white">Produto #{item.productId}</p>
                        <p className="text-white/40 text-sm">
                          Quantidade: {item.quantity}
                        </p>
                      </div>
                      <p className="text-red-400 font-semibold">
                        R$ {((item.subtotal) / 100).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Status Timeline */}
            <Card className="glass-card border-white/5 p-6 rounded-2xl">
              <h3 className="font-semibold mb-6 text-white">Acompanhamento</h3>
              <div className="space-y-4">
                {["pending", "paid", "processing", "shipped", "delivered"].map((status, index) => {
                  const statusInfo = getStatusInfo(status);
                  const isActive = ["pending", "paid", "processing", "shipped", "delivered"].indexOf(order.status) >= index;

                  return (
                    <div key={status} className="flex gap-4">
                      {/* Timeline Line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`${isActive ? statusInfo.bg : "bg-white/5"} p-2.5 rounded-xl`}
                        >
                          <span className={isActive ? statusInfo.color : "text-white/20"}>
                            {statusInfo.icon}
                          </span>
                        </div>
                        {index < 4 && (
                          <div className={`w-0.5 h-12 ${isActive ? "bg-white/20" : "bg-white/5"} mt-2`} />
                        )}
                      </div>

                      {/* Status Content */}
                      <div className="pb-4">
                        <h4 className={`font-semibold ${isActive ? "text-white" : "text-white/30"}`}>
                          {statusInfo.label}
                        </h4>
                        <p className={`text-sm ${isActive ? "text-white/50" : "text-white/20"}`}>
                          {isActive ? "Concluido" : "Aguardando"}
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
          <Card className="glass-card border-white/5 p-6 rounded-2xl">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-red-500/10">
                <MapPin className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-white">Como Rastrear seu Pedido</h3>
                <p className="text-white/50 text-sm">
                  Digite o numero do pedido que voce recebeu no email de confirmacao.
                  Voce podera acompanhar o status em tempo real, desde a preparacao ate a entrega.
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
