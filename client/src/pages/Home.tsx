import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingCart, MapPin, Phone, Clock, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: products = [] } = trpc.products.list.useQuery();

  const handleOrderNow = () => {
    navigate("/catalog");
  };

  const handleTrackOrder = () => {
    navigate("/order-tracking");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-700">
        <div className="container flex items-center justify-between h-16">
          <div className="text-2xl font-bold text-red-500">Delivery Infinitepay</div>
          <Button
            variant="outline"
            onClick={handleOrderNow}
            className="gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Fazer Pedido
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 to-orange-600/20" />
        <div className="container relative z-10 max-w-4xl mx-auto">
          <div className="text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Comida Fresca
              <br />
              <span className="text-red-500">Entregue Rápido</span>
            </h1>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Aproveite nosso cardápio delicioso com pagamento seguro via InfinitePay. Pedidos preparados na hora e entregues quentinhos.
            </p>
            <Button
              size="lg"
              onClick={handleOrderNow}
              className="bg-red-600 hover:bg-red-700 text-white gap-2"
            >
              <ShoppingCart className="w-5 h-5" />
              Ver Cardápio
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-slate-800/50">
        <div className="container max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="bg-slate-700/50 border-slate-600 p-6 text-center">
              <Clock className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Entrega Rápida</h3>
              <p className="text-slate-300">
                Seus pedidos saem do forno direto para sua casa
              </p>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-slate-700/50 border-slate-600 p-6 text-center">
              <ShoppingCart className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Cardápio Variado</h3>
              <p className="text-slate-300">
                Diversos pratos para todos os gostos
              </p>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-slate-700/50 border-slate-600 p-6 text-center">
              <Phone className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Pagamento Seguro</h3>
              <p className="text-slate-300">
                Powered by InfinitePay - Múltiplas formas de pagamento
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Popular Items Preview */}
      <section className="py-16 px-4">
        <div className="container max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Destaques do Cardápio</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {products.slice(0, 4).map((product) => (
              <Card
                key={product.id}
                className="bg-slate-700/50 border-slate-600 overflow-hidden hover:border-red-500 transition-colors cursor-pointer"
                onClick={handleOrderNow}
              >
                <div className="aspect-video bg-slate-600 flex items-center justify-center">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-slate-400">Sem imagem</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-red-500">
                      R$ {(product.price / 100).toFixed(2)}
                    </span>
                    <Button size="sm" variant="outline">
                      Adicionar
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button
              size="lg"
              onClick={handleOrderNow}
              className="bg-red-600 hover:bg-red-700"
            >
              Ver Cardápio Completo
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 px-4 bg-slate-800/50">
        <div className="container max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">Precisa de Ajuda?</h2>
          <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-red-500" />
              <span>Porto Alegre, RS</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-red-500" />
              <span>(51) 99999-9999</span>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={handleTrackOrder}
            className="mt-4 gap-2"
          >
            <Search className="w-4 h-4" />
            Rastrear Pedido
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-700 text-center text-slate-400">
        <p>© 2026 Delivery Infinitepay. Todos os direitos reservados.</p>
        <p className="text-sm mt-2">Powered by InfinitePay</p>
      </footer>
    </div>
  );
}
