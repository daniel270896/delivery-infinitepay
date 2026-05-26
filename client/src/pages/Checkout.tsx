import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, CreditCard, Smartphone, Shield, Lock, ShoppingBag } from "lucide-react";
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
  customerEmail: z.string().email("Email invalido"),
  customerPhone: z.string().min(10, "Telefone invalido"),
  customerAddress: z.string().min(10, "Endereco invalido"),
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

      localStorage.removeItem("cart");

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
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Subtle Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/5">
        <div className="container flex items-center justify-between h-16 max-w-6xl mx-auto px-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="gap-2 text-white/70 hover:text-white hover:bg-white/5"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <h1 className="text-xl font-bold">
            <span className="text-white">Check</span>
            <span className="text-red-500">out</span>
          </h1>
          <div className="w-20" />
        </div>
      </header>

      <div className="relative container max-w-6xl mx-auto py-8 md:py-12 px-4">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form - Takes more space */}
          <div className="lg:col-span-3">
            <Card className="glass-card border-white/5 p-6 md:p-8 rounded-2xl">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-600/20 to-red-600/5 border border-red-500/20">
                  <ShoppingBag className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Dados de Entrega</h2>
                  <p className="text-sm text-white/50">Preencha seus dados para continuar</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="customerName" className="text-white/70">Nome Completo</Label>
                  <Input
                    id="customerName"
                    name="customerName"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-red-500/50 focus:ring-red-500/20 h-12 rounded-xl"
                    placeholder="Joao Silva"
                    disabled={isLoading}
                  />
                  {errors.customerName && (
                    <p className="text-red-400 text-sm">{errors.customerName}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="customerEmail" className="text-white/70">Email</Label>
                  <Input
                    id="customerEmail"
                    name="customerEmail"
                    type="email"
                    value={formData.customerEmail}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-red-500/50 focus:ring-red-500/20 h-12 rounded-xl"
                    placeholder="joao@example.com"
                    disabled={isLoading}
                  />
                  {errors.customerEmail && (
                    <p className="text-red-400 text-sm">{errors.customerEmail}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="customerPhone" className="text-white/70">Telefone</Label>
                  <Input
                    id="customerPhone"
                    name="customerPhone"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-red-500/50 focus:ring-red-500/20 h-12 rounded-xl"
                    placeholder="(51) 99999-9999"
                    disabled={isLoading}
                  />
                  {errors.customerPhone && (
                    <p className="text-red-400 text-sm">{errors.customerPhone}</p>
                  )}
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="customerAddress" className="text-white/70">Endereco de Entrega</Label>
                  <Textarea
                    id="customerAddress"
                    name="customerAddress"
                    value={formData.customerAddress}
                    onChange={handleInputChange}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-red-500/50 focus:ring-red-500/20 resize-none rounded-xl min-h-[100px]"
                    placeholder="Rua, numero, complemento, bairro, cidade"
                    rows={4}
                    disabled={isLoading}
                  />
                  {errors.customerAddress && (
                    <p className="text-red-400 text-sm">{errors.customerAddress}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-600/30 transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading && <Loader2 className="w-5 h-5 animate-spin mr-2" />}
                  {isLoading ? "Processando..." : "Ir para Pagamento"}
                </Button>
              </form>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <Card className="glass-card border-white/5 p-6 rounded-2xl sticky top-24">
              <h3 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-red-500" />
                Resumo do Pedido
              </h3>

              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between items-start pb-4 border-b border-white/5"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-white">{item.name}</p>
                      <p className="text-white/40 text-sm">
                        Qtd: {item.quantity}
                      </p>
                    </div>
                    <p className="text-red-400 font-bold">
                      R$ {((item.price * item.quantity) / 100).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal:</span>
                  <span>R$ {(cartTotal / 100).toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Taxa de Entrega:</span>
                  <span className="text-green-400">Gratis</span>
                </div>
                <div className="flex justify-between text-xl font-bold border-t border-white/10 pt-4">
                  <span className="text-white">Total:</span>
                  <span className="text-gradient-primary">R$ {(cartTotal / 100).toFixed(2).replace('.', ',')}</span>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4 text-green-400" />
                  <p className="font-semibold text-white text-sm">Formas de Pagamento</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5">
                    <CreditCard className="w-6 h-6 text-white/70" />
                    <span className="text-xs text-white/50">Credito</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5">
                    <CreditCard className="w-6 h-6 text-white/70" />
                    <span className="text-xs text-white/50">Debito</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5">
                    <Smartphone className="w-6 h-6 text-white/70" />
                    <span className="text-xs text-white/50">PIX</span>
                  </div>
                </div>
                <p className="text-xs text-white/30 mt-4 text-center">
                  Pagamento processado com seguranca via InfinitePay
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
