import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-text">
          <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6">
            <div className="flex items-center gap-2.5 text-conflicting">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h1 className="font-serif text-lg font-semibold text-text">
                Something went wrong
              </h1>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              BriefReady encountered an unexpected error. Your saved reviews in local storage are safe.
            </p>
            {this.state.errorMessage && (
              <pre className="mt-3 overflow-x-auto rounded border border-border bg-bg p-2.5 font-mono text-[11px] text-subtle">
                {this.state.errorMessage}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload BriefReady
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
