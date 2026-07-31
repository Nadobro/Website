import nadobroMark from '../assets/nadobro-mark.png';
import wordmarkLight from '../assets/nadobro-wordmark-light.png';
import wordmarkDark from '../assets/nadobro-wordmark-dark.png';

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * NadoBro identity: the NB circuit monogram and the wordmark, both lifted from
 * the supplied logo artwork rather than typeset.
 *
 * The wordmark is drawn art, not a font — the green accent marks sit inside the
 * A, O and R — so no typeface reproduces it and none should be substituted. It
 * ships in two colour variants because the artwork is navy while the share
 * cards the bot posts use white; the pair keeps the site consistent with those
 * cards in either theme. Neither raster may be tinted or recoloured: they carry
 * their own blue/green gradients.
 */
export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <img
        src={nadobroMark}
        alt={showWordmark ? '' : 'NadoBro'}
        className="h-6 sm:h-7 w-auto shrink-0"
        aria-hidden={showWordmark ? true : undefined}
      />

      {/* The wordmark art is roughly 9.6:1, so it is much wider per unit of
          height than typeset text was. Sized down below sm or it runs under the
          theme toggle on a 320px phone. Cap height stays near half the
          monogram's, which is the ratio used in the artwork. */}
      {showWordmark && (
        <>
          <img
            src={wordmarkLight}
            alt="NadoBro"
            className="h-[10px] sm:h-3.5 w-auto shrink-0 dark:hidden"
          />
          <img
            src={wordmarkDark}
            alt="NadoBro"
            className="hidden h-[10px] sm:h-3.5 w-auto shrink-0 dark:block"
          />
        </>
      )}
    </div>
  );
}
