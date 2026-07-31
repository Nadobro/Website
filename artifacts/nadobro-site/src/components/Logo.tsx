import nadobroMark from '../assets/nadobro-mark.png';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * NadoBro identity: the NB circuit monogram (from PNG asset) paired with
 * the typeset wordmark. The mark is a coloured raster so it must not be
 * tinted — let it show its own blue/green gradient in both themes.
 */
export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={nadobroMark}
        alt={showWordmark ? '' : 'NadoBro'}
        className="h-7 w-auto shrink-0"
        aria-hidden={showWordmark ? true : undefined}
      />

      {showWordmark && (
        // Rendered in caps to match the wordmark in the logo artwork. The text
        // stays cased so screen readers and copy-paste get "NadoBro" rather
        // than a word some readers spell out letter by letter.
        // Caps plus tracking make the wordmark noticeably wider than the cased
        // version, which overran the navbar's 1fr logo track on small phones.
        // Step it down below sm so it clears the theme toggle.
        <span className="font-display text-[1.05rem] sm:text-[1.35rem] font-semibold uppercase leading-none tracking-[0.09em] sm:tracking-[0.13em] whitespace-nowrap">
          NadoBro
        </span>
      )}
    </div>
  );
}
