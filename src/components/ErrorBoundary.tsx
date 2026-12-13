import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application Error:', error, errorInfo);
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#180638] text-white p-6 text-center">
          <div className="max-w-md w-full rounded-2xl border-2 border-[#c58bff] bg-gradient-to-b from-[#6a1fc8] to-[#2c0a66] p-6 shadow-2xl">
            <h1 className="text-2xl font-extrabold mb-2">Something went wrong</h1>
            <p className="text-sm text-[#e9d6ff] mb-5 break-words">
              {this.state.message.startsWith('{')
                ? 'Could not sync your account data right now. Please reload and try again.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl font-bold text-white border-2 border-[#b6ffa8] bg-gradient-to-b from-[#55e04a] to-[#157a0c] cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
