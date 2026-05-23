import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ShoppingCart, X, Plus, Minus, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
}

const CATEGORIES = [
  { id: "smash", name: "🍔 Smash Burgers", color: "from-red-600 to-red-700" },
  { id: "combos", name: "🎁 Combos", color: "from-orange-600 to-orange-700" },
  { id: "bebidas", name: "🥤 Bebidas", color: "from-blue-600 to-blue-700" },
  { id: "sobremesas", name: "🍰 Sobremesas", color: "from-pink-600 to-pink-700" },
];

const MOCK_PRODUCTS: Product[] = [
  // Smash Burgers
  { id: 1, name: "Smash Burger Clássico", description: "Pão, hambúrguer, queijo, alface, tomate", price: 25.90, category: "smash" },
  { id: 2, name: "Smash Burger Bacon", description: "Pão, hambúrguer, bacon, queijo, alface", price: 29.90, category: "smash" },
  { id: 3, name: "Smash Burger Duplo", description: "Pão, 2 hambúrgueres, queijo, alface, tomate", price: 35.90, category: "smash" },
  
  // Combos
  { id: 4, name: "Combo Família", description: "2 smash burgers + batatas + refrigerante", price: 89.90, category: "combos" },
  { id: 5, name: "Combo Duplo", description: "2 smash burgers + bebida", price: 54.90, category: "combos" },
  
  // Bebidas
  { id: 6, name: "Refrigerante Lata", description: "Coca-Cola, Guaraná ou Sprite", price: 5.90, category: "bebidas" },
  { id: 7, name: "Milkshake", description: "Chocolate, Morango ou Baunilha", price: 12.90, category: "bebidas" },
  
  // Sobremesas
  { id: 8, name: "Batatas Fritas", description: "Batatas crocantes com sal", price: 8.90, category: "sobremesas" },
  { id: 9, name: "Onion Rings", description: "Cebola frita crocante", price: 10.90, category: "sobremesas" },
];

export default function Home() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("smash");
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  const createOrderMutation = trpc.orders.create.useMutation();

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("delivery-cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem("delivery-cart", JSON.stringify(cart));
  }, [cart]);

  const filteredProducts = MOCK_PRODUCTS.filter(p => p.category === selectedCategory);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image,
      }];
    });
    toast.success(`${product.name} adicionado ao carrinho! 🛒`);
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal - discount;

  const applyCoupon = () => {
    if (coupon.toLowerCase() === "desconto10") {
      const discountAmount = subtotal * 0.1;
      setDiscount(discountAmount);
      toast.success("Cupom aplicado! 10% de desconto 🎉");
      setCoupon("");
    } else {
      toast.error("Cupom inválido");
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error("Carrinho vazio!");
      return;
    }

    setIsCartOpen(false);
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-600/20 to-transparent" />
        
        <div className="relative z-10 text-center text-white space-y-6 px-4">
          <h1 className="hero-content text-6xl md:text-7xl font-bold text-red-500">Era do Xis</h1>
          <p className="subtitle text-2xl md:text-3xl text-red-400">Smash Burger na Chapa</p>
          <p className="body-text text-lg text-gray-300">Combos caprichados feitos na hora. Ingredientes frescos, sabor incomparável.</p>
          <p className="text-gray-400">Delivery em 30 minutos!</p>
          
          <Button
            onClick={() => {
              const element = document.getElementById("cardapio");
              element?.scrollIntoView({ behavior: "smooth" });
            }}
            className="btn bg-red-600 hover:bg-red-700 text-white px-8 py-3 text-lg"
          >
            Fazer Pedido
          </Button>
        </div>
      </div>

      {/* Cardápio Section */}
      <section id="cardapio" className="py-16 px-4 bg-slate-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-white mb-12 text-center">Nosso Cardápio</h2>

          {/* Categorias */}
          <div className="flex flex-wrap gap-4 mb-12 justify-center">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? `bg-gradient-to-r ${cat.color} text-white scale-105`
                    : "bg-slate-700 text-gray-300 hover:bg-slate-600"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Produtos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className="product-card bg-slate-700 rounded-lg overflow-hidden hover:shadow-lg transition-all hover:scale-105"
              >
                <div className="h-40 bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                  <span className="text-6xl">🍔</span>
                </div>
                <div className="p-4 space-y-3">
                  <h3 className="text-white font-bold text-lg">{product.name}</h3>
                  <p className="text-gray-300 text-sm">{product.description}</p>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-red-400 font-bold text-xl">R$ {product.price.toFixed(2)}</span>
                    <Button
                      onClick={() => addToCart(product)}
                      className="bg-red-600 hover:bg-red-700 text-white"
                      size="sm"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Carrinho Flutuante */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsCartOpen(!isCartOpen)}
          className="relative bg-red-600 hover:bg-red-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-110"
        >
          <ShoppingCart className="w-6 h-6" />
          {cart.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-yellow-400 text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
              {cart.length}
            </span>
          )}
        </button>
      </div>

      {/* Drawer do Carrinho */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer */}
          <div className="relative w-full max-w-md bg-slate-800 shadow-2xl overflow-y-auto animate-slide-in-right">
            {/* Header */}
            <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">Seu Carrinho</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-gray-400 hover:text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Itens */}
            <div className="p-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-gray-400 text-center py-8">Carrinho vazio</p>
              ) : (
                cart.map(item => (
                  <div
                    key={item.productId}
                    className="bg-slate-700 rounded-lg p-4 space-y-2"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold">{item.name}</h3>
                        <p className="text-red-400 font-bold">R$ {item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantidade */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="bg-slate-600 hover:bg-slate-500 text-white p-1 rounded"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-white font-bold flex-1 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="bg-slate-600 hover:bg-slate-500 text-white p-1 rounded"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-gray-300 text-sm">
                      Subtotal: R$ {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Cupom */}
            {cart.length > 0 && (
              <div className="border-t border-slate-700 p-4 space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Código do cupom"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                  <Button
                    onClick={applyCoupon}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Aplicar
                  </Button>
                </div>
              </div>
            )}

            {/* Totais */}
            {cart.length > 0 && (
              <div className="border-t border-slate-700 p-4 space-y-3 bg-slate-900">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Desconto:</span>
                    <span>-R$ {discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-white font-bold text-lg border-t border-slate-700 pt-3">
                  <span>Total:</span>
                  <span className="text-red-400">R$ {total.toFixed(2)}</span>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-lg font-bold gap-2"
                >
                  <Send className="w-5 h-5" />
                  Ir para Checkout
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
