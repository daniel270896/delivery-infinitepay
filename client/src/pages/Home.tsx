import { useState, useEffect } from 'react';
import { ShoppingCart, MapPin, Phone, Lock, Truck, Wallet, Settings } from 'lucide-react';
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
  'Xis Clássicos': [
    { id: 30001, name: 'Xis Clássico', price: 28.90, description: 'Hamburguém de carne, pão de água (cervejinha), maionese, milho, ervilha, alface, tomate, queijo mozzarela e ovo' },
    { id: 30002, name: 'Xis Especial', price: 32.90, description: 'Dois hambúrgueres 150g cada, corações na chapa, pão de água (cervejinha), maionese, milho, ervilha, alface, tomate, queijo mozzarela e ovo' },
    { id: 30003, name: 'Strogonoff de Filé', price: 35.90, description: 'Tiras de filé ou frango em cubos, pão de água (cervejinha), maionese, milho, ervilha, alface, tomate, queijo mozzarela e ovo' },
  ],
  'Hambúrguer': [
    { id: 30004, name: 'Pão Brioche', price: 24.90, description: 'Hambúrguer artesanal, queijo mozzarela da casa, ketchup, maionese e molho barbecue' },
    { id: 30005, name: 'Pão Brioche Clássico', price: 28.90, description: 'Pão Brioche, hambúrguer artesanal, bacon 60g, cheddar cremoso, maionese da casa, ketchup e molho barbecue' },
  ],
  'Dogs': [
    { id: 30006, name: 'Pão d\'água 27cm', price: 18.90, description: 'Duas salsichas, maionese batata palha, alface, tomate, queijo mozzarela' },
    { id: 30007, name: 'Pão d\'água 27cm Especial', price: 22.90, description: 'Duas salsichas, maionese batata palha, alface, tomate, queijo mozzarela' },
  ],
  'Baurus': [
    { id: 30008, name: 'Pão d\'água (cervejinha)', price: 25.90, description: 'Bife de filé ou frango em cubos, pão de água (cervejinha), maionese, milho, ervilha, alface, tomate, queijo mozzarela' },
    { id: 30009, name: 'Batatas Rústicas Premium', price: 18.90, description: 'Porção grande com sal' },
  ],
};

const PAYMENT_METHODS = [
  { name: 'VISA', icon: '💳' },
  { name: 'Mastercard', icon: '💳' },
  { name: 'ELO', icon: '💳' },
  { name: 'American Express', icon: '💳' },
];

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export default function Home() {
  // Inicializar animações GSAP
  useAnimations();

  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Carregar produtos do banco de dados
  const { data: dbProducts, isLoading: productsLoading } = trpc.products.list.useQuery();

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Xis Clássicos');

  // Agrupar produtos do banco por categoria
  const productsByCategory = dbProducts?.reduce((acc: Record<string, any[]>, product) => {
    const cat = product.category ?? 'Outros';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {}) ?? {};

  const categories = Object.keys(productsByCategory);

  // Atualizar categoria selecionada quando produtos carregam
  const [categoryInitialized, setCategoryInitialized] = useState(false);
  useEffect(() => {
    if (!categoryInitialized && categories.length > 0) {
      setSelectedCategory(categories[0]);
      setCategoryInitialized(true);
    }
  }, [categories, categoryInitialized]);

  // Salvar carrinho no localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Adicionar item ao carrinho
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

  // Remover item do carrinho
  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Atualizar quantidade
  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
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
      {/* BOTÃO DE GERENCIAMENTO - Visível apenas para admins */}
      {user?.role === 'admin' && (
        <div className="fixed top-4 left-4 z-50 flex flex-col gap-2">
          <button
            onClick={() => navigate('/admin/products')}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: 'rgba(211,47,47,0.92)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
            title="Gerenciar Cardápio"
          >
            <Settings size={16} className="animate-spin" style={{ animationDuration: '4s' }} />
            Gerenciamento
          </button>
          <button
            onClick={() => navigate('/admin')}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: 'rgba(30,30,30,0.92)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
            title="Painel de Pedidos"
          >
            📋 Pedidos
          </button>
        </div>
      )}
      {/* HERO SECTION - Exatamente como no vídeo */}
      <section
        className="hero-section relative min-h-screen flex items-center justify-center text-center overflow-hidden"
        style={{
          backgroundImage: 'url(https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay escuro semi-transparente */}
        <div
          className="absolute inset-0"
          style={{
            background: 'rgba(0, 0, 0, 0.4)',
          }}
        />

        {/* Conteúdo do Hero */}
        <div className="hero-content relative z-10 max-w-2xl px-4">
          {/* Badge com ícone */}
          <div
            className="badge inline-block mb-6 px-4 py-2 rounded-full text-sm font-semibold"
            style={{
              background: 'rgba(76, 175, 80, 0.8)',
              color: SITE_CONFIG.colors.textLight,
            }}
          >
            🔥 Especialidade da Casa
          </div>

          {/* Subtítulo */}
          <p
            className="text-lg mb-3 font-light"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            Burger artesanal & rápido
          </p>

          {/* Título principal */}
          <h1
            className="text-7xl font-black mb-6"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            {SITE_CONFIG.name}
          </h1>

          {/* Descrição */}
          <p
            className="text-lg mb-8 max-w-xl mx-auto leading-relaxed"
            style={{ color: SITE_CONFIG.colors.textLight }}
          >
            {SITE_CONFIG.description}
          </p>

          {/* Entrega */}
          <p
            className="text-base mb-8 font-semibold"
            style={{ color: SITE_CONFIG.colors.accent }}
          >
            ⏱️ {SITE_CONFIG.delivery}
          </p>

          {/* Botão CTA */}
          <Button
            onClick={() => {
              const element = document.getElementById('cardapio');
              element?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-10 py-4 text-lg font-bold rounded-full uppercase transition-all hover:scale-105 active:scale-95"
            style={{
              backgroundColor: SITE_CONFIG.colors.primary,
              color: SITE_CONFIG.colors.textLight,
            }}
          >
            Pedir Delivery
          </Button>
        </div>
      </section>

      {/* PAGAMENTO SEGURO SECTION */}
      <section
        className="py-16 px-4"
        style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-8">
            <Lock size={24} style={{ color: SITE_CONFIG.colors.primary }} />
            <h2
              className="text-2xl font-bold uppercase tracking-widest"
              style={{ color: SITE_CONFIG.colors.textLight }}
            >
              Pagamento Seguro
            </h2>
          </div>

          <div className="flex items-center justify-center gap-8 flex-wrap">
            {PAYMENT_METHODS.map((method) => (
              <div key={method.name} className="text-4xl">
                {method.icon}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATÁLOGO SECTION */}
      <section
        id="cardapio"
        className="py-20 px-4"
        style={{ backgroundColor: '#1a1a1a' }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Título em vermelho */}
          <h2
            className="text-4xl font-bold mb-12 uppercase tracking-widest"
            style={{ color: SITE_CONFIG.colors.primary }}
          >
            Catálogo
          </h2>

          {/* Abas de categorias */}
          {productsLoading ? (
            <div className="grid grid-cols-2 gap-6">
              {[1,2,3,4].map(i => (
                <Skeleton key={i} className="h-64 rounded-2xl bg-slate-700" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <p className="text-center py-12" style={{ color: SITE_CONFIG.colors.textMuted }}>Nenhum produto disponível no momento.</p>
          ) : (
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
              <TabsList
                className="mb-12 w-full flex flex-wrap gap-1 h-auto"
                style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
              >
                {categories.map((category, index) => (
                  <TabsTrigger key={`category-${index}`} value={category} className="text-sm md:text-base flex-1 min-w-fit">
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* Produtos em grid 2 colunas */}
              {categories.map((category) => (
                <TabsContent key={category} value={category}>
                  <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {productsByCategory[category]?.map((product: any) => (
                      <div
                        key={product.id}
                        data-product-card
                        className="rounded-2xl overflow-hidden flex flex-col transition-all hover:shadow-lg hover:-translate-y-1"
                        style={{ backgroundColor: SITE_CONFIG.colors.cardBg }}
                      >
                        {/* Imagem do produto */}
                        <div
                          className="w-full h-40 md:h-48 flex items-center justify-center overflow-hidden"
                          style={{ backgroundColor: SITE_CONFIG.colors.darkBg }}
                        >
                          {product.imageUrl ? (
                            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-5xl md:text-6xl">🍔</span>
                          )}
                        </div>

                        {/* Informações */}
                        <div className="p-4 md:p-5 flex flex-col flex-grow">
                          <h3
                            className="text-base md:text-lg font-bold mb-2"
                            style={{ color: SITE_CONFIG.colors.textLight }}
                          >
                            {product.name}
                          </h3>
                          <p
                            className="text-xs md:text-sm mb-4 flex-grow line-clamp-2"
                            style={{ color: SITE_CONFIG.colors.textMuted }}
                          >
                            {product.description}
                          </p>

                          {/* Preço e botão */}
                          <div className="flex justify-between items-center">
                            <span
                              className="text-lg md:text-2xl font-bold"
                              style={{ color: SITE_CONFIG.colors.accent }}
                            >
                              R$ {(product.price / 100).toFixed(2).replace('.', ',')}
                            </span>
                            <button
                              onClick={() => addToCart(product)}
                              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-all hover:scale-110 active:scale-95"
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
          )}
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
        className="fixed bottom-8 right-8 w-16 h-16 rounded-full flex items-center justify-center text-white font-bold shadow-lg transition-all hover:scale-110 active:scale-95 z-40"
        style={{ backgroundColor: SITE_CONFIG.colors.primary }}
      >
        <ShoppingCart size={24} />
        {cart.length > 0 && (
          <span
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: SITE_CONFIG.colors.accent, color: SITE_CONFIG.colors.darkBg }}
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

          <div className="p-6 max-h-96 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500">Carrinho vazio</p>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between items-center p-4 border rounded-lg">
                    <div>
                      <h4 className="font-bold">{item.name}</h4>
                      <p className="text-sm text-gray-500">R$ {item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="px-2 py-1 bg-gray-200 rounded"
                      >
                        -
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="px-2 py-1 bg-gray-200 rounded"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="px-2 py-1 bg-red-500 text-white rounded ml-2"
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
            <div className="p-6 border-t space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Código do cupom"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <Button onClick={applyCoupon}>Aplicar</Button>
              </div>

              {/* Resumo */}
              <div className="space-y-2">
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
                className="w-full py-3 text-lg font-bold rounded-full uppercase"
                style={{
                  backgroundColor: SITE_CONFIG.colors.primary,
                  color: SITE_CONFIG.colors.textLight,
                }}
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
