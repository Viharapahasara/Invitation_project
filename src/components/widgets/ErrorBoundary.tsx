/**
 * ============================================================================
 * WIDGET: APPLICATION ERROR BOUNDARY
 * ============================================================================
 * Catches unexpected runtime or Firestore permission errors and renders a clean
 * recovery panel instead of crashing the entire page.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[var(--border-hairline)] bg-white p-8 space-y-4">
            <h1 className="font-display text-3xl font-semibold text-[#1C1917]">
              Something went wrong
            </h1>
            <p className="text-sm leading-relaxed text-[#6B635B]">
              We ran into an unexpected problem loading this view. Please reload the page or return
              to the catalog.
            </p>
            <p className="border border-[var(--border-hairline)] bg-[#FAF7F2] p-3 text-xs text-[#6B635B] break-words">
              {this.state.errorMessage}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-md bg-[#9A6E2B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7D571E] cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="#/"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="text-sm font-medium text-[#1C1917] underline underline-offset-4"
              >
                Return to Catalog
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
