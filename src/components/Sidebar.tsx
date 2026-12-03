import React from 'react';
import {
  ClipboardList,
  Download,
  FileText,
  History,
  ListChecks,
  MessageSquare,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import type { BriefAnalysis } from '../types/brief';
import { BrandLogo } from './BrandLogo';

export type WorkspaceTab = 'brief' | 'checklist' | 'questions' | 'export';

interface SidebarProps {
  analysis: BriefAnalysis | null;
  activeTab: WorkspaceTab;
  historyCount: number;
  onSelectCollect: () => void;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenHistory: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  analysis,
  activeTab,
  historyCount,
  onSelectCollect,
  onSelectTab,
  onOpenHistory,
}) => {
  const navItems: Array<{
    id: 'collect' | 'audit' | WorkspaceTab;
    step: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    disabled?: boolean;
    count?: string;
  }> = [
    {
      id: 'collect',
      step: '1',
      label: 'Collect request',
      icon: ClipboardList,
    },
    {
      id: 'audit',
      step: '2',
      label: 'Requirement audit',
      icon: SearchCheck,
      disabled: !analysis,
      count: analysis ? `${analysis.auditItems.length}` : undefined,
    },
    {
      id: 'brief',
      step: '3',
      label: 'Draft brief',
      icon: FileText,
      disabled: !analysis,
      count: analysis
        ? `${analysis.briefFields.filter((f) => f.isTbc).length} TBC`
        : undefined,
    },
    {
      id: 'checklist',
      step: '4',
      label: 'Deliverables',
      icon: ListChecks,
      disabled: !analysis,
      count: analysis
        ? `${analysis.checklist.filter((c) => c.checked).length}/${analysis.checklist.length}`
        : undefined,
    },
    {
      id: 'questions',
      step: '5',
      label: 'Client questions',
      icon: MessageSquare,
      disabled: !analysis,
      count: analysis
        ? `${analysis.questions.filter((q) => q.selected).length}`
        : undefined,
    },
    {
      id: 'export',
      step: '6',
      label: 'Export & copy',
      icon: Download,
      disabled: !analysis,
    },
  ];

  const isNavActive = (id: string) => {
    if (!analysis) return id === 'collect';
    return id === activeTab;
  };

  const handleNavClick = (id: 'collect' | 'audit' | WorkspaceTab) => {
    if (id === 'collect') {
      onSelectCollect();
      return;
    }
    if (!analysis) return;
    if (id === 'audit') {
      const el = document.getElementById('audit-panel');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    onSelectTab(id);
  };

  return (
    <aside className="no-print sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col border-r border-border bg-surface lg:flex">
      {/* Brand Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-4">
        <button
          type="button"
          onClick={onSelectCollect}
          className="focus:outline-none"
        >
          <BrandLogo />
        </button>
        <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-medium text-subtle">
          local
        </span>
      </div>

      {/* Active Request Summary */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[13px] font-semibold text-text">
            {analysis ? 'Active Review' : 'New Request'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-muted">
            <span
              className={`size-1.5 rounded-full ${
                !analysis
                  ? 'bg-subtle'
                  : analysis.clarityScore >= 72
                    ? 'bg-verified'
                    : analysis.clarityScore >= 42
                      ? 'bg-primary'
                      : 'bg-conflicting'
              }`}
            />
            {analysis ? `${analysis.clarityScore}%` : 'ready'}
          </span>
        </div>
        <p className="mt-1 truncate text-xs text-subtle">
          {analysis
            ? `“${analysis.originalRequest}”`
            : 'Paste a client message to start'}
        </p>
      </div>

      {/* Workflow Navigation */}
      <div className="flex-1 overflow-y-auto px-2 py-3">
        <div className="mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">
          Workflow
        </div>
        <nav className="flex flex-col gap-0.5" aria-label="Workflow steps">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors duration-150 ${
                  active
                    ? 'bg-surface-2 font-medium text-text'
                    : item.disabled
                      ? 'cursor-not-allowed text-subtle/45'
                      : 'text-muted hover:bg-surface-2/60 hover:text-text'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1 bottom-1 w-[2px] rounded-r bg-primary" />
                )}
                <span className="flex min-w-0 items-center gap-2">
                  <span className="w-3 font-mono text-[10px] text-subtle">
                    {item.step}
                  </span>
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-primary' : 'text-subtle'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count && (
                  <span className="ml-2 shrink-0 rounded bg-bg/70 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-5 mb-2 px-2 text-[11px] font-medium uppercase tracking-[0.08em] text-subtle">
          Workspace
        </div>
        <button
          type="button"
          onClick={onOpenHistory}
          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] text-muted transition-colors duration-150 hover:bg-surface-2/60 hover:text-text"
        >
          <span className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-subtle" />
            <span>Saved reviews</span>
          </span>
          <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
            {historyCount}
          </span>
        </button>
      </div>

      {/* Bottom Privacy Status */}
      <div className="border-t border-border px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-subtle">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-verified" />
          <span>100% local · No external AI</span>
        </div>
      </div>
    </aside>
  );
};
