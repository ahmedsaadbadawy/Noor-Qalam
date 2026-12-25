import React from 'react';
import { Icon } from './Icon';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error): void {
    // Keep console error for diagnostics without leaking stack traces in UI
    console.error('App ErrorBoundary caught:', error);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-accent/60 rounded-2xl p-8 text-center shadow-xl space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-light-error-container text-light-error flex items-center justify-center">
              <Icon name="warning" size={28} />
            </div>
            <h1 className="font-display text-2xl font-bold text-light-primary">
              حدث خطأ غير متوقع / Something Went Wrong
            </h1>
            <p className="text-sm text-light-on-surface-variant leading-relaxed">
              لا تقلق، بياناتك المحفوظة محلية وآمنة. اضغط على إعادة التحميل للعودة إلى البوابة.
            </p>
            <p className="text-xs font-mono text-light-outline bg-light-surface-container rounded-lg p-2 break-words">
              {this.state.message}
            </p>
            <button
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-light-primary text-white font-bold text-sm hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <Icon name="refresh" size={16} />
              إعادة التحميل / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
