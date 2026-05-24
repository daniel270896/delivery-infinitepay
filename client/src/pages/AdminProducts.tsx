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
import { Plus, Pencil, Trash2, ImagePlus, Package, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

const CATEGORIES = [
  "Xis Clássicos",
  "Hambúrguer",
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
  price: string; // em reais (ex: "28.90")
  category: string;
  imageUrl: string;
  active: number;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  category: "Xis Clássicos",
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
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto mb-4 text-slate-500" />
          <h2 className="text-2xl font-bold mb-2">Acesso Restrito</h2>
          <p className="text-slate-400 mb-6">Use o botão ⚙ no canto inferior esquerdo do site para fazer login como administrador.</p>
          <Button onClick={() => navigate("/")} variant="outline">Voltar ao início</Button>
        </div>
      </div>
    );
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Imagem muito grande. Máximo 5MB.");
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
      toast.error("Preço inválido");
      return;
    }
    if (!form.name.trim()) {
      toast.error("Nome é obrigatório");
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
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-700">
        <div className="container flex items-center justify-between h-16 gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1 sm:gap-2 text-slate-300 px-2 sm:px-3">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar ao site</span>
          </Button>
          <h1 className="text-base sm:text-xl font-bold text-red-500 flex items-center gap-2">
            <Package className="w-5 h-5" />
            <span className="hidden xs:inline">Gerenciar </span>Produtos
          </h1>
          <Button onClick={openCreate} className="bg-red-600 hover:bg-red-700 gap-1 sm:gap-2 px-2 sm:px-4">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Produto</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </div>
      </header>

      <div className="container max-w-6xl mx-auto py-8 px-4">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-slate-800 border-slate-700 p-4 text-center">
            <p className="text-3xl font-bold text-white">{products?.length ?? 0}</p>
            <p className="text-slate-400 text-sm mt-1">Total de Produtos</p>
          </Card>
          <Card className="bg-slate-800 border-slate-700 p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{activeProducts.length}</p>
            <p className="text-slate-400 text-sm mt-1">Ativos (visíveis)</p>
          </Card>
          <Card className="bg-slate-800 border-slate-700 p-4 text-center">
            <p className="text-3xl font-bold text-slate-500">{inactiveProducts.length}</p>
            <p className="text-slate-400 text-sm mt-1">Inativos (ocultos)</p>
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
                className={`bg-slate-800 border-slate-700 p-4 flex items-center gap-4 transition-opacity ${
                  product.active === 0 ? "opacity-50" : ""
                }`}
              >
                {/* Imagem */}
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-700 flex-shrink-0">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-slate-500" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-white truncate">{product.name}</h3>
                    <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">
                      {product.category}
                    </Badge>
                    {product.active === 0 && (
                      <Badge variant="outline" className="text-xs border-red-800 text-red-400">
                        Inativo
                      </Badge>
                    )}
                  </div>
                  <p className="text-slate-400 text-sm truncate mt-0.5">{product.description}</p>
                  <p className="text-red-400 font-bold mt-1">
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
                    className="text-slate-400 hover:text-white"
                  >
                    {product.active === 1 ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(product)}
                    className="text-slate-400 hover:text-white"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteConfirmId(product.id)}
                    className="text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            {products?.length === 0 && (
              <div className="text-center py-20 text-slate-500">
                <Package className="w-12 h-12 mx-auto mb-4" />
                <p>Nenhum produto cadastrado ainda.</p>
                <Button onClick={openCreate} className="mt-4 bg-red-600 hover:bg-red-700">
                  Criar primeiro produto
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dialog: Criar / Editar Produto */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) { setIsDialogOpen(false); setEditingId(null); setForm(emptyForm); setImagePreview(""); } }}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingId !== null ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Imagem */}
            <div>
              <Label className="text-slate-300 mb-2 block">Foto do Produto</Label>
              <div
                className="relative w-full h-40 rounded-lg border-2 border-dashed border-slate-600 bg-slate-700 flex items-center justify-center cursor-pointer hover:border-red-500 transition-colors overflow-hidden"
                onClick={() => fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-sm">Enviando...</span>
                  </div>
                ) : imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                      <ImagePlus className="w-8 h-8 text-white" />
                      <span className="text-white ml-2 text-sm">Trocar foto</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-sm">Clique para adicionar foto</span>
                    <span className="text-xs text-slate-500">JPG, PNG ou WEBP — máx. 5MB</span>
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
              <Label className="text-slate-300">Nome do Produto *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Ex: Xis Clássico"
                className="bg-slate-700 border-slate-600 text-white mt-1"
              />
            </div>

            {/* Descrição */}
            <div>
              <Label className="text-slate-300">Descrição</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Ingredientes, detalhes do produto..."
                className="bg-slate-700 border-slate-600 text-white mt-1 resize-none"
                rows={3}
              />
            </div>

            {/* Preço e Categoria */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-300">Preço (R$) *</Label>
                <Input
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="28.90"
                  type="text"
                  inputMode="decimal"
                  className="bg-slate-700 border-slate-600 text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-slate-300">Categoria *</Label>
                <Select
                  value={form.category}
                  onValueChange={(val) => setForm((p) => ({ ...p, category: val }))}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-white hover:bg-slate-600">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-3">
              <Label className="text-slate-300">Status:</Label>
              <Button
                type="button"
                size="sm"
                variant={form.active === 1 ? "default" : "outline"}
                onClick={() => setForm((p) => ({ ...p, active: p.active === 1 ? 0 : 1 }))}
                className={form.active === 1 ? "bg-green-600 hover:bg-green-700" : "border-slate-600 text-slate-400"}
              >
                {form.active === 1 ? "✅ Ativo (visível no site)" : "🔴 Inativo (oculto)"}
              </Button>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              className="border-slate-600 text-slate-300"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSaving || isUploading}
              className="bg-red-600 hover:bg-red-700"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {editingId !== null ? "Salvar Alterações" : "Criar Produto"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Confirmar exclusão */}
      <Dialog open={deleteConfirmId !== null} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Remover Produto?</DialogTitle>
          </DialogHeader>
          <p className="text-slate-400 text-sm">
            O produto será ocultado do site. Você pode reativá-lo depois clicando no ícone de olho.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)} className="border-slate-600 text-slate-300">
              Cancelar
            </Button>
            <Button
              onClick={() => deleteConfirmId !== null && deleteMutation.mutate(deleteConfirmId)}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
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
