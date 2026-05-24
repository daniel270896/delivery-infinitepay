import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, LogOut, Package, ClipboardList, Loader2, ShieldCheck } from "lucide-react";

export function AdminLoginButton() {
  const { isAdminLoggedIn, adminUsername, adminLogin, adminLogout } = useAdminAuth();
  const [, navigate] = useLocation();
  const [showLogin, setShowLogin] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await adminLogin(username, password);

    setLoading(false);

    if (result.success) {
      setShowLogin(false);
      setUsername("");
      setPassword("");
      setShowMenu(true);
    } else {
      setError(result.error || "Credenciais inválidas");
    }
  };

  const handleLogout = () => {
    adminLogout();
    setShowMenu(false);
    navigate("/");
  };

  return (
    <>
      {/* Botão fixo discreto no canto inferior direito */}
      <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-2">
        {/* Botões de admin — visíveis apenas quando logado */}
        {isAdminLoggedIn && (
          <div className="flex flex-col gap-2 mb-2">
            <Button
              onClick={() => navigate("/admin/products")}
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white shadow-lg flex items-center gap-2 rounded-full px-4"
            >
              <Package size={15} />
              Gerenciamento
            </Button>
            <Button
              onClick={() => navigate("/admin/orders")}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex items-center gap-2 rounded-full px-4"
            >
              <ClipboardList size={15} />
              Pedidos
            </Button>
            <Button
              onClick={handleLogout}
              size="sm"
              variant="outline"
              className="bg-zinc-800/80 border-zinc-600 text-zinc-300 hover:bg-zinc-700 shadow-lg flex items-center gap-2 rounded-full px-4"
            >
              <LogOut size={15} />
              Sair
            </Button>
          </div>
        )}

        {/* Botão de engrenagem — sempre visível, abre login ou mostra usuário */}
        <button
          onClick={() => {
            if (isAdminLoggedIn) {
              setShowMenu((v) => !v);
            } else {
              setShowLogin(true);
            }
          }}
          title={isAdminLoggedIn ? `Admin: ${adminUsername}` : "Acesso administrativo"}
          className="w-10 h-10 rounded-full bg-zinc-800/70 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 flex items-center justify-center shadow-md transition-all duration-200 hover:scale-110"
        >
          {isAdminLoggedIn ? <ShieldCheck size={18} className="text-amber-400" /> : <Settings size={16} />}
        </button>
      </div>

      {/* Modal de Login Admin */}
      <Dialog open={showLogin} onOpenChange={setShowLogin}>
        <DialogContent className="sm:max-w-sm bg-zinc-900 border-zinc-700 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <ShieldCheck className="text-amber-400" size={20} />
              Acesso Administrativo
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleLogin} className="flex flex-col gap-4 mt-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admin-username" className="text-zinc-300">
                Usuário
              </Label>
              <Input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Digite seu usuário"
                autoComplete="username"
                className="bg-zinc-800 border-zinc-600 text-white placeholder:text-zinc-500 focus:border-amber-500"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="admin-password" className="text-zinc-300">
                Senha
              </Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                autoComplete="current-password"
                className="bg-zinc-800 border-zinc-600 text-white placeholder:text-zinc-500 focus:border-amber-500"
                required
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center bg-red-900/20 rounded-md py-2 px-3">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold mt-1"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  Verificando...
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
