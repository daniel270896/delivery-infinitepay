import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Home } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0A0A0A]">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      <Card className="relative w-full max-w-lg mx-4 glass-card border-white/5 rounded-2xl overflow-hidden">
        <CardContent className="pt-12 pb-12 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-xl animate-pulse" />
              <div className="relative p-4 rounded-full bg-red-500/10">
                <AlertCircle className="h-12 w-12 text-red-500" />
              </div>
            </div>
          </div>

          <h1 className="text-7xl font-black text-gradient-primary mb-4">404</h1>

          <h2 className="text-xl font-semibold text-white mb-4">
            Pagina Nao Encontrada
          </h2>

          <p className="text-white/50 mb-10 leading-relaxed max-w-sm mx-auto">
            Desculpe, a pagina que voce esta procurando nao existe ou foi movida.
          </p>

          <Button
            onClick={handleGoHome}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white px-8 py-6 rounded-xl transition-all duration-300 shadow-lg shadow-red-600/20 hover:scale-105"
          >
            <Home className="w-5 h-5 mr-2" />
            Voltar ao Inicio
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
