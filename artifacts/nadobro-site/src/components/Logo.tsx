interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * NadoBro identity mark.
 *
 * A geometric "N" built from three solid shapes on a strict grid: two upright
 * stems in the foreground colour and an accent diagonal connecting them. Flat
 * vector only -- no bevel, gloss or drop shadow -- so it stays crisp at 20px
 * and inverts cleanly between light and dark themes.
 */
export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        /* When the wordmark is visible the mark is purely decorative -- labelling
           both makes a screen reader announce "NadoBro" twice. */
        role={showWordmark ? undefined : 'img'}
        aria-hidden={showWordmark ? true : undefined}
        aria-label={showWordmark ? undefined : 'NadoBro'}
      >
        {/* left stem */}
        <path d="M2 4h4.5v20H2z" fill="currentColor" className="text-foreground" />
        {/* diagonal — the accent stroke, reads as an upward move */}
        <path d="M6.5 4H11l10.5 20H17z" fill="currentColor" className="text-accent" />
        {/* right stem */}
        <path d="M21.5 4H26v20h-4.5z" fill="currentColor" className="text-foreground" />
      </svg>

      {showWordmark && (
        <span className="font-display text-[1.35rem] font-semibold leading-none tracking-[-0.02em]">
          NadoBro
        </span>
      )}
    </div>
  );
}
