import { Button } from '@topluluk/ui';
import { Component, type ErrorInfo, type ReactNode } from 'react';

/** A screen that fails to draw shows a short message instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="grid max-w-[480px] gap-16">
        <p className="m-0 text-body-m text-ink">Bir şeyler ters gitti.</p>
        <div>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Sayfayı yenile
          </Button>
        </div>
      </div>
    );
  }
}
