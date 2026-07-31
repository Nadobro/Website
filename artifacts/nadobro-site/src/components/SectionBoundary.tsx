import { Component, type ReactNode } from 'react';

/**
 * Catches a render error in one page section so the rest of the site keeps
 * rendering. Mirrors the fail-quiet spirit of MarketsSection's data fallback:
 * a broken section disappears instead of blanking the whole page.
 */
export class SectionBoundary extends Component<
  { name: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // Surface the failure to developers without disturbing visitors.
    console.error(`[SectionBoundary] "${this.props.name}" failed to render:`, error);
  }

  render() {
    if (this.state.failed) {
      // Quiet fallback: skip the section entirely. Marketing sections carry
      // no critical controls, and an apology box would draw more attention
      // to the failure than the missing content does.
      return null;
    }
    return this.props.children;
  }
}
