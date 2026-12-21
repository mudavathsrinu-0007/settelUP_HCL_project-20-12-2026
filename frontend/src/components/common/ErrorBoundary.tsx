import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches unexpected React rendering/lifecycle errors with a dark fintech fallback UI.
 * Does not expose internal error details to users and stays separate from API error handling.
 */
export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log diagnostics internally without exposing stack/message details in the UI
    console.error('ErrorBoundary caught a rendering error:', error, errorInfo);
  }

  private handleTryAgain = () => {
    this.setState({ hasError: false });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center px-4 text-[#0F172A]">
          <div className="w-full max-w-md rounded-3xl border border-white/80 bg-[#FFFFFF]/95 p-7 text-center shadow-xl shadow-sky-900/10 backdrop-blur-sm">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <AlertTriangle size={22} aria-hidden="true" />
            </span>
            <h1 className="font-display mt-4 text-2xl font-bold text-[#0F172A]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#475569]">
              An unexpected display error occurred. You can try rendering this
              view again or reload the page.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={this.handleTryAgain}
                className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#047857] active:scale-[0.98]"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Try Again
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 rounded-full border border-[#BAE6FD] bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#059669] hover:text-[#059669] active:scale-[0.98]"
              >
                <RefreshCw size={16} aria-hidden="true" />
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
