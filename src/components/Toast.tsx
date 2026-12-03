import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onDismiss }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print animate-toast-in fixed bottom-14 right-4 z-50 flex items-center gap-2.5 rounded-full border border-border bg-surface-2 px-3.5 py-2 text-[13px] font-medium text-text shadow-lg shadow-black/40"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-verified" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-0.5 rounded-full p-0.5 text-subtle transition-colors hover:bg-surface hover:text-text"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
