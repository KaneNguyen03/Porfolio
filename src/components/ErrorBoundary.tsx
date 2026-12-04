import { AlertCircle, RotateCcw } from "lucide-react";
import type { ErrorInfo, ReactNode } from "react";
import { Component } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);

    // Log error to external service in production
    if (process.env.NODE_ENV === "production") {
      // Example: log to Sentry, LogRocket, etc.
      // logErrorToService(error, errorInfo);
    }
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper text-ink flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center">
            <div className="mb-6">
              <AlertCircle
                size={64}
                className="mx-auto text-fail mb-4"
              />
              <h1 className="display text-3xl mb-2">
                Oops! Something went wrong
              </h1>
              <p className="text-muted mb-6">
                We're sorry, but something unexpected happened. Please try
                refreshing the page.
              </p>
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center rounded-full bg-ink px-5 py-2.5 font-medium text-paper hover:bg-accent-fill hover:text-[#121417]"
              >
                <RotateCcw size={16} className="mr-2" />
                Try Again
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="block w-full rounded-full border border-line-strong px-5 py-2.5 font-medium text-ink hover:border-ink"
              >
                Refresh Page
              </button>
            </div>

            {process.env.NODE_ENV === "development" && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-400 mb-2">
                  Error Details (Development)
                </summary>
                <pre className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded overflow-auto">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
