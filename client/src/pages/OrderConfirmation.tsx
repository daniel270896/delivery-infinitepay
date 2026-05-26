import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { CheckCircle, Home, ShoppingCart, Clock, MapPin, AlertCircle, Star, Sparkles } from "lucide-react";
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
          setError("Numero do pedido nao encontrado na URL");
          setIsLoading(false);
          return;
        }

        try {
          const result = await fetch(`/api/trpc/orders.getByNSU?input=${encodeURIComponent(JSON.stringify(orderNSU))}`);
          if (result.ok) {
            const data = await result.json();
            if (data.result && data.result.data) {
              setOrder(data.result.data);
            } else {
              setError("Pedido nao encontrado");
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
      toast.error("Por favor, selecione uma avaliacao");
      return;
    }

    setIsSubmittingRating(true);
    try {
      await createRatingMutation.mutateAsync({
        orderId: order.id,
        rating,
        comment: comment || undefined,
      });
      toast.success("Avaliacao enviada com sucesso!");
      setRating(0);
      setComment("");
      getRatingsQuery.refetch();
    } catch (err: any) {
      toast.error(err.message || "Erro ao enviar avaliacao");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const existingRating = getRatingsQuery.data?.[0];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">Carregando pedido...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white p-6">
        <div className="max-w-2xl mx-auto">
          <Card className="glass-card border-red-500/20 rounded-2xl p-6">
            <div className="flex gap-3">
              <div className="p-3 rounded-xl bg-red-500/10">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h2 className="font-bold mb-2 text-white">Erro ao carregar pedido</h2>
                <p className="text-sm text-white/60">{error || "Pedido nao encontrado"}</p>
              </div>
            </div>
          </Card>
          <Button
            onClick={() => navigate("/")}
            className="w-full mt-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-xl"
          >
            Voltar ao Inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white p-6">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-2xl mx-auto">
        {/* Success Message */}
        <Card className="glass-card border-green-500/20 rounded-2xl p-6 mb-6">
          <div className="flex gap-4">
            <div className="p-3 rounded-xl bg-green-500/10">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <div>
              <h2 className="font-bold mb-2 text-xl text-white">Pedido Confirmado!</h2>
              <p className="text-white/60">
                Seu pedido foi recebido com sucesso. NSU: <strong className="text-green-400">{order.orderNSU}</strong>
              </p>
            </div>
          </div>
        </Card>

        {/* Order Items */}
        {order.items && order.items.length > 0 && (
          <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
            <h3 className="font-semibold mb-4 text-white">Itens do Pedido</h3>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center pb-3 border-b border-white/5 last:border-b-0"
                >
                  <div>
                    <p className="font-medium text-white">Produto #{item.productId}</p>
                    <p className="text-white/40 text-sm">
                      Quantidade: {item.quantity}
                    </p>
                  </div>
                  <p className="text-red-400 font-semibold">
                    R$ {(item.subtotal / 100).toFixed(2).replace('.', ',')}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
              <span className="font-bold text-white">Total:</span>
              <span className="text-2xl font-bold text-gradient-primary">
                R$ {(order.total / 100).toFixed(2).replace('.', ',')}
              </span>
            </div>
          </Card>
        )}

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
          </div>
        </Card>

        {/* Product Ratings Section */}
        {order.items && order.items.length > 0 && (
          <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-white">
              <Star className="w-5 h-5 text-amber-500" />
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
          <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-white">
              <Star className="w-5 h-5 text-amber-500" />
              Sua Avaliacao
            </h3>
            <div className="space-y-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star, idx) => (
                  <Star
                    key={`rating-display-${idx}`}
                    className={`w-6 h-6 ${
                      star <= existingRating.rating
                        ? "fill-amber-500 text-amber-500"
                        : "text-white/20"
                    }`}
                  />
                ))}
              </div>
              {existingRating.comment && (
                <div className="bg-white/5 rounded-xl px-4 py-3 text-sm">
                  <p className="text-white/70">{existingRating.comment}</p>
                </div>
              )}
              <p className="text-xs text-white/30">
                Avaliacao enviada em {new Date(existingRating.createdAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </Card>
        ) : (
          <Card className="glass-card border-white/5 p-6 mb-6 rounded-2xl">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-white">
              <Star className="w-5 h-5 text-amber-500" />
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
                          ? "fill-amber-500 text-amber-500"
                          : "text-white/20"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Deixe um comentario (opcional)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:border-red-500/50 focus:outline-none"
                rows={3}
              />
              <Button
                onClick={handleSubmitRating}
                disabled={isSubmittingRating || rating === 0}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold disabled:opacity-50 rounded-xl"
              >
                {isSubmittingRating ? "Enviando..." : "Enviar Avaliacao"}
              </Button>
            </div>
          </Card>
        )}

        {/* Message */}
        <Card className="glass-card border-green-500/20 rounded-2xl p-4 mb-6">
          <p className="text-sm text-green-400">
            Um email de confirmacao foi enviado para <strong>{order.customerEmail}</strong>. 
            Voce recebera atualizacoes sobre o status do seu pedido.
          </p>
        </Card>

        {/* WhatsApp Confirmation */}
        <Card className="glass-card border-green-500/20 rounded-2xl p-4 mb-6">
          <p className="text-sm text-white/60 mb-3">
            Receba atualizacoes do seu pedido via WhatsApp
          </p>
          <button
            onClick={() => {
              const message = `Ola! Gostaria de receber atualizacoes do pedido #${order.orderNSU}. Meu nome e ${order.customerName}.`;
              window.open(`https://wa.me/5551984000000?text=${encodeURIComponent(message)}`, '_blank');
            }}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-all"
          >
            Confirmar via WhatsApp
          </button>
        </Card>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={() => navigate("/")}
            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 gap-2 rounded-xl py-6"
          >
            <Home className="w-4 h-4" />
            Voltar ao Inicio
          </Button>
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            className="w-full gap-2 border-white/10 text-white hover:bg-white/10 rounded-xl py-6"
          >
            <ShoppingCart className="w-4 h-4" />
            Fazer Novo Pedido
          </Button>
        </div>
      </div>
    </div>
  );
}
