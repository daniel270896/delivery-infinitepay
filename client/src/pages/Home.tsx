import { useState, useEffect } from 'react';
import { ShoppingCart, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

// Configuração do site
const SITE_CONFIG = {
  name: 'Era do Xis',
  tagline: 'Smash Burger na Chapa',
  description: 'Combos caprichados feitos na hora. Ingredientes frescos, sabor incomparável.',
  delivery: 'Delivery em 30 minutos!',
  location: 'CAVALHADA - PORTO ALEGRE, RS',
  whatsapp: '51999999999',
  colors: {
    primary: '#D32F2F',
    primaryLight: '#FF6659',
    accent: '#FFC107',
    secondary: '#5D4037',
    darkBg: '#212121',
    cardBg: '#2d2d2d',
    textLight: '#ffffff',
    textMuted: '#b3b3b3',
  },
};

// Produtos por categoria
const PRODUCTS = {
  'Smash Burgers': [
    { id: 1, name: 'Smash Burger Clássico', price: 28.90, description: 'Pão, carne, queijo, alface, tomate' },
    { id: 2, name: 'Smash Bacon', price: 32.90, description: 'Pão, carne, bacon, queijo, alface' },
    { id: 3, name: 'Smash Duplo', price: 38.90, description: 'Pão, 2 carnes, queijo, alface, tomate' },
  ],
  'Combos': [
    { id: 4, name: 'Combo Família', price: 89.90, description: '4 smash burgers + batatas + refrigerante' },
    { id: 5, name: 'Combo Duplo', price: 59.90, description: '2 smash burgers + batatas + refrigerante' },
  ],
  'Bebidas': [
    { id: 6, name: 'Refrigerante 2L', price: 12.90, description: 'Coca, Guaraná ou Fanta' },
    { id: 7, name: 'Milkshake', price: 15.90, description: 'Chocolate, Morango ou Baunilha' },
  ],
  'Sobremesas': [
    { id: 8, name: 'Batatas Fritas', price: 18.90, description: 'Porção grande com sal' },
    { id: 9, name: 'Onion Rings', price: 22.90, description: 'Cebola empanada crocante' },
  ],
};

const FEATURES = [
  { icon: '⚡', title: 'Rápido', description: 'Entrega em 30 minutos' },
  { icon: '🥬', title: 'Fresco', description: 'Ingredientes frescos diariamente' },
  { icon: '🚗', title: 'Drive-thru', description: 'Retire sem sair do carro' },
  { icon: '📶', title: 'Wi-Fi Grátis', description: 'Conecte-se enquanto espera' },
];

const TESTIMONIALS = [
  { quote: 'Melhor smash burger que já comi! Recomendo muito.', author: 'João Silva' },
  { quote: 'Entrega rápida e comida deliciosa. Voltarei com certeza!', author: 'Maria Santos' },
  { quote: 'Qualidade e sabor incomparável. Parabéns ao Era do Xis!', author: 'Pedro Costa' },
];

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Smash Burgers');

  // Salvar carrinho no localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Adicionar item ao carrinho
  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  // Remover item do carrinho
  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // Atualizar quantidade
  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  // Aplicar cupom
  const applyCoupon = () => {
    if (coupon.toLowerCase() === 'desconto10') {
      setDiscount(0.1);
      toast.success('Cupom aplicado! 10% de desconto');
    } else {
      toast.error('Cupom inválido');
    }
  };

  // Calcular totais
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;

  // Ir para checkout
  const goToCheckout = () => {
    if (cart.length === 0) {
      toast.error('Carrinho vazio');
      return;
    }
    window.location.href = '/checkout';
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}>
      {/* HERO SECTION */}
      <section
        className="hero-section relative min-h-[85vh] flex items-center justify-center text-center overflow-hidden"
        style={{
          backgroundImage: 'url(https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay com gradiente */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, rgba(211,47,47,0.95) 0%, rgba(93,64,55,1) 100%)`,
          }}
        />

        {/* Conteúdo */}
        <div className="hero-content relative z-10 max-w-2xl px-4">
          <div
            className="badge inline-block mb-5 px-4 py-1.5 rounded-full text-sm font-semibold border"
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              color: SITE_CONFIG.colors.textLight,
            }}
          >
            🔥 Especialidade da Casa
          </div>

          <h1
            className="text-6xl font-black mb-3"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            {SITE_CONFIG.name}
          </h1>

          <p
            className="text-2xl font-bold mb-5"
            style={{ color: SITE_CONFIG.colors.accent }}
          >
            {SITE_CONFIG.tagline}
          </p>

          <p
            className="text-lg mb-8 max-w-xl mx-auto"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            {SITE_CONFIG.description}
          </p>

          <p
            className="text-base mb-8"
            style={{ color: SITE_CONFIG.colors.accent }}
          >
            ⏱️ {SITE_CONFIG.delivery}
          </p>

          <Button
            onClick={() => {
              const element = document.getElementById('cardapio');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-8 py-3 text-lg font-bold rounded-full uppercase"
            style={{
              backgroundColor: SITE_CONFIG.colors.primary,
              color: SITE_CONFIG.colors.textLight,
            }}
          >
            Fazer Pedido
          </Button>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}
      >
        <div className="max-w-6xl mx-auto">
          <h2
            className="text-4xl font-bold text-center mb-12"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            Por que escolher a gente?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg text-center border transition-all hover:border-red-500"
                style={{
                  backgroundColor: SITE_CONFIG.colors.cardBg,
                  borderColor: '#3d3d3d',
                }}
              >
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3
                  className="text-xl font-bold mb-2"
                  style={{ color: SITE_CONFIG.colors.textLight }}
                >
                  {feature.title}
                </h3>
                <p style={{ color: SITE_CONFIG.colors.textMuted }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARDÁPIO SECTION */}
      <section
        id="cardapio"
        className="py-20 px-4"
        style={{ backgroundColor: '#1a1a1a' }}
      >
        <div className="max-w-6xl mx-auto">
          <h2
            className="text-4xl font-bold text-center mb-4"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            Nosso Cardápio
          </h2>
          <p
            className="text-center mb-12 uppercase tracking-widest font-bold"
            style={{ color: SITE_CONFIG.colors.primary }}
          >
            Escolha sua categoria
          </p>

          {/* Abas de categorias */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid grid-cols-4 mb-8 w-full">
              {Object.keys(PRODUCTS).map((category) => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Produtos por categoria */}
            {Object.entries(PRODUCTS).map(([category, products]) => (
              <TabsContent key={category} value={category}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product: any) => (
                    <div
                      key={product.id}
                      className="rounded-2xl overflow-hidden flex flex-col transition-transform hover:-translate-y-1"
                      style={{ backgroundColor: SITE_CONFIG.colors.cardBg }}
                    >
                      {/* Imagem do produto */}
                      <div
                        className="w-full h-48 flex items-center justify-center text-5xl"
                        style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}
                      >
                        🍔
                      </div>

                      {/* Informações */}
                      <div className="p-5 flex flex-col flex-grow">
                        <h3
                          className="text-xl font-bold mb-2"
                          style={{ color: SITE_CONFIG.colors.textLight }}
                        >
                          {product.name}
                        </h3>
                        <p
                          className="text-sm mb-4 flex-grow"
                          style={{ color: SITE_CONFIG.colors.textMuted }}
                        >
                          {product.description}
                        </p>

                        {/* Preço e botão */}
                        <div className="flex justify-between items-center">
                          <span
                            className="text-2xl font-bold"
                            style={{ color: SITE_CONFIG.colors.accent }}
                          >
                            R$ {product.price.toFixed(2)}
                          </span>
                          <button
                            onClick={() => addToCart(product)}
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-colors hover:opacity-80"
                            style={{ backgroundColor: SITE_CONFIG.colors.primary }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section
        className="py-20 px-4"
        style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}
      >
        <div className="max-w-6xl mx-auto">
          <h2
            className="text-4xl font-bold text-center mb-12"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            O que nossos clientes dizem
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((testimonial, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border-l-4"
                style={{
                  backgroundColor: SITE_CONFIG.colors.cardBg,
                  borderLeftColor: SITE_CONFIG.colors.primary,
                }}
              >
                <p
                  className="italic mb-4"
                  style={{ color: SITE_CONFIG.colors.textLight }}
                >
                  "{testimonial.quote}"
                </p>
                <p
                  className="font-bold"
                  style={{ color: SITE_CONFIG.colors.accent }}
                >
                  - {testimonial.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="py-12 px-4 text-center border-t-2"
        style={{
          background: `linear-gradient(135deg, rgba(93,64,55,0.95) 0%, rgba(62,39,35,1) 100%)`,
          borderTopColor: SITE_CONFIG.colors.primary,
        }}
      >
        <h2
          className="text-2xl font-bold mb-4"
          style={{ color: SITE_CONFIG.colors.textLight }}
        >
          {SITE_CONFIG.name}
        </h2>
        <div className="flex items-center justify-center gap-2 mb-6" style={{ color: SITE_CONFIG.colors.textMuted }}>
          <MapPin size={20} />
          <span>{SITE_CONFIG.location}</span>
        </div>
        <Button
          onClick={() => window.open(`https://wa.me/${SITE_CONFIG.whatsapp}`, '_blank')}
          className="px-6 py-2 rounded-full font-bold uppercase"
          style={{
            backgroundColor: SITE_CONFIG.colors.accent,
            color: SITE_CONFIG.colors.darkBg,
          }}
        >
          <Phone size={18} className="mr-2" />
          Fale Conosco
        </Button>
      </footer>

      {/* CARRINHO FLUTUANTE */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center text-white font-bold shadow-lg transition-transform hover:scale-110 z-40"
        style={{ backgroundColor: SITE_CONFIG.colors.primary }}
      >
        <ShoppingCart size={24} />
        {cart.length > 0 && (
          <span
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
            style={{
              backgroundColor: SITE_CONFIG.colors.accent,
              color: SITE_CONFIG.colors.darkBg,
            }}
          >
            {cart.length}
          </span>
        )}
      </button>

      {/* DRAWER DO CARRINHO */}
      <Drawer open={isCartOpen} onOpenChange={setIsCartOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Seu Carrinho</DrawerTitle>
          </DrawerHeader>

          <div className="p-4 max-h-96 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500">Carrinho vazio</p>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-4">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-gray-500">R$ {item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2 py-1 bg-gray-200 rounded"
                      >
                        -
                      </button>
                      <span className="px-3">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-1 bg-gray-200 rounded"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="ml-2 px-2 py-1 bg-red-500 text-white rounded"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cupom */}
          {cart.length > 0 && (
            <div className="p-4 border-t">
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Cupom de desconto"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <Button onClick={applyCoupon}>Aplicar</Button>
              </div>

              {/* Totais */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Desconto:</span>
                    <span>-R$ {discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
              </div>

              {/* Botão de checkout */}
              <Button
                onClick={goToCheckout}
                className="w-full py-3 font-bold uppercase"
                style={{ backgroundColor: SITE_CONFIG.colors.primary, color: 'white' }}
              >
                Finalizar Pedido
              </Button>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
