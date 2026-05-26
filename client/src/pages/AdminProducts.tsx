import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, ImagePlus, Package, ArrowLeft, Eye, EyeOff, Loader2, ShoppingBag, CheckCircle, XCircle } from "lucide-react";
import { useLocation } from "wouter";

const CATEGORIES = [
  "Xis Classicos",
  "Hamburguer",
  "Dogs",
  "Baurus",
  "Bebidas",
  "Sobremesas",
  "Combos",
  "Teste",
  "Outros",
];

interface ProductForm {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  active: number;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  category: "Xis Classicos",
  imageUrl: "",
  active: 1,
};

export default function AdminProducts() {
  const [, navigate] = useLocation();
  const { isAdminLoggedIn } = useAdminAuth();
  const utils = trpc.useUtils();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: products, isLoading } = trpc.products.adminList.useQuery(undefined, {
    enabled: isAdminLoggedIn,
  });

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      utils.products.adminList.invalidate();
      utils.products.list.invalidate();
      toast.success("Produto criado com sucesso!");
      setIsDialogOpen(false);
      setForm(emptyForm);
      setImagePreview("");
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      utils.products.adminList.invalidate();
      utils.products.list.invalidate();
      toast.success("Produto atualizado!");
      setIsDialogOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      setImagePreview("");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      utils.products.adminList.invalidate();
      utils.products.list.invalidate();
      toast.success("Produto removido!");
      setDeleteConfirmId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const uploadImageMutation = trpc.products.uploadImage.useMutation({
    onError: (e) => toast.error("Erro ao fazer upload: " + e.message),
  });

  const toggleActiveMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      utils.products.adminList.invalidate();
      utils.products.list.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-white">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto mb-4 text-white/20" />
          <h2 className="text-2xl font-bold mb-2">Acesso Restrito</h2>
          <p className="text-white/50 mb-6">Use o botao no canto inferior esquerdo do site para fazer login como administrador.</p>
          <Button onClick={() => navigate("/")} variant="outline" className="border-white/10 text-white hover:bg-white/10">
            Voltar ao inicio
          </Button>
        </div>
      </div>
    );
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem muito grande. Maximo 5MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = (ev.target?.result as string).split(",")[1];
      try {
        const result = await uploadImageMutation.mutateAsync({
          fileName: file.name,
          fileBase64: base64,
          mimeType: file.type,
        });
        setForm((prev) => ({ ...prev, imageUrl: result.url }));
        setImagePreview(result.url);
        toast.success("Imagem enviada!");
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImagePreview("");
    setIsDialogOpen(true);
  };

  const openEdit = (product: any) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description ?? "",
      price: (product.price / 100).toFixed(2),
      category: product.category ?? "Outros",
      imageUrl: product.imageUrl ?? "",
      active: product.active,
    });
    setImagePreview(product.imageUrl ?? "");
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    const priceInCents = Math.round(parseFloat(form.price.replace(",", ".")) * 100);
    if (isNaN(priceInCents) || priceInCents < 1) {
      toast.error("Preco invalido");
      return;
    }
    if (!form.name.trim()) {
      toast.error("Nome e obrigatorio");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      price: priceInCents,
      category: form.category,
      imageUrl: form.imageUrl || undefined,
      active: form.active,
    };

    if (editingId !== null) {
      updateMutation.mutate({ id: editingId, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const activeProducts = products?.filter((p) => p.active === 1) ?? [];
  const inactiveProducts = products?.filter((p) => p.active === 0) ?? [];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-white/5">
        <div className="container flex items-center justify-between h-16 gap-2 max-w-6xl mx-auto px-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/")} 
            className="gap-1 sm:gap-2 text-white/60 hover:text-white hover:bg-white/5 px-2 sm:px-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar ao site</span>
          </Button>
          <h1 className="text-base sm:text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5 text-red-500" />
            <span className="text-white">Gerenciar</span>
            <span className="text-red-500">Produtos</span>
          </h1>
          <Button 
            onClick={openCreate} 
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 gap-1 sm:gap-2 px-3 sm:px-4 rounded-xl shadow-lg shadow-red-600/20"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Produto</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>
      </header>

      <div className="relative container max-w-6xl mx-auto py-8 px-4">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-white/5">
                <ShoppingBag className="w-5 h-5 text-white/60" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Total de Produtos</p>
            <p className="text-3xl font-bold text-white">{products?.length ?? 0}</p>
          </Card>
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-green-500/10">
                <CheckCircle className="w-5 h-5 text-green-400" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Ativos (visiveis)</p>
            <p className="text-3xl font-bold text-green-400">{activeProducts.length}</p>
          </Card>
          <Card className="glass-card border-white/5 p-5 rounded-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-white/5">
                <XCircle className="w-5 h-5 text-white/40" />
              </div>
            </div>
            <p className="text-white/40 text-xs mb-1">Inativos (ocultos)</p>
            <p className="text-3xl font-bold text-white/40">{inactiveProducts.length}</p>
          </Card>
        </div>

        {/* Product List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-red-500" />
          </div>
        ) : (
          <div className="space-y-3">
            {products?.map((product) => (
              <Card
                key={product.id}
                className={`glass-card border-white/5 p-4 flex items-center gap-4 transition-all rounded-xl hover:border-white/10 ${
                  product.active === 0 ? "opacity-50" : ""
                }`}
              >
                {/* Imagem */}
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-white/20" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white truncate">{product.name}</h3>
                    <Badge variant="outline" className="text-xs border-white/10 text-white/40 bg-white/5">
                      {product.category}
                    </Badge>
                    {product.active === 0 && (
                      <Badge variant="outline" className="text-xs border-red-500/20 text-red-400 bg-red-500/10">
                        Inativo
                      </Badge>
                    )}
                  </div>
                  <p className="text-white/40 text-sm truncate mt-0.5">{product.description}</p>
                  <p className="text-gradient-primary font-bold mt-1">
                    R$ {(product.price / 100).toFixed(2).replace(".", ",")}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    title={product.active === 1 ? "Ocultar produto" : "Mostrar produto"}
                    onClick={() =>
                      toggleActiveMutation.mutate({ id: product.id, active: product.active === 1 ? 0 : 1 })
                    }
                    className="text-white/40 hover:text-white hover:bg-white/10 rounded-lg"
                  >
                    {product.active === 1 ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(product)}
                    className="text-white/40 hover:text-white hover:bg-white/10 rounded-lg"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteConfirmId(product.id)}
                    className="text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            {products?.length === 0 && (
              <div className="text-center py-20">
                <Package className="w-16 h-16 mx-auto mb-4 text-white/20" />
                <p className="text-white/40">Nenhum produto cadastrado ainda.</p>
                <Button 
                  onClick={openCreate} 
                  className="mt-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-xl"
                >
                  Criar primeiro produto
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dialog: Criar / Editar Produto */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) { setIsDialogOpen(false); setEditingId(null); setForm(emptyForm); setImagePreview(""); } }}>
        <DialogContent className="bg-[#141414] border-white/10 text-white max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl">
              {editingId !== null ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Imagem */}
            <div>
              <Label className="text-white/60 mb-2 block text-sm">Foto do Produto</Label>
              <div
                className="relative w-full h-40 rounded-xl border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center cursor-pointer hover:border-red-500/50 transition-colors overflow-hidden"
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2 text-white/40">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-sm">Enviando...</span>
                  </div>
                ) : imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ImagePlus className="w-8 h-8 text-white" />
                      <span className="text-white ml-2 text-sm">Trocar foto</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/40">
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-sm">Clique para adicionar foto</span>
                    <span className="text-xs text-white/30">JPG, PNG ou WEBP - max. 5MB</span>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>

            {/* Nome */}
            <div>
              <Label className="text-white/60 text-sm">Nome do Produto *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Ex: Xis Classico"
                className="bg-white/5 border-white/10 text-white mt-1 h-12 rounded-xl focus:border-red-500/50"
              />
            </div>

            {/* Descricao */}
            <div>
              <Label className="text-white/60 text-sm">Descricao</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Ingredientes, detalhes do produto..."
                className="bg-white/5 border-white/10 text-white mt-1 resize-none rounded-xl focus:border-red-500/50"
                rows={3}
              />
            </div>

            {/* Preco e Categoria */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white/60 text-sm">Preco (R$) *</Label>
                <Input
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="28.90"
                  type="text"
                  inputMode="decimal"
                  className="bg-white/5 border-white/10 text-white mt-1 h-12 rounded-xl focus:border-red-500/50"
                />
              </div>
              <div>
                <Label className="text-white/60 text-sm">Categoria *</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm((p) => ({ ...p, category: val }))}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white mt-1 h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1A1A1A] border-white/10 rounded-xl">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-white hover:bg-white/10 rounded-lg">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
              <Label className="text-white/60 text-sm">Status:</Label>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setForm((p) => ({ ...p, active: p.active === 1 ? 0 : 1 }))}
                className={`rounded-full px-4 ${
                  form.active === 1 
                    ? "bg-green-500/20 text-green-400 hover:bg-green-500/30" 
                    : "bg-white/5 text-white/40 hover:bg-white/10"
                }`}
              >
                {form.active === 1 ? "Ativo (visivel no site)" : "Inativo (oculto)"}
              </Button>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setIsDialogOpen(false)}
              className="border-white/10 text-white/60 hover:text-white hover:bg-white/10 rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSaving || isUploading}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-xl"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editingId !== null ? "Salvar Alteracoes" : "Criar Produto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Confirmar exclusao */}
      <Dialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="bg-[#141414] border-white/10 text-white max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-white">Remover Produto?</DialogTitle>
          </DialogHeader>
          <p className="text-white/50 text-sm">
            O produto sera ocultado do site. Voce pode reativa-lo depois clicando no icone de olho.
          </p>
          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setDeleteConfirmId(null)} 
              className="text-white/60 hover:text-white hover:bg-white/10 rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              onClick={() => deleteConfirmId !== null && deleteMutation.mutate(deleteConfirmId)}
              disabled={deleteMutation.isPending}
              className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/20 rounded-xl"
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
