import { useEffect, useState } from "react";
import { Check, Trash2, AlertCircle } from "lucide-react";

interface CartToastProps {
  message: string;
  description?: string;
  type?: "success" | "error" | "info";
  duration?: number;
  onClose?: () => void;
}

export function CartToast({
  message,
  description,
  type = "success",
  duration = 3000,
  onClose,
}: CartToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const bgColor = {
    success: "bg-green-50 border-green-200",
    error: "bg-red-50 border-red-200",
    info: "bg-blue-50 border-blue-200",
  }[type];

  const textColor = {
    success: "text-green-900",
    error: "text-red-900",
    info: "text-blue-900",
  }[type];

  const iconColor = {
    success: "text-green-600",
    error: "text-red-600",
    info: "text-blue-600",
  }[type];

  const Icon = {
    success: Check,
    error: Trash2,
    info: AlertCircle,
  }[type];

  return (
    <div
      className={`fixed bottom-4 right-4 ${bgColor} border rounded-lg shadow-lg p-4 flex items-start gap-3 animate-in slide-in-from-bottom-4 duration-300 max-w-sm`}
    >
      <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
      <div className="flex-1">
        <p className={`font-semibold ${textColor}`}>{message}</p>
        {description && (
          <p className={`text-sm ${textColor} opacity-75`}>{description}</p>
        )}
      </div>
    </div>
  );
}
