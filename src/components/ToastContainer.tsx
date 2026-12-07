import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  X,
} from 'lucide-react';
import { ToastNotification } from '../types/workshop';

interface ToastContainerProps {
  toasts: ToastNotification[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isHigh = toast.priority === 'high';
        const isStock = toast.category === 'stock_reorder';
        const isJobComplete = toast.category === 'job_complete';
        const isRestock = toast.category === 'restock';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-lg border shadow-lg p-3.5 flex items-start gap-3 transition-transform duration-150 ${
              isHigh
                ? 'bg-[#1F1D1C] border-red-500/60 text-white'
                : 'bg-white border-stone-200 text-[#1F1D1C]'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isStock ? (
                <AlertTriangle className="h-4 w-4 text-red-400" />
              ) : isJobComplete ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : isRestock ? (
                <PackageCheck className="h-4 w-4 text-[#059669]" />
              ) : (
                <ArrowRight className="h-4 w-4 text-[#D97F5D]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div
                className={`text-xs font-bold ${
                  isHigh ? 'text-white' : 'text-[#1F1D1C]'
                }`}
              >
                {toast.title}
              </div>
              <p
                className={`text-xs mt-0.5 leading-snug ${
                  isHigh ? 'text-stone-300' : 'text-stone-600'
                }`}
              >
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className={`p-1 rounded shrink-0 transition-colors ${
                isHigh
                  ? 'text-stone-400 hover:text-white hover:bg-[#2F2B29]'
                  : 'text-stone-400 hover:text-stone-700 hover:bg-stone-100'
              }`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
