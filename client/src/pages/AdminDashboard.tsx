import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { ChevronLeft, Eye, Trash2, Clock, CheckCircle, Truck, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

type OrderStatus = "pending" | "paid" | "preparing" | "delivery" | "delivered" | "cancelled";

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string; icon: React.ReactNode }> = {
  pending: { bg: "bg-yellow-900", text: "text-yellow-300", icon: <Clock className="w-4 h-4" /> },
  paid: { bg: "bg-blue-900", text: "text-blue-300", icon: <CheckCircle className="w-4 h-4" /> },
  preparing: { bg: "bg-purple-900", text: "text-purple-300", icon: <Clock className="w-4 h-4" /> },
  delivery: { bg: "bg-orange-900", text: "text-orange-300", icon: <Truck className="w-4 h-4" /> },
  delivered: { bg: "bg-green-900", text: "text-green-300", icon: <CheckCircle className="w-4 h-4" /> },
  cancelled: { bg: "bg-red-900", text: "text-red-300", icon: <Trash2 className="w-4 h-4" /> },
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendente",
  paid: "Pago",
  preparing: "Em Preparo",
  delivery: "Saiu para Entrega",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");
  const [isCancelling, setIsCancelling] = useState(false);

  // Fetch orders
  const { data: orders = [] } = trpc.orders.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  // Cancel order mutation
  const cancelOrderMutation = trpc.orders.cancel.useMutation();

  // Filter orders
  const filteredOrders = filterStatus === "all" 
    ? orders 
    : orders.filter((o: any) => o.status === filterStatus);

  // Redirect if not admin
  useEffect(() => {
    if (!loading && (!isAuthenticated || user?.role !== "admin")) {
      navigate("/");
    }
  }, [isAuthenticated, user?.role, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold">Dashboard Admin</h1>
              <p className="text-gray-400">Gerenciar pedidos</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Bem-vindo,</p>
            <p className="font-semibold">{user?.name}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gray-900 border-gray-800 p-6">
            <p className="text-gray-400 text-sm mb-2">Total de Pedidos</p>
            <p className="text-3xl font-bold">{orders.length}</p>
          </Card>
          <Card className="bg-gray-900 border-gray-800 p-6">
            <p className="text-gray-400 text-sm mb-2">Pendentes</p>
            <p className="text-3xl font-bold text-yellow-400">
              {orders.filter((o: any) => o.status === "pending").length}
            </p>
          </Card>
          <Card className="bg-gray-900 border-gray-800 p-6">
            <p className="text-gray-400 text-sm mb-2">Em Preparo</p>
            <p className="text-3xl font-bold text-purple-400">
              {orders.filter((o: any) => o.status === "preparing").length}
            </p>
          </Card>
          <Card className="bg-gray-900 border-gray-800 p-6">
            <p className="text-gray-400 text-sm mb-2">Entregues</p>
            <p className="text-3xl font-bold text-green-400">
              {orders.filter((o: any) => o.status === "delivered").length}
            </p>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-8 flex gap-2 flex-wrap">
          <Button
            onClick={() => setFilterStatus("all")}
            variant={filterStatus === "all" ? "default" : "outline"}
            className={filterStatus === "all" ? "bg-red-600 hover:bg-red-700" : ""}
          >
            Todos ({orders.length})
          </Button>
          {Object.entries(STATUS_LABELS).map(([status, label]) => (
            <Button
              key={status}
              onClick={() => setFilterStatus(status as OrderStatus)}
              variant={filterStatus === status ? "default" : "outline"}
              className={filterStatus === status ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {label} ({orders.filter((o: any) => o.status === status).length})
            </Button>
          ))}
        </div>

        {/* Orders Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p>Nenhum pedido encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">NSU</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Cliente</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Telefone</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Total</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Data</th>
                    <th className="px-6 py-3 text-center text-sm font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order: any) => {
                    const status = order.status as OrderStatus;
                    const statusColor = STATUS_COLORS[status];
                    return (
                      <tr key={order.id} className="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                        <td className="px-6 py-4 text-sm font-mono">{order.orderNSU}</td>
                        <td className="px-6 py-4 text-sm">{order.cliente}</td>
                        <td className="px-6 py-4 text-sm">{order.telefone}</td>
                        <td className="px-6 py-4 text-sm font-semibold">
                          R$ {(order.total / 100).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${statusColor.bg} ${statusColor.text}`}>
                            {statusColor.icon}
                            {STATUS_LABELS[status]}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 hover:bg-gray-700 rounded-lg transition-colors inline-flex items-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            Ver
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <Card className="bg-gray-900 border-gray-800 max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Detalhes do Pedido</h2>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm">NSU</p>
                  <p className="font-mono font-semibold">{selectedOrder.orderNSU}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Status</p>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${STATUS_COLORS[selectedOrder.status as OrderStatus].bg} ${STATUS_COLORS[selectedOrder.status as OrderStatus].text}`}>
                    {STATUS_COLORS[selectedOrder.status as OrderStatus].icon}
                    {STATUS_LABELS[selectedOrder.status as OrderStatus]}
                  </div>
                </div>
              </div>

              {/* Client Info */}
              <div className="bg-gray-800 p-4 rounded-lg space-y-2">
                <p className="text-gray-400 text-sm">Informações do Cliente</p>
                <p><span className="text-gray-400">Nome:</span> {selectedOrder.cliente}</p>
                <p><span className="text-gray-400">Email:</span> {selectedOrder.email}</p>
                <p><span className="text-gray-400">Telefone:</span> {selectedOrder.telefone}</p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                  <span>{selectedOrder.endereco}</span>
                </p>
              </div>

              {/* Items */}
              <div>
                <p className="text-gray-400 text-sm mb-3">Itens do Pedido</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span>{item.name} x{item.quantity}</span>
                      <span>R$ {(item.price * item.quantity / 100).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-gray-700 pt-4 flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-red-500">R$ {(selectedOrder.total / 100).toFixed(2)}</span>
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
                          // Refetch orders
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
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50"
                  >
                    {isCancelling ? "Cancelando..." : "Cancelar Pedido"}
                  </Button>
                )}
                <Button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600"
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
