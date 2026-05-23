import { Loader2 } from "lucide-react";

interface CartLoadingSpinnerProps {
  isLoading: boolean;
  message?: string;
}

export function CartLoadingSpinner({
  isLoading,
  message = "Adicionando ao carrinho...",
}: CartLoadingSpinnerProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-lg p-6 flex flex-col items-center gap-4 animate-in scale-in duration-300">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        <p className="text-gray-700 font-medium">{message}</p>
      </div>
    </div>
  );
}
