import { Component } from 'react';
import ErrorState from '@/Components/ui/ErrorState';

interface ErrorBoundaryProps {
  children: import('react').ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: import('react').ErrorInfo) {
    // eslint-disable-next-line no-console
    console.error('[CACO] Error de render:', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-screen place-items-center bg-ink-50 p-6 dark:bg-ink-900">
          <ErrorState
            title="La aplicación encontró un problema"
            description={this.state.error.message}
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}