import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { crashService } from '../services/crashService';

interface GlobalErrorScreenProps {
  message?: string;
  onRetry: () => void;
}

export function GlobalErrorScreen({ message, onRetry }: GlobalErrorScreenProps) {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#070A19] text-[#F4F5FB]">
      <div
        className="w-full max-w-md rounded-3xl p-8 text-center space-y-5 shadow-2xl"
        style={{
          backgroundColor: 'rgba(20, 24, 51, 0.92)',
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: 'rgba(229, 185, 92, 0.28)',
        }}
      >
        <div
          className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
          style={{
            backgroundColor: 'rgba(229, 185, 92, 0.16)',
            color: '#E5B95C',
          }}
        >
          <Sparkles className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">The Stars Need a Moment</h1>
          <p className="text-sm opacity-80 leading-relaxed">
            {message || 'Something interrupted this screen. Tap Try again to reload cleanly.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="min-h-[46px] px-6 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: '#E5B95C', color: '#111116' }}
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try again</span>
        </button>
      </div>
    </main>
  );
}

interface GlobalErrorBoundaryState {
  hasError: boolean;
}

export class GlobalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  GlobalErrorBoundaryState
> {
  state: GlobalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): GlobalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    crashService.recordError(error, 'GlobalErrorBoundary');
  }

  render() {
    if (this.state.hasError) {
      return (
        <GlobalErrorScreen
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
