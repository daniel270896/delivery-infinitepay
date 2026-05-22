import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { ChevronRight, MapPin, Phone, CheckCircle, ShoppingCart, Plus, Minus, X, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

const SITE_CONFIG = {
  name: "Era do Xis",
  subtitle: "Burger artesanal & rápido",
  industry: "Restaurante Fast Food",
  location: "CAVALHADA - PORTO ALEGRE, RS",
  backgroundImage: "https://storage.googleapis.com/cdn-jim-app-assets-production/bg-images/daniel-gomes-145/f73fa5321b1f.jpg",
  colors: {
    primary: "#D32F2F",
    primaryLight: "#FF6659",
    secondary: "#5D4037",
    accent: "#FFC107",
    gradientHero: "linear-gradient(135deg, rgba(211,47,47,0.95) 0%, rgba(93,64,55,1) 100%)",
    gradientFeatures: "linear-gradient(135deg, rgba(45,45,45,0.95) 0%, rgba(33,33,33,1) 100%)",
    gradientPrice: "linear-gradient(135deg, rgba(93,64,55,0.95) 0%, rgba(62,39,35,1) 100%)",
    gradientTrust: "linear-gradient(135deg, rgba(211,47,47,0.9) 0%, rgba(93,64,55,1) 100%)",
  },
  showcase: [
    {
      name: "Batatas Rústicas Premium",
      price: "R$ 28,00",
      description: "Porção grande de batatas rústicas com cheddar cremoso e bacon crocante",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p3.png",
    },
    {
      name: "Combo Família (4 pessoas)",
      price: "R$ 89,00",
      description: "2 smash burgers, 2 porções grandes de batatas rústicas e 4 refrigerantes",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p1.png",
    },
    {
      name: "Milkshake Ovomaltine",
      price: "R$ 24,00",
      description: "Milkshake cremoso de baunilha com calda de ovomaltine, whipped cream e raspas de chocolate belga",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p2.png",
    },
    {
      name: "Smash Burger Artesanal",
      price: "R$ 32,00",
      description: "Hambúrguer smash de 180g com queijo cheddar derretido, pão brioche maçaricado e molho especial da casa",
      image: "https://storage.googleapis.com/cdn-jim-app-assets-production/jim-product-catalog/mcc_templates/5814/p0.png",
    },
  ],
  features: [
    "Delivery em até 30 minutos",
    "Ingredientes frescos todos os dias",
    "Ambiente climatizado e acolhedor",
    "Drive-thru rápido e eficiente",
    "Carne 100% bovina selecionada",
    "Wi-Fi gratuito e espaço kids",
  ],
};

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

const CardBrands = () => {
  const brands = [
    { name: "Visa", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/visa.svg" },
    { name: "Mastercard", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/mastercard.svg" },
    { name: "Elo", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/elo.svg" },
    { name: "Amex", src: "https://storage.googleapis.com/cdn-jim-app-assets-production/assets/card-brands/amex.svg" },
  ];

  return (
    <div className="flex gap-12 animate-loop-scroll">
      {[...Array(6)].map((_, setIdx) =>
        brands.map((brand) => (
          <div key={`${setIdx}-${brand.name}`} className="flex-shrink-0 w-24 h-12 flex items-center justify-center">
            <img src={brand.src} alt={brand.name} className="h-8 object-contain opacity-60" />
          </div>
        ))
      )}
    </div>
  );
};

export default function Home() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [showCart, setShowCart] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Fetch products
  const { data: products = [] } = trpc.products.list.useQuery();

  // Get unique categories
  const categories = Array.from(new Set(products.map((p: any) => p.category))).filter(Boolean).sort();

  // Filter products by selected category
  const filteredProducts = selectedCategory
    ? products.filter((p: any) => p.category === selectedCategory)
    : [];

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const handleAddToCart = () => {
    if (!selectedProduct) return;

    const existingItem = cart.find((item) => item.productId === selectedProduct.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === selectedProduct.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedProduct.price,
          quantity,
          image: selectedProduct.image,
        },
      ]);
    }

    setSelectedProduct(null);
    setQuantity(1);
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
    } else {
      setCart(
        cart.map((item) =>
          item.productId === productId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    navigate("/checkout");
  };

  return (
    <div className="w-full bg-black text-white overflow-hidden">
      {/* Hero Section - Full Viewport */}
      <section
        className="relative w-full h-screen flex flex-col items-center justify-center px-6 overflow-hidden"
        style={{
          backgroundImage: `url('${SITE_CONFIG.backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: SITE_CONFIG.colors.gradientHero,
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
          <div
            className="inline-block px-6 py-2 rounded-full font-semibold text-sm"
            style={{
              backgroundColor: SITE_CONFIG.colors.accent,
              color: "#000",
            }}
          >
            Entrega rápida em
          </div>

          <h1 className="text-7xl font-bold tracking-tight leading-tight">
            {SITE_CONFIG.name}
          </h1>

          <p className="text-2xl font-light opacity-90">
            {SITE_CONFIG.subtitle}
          </p>

          <p className="text-lg opacity-80 max-w-2xl mx-auto leading-relaxed">
            Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.
          </p>

          <Button
            onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}
            className="mt-8 px-8 py-3 text-lg font-semibold rounded-full text-white border-0 hover:opacity-90 transition-opacity"
            style={{
              backgroundColor: "white",
              color: "#000",
            }}
          >
            Pedir Delivery
          </Button>
        </div>
      </section>

      {/* Payment Security Section */}
      <section className="w-full bg-black py-12 px-6 border-b border-gray-900 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-sm font-bold tracking-widest mb-2">Pagamento Seguro</h3>
            <p className="text-sm text-gray-400">Aceitamos Visa, Mastercard, Elo, American Express</p>
          </div>

          <div className="w-full overflow-hidden">
            <style>{`
              @keyframes loop-scroll {
                0% { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .animate-loop-scroll {
                animation: loop-scroll 20s linear infinite;
              }
            `}</style>
            <CardBrands />
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="w-full bg-black py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Category Selection View */}
          {!selectedCategory ? (
            <>
              <div className="text-center mb-16">
                <span
                  className="text-xs font-bold tracking-widest block mb-4"
                  style={{ color: SITE_CONFIG.colors.primary }}
                >
                  CATÁLOGO
                </span>
                <h2 className="text-5xl font-bold mb-4">Escolha uma Categoria</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => {
                  const categoryProducts = products.filter((p: any) => p.category === category);
                  return (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className="p-8 rounded-lg border-2 border-red-600 border-dashed hover:scale-105 transition-transform text-left group"
                      style={{
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                      }}
                    >
                      <h3 className="text-2xl font-bold mb-2">{category}</h3>
                      <p className="text-gray-400 mb-4">{categoryProducts.length} produtos</p>
                      <div className="flex items-center gap-2 text-red-600 group-hover:gap-4 transition-all">
                        <span>Ver produtos</span>
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* Products View */}
              <div className="mb-8 flex items-center gap-4">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  Voltar
                </button>
                <h2 className="text-3xl font-bold flex-1">{selectedCategory}</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product: any) => (
                  <Card
                    key={product.id}
                    className="bg-transparent border-2 border-red-600 border-dashed overflow-hidden group cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <div className="relative aspect-square overflow-hidden bg-gray-800 rounded-lg">
                      {product.image && (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="p-4 space-y-3">
                      <h3 className="font-bold text-lg">{product.name}</h3>
                      <div className="flex items-center justify-between pt-2">
                        <span
                          className="text-xl font-bold"
                          style={{ color: SITE_CONFIG.colors.accent }}
                        >
                          R$ {(product.price / 100).toFixed(2)}
                        </span>
                        <Button
                          size="sm"
                          className="rounded-full text-white hover:opacity-90 transition-opacity"
                          style={{
                            backgroundColor: SITE_CONFIG.colors.primary,
                            color: "white",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(product);
                          }}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section
        className="w-full py-24 px-6"
        style={{
          background: SITE_CONFIG.colors.gradientFeatures,
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-16 text-center">Nosso Diferencial</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SITE_CONFIG.features.map((feature, index) => (
              <div key={index} className="flex gap-4">
                <CheckCircle
                  className="w-6 h-6 flex-shrink-0 mt-1"
                  style={{ color: SITE_CONFIG.colors.primary }}
                />
                <p className="text-lg">{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section
        className="w-full py-24 px-6"
        style={{
          background: SITE_CONFIG.colors.gradientPrice,
        }}
      >
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">Localização</h2>

          <div className="flex items-center justify-center gap-3">
            <MapPin className="w-6 h-6" style={{ color: SITE_CONFIG.colors.accent }} />
            <p className="text-xl">{SITE_CONFIG.location}</p>
          </div>

          <Button
            variant="outline"
            className="border-white text-white hover:bg-white hover:text-black"
          >
            Como Chegar
          </Button>
        </div>
      </section>

      {/* Contact Section */}
      <section className="w-full bg-black py-24 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">Entre em Contato</h2>

          <Button
            className="px-8 py-3 text-lg font-semibold rounded-full text-white hover:opacity-90 transition-opacity"
            style={{
              backgroundColor: SITE_CONFIG.colors.primary,
              color: "white",
            }}
          >
            <Phone className="mr-2 w-5 h-5" />
            Chamar
          </Button>

          <p className="text-gray-500 text-sm mt-12">
            © 2026 {SITE_CONFIG.name}. Todos os direitos reservados.
          </p>
        </div>
      </section>

      {/* Product Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-md bg-gray-900 text-white border-gray-700">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.name}</DialogTitle>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-4">
              {selectedProduct.image && (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}

              <p className="text-gray-400">{selectedProduct.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold" style={{ color: SITE_CONFIG.colors.accent }}>
                  R$ {(selectedProduct.price / 100).toFixed(2)}
                </span>
                <div className="flex items-center gap-2 bg-gray-800 rounded-lg p-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 hover:bg-gray-700 rounded"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 hover:bg-gray-700 rounded"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <Button
                onClick={handleAddToCart}
                className="w-full py-3 text-lg font-semibold rounded-lg text-white"
                style={{
                  backgroundColor: SITE_CONFIG.colors.primary,
                  color: "white",
                }}
              >
                <ShoppingCart className="mr-2 w-5 h-5" />
                Adicionar ao Carrinho
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <button
          onClick={() => setShowCart(!showCart)}
          className="fixed bottom-6 right-6 p-4 rounded-full text-white shadow-lg hover:scale-110 transition-transform z-40"
          style={{
            backgroundColor: SITE_CONFIG.colors.primary,
          }}
        >
          <ShoppingCart className="w-6 h-6" />
          <span className="absolute -top-2 -right-2 bg-yellow-400 text-black w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
            {cart.length}
          </span>
        </button>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed bottom-20 right-6 w-96 bg-gray-900 text-white rounded-lg shadow-2xl p-6 z-40 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Carrinho</h3>
            <button onClick={() => setShowCart(false)} className="hover:bg-gray-800 p-1 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="text-gray-400">Seu carrinho está vazio</p>
          ) : (
            <>
              <div className="space-y-4 mb-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 bg-gray-800 p-3 rounded">
                    {item.image && (
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-gray-400">R$ {(item.price / 100).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        className="p-1 hover:bg-gray-700 rounded"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        className="p-1 hover:bg-gray-700 rounded"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemoveFromCart(item.productId)}
                      className="p-1 hover:bg-red-600 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-700 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-bold">Total:</span>
                  <span className="text-2xl font-bold" style={{ color: SITE_CONFIG.colors.accent }}>
                    R$ {cartTotal.toFixed(2)}
                  </span>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full py-3 text-lg font-semibold rounded-lg text-white"
                  style={{
                    backgroundColor: SITE_CONFIG.colors.primary,
                    color: "white",
                  }}
                >
                  Finalizar Compra
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
