import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-slate-50 dark:bg-slate-950">
          <div className="rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 p-4 mb-5">
            <AlertTriangle size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Something went wrong</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm">
            An unexpected error occurred while rendering this page. Try reloading.
          </p>
          <button className="btn-primary mt-6" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
