import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { ChevronRight, MapPin, Phone, CheckCircle, ShoppingCart, Plus, Minus, X, ArrowLeft, Star, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";

const SITE_CONFIG = {
  name: "Era do Xis",
  subtitle: "Burger artesanal & rápido",
  industry: "Restaurante Fast Food",
  location: "CAVALHADA - PORTO ALEGRE, RS",
  whatsappNumber: "5551984000000",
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
  testimonials: [
    "O smash burger é simplesmente o melhor da cidade! Carne suculenta, pão macio e cheddar derretido na medida certa. — Carlos M.",
    "Peço delivery toda semana. Chega quentinho, embalagem impecável e nunca passam de 25 minutos. Serviço sensacional! — Fernanda L.",
    "O milkshake de ovomaltine tem uma cremosidade surreal. Meus filhos adoram e eu sou viciado nas batatas rústicas com bacon. — Ricardo S.",
  ],
  features: [
    "Delivery em até 30 minutos",
    "Ingredientes frescos todos os dias",
    "Ambiente climatizado e acolhedor",
    "Drive-thru rápido e eficiente",
    "Carne 100% bovina selecionada",
    "Wi-Fi gratuito e espaço kids",
  ],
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
};

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

const Button = ({ children, onClick, className, style, variant, size }: any) => {
  const baseClasses = "px-4 py-2 rounded font-semibold transition-all";
  const variantClasses = variant === "outline" ? "border-2 border-white text-white bg-transparent hover:bg-white hover:text-black" : "";
  const sizeClasses = size === "sm" ? "px-3 py-1 text-sm" : "";
  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className || ""}`}
      style={style}
    >
      {children}
    </button>
  );
};

export default function Home() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showCart, setShowCart] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [productRatings, setProductRatings] = useState<Record<number, { avg: number; count: number }>>({});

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

  const addToCart = (product: any) => {
    const existingItem = cart.find((item) => item.productId === product.id);
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image,
        },
      ]);
    }
    setSelectedProduct(null);
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(
        cart.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Carrinho vazio!");
      return;
    }
    navigate("/checkout");
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= Math.round(rating)
                ? "fill-yellow-500 text-yellow-500"
                : "text-slate-600"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section
        className="relative w-full min-h-screen flex items-center justify-center px-6 py-20"
        style={{
          backgroundImage: `url(${SITE_CONFIG.backgroundImage})`,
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
        <div className="relative z-10 text-center max-w-2xl">
          <div
            className="inline-block px-6 py-2 rounded-full mb-6 font-semibold"
            style={{
              backgroundColor: SITE_CONFIG.colors.accent,
              color: "#000",
            }}
          >
            Entrega rápida em
          </div>
          <h1 className="text-6xl md:text-7xl font-bold mb-6">
            {SITE_CONFIG.name}
          </h1>
          <p className="text-2xl md:text-3xl mb-8 text-gray-200">
            {SITE_CONFIG.subtitle}
          </p>
          <p className="text-lg text-gray-300 mb-12 leading-relaxed">
            Smash burger na chapa e combos caprichados, feitos na hora. Peça em e receba quentinho, sem demora.
          </p>
          <Button
            onClick={() => setSelectedCategory(null)}
            className="px-8 py-3 text-lg font-semibold rounded-full text-white hover:opacity-90 transition-opacity"
            style={{
              backgroundColor: SITE_CONFIG.colors.primary,
              color: "white",
            }}
          >
            Pedir Delivery
          </Button>
        </div>
      </section>

      {/* Products Section */}
      <section className="w-full bg-slate-900 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          {categories.length > 0 && (
            <>
              <h2 className="text-5xl font-bold mb-12 text-center">Nosso Cardápio</h2>

              {/* Category Tabs */}
              <div className="flex gap-3 mb-12 overflow-x-auto pb-4 justify-center flex-wrap">
                <Button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-6 py-2 rounded-full font-semibold transition-all ${
                    selectedCategory === null
                      ? "text-white"
                      : "text-gray-400 hover:text-white"
                  }`}
                  style={{
                    backgroundColor: selectedCategory === null ? SITE_CONFIG.colors.primary : "transparent",
                    border: selectedCategory === null ? "none" : "2px solid " + SITE_CONFIG.colors.primary,
                  }}
                >
                  Todos
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-2 rounded-full font-semibold transition-all ${
                      selectedCategory === category
                        ? "text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                    style={{
                      backgroundColor: selectedCategory === category ? SITE_CONFIG.colors.primary : "transparent",
                      border: selectedCategory === category ? "none" : "2px solid " + SITE_CONFIG.colors.primary,
                    }}
                  >
                    {category}
                  </Button>
                ))}
              </div>

              {/* Products Grid */}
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
                          onClick={(e: any) => {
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h3 className="text-2xl font-bold mb-3">Qualidade Garantida</h3>
              <p className="text-gray-300">
                Ingredientes frescos e selecionados, preparados com cuidado em cada pedido.
              </p>
            </div>
            <div className="text-center">
              <Clock className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
              <h3 className="text-2xl font-bold mb-3">Entrega Rápida</h3>
              <p className="text-gray-300">
                Preparamos seu pedido na hora e entregamos quentinho, sem demora.
              </p>
            </div>
            <div className="text-center">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-blue-500" />
              <h3 className="text-2xl font-bold mb-3">Cobertura Total</h3>
              <p className="text-gray-300">
                Entregamos em toda a região de Cavalhada e arredores.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="w-full bg-slate-900 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-5xl font-bold mb-16 text-center">Quem Ama</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SITE_CONFIG.testimonials.map((testimonial, idx) => (
              <div
                key={idx}
                className="p-6 rounded-lg border-2 border-gray-700 hover:border-yellow-500 transition-colors"
                style={{
                  background: "rgba(0,0,0,0.3)",
                }}
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-gray-300 italic">\"{testimonial}\"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="w-full bg-black py-24 px-6 border-t border-gray-900">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h2 className="text-5xl font-bold">Entre em Contato</h2>

          <div className="flex flex-col gap-4 items-center">
            <Button
              className="px-8 py-3 text-lg font-semibold rounded-full text-white hover:opacity-90 transition-opacity"
              style={{
                backgroundColor: SITE_CONFIG.colors.primary,
                color: "white",
              }}
              onClick={() => window.open(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Olá%20Era%20do%20Xis!%20Gostaria%20de%20fazer%20um%20pedido`, '_blank')}
            >
              <Phone className="mr-2 w-5 h-5" />
              Chamar
            </Button>
            <Button
              className="px-8 py-3 text-lg font-semibold rounded-full text-white hover:opacity-90 transition-opacity"
              style={{
                backgroundColor: "#25D366",
                color: "white",
              }}
              onClick={() => window.open(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=Olá%20Era%20do%20Xis!%20Gostaria%20de%20fazer%20um%20pedido`, '_blank')}
            >
              <svg className="mr-2 w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-4.255.949c-1.238.503-2.335 1.236-3.356 2.256-1.02 1.02-1.753 2.117-2.257 3.355-.433 1.074-.674 2.187-.949 4.255v.004c-.276 2.068-.457 3.42-.457 4.255 0 .891.119 1.511.357 1.94.236.429.577.77 1.005 1.037.429.267 1.05.386 1.94.386.835 0 2.187-.181 4.255-.457h.004c2.068-.275 3.181-.516 4.255-.949 1.238-.504 2.335-1.237 3.356-2.257 1.02-1.02 1.753-2.117 2.257-3.355.433-1.074.674-2.187.949-4.255v-.004c.276-2.068.457-3.42.457-4.255 0-.891-.119-1.511-.357-1.94-.236-.429-.577-.77-1.005-1.037-.429-.267-1.05-.386-1.94-.386-.835 0-2.187.181-4.255.457"/>
              </svg>
              WhatsApp
            </Button>
          </div>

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
              <p className="text-gray-300">{selectedProduct.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold" style={{ color: SITE_CONFIG.colors.accent }}>
                  R$ {(selectedProduct.price / 100).toFixed(2)}
                </span>
              </div>
              <Button
                onClick={() => addToCart(selectedProduct)}
                className="w-full py-3 text-white font-semibold rounded-lg hover:opacity-90"
                style={{
                  backgroundColor: SITE_CONFIG.colors.primary,
                }}
              >
                <Plus className="w-4 h-4 mr-2 inline" />
                Adicionar ao Carrinho
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/50">
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-900 border-l border-gray-700 p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Carrinho</h2>
              <button onClick={() => setShowCart(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="text-gray-400">Carrinho vazio</p>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.productId} className="flex gap-3 bg-gray-800 p-3 rounded-lg">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-gray-400">
                          R$ {(item.price / 100).toFixed(2)}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-3 py-1 bg-gray-700 rounded">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="p-1 bg-gray-700 rounded hover:bg-gray-600"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-500 hover:text-red-400"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-700 pt-4 space-y-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span style={{ color: SITE_CONFIG.colors.accent }}>
                      R$ {(cartTotal / 100).toFixed(2)}
                    </span>
                  </div>
                  <Button
                    onClick={handleCheckout}
                    className="w-full py-3 text-white font-semibold rounded-lg hover:opacity-90"
                    style={{
                      backgroundColor: SITE_CONFIG.colors.primary,
                    }}
                  >
                    <ShoppingCart className="w-4 h-4 mr-2 inline" />
                    Ir para Checkout
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating Cart Button */}
      <button
        onClick={() => setShowCart(!showCart)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-full text-white hover:opacity-90 transition-opacity shadow-lg"
        style={{
          backgroundColor: SITE_CONFIG.colors.primary,
        }}
      >
        <ShoppingCart className="w-6 h-6" />
        {cart.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
            {cart.length}
          </span>
        )}
      </button>
    </div>
  );
}
