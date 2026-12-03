import React from 'react';
import { Copy, History, Plus, ShieldCheck } from 'lucide-react';
import type { BriefAnalysis } from '../types/brief';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  analysis: BriefAnalysis | null;
  historyCount: number;
  onOpenHistory: () => void;
  onResetToInput: () => void;
  onCopyQuestions?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  analysis,
  historyCount,
  onOpenHistory,
  onResetToInput,
  onCopyQuestions,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 bg-bg/95 backdrop-blur-[2px]">
      <div className="flex h-12 items-center justify-between gap-3 border-b border-border px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onResetToInput}
            className="lg:hidden focus:outline-none"
          >
            <BrandLogo />
          </button>

          <div className="hidden items-center gap-2 text-[13px] font-medium text-muted lg:flex">
            <span className="text-subtle">BriefReady</span>
            <span className="text-border">/</span>
            <span className="text-text">
              {analysis ? 'Brief Review & Scope Audit' : 'Collect Project Request'}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {analysis && onCopyQuestions && (
            <button
              type="button"
              onClick={onCopyQuestions}
              className="hidden h-7 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-2 sm:inline-flex"
            >
              <Copy className="h-3.5 w-3.5 text-subtle" />
              <span>Copy Client Questions</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-surface px-2.5 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-2"
          >
            <History className="h-3.5 w-3.5 text-subtle" />
            <span>History</span>
            {historyCount > 0 && (
              <span className="rounded bg-surface-2 px-1 font-mono text-[10px] text-muted">
                {historyCount}
              </span>
            )}
          </button>

          {analysis && (
            <button
              type="button"
              onClick={onResetToInput}
              className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-transparent bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Request</span>
              <span className="sm:hidden">New</span>
            </button>
          )}
        </div>
      </div>

      {/* Slim Amber Policy Banner (matching Baton /trust role strip) */}
      <div className="flex h-7 items-center justify-between border-b border-primary/30 bg-primary/10 px-4 text-xs text-primary md:px-6">
        <span className="truncate font-medium">
          {analysis
            ? 'Review active · Only explicitly stated phrases are confirmed · Unresolved fields stay marked To be confirmed'
            : 'Local review engine · Separates confirmed requirements from vague wording and missing decisions'}
        </span>
        <span className="hidden shrink-0 items-center gap-1 font-mono text-[11px] text-primary/90 md:inline-flex">
          <ShieldCheck className="h-3 w-3" />
          No assumptions invented
        </span>
      </div>
    </header>
  );
};
