import { Button } from '@topluluk/ui';
import { Component, type ComponentType, type ReactNode } from 'react';

/**
 * Without a boundary, a render error unmounts the whole island and leaves a hole in the page.
 * Each island gets its own, so one failing island does not take the others with it.
 */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="grid justify-items-start gap-12">
        <p className="m-0 font-display text-h3">Bir şeyler ters gitti.</p>
        <p className="m-0 text-ink-muted">Sayfayı yenileyip tekrar dene.</p>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          Sayfayı yenile
        </Button>
      </div>
    );
  }
}

export function withErrorBoundary<P extends object>(Island: ComponentType<P>) {
  return function Guarded(props: P) {
    return (
      <ErrorBoundary>
        <Island {...props} />
      </ErrorBoundary>
    );
  };
}
