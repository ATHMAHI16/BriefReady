import React, { useEffect } from 'react';
import { Clock, Trash2, X } from 'lucide-react';
import type { BriefAnalysis } from '../types/brief';

interface HistoryDrawerProps {
  isOpen: boolean;
  history: BriefAnalysis[];
  onClose: () => void;
  onSelect: (item: BriefAnalysis) => void;
  onClearAll: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  history,
  onClose,
  onSelect,
  onClearAll,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="no-print animate-fade-in fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Saved brief history"
        className="animate-slide-in-right flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl shadow-black/60"
      >
        <div className="flex h-12 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="text-[13px] font-semibold text-text">Recent Brief Reviews</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="rounded-md p-1.5 text-subtle transition-colors hover:bg-surface-2 hover:text-text"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {history.length === 0 ? (
            <div className="mt-12 text-center">
              <p className="text-[13px] font-semibold text-text">No saved reviews yet</p>
              <p className="mt-1 text-xs text-subtle">
                Analyzed requests are automatically stored locally in your browser.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group flex flex-col items-start rounded-md border border-border bg-bg p-3 text-left transition-colors duration-150 hover:border-primary/40 hover:bg-surface-2"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-primary">
                      {item.clarityScore}% · {item.clarityLabel}
                    </span>
                    <span className="font-mono text-[11px] text-subtle">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs font-medium text-muted group-hover:text-text">
                    “{item.originalRequest}”
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="border-t border-border p-3">
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-conflicting/30 bg-conflicting/10 px-4 text-xs font-medium text-conflicting transition-colors hover:bg-conflicting/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
