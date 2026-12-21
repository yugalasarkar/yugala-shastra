import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Yugala Shastra:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="reader-error min-h-[50vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center error-icon">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold font-serif ">
            दोषः जातः (Error Encountered)
          </h2>
          <p className="text-xs error-message font-serif max-w-md">
            {this.state.error?.message || 'अपेक्षित-विषय-प्रदर्शने त्रुटिः संजाता।'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.reload();
            }}
            className="action-primary"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>पुनः प्रयत्यताम् (Reload)</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
