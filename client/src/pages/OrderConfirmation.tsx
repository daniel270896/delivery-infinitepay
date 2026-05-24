import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { CheckCircle, Home, ShoppingCart, Clock, MapPin, AlertCircle, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { ProductRatings } from "@/components/ProductRatings";
import { ProductRatingsList } from "@/components/ProductRatingsList";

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
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const createRatingMutation = trpc.ratings.create.useMutation();
  const getRatingsQuery = trpc.ratings.getByOrderId.useQuery(
    { orderId: order?.id || 0 },
    { enabled: !!order?.id }
  );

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
            if (data.result && data.result.data) {
              setOrder(data.result.data);
            } else {
              setError("Pedido não encontrado");
            }
          } else {
            setError("Erro ao carregar pedido");
          }
        } catch (err) {
          console.error("Erro ao buscar pedido:", err);
          setError("Erro ao carregar pedido");
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadOrder();
  }, []);

  const handleSubmitRating = async () => {
    if (!order || rating === 0) {
      toast.error("Por favor, selecione uma avaliação");
      return;
    }

    setIsSubmittingRating(true);
    try {
      await createRatingMutation.mutateAsync({
        orderId: order.id,
        rating,
        comment: comment || undefined,
      });
      toast.success("Avaliação enviada com sucesso!");
      setRating(0);
      setComment("");
      // Refetch ratings
      getRatingsQuery.refetch();
    } catch (err: any) {
      toast.error(err.message || "Erro ao enviar avaliação");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const existingRating = getRatingsQuery.data?.[0];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-900 text-white p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="bg-red-600/20 border border-red-600/50 rounded-lg p-6">
            <div className="flex gap-3">
              <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <div>
                <h2 className="font-bold mb-2">Erro ao carregar pedido</h2>
                <p className="text-sm">{error || "Pedido não encontrado"}</p>
              </div>
            </div>
          </Card>
          <Button
            onClick={() => navigate("/")}
            className="w-full mt-6 bg-red-600 hover:bg-red-700"
          >
            Voltar ao Início
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-2xl mx-auto">
        {/* Success Message */}
        <Card className="bg-green-600/20 border border-green-600/50 rounded-lg p-6 mb-6">
          <div className="flex gap-3">
            <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
            <div>
              <h2 className="font-bold mb-2">Pedido Confirmado!</h2>
              <p className="text-sm">
                Seu pedido foi recebido com sucesso. NSU: <strong>{order.orderNSU}</strong>
              </p>
            </div>
          </div>
        </Card>

        {/* Order Items */}
        {order.items && order.items.length > 0 && (
          <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
            <h3 className="font-semibold mb-4">Itens do Pedido</h3>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center pb-3 border-b border-slate-600 last:border-b-0"
                >
                  <div>
                    <p className="font-medium">Produto #{item.productId}</p>
                    <p className="text-slate-400 text-sm">
                      Quantidade: {item.quantity}
                    </p>
                  </div>
                  <p className="text-red-500 font-semibold">
                    R$ {(item.subtotal / 100).toFixed(2).replace('.', ',')}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-600">
              <span className="font-bold">Total:</span>
              <span className="text-2xl font-bold text-red-500">
                R$ {(order.total / 100).toFixed(2).replace('.', ',')}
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

        {/* Product Ratings Section */}
        {order.items && order.items.length > 0 && (
          <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Avalie os Produtos
            </h3>
            <div className="space-y-6">
              {order.items.map((item) => (
                <ProductRatings
                  key={item.id}
                  productId={item.productId}
                  orderId={order.id}
                  productName={`Produto #${item.productId}`}
                />
              ))}
            </div>
          </Card>
        )}

        {/* Order Rating Section */}
        {existingRating ? (
          <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Sua Avaliação
            </h3>
            <div className="space-y-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star, idx) => (
                  <Star
                    key={`rating-display-${idx}`}
                    className={`w-6 h-6 ${
                      star <= existingRating.rating
                        ? "fill-yellow-500 text-yellow-500"
                        : "text-slate-600"
                    }`}
                  />
                ))}
              </div>
              {existingRating.comment && (
                <div className="bg-slate-800 rounded px-3 py-2 text-sm">
                  <p className="text-slate-300">{existingRating.comment}</p>
                </div>
              )}
              <p className="text-xs text-slate-500">
                Avaliação enviada em {new Date(existingRating.createdAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </Card>
        ) : (
          <Card className="bg-slate-700/50 border-slate-600 p-6 mb-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              Avalie seu pedido
            </h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star, idx) => (
                  <button
                    key={`rating-input-${idx}`}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? "fill-yellow-500 text-yellow-500"
                          : "text-slate-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Deixe um comentário (opcional)"
                className="w-full bg-slate-800 border border-slate-600 rounded px-3 py-2 text-white placeholder-slate-500 text-sm"
                rows={3}
              />
              <Button
                onClick={handleSubmitRating}
                disabled={isSubmittingRating || rating === 0}
                className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:opacity-50"
              >
                {isSubmittingRating ? "Enviando..." : "Enviar Avaliação"}
              </Button>
            </div>
          </Card>
        )}

        {/* Message */}
        <Card className="bg-green-600/20 border border-green-600/50 rounded-lg p-4 mb-6">
          <p className="text-sm text-green-200">
            ✓ Um email de confirmação foi enviado para <strong>{order.customerEmail}</strong>. 
            Você receberá atualizações sobre o status do seu pedido.
          </p>
        </Card>

        {/* WhatsApp Confirmation */}
        <Card className="bg-blue-600/20 border border-blue-600/50 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-200 mb-3">
            Receba atualizações do seu pedido via WhatsApp
          </p>
          <button
            onClick={() => {
              const message = `Olá! Gostaria de receber atualizações do pedido #${order.orderNSU}. Meu nome é ${order.customerName}.`;
              window.open(`https://wa.me/5551984000000?text=${encodeURIComponent(message)}`, '_blank');
            }}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            Confirmar via WhatsApp
          </button>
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
            onClick={() => navigate("/")}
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
