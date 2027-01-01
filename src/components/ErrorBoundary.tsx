import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/**
 * Top-level error boundary. Keeps the shell (header/footer) usable and gives the
 * user a way out instead of a blank screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this is where a monitoring hook would go.
    console.error('[OpenNucMed] Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6 py-24">
        <div className="w-full max-w-lg rounded-3xl border border-ember-200 bg-white p-8 text-center shadow-plate">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-ember-50 text-ember-600">
            <AlertTriangle size={22} />
          </div>
          <h1 className="mt-5 text-xl font-semibold text-ink-950 tracking-tight">
            Er ging iets mis bij het laden
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Deze pagina kon niet worden weergegeven. Uw gegevens zijn niet aangetast. Probeer het
            opnieuw of ga terug naar de homepage.
          </p>

          {import.meta.env.DEV && (
            <pre className="mt-5 max-h-40 overflow-auto rounded-xl bg-global-wash p-3 text-left font-mono text-xs leading-relaxed text-ember-800">
              {this.state.error.message}
            </pre>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => {
                this.setState({ error: null });
                window.location.reload();
              }}
              className="btn-primary"
            >
              <RotateCcw size={14} /> Herladen
            </button>
            <a href={import.meta.env.BASE_URL} className="btn-outline">
              <Home size={14} /> Naar home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
