import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw, AlertTriangle, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-[#fff8f3] dark:bg-[#120f0d] text-[#1d1b18] dark:text-[#f4eee9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7] dark:border-[#43352f] rounded-2xl p-8 shadow-xl text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              Something unexpected occurred
            </h2>
            <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
              The HeritageX portal encountered a temporary display issue. Your saved collection and preferences are safe.
            </p>
            {this.state.error && (
              <div className="w-full text-left bg-[#ede7e2] dark:bg-[#251d18] p-3 rounded-lg text-[11px] font-mono text-[#8a726a] dark:text-[#a8978e] overflow-x-auto max-h-24">
                {this.state.error.message}
              </div>
            )}
            <div className="flex items-center gap-3 mt-2 w-full">
              <button
                onClick={this.handleReset}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#9f3c16] text-white font-semibold text-[13px] hover:bg-[#bf542c] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload Portal</span>
              </button>
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                }}
                className="py-2.5 px-4 rounded-xl border border-[#dec0b7] dark:border-[#43352f] text-[#57423b] dark:text-[#d6c6be] font-semibold text-[13px] hover:bg-[#ede7e2] dark:hover:bg-[#2b201a] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Dismiss</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
