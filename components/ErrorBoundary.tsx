'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function extractReadableError(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as {
      error?: string;
      operationType?: string;
      path?: string;
    };
    if (parsed && parsed.error) {
      return `${parsed.error}${parsed.path ? ` (${parsed.operationType || 'op'} em ${parsed.path})` : ''}`;
    }
  } catch {
    // Plain error message
  }
  return raw;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Ocorreu um erro inesperado ao sincronizar dados.',
    };
  }

  render() {
    if (this.state.hasError) {
      const details = extractReadableError(this.state.message);
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Falha de conexão ou permissão
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed break-words">
              Não foi possível concluir a operação com o banco de dados. Tente
              recarregar a página ou entrar novamente na sua conta Google.
            </p>
            {details && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-left font-mono text-[11px] text-red-700 break-all">
                {details}
              </div>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-sm font-semibold text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Recarregar aplicativo
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
