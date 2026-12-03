import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  HelpCircle,
  Quote,
  RefreshCw,
  SearchCheck,
  X,
} from 'lucide-react';
import type { AuditItem, AuditStatus, BriefAnalysis } from '../types/brief';

interface AnnotatedRequestPanelProps {
  analysis: BriefAnalysis;
  onReanalyze: (newText: string) => void;
}

export const AnnotatedRequestPanel: React.FC<AnnotatedRequestPanelProps> = ({
  analysis,
  onReanalyze,
}) => {
  const [filter, setFilter] = useState<'all' | AuditStatus>('all');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [isEditingOriginal, setIsEditingOriginal] = useState(false);
  const [draftOriginal, setDraftOriginal] = useState(analysis.originalRequest);

  const confirmedCount = analysis.auditItems.filter((i) => i.status === 'confirmed').length;
  const unclearCount = analysis.auditItems.filter((i) => i.status === 'unclear').length;
  const missingCount = analysis.auditItems.filter((i) => i.status === 'missing').length;

  const filteredItems =
    filter === 'all'
      ? analysis.auditItems
      : analysis.auditItems.filter((item) => item.status === filter);

  const handleSelectSpan = (auditItemId?: string) => {
    if (!auditItemId) return;
    setActiveItemId(auditItemId);
    const el = document.getElementById(auditItemId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSaveOriginal = () => {
    if (!draftOriginal.trim()) return;
    onReanalyze(draftOriginal);
    setIsEditingOriginal(false);
  };

  const renderStatusBadge = (status: AuditStatus) => {
    if (status === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1 rounded bg-verified/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-verified">
          <CheckCircle2 className="h-3 w-3" />
          Confirmed
        </span>
      );
    }
    if (status === 'unclear') {
      return (
        <span className="inline-flex items-center gap-1 rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary">
          <AlertTriangle className="h-3 w-3" />
          Unclear
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded bg-conflicting/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-conflicting">
        <HelpCircle className="h-3 w-3" />
        Missing
      </span>
    );
  };

  return (
    <section id="audit-panel" className="flex flex-col gap-4">
      {/* Original Request Card */}
      <div className="animate-fade-in-up rounded-lg border border-border bg-surface">
        <div className="flex min-h-11 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Quote className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-[13px] font-semibold text-text">
              Original Request
            </h2>
          </div>

          {!isEditingOriginal ? (
            <button
              type="button"
              onClick={() => {
                setDraftOriginal(analysis.originalRequest);
                setIsEditingOriginal(true);
              }}
              className="no-print inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-muted transition-colors duration-150 hover:text-text"
            >
              <Edit3 className="h-3 w-3" />
              Edit &amp; Re-analyze
            </button>
          ) : (
            <div className="no-print flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditingOriginal(false)}
                className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-muted hover:text-text"
              >
                <X className="h-3 w-3" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveOriginal}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <RefreshCw className="h-3 w-3" />
                Update
              </button>
            </div>
          )}
        </div>

        <div className="p-4">
          {isEditingOriginal ? (
            <textarea
              rows={5}
              value={draftOriginal}
              onChange={(e) => setDraftOriginal(e.target.value)}
              className="w-full rounded-md border border-primary/50 bg-bg p-3 text-[13px] leading-relaxed text-text focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            />
          ) : (
            <div className="rounded-md border border-border bg-bg p-3.5 text-[13px] leading-7 text-text whitespace-pre-wrap">
              {analysis.spans.map((span, idx) => {
                if (span.status === 'plain') {
                  return <React.Fragment key={idx}>{span.text}</React.Fragment>;
                }
                const isHighlighted = activeItemId === span.auditItemId;
                const style =
                  span.status === 'confirmed'
                    ? 'bg-verified/15 text-verified border-b border-verified hover:bg-verified/25'
                    : 'bg-primary/15 text-primary border-b border-primary hover:bg-primary/25';

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSpan(span.auditItemId)}
                    title={span.tooltip}
                    className={`mx-0.5 inline rounded px-1 py-0.5 text-left font-medium transition-colors duration-150 ${style} ${
                      isHighlighted ? 'ring-1 ring-primary ring-offset-1 ring-offset-bg' : ''
                    }`}
                  >
                    {span.text}
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-subtle">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-verified" />
              Confirmed ({confirmedCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" />
              Unclear ({unclearCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-conflicting" />
              Missing ({missingCount})
            </span>
          </div>
        </div>
      </div>

      {/* Requirement Audit Card */}
      <div className="animate-fade-in-up stagger-1 rounded-lg border border-border bg-surface">
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <SearchCheck className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-[13px] font-semibold text-text">
              Requirement Audit
            </h2>
          </div>

          <div className="no-print flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'all', label: 'All', count: analysis.auditItems.length },
                { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
                { id: 'unclear', label: 'Unclear', count: unclearCount },
                { id: 'missing', label: 'Missing', count: missingCount },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  filter === tab.id
                    ? 'bg-surface-2 text-text ring-1 ring-border'
                    : 'text-subtle hover:bg-surface-2/60 hover:text-muted'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] text-subtle">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex max-h-[500px] flex-col divide-y divide-border/60 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <p className="p-6 text-center text-xs text-subtle">
              No items in this category.
            </p>
          ) : (
            filteredItems.map((item: AuditItem, idx: number) => {
              const isActive = activeItemId === item.id;
              return (
                <div
                  key={item.id}
                  id={item.id}
                  onClick={() => setActiveItemId(item.id)}
                  style={{ animationDelay: `${Math.min(idx * 35, 210)}ms` }}
                  className={`animate-fade-in-up cursor-pointer px-4 py-3 transition-colors duration-150 ${
                    isActive
                      ? 'animate-pulse-highlight bg-surface-2'
                      : 'hover:bg-surface-2/50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {renderStatusBadge(item.status)}
                    <span className="rounded bg-bg px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="mt-2 text-[13px] font-semibold text-text">
                    {item.title}
                  </h3>

                  {item.quote && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
                      <span className="text-subtle">Quoted:</span>
                      <span>“{item.quote}”</span>
                    </div>
                  )}

                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {item.explanation}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
