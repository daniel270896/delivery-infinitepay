import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronLeft, Eye, Trash2, Clock, CheckCircle, Truck, MapPin, Package, Users, TrendingUp, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

type OrderStatus = "pending" | "paid" | "preparing" | "delivery" | "delivered" | "cancelled";

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string; icon: React.ReactNode }> = {
  pending: { bg: "bg-amber-500/10", text: "text-amber-400", icon: <Clock className="w-4 h-4" /> },
  paid: { bg: "bg-blue-500/10", text: "text-blue-400", icon: <CheckCircle className="w-4 h-4" /> },
  preparing: { bg: "bg-purple-500/10", text: "text-purple-400", icon: <Package className="w-4 h-4" /> },
  delivery: { bg: "bg-orange-500/10", text: "text-orange-400", icon: <Truck className="w-4 h-4" /> },
  delivered: { bg: "bg-green-500/10", text: "text-green-400", icon: <CheckCircle className="w-4 h-4" /> },
  cancelled: { bg: "bg-red-500/10", text: "text-red-400", icon: <Trash2 className="w-4 h-4" /> },
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendente",
  paid: "Pago",
  preparing: "Em Preparo",
  delivery: "Saiu p/ Entrega",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { isAdminLoggedIn, adminUsername } = useAdminAuth();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");
  const [isCancelling, setIsCancelling] = useState(false);

  const { data: orders = [] } = trpc.orders.list.useQuery(undefined, {
    enabled: isAdminLoggedIn,
  });

  const cancelOrderMutation = trpc.orders.cancel.useMutation();

  const filteredOrders = filterStatus === "all" 
    ? orders 
    : orders.filter((o: any) => o.status === filterStatus);

  useEffect(() => {
    if (!isAdminLoggedIn) {
      navigate("/");
    }
  }, [isAdminLoggedIn, navigate]);

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const totalRevenue = orders.reduce((sum: number, o: any) => o.status === "delivered" ? sum + o.total : sum, 0);
  const pendingCount = orders.filter((o: any) => o.status === "pending").length;
  const preparingCount = orders.filter((o: any) => o.status === "preparing").length;
  const deliveredCount = orders.filter((o: any) => o.status === "delivered").length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Subtle Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => navigate("/")}
                className="p-2.5 hover:bg-white/5 rounded-xl transition-colors border border-white/5"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold">
                  <span className="text-white">Dash</span>
                  <span className="text-red-500">board</span>
                </h1>
                <p className="text-white/40 text-xs sm:text-sm">Gerenciamento de pedidos</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/40">Bem-vindo,</p>
              <p className="text-sm font-semibold text-white">{adminUsername}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-white/5">
                <ShoppingBag className="w-5 h-5 text-white/60" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Total Pedidos</p>
            <p className="text-2xl sm:text-3xl font-bold text-white">{orders.length}</p>
          </Card>
          
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-amber-500/10">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Pendentes</p>
            <p className="text-2xl sm:text-3xl font-bold text-amber-400">{pendingCount}</p>
          </Card>
          
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10">
                <Package className="w-5 h-5 text-purple-400" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Em Preparo</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-400">{preparingCount}</p>
          </Card>
          
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-green-500/10">
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Entregues</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-400">{deliveredCount}</p>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <Button
            onClick={() => setFilterStatus("all")}
            variant="ghost"
            className={`rounded-full px-4 transition-all ${
              filterStatus === "all" 
                ? "bg-red-600 text-white hover:bg-red-700" 
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            Todos ({orders.length})
          </Button>
          {Object.entries(STATUS_LABELS).map(([status, label]) => (
            <Button
              key={status}
              onClick={() => setFilterStatus(status as OrderStatus)}
              variant="ghost"
              className={`rounded-full px-4 transition-all ${
                filterStatus === status 
                  ? "bg-red-600 text-white hover:bg-red-700" 
                  : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
              }`}
            >
              {label} ({orders.filter((o: any) => o.status === status).length})
            </Button>
          ))}
        </div>

        {/* Orders Table */}
        <Card className="glass-card border-white/5 rounded-2xl overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center">
              <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-white/20" />
              <p className="text-white/40">Nenhum pedido encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5 border-b border-white/5">
                  <tr>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-white/60 uppercase tracking-wider">NSU</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-white/60 uppercase tracking-wider hidden sm:table-cell">Cliente</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-white/60 uppercase tracking-wider">Total</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-white/60 uppercase tracking-wider">Status</th>
                    <th className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-white/60 uppercase tracking-wider hidden md:table-cell">Data</th>
                    <th className="px-4 sm:px-6 py-4 text-center text-xs font-semibold text-white/60 uppercase tracking-wider">Acoes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredOrders.map((order: any) => {
                    const status = order.status as OrderStatus;
                    const statusColor = STATUS_COLORS[status];
                    return (
                      <tr key={order.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 sm:px-6 py-4 text-sm font-mono text-white/80">{order.orderNSU}</td>
                        <td className="px-4 sm:px-6 py-4 text-sm text-white hidden sm:table-cell">{order.cliente}</td>
                        <td className="px-4 sm:px-6 py-4 text-sm font-bold text-white">
                          R$ {(order.total / 100).toFixed(2)}
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${statusColor.bg} ${statusColor.text}`}>
                            {statusColor.icon}
                            <span className="hidden sm:inline">{STATUS_LABELS[status]}</span>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-sm text-white/40 hidden md:table-cell">
                          {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-center">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-2.5 hover:bg-white/10 rounded-xl transition-colors inline-flex items-center gap-2 text-white/60 hover:text-white"
                          >
                            <Eye className="w-4 h-4" />
                            <span className="hidden sm:inline text-sm">Ver</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="glass-card border-white/10 max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-2xl">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Detalhes do Pedido</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-white"
                >
                  X
                </button>
              </div>

              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-white/40 text-xs mb-1">NSU</p>
                  <p className="font-mono font-semibold text-white">{selectedOrder.orderNSU}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5">
                  <p className="text-white/40 text-xs mb-1">Status</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[selectedOrder.status as OrderStatus].bg} ${STATUS_COLORS[selectedOrder.status as OrderStatus].text}`}>
                    {STATUS_COLORS[selectedOrder.status as OrderStatus].icon}
                    {STATUS_LABELS[selectedOrder.status as OrderStatus]}
                  </div>
                </div>
              </div>

              {/* Client Info */}
              <div className="p-4 rounded-xl bg-white/5 space-y-3">
                <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Informacoes do Cliente</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <p className="text-white"><span className="text-white/40">Nome:</span> {selectedOrder.cliente}</p>
                  <p className="text-white"><span className="text-white/40">Email:</span> {selectedOrder.email}</p>
                  <p className="text-white"><span className="text-white/40">Telefone:</span> {selectedOrder.telefone}</p>
                </div>
                <p className="flex items-start gap-2 text-sm text-white">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-500" />
                  <span>{selectedOrder.endereco}</span>
                </p>
              </div>

              {/* Items */}
              <div>
                <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-3">Itens do Pedido</p>
                <div className="space-y-2 p-4 rounded-xl bg-white/5">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm py-2 border-b border-white/5 last:border-0">
                      <span className="text-white">{item.name} x{item.quantity}</span>
                      <span className="text-white/60">R$ {(item.price * item.quantity / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-white/10 pt-4 flex justify-between text-lg font-bold">
                <span className="text-white">Total:</span>
                <span className="text-gradient-primary">R$ {(selectedOrder.total / 100).toFixed(2)}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                {selectedOrder.status !== "cancelled" && (
                  <Button
                    onClick={async () => {
                      if (confirm("Tem certeza que deseja cancelar este pedido?")) {
                        setIsCancelling(true);
                        try {
                          await cancelOrderMutation.mutateAsync({ orderId: selectedOrder.id });
                          trpc.useUtils().orders.list.invalidate();
                          setSelectedOrder(null);
                        } catch (err) {
                          alert("Erro ao cancelar pedido");
                        } finally {
                          setIsCancelling(false);
                        }
                      }
                    }}
                    disabled={isCancelling}
                    className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/20 disabled:opacity-50"
                  >
                    {isCancelling ? "Cancelando..." : "Cancelar Pedido"}
                  </Button>
                )}
                <Button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 bg-white/10 hover:bg-white/20 text-white"
                >
                  Fechar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
