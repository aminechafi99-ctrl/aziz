import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyText = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          friendlyText = `Erreur d'accès base de données (${parsed.operationType ?? 'read'} sur ${parsed.path ?? 'collection'}) : ${parsed.error}`;
        }
      } catch {
        // Keep raw message if not JSON
      }

      return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-rose-700">
                Incident technique détecté
              </p>
              <h1 className="font-display text-2xl font-semibold text-slate-900">
                Impossible de terminer cette opération
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed break-words">
                {friendlyText}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.reload();
                }}
                className="px-4 py-2.5 text-sm font-medium bg-[#0B1220] text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                Recharger la plateforme
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
