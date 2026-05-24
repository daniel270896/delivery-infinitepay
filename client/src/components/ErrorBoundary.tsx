import { cn } from "@/lib/utils";
import { AlertTriangle, RotateCcw, ArrowLeft } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    console.error("[ErrorBoundary]", error);
    // Auto-reset after 3 seconds for transient DOM errors
    if (
      error.message.includes("insertBefore") ||
      error.message.includes("removeChild") ||
      error.message.includes("NotFoundError")
    ) {
      setTimeout(() => {
        this.setState({ hasError: false, error: null });
      }, 500);
    }
  }

  render() {
    if (this.state.hasError) {
      const isTransient =
        this.state.error?.message.includes("insertBefore") ||
        this.state.error?.message.includes("removeChild") ||
        this.state.error?.message.includes("NotFoundError");

      if (isTransient) {
        // For transient DOM errors, show a brief loading state instead of crash screen
        return (
          <div className="flex items-center justify-center min-h-screen bg-slate-900">
            <div className="flex flex-col items-center gap-4 text-white">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-400">Carregando...</p>
            </div>
          </div>
        );
      }

      return (
        <div className="flex items-center justify-center min-h-screen p-8 bg-slate-900">
          <div className="flex flex-col items-center w-full max-w-md p-8 text-white">
            <AlertTriangle
              size={48}
              className="text-red-400 mb-6 flex-shrink-0"
            />

            <h2 className="text-xl font-bold mb-2 text-center">Ops! Algo deu errado.</h2>
            <p className="text-slate-400 text-sm text-center mb-6">
              Ocorreu um erro inesperado. Por favor, tente novamente.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => window.history.back()}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg",
                  "bg-slate-700 text-white",
                  "hover:bg-slate-600 cursor-pointer transition-colors"
                )}
              >
                <ArrowLeft size={16} />
                Voltar
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.reload();
                }}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg",
                  "bg-red-600 text-white",
                  "hover:bg-red-500 cursor-pointer transition-colors"
                )}
              >
                <RotateCcw size={16} />
                Recarregar
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
