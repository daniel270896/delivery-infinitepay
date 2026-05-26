import { useState, useEffect } from 'react';
import { ShoppingCart, MapPin, Phone, Lock, CreditCard, Smartphone, ChevronRight, Sparkles, Star, Clock, Flame } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAnimations } from '@/hooks/useAnimations';
import { trpc } from '@/lib/trpc';
import { Skeleton } from '@/components/ui/skeleton';

// Configuracao do site - Design Premium Dark Mode
const SITE_CONFIG = {
  name: 'Era do Xis',
  tagline: 'Smash Burger na Chapa',
  description: 'Combos caprichados feitos na hora. Ingredientes frescos, sabor incomparavel.',
  delivery: 'Delivery em 30 minutos!',
  location: 'CAVALHADA - PORTO ALEGRE, RS',
  whatsapp: '51999999999',
};

const PAYMENT_METHODS = [
  { name: 'VISA', icon: CreditCard },
  { name: 'Mastercard', icon: CreditCard },
  { name: 'PIX', icon: Smartphone },
  { name: 'ELO', icon: CreditCard },
];

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export default function Home() {
  useAnimations();

  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: dbProducts, isLoading: productsLoading } = trpc.products.list.useQuery();

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Xis Classicos');

  const productsByCategory = dbProducts?.reduce((acc: Record<string, any[]>, product) => {
    const cat = product.category ?? 'Outros';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {}) ?? {};

  const categories = Object.keys(productsByCategory);

  const [categoryInitialized, setCategoryInitialized] = useState(false);
  useEffect(() => {
    if (!categoryInitialized && categories.length > 0) {
      setSelectedCategory(categories[0]);
      setCategoryInitialized(true);
    }
  }, [categories, categoryInitialized]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  const applyCoupon = () => {
    if (coupon.toLowerCase() === 'desconto10') {
      setDiscount(0.1);
      toast.success('Cupom aplicado! 10% de desconto');
    } else {
      toast.error('Cupom invalido');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;

  const goToCheckout = () => {
    if (cart.length === 0) {
      toast.error('Carrinho vazio');
      return;
    }
    window.location.href = '/checkout';
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* HERO SECTION - Premium Dark Design */}
      <section className="hero-section relative min-h-screen flex items-center justify-center text-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg)',
          }}
        />
        {/* Premium Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-[#0A0A0A]" />
        
        {/* Subtle Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Hero Content */}
        <div className="hero-content relative z-10 max-w-3xl px-6">
          {/* Premium Badge */}
          <div className="inline-flex items-center gap-2 mb-8 px-5 py-2.5 rounded-full bg-gradient-to-r from-red-600/20 to-amber-500/20 border border-red-500/30 backdrop-blur-sm">
            <Flame className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium text-white/90">Especialidade da Casa</span>
          </div>

          {/* Tagline */}
          <p className="text-lg md:text-xl mb-4 font-light tracking-wide text-white/70">
            Burger artesanal & rapido
          </p>

          {/* Main Title with Gradient */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tight">
            <span className="text-white">{SITE_CONFIG.name.split(' ')[0]}</span>{' '}
            <span className="text-gradient-primary">{SITE_CONFIG.name.split(' ').slice(1).join(' ')}</span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl mb-8 max-w-xl mx-auto leading-relaxed text-white/60">
            {SITE_CONFIG.description}
          </p>

          {/* Delivery Badge */}
          <div className="inline-flex items-center gap-2 mb-10 text-amber-400 font-semibold">
            <Clock className="w-5 h-5" />
            <span>{SITE_CONFIG.delivery}</span>
          </div>

          {/* CTA Button */}
          <div>
            <Button
              onClick={() => {
                const element = document.getElementById('cardapio');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-10 py-6 text-lg font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:scale-105 active:scale-95 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-600/30 border-0"
            >
              <span>Ver Cardapio</span>
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-white/50 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* PAGAMENTO SEGURO - Glass Card Design */}
      <section className="py-20 px-4 bg-[#0A0A0A]">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card rounded-3xl p-8 md:p-12">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="p-3 rounded-xl bg-gradient-to-br from-red-600/20 to-red-600/5 border border-red-500/20">
                <Lock className="w-6 h-6 text-red-500" />
              </div>
              <h2 className="text-xl md:text-2xl font-bold uppercase tracking-widest text-white">
                Pagamento Seguro
              </h2>
            </div>

            <div className="flex items-center justify-center gap-6 md:gap-10 flex-wrap">
              {PAYMENT_METHODS.map((method) => (
                <div 
                  key={method.name} 
                  className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <method.icon className="w-8 h-8 text-white/70" />
                  <span className="text-xs text-white/50 font-medium">{method.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATALOGO SECTION - Premium Grid */}
      <section id="cardapio" className="py-24 px-4 bg-gradient-to-b from-[#0A0A0A] to-[#0F0F0F]">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-red-600/10 border border-red-500/20">
              <Sparkles className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium text-red-400">Nosso Menu</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-white">
              Catalogo
            </h2>
            <p className="text-white/50 max-w-md mx-auto">
              Escolha entre nossos deliciosos lanches preparados com ingredientes frescos
            </p>
          </div>

          {/* Products */}
          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <Skeleton key={i} className="h-80 rounded-2xl bg-white/5" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="text-center py-12 text-white/50">Nenhum produto disponivel no momento.</p>
          ) : (
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
              <TabsList className="mb-12 w-full flex flex-wrap gap-2 h-auto bg-transparent p-0 justify-center">
                {categories.map((category, index) => (
                  <TabsTrigger 
                    key={`category-${index}`} 
                    value={category} 
                    className="px-6 py-3 rounded-full text-sm font-medium transition-all data-[state=active]:bg-red-600 data-[state=active]:text-white data-[state=inactive]:bg-white/5 data-[state=inactive]:text-white/60 data-[state=inactive]:hover:bg-white/10 border-0"
                  >
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>

              {categories.map((category) => (
                <TabsContent key={category} value={category}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {productsByCategory[category]?.map((product: any) => (
                      <div
                        key={product.id}
                        data-product-card
                        className="group glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col transition-all duration-300"
                      >
                        {/* Product Image */}
                        <div className="relative w-full h-48 md:h-56 bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] overflow-hidden">
                          {product.imageUrl ? (
                            <img 
                              src={product.imageUrl} 
                              alt={product.name} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-6xl">🍔</span>
                            </div>
                          )}
                          {/* Overlay gradient */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        </div>

                        {/* Product Info */}
                        <div className="p-5 md:p-6 flex flex-col flex-grow">
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <h3 className="text-lg font-bold text-white line-clamp-2">
                              {product.name}
                            </h3>
                            <div className="flex items-center gap-1 text-amber-400">
                              <Star className="w-4 h-4 fill-current" />
                              <span className="text-sm font-medium">4.8</span>
                            </div>
                          </div>
                          
                          <p className="text-sm text-white/50 mb-4 flex-grow line-clamp-2">
                            {product.description}
                          </p>

                          {/* Price and Add Button */}
                          <div className="flex justify-between items-center pt-4 border-t border-white/10">
                            <div>
                              <span className="text-xs text-white/40 block">A partir de</span>
                              <span className="text-2xl font-black text-gradient-primary">
                                R$ {(product.price / 100).toFixed(2).replace('.', ',')}
                              </span>
                            </div>
                            <button
                              onClick={() => addToCart(product)}
                              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold transition-all duration-300 hover:scale-110 active:scale-95 bg-gradient-to-r from-red-600 to-red-700 shadow-lg shadow-red-600/30"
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
          )}
        </div>
      </section>

      {/* FOOTER - Premium Dark */}
      <footer className="py-16 px-4 bg-[#0A0A0A] border-t border-white/5">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-black mb-2 text-white">
            {SITE_CONFIG.name}
          </h2>
          <p className="text-sm text-white/30 mb-6">{SITE_CONFIG.tagline}</p>
          
          <div className="flex items-center justify-center gap-2 mb-8 text-white/50">
            <MapPin className="w-5 h-5 text-red-500" />
            <span>{SITE_CONFIG.location}</span>
          </div>
          
          <Button
            onClick={() => window.open(`https://wa.me/${SITE_CONFIG.whatsapp}`, '_blank')}
            className="px-8 py-3 rounded-full font-bold uppercase tracking-wide bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black transition-all duration-300 hover:scale-105"
          >
            <Phone className="w-5 h-5 mr-2" />
            Fale Conosco
          </Button>

          <div className="mt-12 pt-8 border-t border-white/5">
            <p className="text-xs text-white/30">
              {new Date().getFullYear()} {SITE_CONFIG.name}. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* CARRINHO FLUTUANTE - Premium Design */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-16 h-16 rounded-full flex items-center justify-center text-white font-bold shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 z-40 bg-gradient-to-r from-red-600 to-red-700 glow-primary"
      >
        <ShoppingCart className="w-6 h-6" />
        {cart.length > 0 && (
          <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-amber-500 text-black animate-pulse">
            {cart.length}
          </span>
        )}
      </button>

      {/* DRAWER DO CARRINHO - Premium Dark */}
      <Drawer open={isCartOpen} onOpenChange={setIsCartOpen}>
        <DrawerContent className="bg-[#141414] border-t border-white/10">
          <DrawerHeader className="border-b border-white/5">
            <DrawerTitle className="text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-red-500" />
              Seu Carrinho
            </DrawerTitle>
          </DrawerHeader>

          <div className="p-4 sm:p-6 max-h-[50vh] sm:max-h-96 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-white/20" />
                <p className="text-white/50">Seu carrinho esta vazio</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between items-center p-4 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <h4 className="font-bold text-white">{item.name}</h4>
                      <p className="text-sm text-white/50">R$ {(item.price / 100).toFixed(2).replace('.', ',')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-white font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="w-8 h-8 rounded-lg bg-red-600/20 text-red-500 hover:bg-red-600/30 transition-colors flex items-center justify-center ml-2"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cupom e Resumo */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-white/5 space-y-4 bg-[#0F0F0F]">
              <div className="flex gap-2">
                <Input
                  placeholder="Codigo do cupom"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                />
                <Button onClick={applyCoupon} variant="outline" className="border-white/10 text-white hover:bg-white/10">
                  Aplicar
                </Button>
              </div>

              {/* Resumo */}
              <div className="space-y-2 text-white/70">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {(subtotal / 100).toFixed(2).replace('.', ',')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Desconto:</span>
                    <span>-R$ {(discountAmount / 100).toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-xl border-t border-white/10 pt-3 text-white">
                  <span>Total:</span>
                  <span className="text-gradient-primary">R$ {(total / 100).toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              {/* Botao de checkout */}
              <Button
                onClick={goToCheckout}
                className="w-full py-6 text-lg font-bold rounded-xl uppercase bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-600/30 transition-all duration-300 hover:scale-[1.02]"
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
