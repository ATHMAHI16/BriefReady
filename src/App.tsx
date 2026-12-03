import { useEffect, useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { AnnotatedRequestPanel } from './components/AnnotatedRequestPanel';
import { DraftBriefWorkspace } from './components/DraftBriefWorkspace';
import { Header } from './components/Header';
import { HistoryDrawer } from './components/HistoryDrawer';
import { RequestInputHero } from './components/RequestInputHero';
import { Sidebar, type WorkspaceTab } from './components/Sidebar';
import { Toast } from './components/Toast';
import { analyzeRequest, calculateClarityScore } from './engine/analyzer';
import type {
  BriefAnalysis,
  BriefField,
  ChecklistItem,
  ClientQuestion,
} from './types/brief';
import { copyTextSafely, formatQuestionsForClient } from './utils/exportBrief';

const STORAGE_KEY = 'briefready_history_v1';

export function App() {
  const [requestInput, setRequestInput] = useState('');
  const [analysis, setAnalysis] = useState<BriefAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('brief');
  const [history, setHistory] = useState<BriefAnalysis[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BriefAnalysis[]) : [];
    } catch {
      return [];
    }
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 15)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleAnalyze = (textOverride?: string) => {
    const text = (textOverride ?? requestInput).trim();
    if (!text) return;
    const result = analyzeRequest(text);
    setAnalysis(result);
    setActiveTab('brief');
    setHistory((prev) => [result, ...prev.filter((h) => h.originalRequest !== text)].slice(0, 15));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateCurrentAnalysis = (updater: (prev: BriefAnalysis) => BriefAnalysis) => {
    setAnalysis((prev) => {
      if (!prev) return prev;
      const updated = updater(prev);
      setHistory((hist) => hist.map((h) => (h.id === updated.id ? updated : h)));
      return updated;
    });
  };

  const handleCopyQuestionsQuick = async () => {
    if (!analysis) return;
    const ok = await copyTextSafely(formatQuestionsForClient(analysis, 'email'));
    if (ok) {
      setToastMessage('Client questions copied to clipboard');
    } else {
      setToastMessage('Could not access clipboard — open Client Questions tab');
    }
  };

  const confirmedCount = analysis
    ? analysis.auditItems.filter((i) => i.status === 'confirmed').length
    : 0;
  const unclearCount = analysis
    ? analysis.auditItems.filter((i) => i.status === 'unclear').length
    : 0;
  const missingCount = analysis
    ? analysis.auditItems.filter((i) => i.status === 'missing').length
    : 0;

  const handleStartNewRequest = () => {
    setAnalysis(null);
    setRequestInput('');
  };

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Left Navigation Sidebar (Baton-style) */}
      <Sidebar
        analysis={analysis}
        activeTab={activeTab}
        historyCount={history.length}
        onSelectCollect={handleStartNewRequest}
        onSelectTab={setActiveTab}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      {/* Right Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          analysis={analysis}
          historyCount={history.length}
          onOpenHistory={() => setHistoryOpen(true)}
          onResetToInput={handleStartNewRequest}
          onCopyQuestions={handleCopyQuestionsQuick}
        />

        {!analysis ? (
          <RequestInputHero
            value={requestInput}
            onChange={setRequestInput}
            onAnalyze={handleAnalyze}
          />
        ) : (
          <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pt-6 pb-20 md:px-6">
            {/* Page Title Row */}
            <div className="animate-fade-in-up mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-[26px] font-semibold leading-tight tracking-tight text-text">
                  Scope Audit &amp; Draft Brief
                </h1>
                <p className="mt-1 max-w-3xl text-[13px] text-muted">
                  Review extracted phrases against the original request, fill in unresolved{' '}
                  <code className="rounded bg-surface-2 px-1.5 py-0.5 text-xs text-text">
                    To be confirmed
                  </code>{' '}
                  fields, and copy client questions.
                </p>
              </div>

              <div className="no-print flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyQuestionsQuick}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Client Questions
                </button>
                <button
                  type="button"
                  onClick={handleStartNewRequest}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-text transition-colors duration-150 hover:bg-surface-2"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-subtle" />
                  Start Over
                </button>
              </div>
            </div>

            {/* 4-Card KPI Grid (matching Baton /trust) */}
            <div className="animate-fade-in-up mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-lg border border-border bg-surface px-4 py-3">
                <div className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                  Clarity Score
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="font-mono text-[26px] font-medium leading-none tracking-tight text-text">
                    {analysis.clarityScore}%
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      analysis.clarityScore >= 72
                        ? 'text-verified'
                        : analysis.clarityScore >= 42
                          ? 'text-primary'
                          : 'text-conflicting'
                    }`}
                  >
                    {analysis.clarityLabel}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      analysis.clarityScore >= 72
                        ? 'bg-verified'
                        : analysis.clarityScore >= 42
                          ? 'bg-primary'
                          : 'bg-conflicting'
                    }`}
                    style={{ width: `${analysis.clarityScore}%` }}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface px-4 py-3">
                <div className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                  Confirmed Items
                </div>
                <div className="mt-1.5 font-mono text-[26px] font-medium leading-none tracking-tight text-verified">
                  {confirmedCount}
                </div>
                <div className="mt-2 text-xs text-subtle">
                  Explicitly stated with quotes
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface px-4 py-3">
                <div className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                  Unclear Wording
                </div>
                <div className="mt-1.5 font-mono text-[26px] font-medium leading-none tracking-tight text-primary">
                  {unclearCount}
                </div>
                <div className="mt-2 text-xs text-subtle">
                  Vague terms flagged for clarity
                </div>
              </div>

              <div className="rounded-lg border border-border bg-surface px-4 py-3">
                <div className="text-[11px] font-medium uppercase tracking-wide text-subtle">
                  Missing Decisions
                </div>
                <div className="mt-1.5 font-mono text-[26px] font-medium leading-none tracking-tight text-conflicting">
                  {missingCount}
                </div>
                <div className="mt-2 text-xs text-subtle">
                  Marked To be confirmed
                </div>
              </div>
            </div>

            {/* 2-Column Workspace */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <AnnotatedRequestPanel
                  analysis={analysis}
                  onReanalyze={(newText) => {
                    setRequestInput(newText);
                    handleAnalyze(newText);
                    setToastMessage('Request re-analyzed');
                  }}
                />
              </div>

              <div className="xl:col-span-7">
                <DraftBriefWorkspace
                  analysis={analysis}
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  onUpdateBriefFields={(fields: BriefField[]) =>
                    updateCurrentAnalysis((prev) => {
                      const updatedChecklist = prev.checklist.map((item) => {
                        const matchedField = fields.find(
                          (f) =>
                            item.text.startsWith(`${f.label}:`) ||
                            item.text === `${f.label}: To be confirmed with client`
                        );
                        if (!matchedField) return item;
                        if (matchedField.isTbc) {
                          return {
                            ...item,
                            text: `${matchedField.label}: To be confirmed with client`,
                            status: 'tbc' as const,
                          };
                        }
                        return {
                          ...item,
                          text: `${matchedField.label}: ${matchedField.value}`,
                          status: 'confirmed' as const,
                        };
                      });

                      const updatedQuestions = prev.questions.map((q) => {
                        if (!q.relatedFieldId) return q;
                        const matchedField = fields.find((f) => f.id === q.relatedFieldId);
                        if (!matchedField) return q;
                        return {
                          ...q,
                          resolved: !matchedField.isTbc,
                          selected: matchedField.isTbc,
                        };
                      });

                      const resolvedFieldCount = fields.filter(
                        (f) => !f.isTbc && !f.sourceQuote
                      ).length;
                      const cCount = prev.auditItems.filter((i) => i.status === 'confirmed').length;
                      const uCount = prev.auditItems.filter((i) => i.status === 'unclear').length;
                      const mCount = prev.auditItems.filter((i) => i.status === 'missing').length;
                      const { clarityScore, clarityLabel } = calculateClarityScore(
                        cCount,
                        uCount,
                        mCount,
                        resolvedFieldCount
                      );

                      return {
                        ...prev,
                        briefFields: fields,
                        checklist: updatedChecklist,
                        questions: updatedQuestions,
                        clarityScore,
                        clarityLabel,
                      };
                    })
                  }
                  onUpdateChecklist={(checklist: ChecklistItem[]) =>
                    updateCurrentAnalysis((prev) => ({ ...prev, checklist }))
                  }
                  onUpdateQuestions={(questions: ClientQuestion[]) =>
                    updateCurrentAnalysis((prev) => ({ ...prev, questions }))
                  }
                  onNotify={(msg) => setToastMessage(msg)}
                />
              </div>
            </div>
          </main>
        )}

        <footer className="no-print mt-auto border-t border-border bg-surface/50 py-3 text-center text-xs text-subtle">
          BriefReady · Client-side project brief reviewer · Zero external integrations required
        </footer>
      </div>

      <HistoryDrawer
        isOpen={historyOpen}
        history={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={(item) => {
          setRequestInput(item.originalRequest);
          setAnalysis(item);
          setActiveTab('brief');
        }}
        onRename={(id, newTitle) => {
          setHistory((prev) =>
            prev.map((h) => (h.id === id ? { ...h, customTitle: newTitle || undefined } : h))
          );
          setToastMessage('Review label updated');
        }}
        onDeleteOne={(id) => {
          setHistory((prev) => prev.filter((h) => h.id !== id));
          setToastMessage('Review removed from history');
        }}
        onClearAll={() => {
          setHistory([]);
          setToastMessage('Local history cleared');
        }}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}

export default App;
