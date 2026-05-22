import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { ShoppingCart, X, Plus, Minus, ArrowLeft, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  addOns?: { id: number; name: string; price: number }[];
}

interface SelectedAddOns {
  [key: number]: boolean;
}

export default function Catalog() {
  const [, navigate] = useLocation();
  const { data: products = [] } = trpc.products.list.useQuery();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [selectedProduct, setSelectedProduct] = useState<(typeof products)[0] | null>(null);
  const [selectedAddOns, setSelectedAddOns] = useState<SelectedAddOns>({});

  // Mock data para complementos (em produção, virá da API)
  const mockAddOns = [
    { id: 1, name: "Queijo Extra", price: 300, category: "Queijo" },
    { id: 2, name: "Bacon Extra", price: 400, category: "Bacon" },
    { id: 3, name: "Ovo", price: 200, category: "Proteína" },
    { id: 4, name: "Molho Especial", price: 100, category: "Molho" },
    { id: 5, name: "Cebola Roxa", price: 150, category: "Vegetais" },
    { id: 6, name: "Alface", price: 150, category: "Vegetais" },
    { id: 7, name: "Tomate", price: 150, category: "Vegetais" },
  ];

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

  // Get unique categories
  const categories = ["Todos", ...new Set(products.map((p) => p.category))];

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Todos" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: typeof products[0], addOns: typeof mockAddOns = []) => {
    const selectedAddOnsList = addOns.filter((ao) => selectedAddOns[ao.id]);
    const addOnsPrice = selectedAddOnsList.reduce((sum, ao) => sum + ao.price, 0);
    const totalPrice = product.price + addOnsPrice;

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, addOns: selectedAddOnsList }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: totalPrice,
          quantity: 1,
          addOns: selectedAddOnsList,
        },
      ];
    });

    toast.success(`${product.name} adicionado ao carrinho!`);
    setSelectedProduct(null);
    setSelectedAddOns({});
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
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Carrinho vazio!");
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="hover:bg-orange-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-orange-700">Era do Xis</h1>
          </div>

          <Button
            onClick={() => setShowCart(true)}
            className="relative bg-orange-600 hover:bg-orange-700"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Carrinho ({cartCount})
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Button>
        </div>

        {/* Search Bar */}
        <div className="max-w-6xl mx-auto px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-orange-200 focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Category Tabs */}
        <Tabs
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          className="w-full mb-8"
        >
          <TabsList className="w-full justify-start bg-white border-b border-orange-200 rounded-none h-auto p-0">
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-600 data-[state=active]:bg-orange-50 px-6 py-3"
              >
                {category}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Products Grid */}
          <TabsContent value={selectedCategory} className="mt-8">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">Nenhum produto encontrado</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border-orange-100"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {/* Product Image */}
                    <div className="h-48 bg-gradient-to-br from-orange-200 to-red-200 flex items-center justify-center">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-orange-300 text-4xl">🍔</div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-bold text-lg text-gray-800 mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {product.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-orange-600">
                          R$ {(product.price / 100).toFixed(2)}
                        </span>
                        <Button
                          size="sm"
                          className="bg-orange-600 hover:bg-orange-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(product);
                          }}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Product Detail Modal */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="max-w-2xl">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl text-orange-700">
                  {selectedProduct.name}
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-6">
                {/* Product Image */}
                <div className="h-64 bg-gradient-to-br from-orange-200 to-red-200 rounded-lg flex items-center justify-center">
                  {selectedProduct.imageUrl ? (
                    <img
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <div className="text-orange-300 text-6xl">🍔</div>
                  )}
                </div>

                {/* Product Details */}
                <div className="flex flex-col justify-between">
                  <div>
                    <p className="text-gray-600 mb-4">
                      {selectedProduct.description}
                    </p>

                    <div className="mb-6">
                      <p className="text-3xl font-bold text-orange-600 mb-4">
                        R$ {(selectedProduct.price / 100).toFixed(2)}
                      </p>
                    </div>

                    {/* Add-ons Section */}
                    <div className="border-t pt-4">
                      <h4 className="font-bold text-lg mb-4 text-gray-800">
                        Complementos
                      </h4>
                      <div className="space-y-3 max-h-48 overflow-y-auto">
                        {mockAddOns.map((addOn) => (
                          <div
                            key={addOn.id}
                            className="flex items-center space-x-3 p-2 hover:bg-orange-50 rounded"
                          >
                            <Checkbox
                              id={`addon-${addOn.id}`}
                              checked={selectedAddOns[addOn.id] || false}
                              onCheckedChange={(checked) => {
                                setSelectedAddOns((prev) => ({
                                  ...prev,
                                  [addOn.id]: checked,
                                }));
                              }}
                            />
                            <label
                              htmlFor={`addon-${addOn.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="font-medium text-gray-800">
                                {addOn.name}
                              </div>
                              <div className="text-sm text-orange-600">
                                +R$ {(addOn.price / 100).toFixed(2)}
                              </div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <Button
                    onClick={() => addToCart(selectedProduct, mockAddOns)}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Adicionar ao Carrinho
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 z-50 bg-black/50">
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-xl flex flex-col">
            {/* Cart Header */}
            <div className="flex items-center justify-between p-6 border-b border-orange-200">
              <h2 className="text-2xl font-bold text-orange-700">Carrinho</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCart(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  Seu carrinho está vazio
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.productId}
                    className="border border-orange-100 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-800">
                          {item.name}
                        </h4>
                        {item.addOns && item.addOns.length > 0 && (
                          <p className="text-xs text-gray-600 mt-1">
                            + {item.addOns.map((ao) => ao.name).join(", ")}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.productId)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-bold">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <span className="font-bold text-orange-600">
                        R$ {((item.price * item.quantity) / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div className="border-t border-orange-200 p-6 space-y-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-orange-600">
                    R$ {(cartTotal / 100).toFixed(2)}
                  </span>
                </div>
                <Button
                  onClick={handleCheckout}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3"
                >
                  Finalizar Compra
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
