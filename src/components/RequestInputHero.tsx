import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eraser,
  HelpCircle,
  Terminal,
} from 'lucide-react';
import { REQUEST_PRESETS } from '../data/presets';

interface RequestInputHeroProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze: (textOverride?: string) => void;
}

export const RequestInputHero: React.FC<RequestInputHeroProps> = ({
  value,
  onChange,
  onAnalyze,
}) => {
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && value.trim()) {
      e.preventDefault();
      onAnalyze();
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-6 pb-12 md:px-6">
      {/* Page Header */}
      <div className="animate-fade-in-up mb-6 flex flex-col gap-2">
        <h1 className="font-serif text-[26px] font-semibold leading-tight tracking-tight text-text sm:text-[30px]">
          Turn vague project requests into clear draft briefs.
        </h1>
        <p className="max-w-3xl text-[13px] leading-relaxed text-muted">
          Paste a client email, chat message, or short ping. BriefReady separates{' '}
          <span className="font-medium text-verified">confirmed requirements</span> from{' '}
          <span className="font-medium text-primary">unclear wording</span> and{' '}
          <span className="font-medium text-conflicting">missing decisions</span>—quoting the
          original text and marking unresolved fields as <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs text-text">To be confirmed</code>.
        </p>
      </div>

      {/* Main Input Card */}
      <div className="animate-fade-in-up stagger-1 rounded-lg border border-border bg-surface">
        <div className="flex min-h-11 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <label
            htmlFor="project-request-input"
            className="flex items-center gap-2 text-[13px] font-semibold text-text"
          >
            <Terminal className="h-3.5 w-3.5 text-primary" />
            <span>Paste Client Project Request</span>
          </label>
          <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-subtle">
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
        </div>

        <div className="p-4">
          <textarea
            id="project-request-input"
            rows={6}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Example: Build a modern website quickly — or paste a full client email or Slack message here..."
            className="w-full resize-y rounded-md border border-border bg-bg p-3.5 text-[13px] leading-relaxed text-text placeholder:text-subtle focus:border-primary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:text-sm"
          />

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {value.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-3 text-xs font-medium text-muted transition-colors duration-150 hover:text-text"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
              <span className="hidden text-xs text-subtle sm:inline">
                Shortcut:{' '}
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  Ctrl
                </kbd>{' '}
                +{' '}
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                  Enter
                </kbd>
              </span>
            </div>

            <button
              type="button"
              disabled={!value.trim()}
              onClick={() => onAnalyze()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-transparent bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-subtle"
            >
              <span>Analyze Request</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Sample Presets */}
        <div className="border-t border-border px-4 py-3.5">
          <div className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">
            Sample Requests
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {REQUEST_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onChange(preset.text);
                  onAnalyze(preset.text);
                }}
                className="group flex flex-col items-start rounded-md border border-border bg-bg p-3 text-left transition-colors duration-150 hover:border-primary/40 hover:bg-surface-2"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-text group-hover:text-primary">
                    {preset.label}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      preset.badge === 'Vague'
                        ? 'bg-conflicting/12 text-conflicting'
                        : preset.badge === 'Mixed'
                          ? 'bg-primary/12 text-primary'
                          : preset.badge === 'Detailed'
                            ? 'bg-single/12 text-single'
                            : 'bg-verified/12 text-verified'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-subtle">
                  “{preset.text}”
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column Capability Strip */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="animate-fade-in-up stagger-2 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-verified">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <h2 className="text-[13px] font-semibold text-text">Confirmed Scope</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Extracts stated deliverables, features, dates, and responsibilities with exact phrase citations.
          </p>
        </div>

        <div className="animate-fade-in-up stagger-3 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-primary">
            <AlertTriangle className="h-3.5 w-3.5" />
            <h2 className="text-[13px] font-semibold text-text">Unclear Wording</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Flags subjective terms like “modern”, “simple”, or “ASAP” before assumptions enter estimates.
          </p>
        </div>

        <div className="animate-fade-in-up stagger-4 rounded-lg border border-border bg-surface p-4">
          <div className="flex items-center gap-2 text-conflicting">
            <HelpCircle className="h-3.5 w-3.5" />
            <h2 className="text-[13px] font-semibold text-text">Client Questions</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Produces an editable brief marked “To be confirmed” plus prioritised questions ready to copy.
          </p>
        </div>
      </div>
    </main>
  );
};
