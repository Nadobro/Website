import type { ReactNode } from 'react';

/**
 * Renders a ticker or settlement symbol in the mono face.
 *
 * Syne, the body font, draws its zero as a plain oval with no slash or dot, so
 * at body sizes "USDT0" reads as "USDTo" and people assume it is a typo. The
 * owner flagged exactly that. JetBrains Mono is already loaded for the
 * economics and specs rows and gives the zero a visible distinguishing mark,
 * so any symbol carrying a digit renders in it.
 *
 * Sized at 0.94em because JetBrains Mono runs optically larger than Syne at a
 * matched font-size, which would otherwise make the symbol jump off the line.
 */
export function Ticker({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.94em] tracking-tight">{children}</span>;
}
