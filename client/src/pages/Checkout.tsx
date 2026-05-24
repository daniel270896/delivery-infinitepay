import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { z, ZodIssue } from "zod";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

const checkoutSchema = z.object({
  customerName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  customerEmail: z.string().email("Email inválido"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  customerAddress: z.string().min(10, "Endereço inválido"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const [, navigate] = useLocation();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [formData, setFormData] = useState<CheckoutFormData>({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const createOrderMutation = trpc.orders.create.useMutation();

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      setCart(parsedCart);
      if (parsedCart.length === 0) {
        navigate("/");
      }
    } else {
      navigate("/");
    }
  }, [navigate]);

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    try {
      checkoutSchema.parse(formData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        (error.issues as ZodIssue[]).forEach((err) => {
          const path = err.path[0];
          if (path) {
            newErrors[String(path)] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return;
    }

    setIsLoading(true);
    toast.loading("Processando seu pedido...");

    try {
      // Create order with cart items — wrapped in try/catch to prevent ErrorBoundary crash
      const result = await createOrderMutation.mutateAsync({
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        customerAddress: formData.customerAddress,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        redirectUrl: `${window.location.origin}/order-confirmation`,
      });

      // Clear cart
      localStorage.removeItem("cart");

      // Redirect to checkout URL
      if (result.checkoutUrl) {
        toast.success("Pedido criado com sucesso! Redirecionando para pagamento...");
        const checkoutUrl = result.checkoutUrl;
        setTimeout(() => {
          window.location.href = checkoutUrl;
        }, 1000);
      } else {
        toast.error("Erro ao gerar link de pagamento");
        setIsLoading(false);
      }
    } catch (error: unknown) {
      console.error("Checkout error:", error);
      toast.dismiss();
      // Extract user-friendly message from error
      let msg = "Erro ao processar pedido. Tente novamente.";
      if (error instanceof Error) {
        if (error.message.includes("422") || error.message.includes("Invalid checkout")) {
          msg = "Erro ao gerar link de pagamento. Verifique os dados e tente novamente.";
        } else {
          msg = error.message;
        }
      }
      toast.error(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-700">
        <div className="container flex items-center justify-between h-16">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-red-500">Checkout</h1>
          <div className="w-20" /> {/* Spacer for alignment */}
        </div>
      </header>

      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Form */}
          <div className="md:col-span-2">
            <Card className="bg-slate-700/50 border-slate-600 p-6">
              <h2 className="text-2xl font-bold mb-6">Dados de Entrega</h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="customerName">Nome Completo</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    className="bg-slate-600 border-slate-500"
                    placeholder="João Silva"
                    disabled={isLoading}
                  />
                  {errors.customerName && (
                    <p className="text-red-500 text-sm">{errors.customerName}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Email</Label>
                  <Input
                    id="customerEmail"
                    name="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={handleInputChange}
                    className="bg-slate-600 border-slate-500"
                    placeholder="joao@example.com"
                    disabled={isLoading}
                  />
                  {errors.customerEmail && (
                    <p className="text-red-500 text-sm">{errors.customerEmail}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Telefone</Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    className="bg-slate-600 border-slate-500"
                    placeholder="(51) 99999-9999"
                    disabled={isLoading}
                  />
                  {errors.customerPhone && (
                    <p className="text-red-500 text-sm">{errors.customerPhone}</p>
                  )}
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="customerAddress">Endereço de Entrega</Label>
                  <Textarea
                    id="customerAddress"
                    name="customerAddress"
                    value={formData.customerAddress}
                    onChange={handleInputChange}
                    className="bg-slate-600 border-slate-500 resize-none"
                    placeholder="Rua, número, complemento, bairro, cidade"
                    rows={4}
                    disabled={isLoading}
                  />
                  {errors.customerAddress && (
                    <p className="text-red-500 text-sm">{errors.customerAddress}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-red-600 hover:bg-red-700 gap-2 transition-all duration-300 transform hover:scale-105 active:scale-95"
                >
                  {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isLoading ? "Processando..." : "Ir para Pagamento"}
                </Button>
              </form>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="bg-slate-700/50 border-slate-600 p-6 sticky top-24">
              <h3 className="text-xl font-bold mb-6">Resumo do Pedido</h3>

              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between items-start pb-4 border-b border-slate-600"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-slate-300 text-xs">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-red-500 font-semibold">
                      R$ {((item.price * item.quantity) / 100).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-600 pt-4 space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {(cartTotal / 100).toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxa de Entrega:</span>
                  <span>R$ 0,00</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-slate-600 pt-3 text-red-500">
                  <span>Total:</span>
                  <span>R$ {(cartTotal / 100).toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-slate-600/50 rounded text-sm text-slate-300">
                <p className="font-semibold mb-2">Formas de Pagamento:</p>
                <ul className="space-y-1 text-xs">
                  <li key="credit">✓ Cartão de Crédito</li>
                  <li key="debit">✓ Cartão de Débito</li>
                  <li key="pix">✓ PIX</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
