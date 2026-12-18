import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let message = 'មានបញ្ហាបច្ចេកទេសកើតឡើង។ សូមផ្ទុកទំព័រឡើងវិញ។';
    if (error.message && error.message.startsWith('{')) {
      message = 'មិនអាចភ្ជាប់ ឬរក្សាទុកទិន្នន័យគណនីបានទេ។ សូមសាកល្បងម្តងទៀត។';
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-st-canvas text-st-main flex items-center justify-center px-4">
          <div className="w-full max-w-md rounded-2xl bg-st-panel border border-st-line p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-st-err-bg border border-st-err-border flex items-center justify-center">
              <AlertTriangle size={22} className="text-st-err" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-st-hi">មានបញ្ហាក្នុងការដំណើរការ</h1>
              <p className="text-sm text-st-sub leading-relaxed">{this.state.message}</p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-2027-ai inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>ផ្ទុកទំព័រឡើងវិញ</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
