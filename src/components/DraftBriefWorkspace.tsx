import React, { useState } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  Download,
  Edit2,
  FileText,
  ListChecks,
  Mail,
  MessageSquare,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import type {
  BriefAnalysis,
  BriefField,
  ChecklistItem,
  ClientQuestion,
  PriorityLevel,
} from '../types/brief';
import {
  copyTextSafely,
  downloadTextFile,
  formatBriefAsMarkdown,
  formatChecklistAsText,
  formatQuestionsForClient,
} from '../utils/exportBrief';
import type { WorkspaceTab } from './Sidebar';

interface DraftBriefWorkspaceProps {
  analysis: BriefAnalysis;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onUpdateBriefFields: (fields: BriefField[]) => void;
  onUpdateChecklist: (items: ChecklistItem[]) => void;
  onUpdateQuestions: (questions: ClientQuestion[]) => void;
  onNotify: (msg: string) => void;
}

export const DraftBriefWorkspace: React.FC<DraftBriefWorkspaceProps> = ({
  analysis,
  activeTab,
  onTabChange,
  onUpdateBriefFields,
  onUpdateChecklist,
  onUpdateQuestions,
  onNotify,
}) => {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [editingFieldValue, setEditingFieldValue] = useState('');
  const [newChecklistText, setNewChecklistText] = useState('');
  const [newQuestionText, setNewQuestionText] = useState('');
  const [questionFormat, setQuestionFormat] = useState<'email' | 'chat'>('email');
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [editingQuestionValue, setEditingQuestionValue] = useState('');

  const copyToClipboard = async (text: string, label: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      onNotify(`${label} copied to clipboard`);
    } else {
      onNotify(`Could not access clipboard — please copy manually from Export tab`);
    }
  };

  // --- Draft Brief Handlers ---
  const startEditField = (field: BriefField) => {
    setEditingFieldId(field.id);
    setEditingFieldValue(field.isTbc ? '' : field.value);
  };

  const saveEditField = (fieldId: string) => {
    const trimmed = editingFieldValue.trim();
    const updated = analysis.briefFields.map((f) => {
      if (f.id !== fieldId) return f;
      if (!trimmed || /^to be confirmed/i.test(trimmed)) {
        return { ...f, value: 'To be confirmed', isTbc: true };
      }
      return { ...f, value: trimmed, isTbc: false };
    });
    onUpdateBriefFields(updated);
    setEditingFieldId(null);
    onNotify('Brief field updated');
  };

  // --- Checklist Handlers ---
  const toggleChecklistItem = (id: string) => {
    onUpdateChecklist(
      analysis.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const deleteChecklistItem = (id: string) => {
    onUpdateChecklist(analysis.checklist.filter((item) => item.id !== id));
  };

  const addChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newChecklistText.trim();
    if (!trimmed) return;
    const newItem: ChecklistItem = {
      id: `chk-custom-${Date.now()}`,
      text: trimmed,
      checked: false,
      status: 'confirmed',
    };
    onUpdateChecklist([...analysis.checklist, newItem]);
    setNewChecklistText('');
    onNotify('Deliverable added to checklist');
  };

  // --- Client Questions Handlers ---
  const toggleQuestionSelected = (id: string) => {
    onUpdateQuestions(
      analysis.questions.map((q) =>
        q.id === id ? { ...q, selected: !q.selected } : q
      )
    );
  };

  const startEditQuestion = (q: ClientQuestion) => {
    setEditingQuestionId(q.id);
    setEditingQuestionValue(q.question);
  };

  const saveEditQuestion = (id: string) => {
    const trimmed = editingQuestionValue.trim();
    if (!trimmed) return;
    onUpdateQuestions(
      analysis.questions.map((q) => (q.id === id ? { ...q, question: trimmed } : q))
    );
    setEditingQuestionId(null);
    onNotify('Question updated');
  };

  const deleteQuestion = (id: string) => {
    onUpdateQuestions(analysis.questions.filter((q) => q.id !== id));
  };

  const addCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newQuestionText.trim();
    if (!trimmed) return;
    const newQ: ClientQuestion = {
      id: `q-custom-${Date.now()}`,
      priority: 'medium',
      question: trimmed,
      reason: 'Added by you',
      selected: true,
    };
    onUpdateQuestions([...analysis.questions, newQ]);
    setNewQuestionText('');
    onNotify('Custom question added');
  };

  const priorityBadge = (priority: PriorityLevel) => {
    if (priority === 'high') {
      return (
        <span className="rounded bg-conflicting/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-conflicting">
          High
        </span>
      );
    }
    if (priority === 'medium') {
      return (
        <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-primary">
          Medium
        </span>
      );
    }
    return (
      <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-subtle">
        Low
      </span>
    );
  };

  const tbcCount = analysis.briefFields.filter((f) => f.isTbc).length;
  const selectedQuestionsCount = analysis.questions.filter((q) => q.selected).length;
  const completedChecklistCount = analysis.checklist.filter((c) => c.checked).length;

  return (
    <section className="animate-fade-in-up stagger-1 flex flex-col rounded-lg border border-border bg-surface">
      {/* Baton-Style Horizontal Tab Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-1 sm:flex-nowrap sm:py-0">
        <nav
          className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 sm:flex-nowrap"
          aria-label="Brief workspace tabs"
        >
          {(
            [
              {
                id: 'brief',
                label: 'Draft Brief',
                shortLabel: 'Brief',
                icon: FileText,
                badge: tbcCount > 0 ? `${tbcCount} TBC` : 'Ready',
              },
              {
                id: 'checklist',
                label: 'Checklist',
                shortLabel: 'Checklist',
                icon: ListChecks,
                badge: `${completedChecklistCount}/${analysis.checklist.length}`,
              },
              {
                id: 'questions',
                label: 'Client Questions',
                shortLabel: 'Questions',
                icon: MessageSquare,
                badge: `${selectedQuestionsCount}`,
              },
              {
                id: 'export',
                label: 'Export',
                shortLabel: 'Export',
                icon: Download,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative -mb-px inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 text-[13px] transition-colors duration-150 ${
                  isActive
                    ? 'border-primary font-medium text-text'
                    : 'border-transparent text-subtle hover:text-text'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-primary' : 'text-subtle'}`} />
                <span>
                  {tab.id === 'brief' ? (
                    <>
                      <span className="hidden xl:inline">Draft{' '}</span>Brief
                    </>
                  ) : tab.id === 'questions' ? (
                    <>
                      <span className="hidden xl:inline">Client{' '}</span>Questions
                    </>
                  ) : (
                    tab.label
                  )}
                </span>
                {'badge' in tab && tab.badge && (
                  <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => copyToClipboard(formatBriefAsMarkdown(analysis), 'Full draft brief')}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-text transition-colors duration-150 hover:border-primary/40 hover:text-primary"
        >
          <Copy className="h-3.5 w-3.5 text-subtle" />
          <span className="hidden xl:inline">Copy Brief</span>
          <span className="xl:hidden">Copy</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-4 md:p-5">
        {/* TAB 1: DRAFT BRIEF */}
        {activeTab === 'brief' && (
          <div className="animate-scale-in flex flex-col gap-3">
            <div>
              <h2 className="text-[13px] font-semibold text-text">
                Editable Project Brief
              </h2>
              <p className="mt-0.5 text-xs text-subtle">
                Only explicitly stated details are filled in. Click any field to edit or resolve a “To be confirmed” item.
              </p>
            </div>

            <div className="divide-y divide-border/60 rounded-md border border-border bg-bg">
              {analysis.briefFields.map((field) => {
                const isEditing = editingFieldId === field.id;
                return (
                  <div
                    key={field.id}
                    className="flex flex-col gap-2 px-4 py-3 transition-colors duration-150 hover:bg-surface/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-subtle">
                        {field.label}
                      </span>

                      <div className="flex items-center gap-2">
                        {field.isTbc ? (
                          <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-primary">
                            To be confirmed
                          </span>
                        ) : (
                          <span className="rounded bg-verified/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-verified">
                            Confirmed
                          </span>
                        )}

                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => startEditField(field)}
                            aria-label={`Edit ${field.label}`}
                            className="no-print inline-flex h-6 items-center gap-1 rounded border border-border bg-surface-2 px-2 text-[11px] font-medium text-muted transition-colors hover:text-text"
                          >
                            <Edit2 className="h-3 w-3" />
                            <span>{field.isTbc ? 'Fill in' : 'Edit'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={editingFieldValue}
                          onChange={(e) => setEditingFieldValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEditField(field.id);
                            if (e.key === 'Escape') setEditingFieldId(null);
                          }}
                          placeholder="Enter confirmed detail (leave blank for To be confirmed)"
                          autoFocus
                          className="h-8 flex-1 rounded-md border border-primary/60 bg-surface px-3 text-[13px] text-text placeholder:text-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => saveEditField(field.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingFieldId(null)}
                            className="h-8 rounded-md border border-border bg-surface-2 px-3 text-xs font-medium text-muted hover:text-text"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className={`text-[13px] leading-relaxed ${
                          field.isTbc ? 'italic text-subtle' : 'font-medium text-text'
                        }`}
                      >
                        {field.value}
                      </p>
                    )}

                    {field.sourceQuote && !isEditing && (
                      <div className="text-[11px] text-subtle">
                        Source quote:{' '}
                        <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-muted">
                          “{field.sourceQuote}”
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: DELIVERABLES CHECKLIST */}
        {activeTab === 'checklist' && (
          <div className="animate-scale-in flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-semibold text-text">
                  Deliverables &amp; Confirmation Checklist
                </h2>
                <p className="mt-0.5 text-xs text-subtle">
                  Track confirmed deliverables and unresolved items before kickoff.
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(formatChecklistAsText(analysis), 'Checklist')}
                className="no-print inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-text hover:border-primary/40"
              >
                <Copy className="h-3.5 w-3.5 text-subtle" />
                Copy Checklist
              </button>
            </div>

            <div className="flex flex-col divide-y divide-border/60 rounded-md border border-border bg-bg">
              {analysis.checklist.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-150 ${
                    item.checked ? 'opacity-60' : 'hover:bg-surface/60'
                  }`}
                >
                  <label className="flex flex-1 cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleChecklistItem(item.id)}
                      className="mt-0.5 h-4 w-4 rounded border-border bg-surface accent-[#ff7e38]"
                    />
                    <div className="flex flex-col gap-1">
                      <span
                        className={`text-[13px] font-medium ${
                          item.checked ? 'line-through text-subtle' : 'text-text'
                        }`}
                      >
                        {item.text}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status === 'confirmed' ? (
                          <span className="rounded bg-verified/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-verified">
                            Confirmed
                          </span>
                        ) : (
                          <span className="rounded bg-primary/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary">
                            To be confirmed
                          </span>
                        )}
                        {item.quote && (
                          <span className="font-mono text-[10px] text-subtle">
                            “{item.quote}”
                          </span>
                        )}
                      </div>
                    </div>
                  </label>

                  <button
                    type="button"
                    onClick={() => deleteChecklistItem(item.id)}
                    aria-label="Remove checklist item"
                    className="no-print rounded p-1 text-subtle transition-colors hover:bg-conflicting/12 hover:text-conflicting"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addChecklistItem} className="no-print flex gap-2">
              <input
                type="text"
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                placeholder="Add a deliverable or verification item..."
                className="h-8 flex-1 rounded-md border border-border bg-bg px-3 text-[13px] text-text placeholder:text-subtle focus:border-primary/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newChecklistText.trim()}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:bg-surface-2 disabled:text-subtle"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: CLIENT QUESTIONS */}
        {activeTab === 'questions' && (
          <div className="animate-scale-in flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[13px] font-semibold text-text">
                  Prioritised Questions for Client
                </h2>
                <p className="mt-0.5 text-xs text-subtle">
                  Select, edit, and copy these questions to clarify scope before starting work.
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-md border border-border bg-bg p-0.5">
                  <button
                    type="button"
                    onClick={() => setQuestionFormat('email')}
                    className={`inline-flex h-6 items-center gap-1 rounded px-2 text-xs font-medium transition-colors ${
                      questionFormat === 'email'
                        ? 'bg-surface-2 text-text'
                        : 'text-subtle hover:text-text'
                    }`}
                  >
                    <Mail className="h-3 w-3" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionFormat('chat')}
                    className={`inline-flex h-6 items-center gap-1 rounded px-2 text-xs font-medium transition-colors ${
                      questionFormat === 'chat'
                        ? 'bg-surface-2 text-text'
                        : 'text-subtle hover:text-text'
                    }`}
                  >
                    <MessageSquare className="h-3 w-3" />
                    Chat
                  </button>
                </div>

                <button
                  type="button"
                  disabled={selectedQuestionsCount === 0}
                  onClick={() =>
                    copyToClipboard(
                      formatQuestionsForClient(analysis, questionFormat),
                      `Client questions (${questionFormat})`
                    )
                  }
                  className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:bg-surface-2 disabled:text-subtle"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Selected ({selectedQuestionsCount})
                </button>
              </div>
            </div>

            <div className="flex flex-col divide-y divide-border/60 rounded-md border border-border bg-bg">
              {analysis.questions.map((q, index) => {
                const isEditing = editingQuestionId === q.id;
                return (
                  <div
                    key={q.id}
                    className={`px-4 py-3 transition-colors duration-150 ${
                      q.selected ? 'hover:bg-surface/60' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={q.selected}
                        onChange={() => toggleQuestionSelected(q.id)}
                        aria-label={`Include question ${index + 1}`}
                        className="mt-1 h-4 w-4 rounded border-border bg-surface accent-[#ff7e38]"
                      />

                      <div className="flex-1">
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {priorityBadge(q.priority)}
                            <span className="text-[11px] text-subtle">
                              {q.reason}
                            </span>
                          </div>

                          <div className="no-print flex items-center gap-1">
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => startEditQuestion(q)}
                                aria-label="Edit question"
                                className="rounded p-1 text-subtle hover:bg-surface-2 hover:text-text"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteQuestion(q.id)}
                              aria-label="Delete question"
                              className="rounded p-1 text-subtle hover:bg-conflicting/12 hover:text-conflicting"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={editingQuestionValue}
                              onChange={(e) => setEditingQuestionValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEditQuestion(q.id);
                                if (e.key === 'Escape') setEditingQuestionId(null);
                              }}
                              autoFocus
                              className="h-8 flex-1 rounded-md border border-primary/60 bg-surface px-3 text-[13px] text-text focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => saveEditQuestion(q.id)}
                              className="h-8 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <p className="text-[13px] font-medium leading-relaxed text-text">
                            {q.question}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={addCustomQuestion} className="no-print flex gap-2">
              <input
                type="text"
                value={newQuestionText}
                onChange={(e) => setNewQuestionText(e.target.value)}
                placeholder="Add a custom question for the client..."
                className="h-8 flex-1 rounded-md border border-border bg-bg px-3 text-[13px] text-text placeholder:text-subtle focus:border-primary/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newQuestionText.trim()}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:bg-surface-2 disabled:text-subtle"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: EXPORT & MARKDOWN PREVIEW */}
        {activeTab === 'export' && (
          <div className="animate-scale-in flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[13px] font-semibold text-text">
                  Export &amp; Markdown Preview
                </h2>
                <p className="mt-0.5 text-xs text-subtle">
                  Copy the full brief, download a Markdown file, or print to PDF.
                </p>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(formatBriefAsMarkdown(analysis), 'Markdown brief')
                  }
                  className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  Copy Markdown
                </button>
                <button
                  type="button"
                  onClick={() => {
                    downloadTextFile('briefready-draft.md', formatBriefAsMarkdown(analysis));
                    onNotify('Downloaded briefready-draft.md');
                  }}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-text hover:border-primary/40"
                >
                  <Download className="h-3.5 w-3.5 text-subtle" />
                  Download .md
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2.5 text-xs font-medium text-text hover:border-primary/40"
                >
                  <Printer className="h-3.5 w-3.5 text-subtle" />
                  Print / PDF
                </button>
              </div>
            </div>

            <pre className="max-h-[460px] overflow-y-auto whitespace-pre-wrap break-words rounded-md border border-border bg-bg p-4 font-mono text-xs leading-relaxed text-muted">
              {formatBriefAsMarkdown(analysis)}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
