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
        <span className="font-display text-[1.35rem] font-semibold leading-none tracking-[-0.02em]">
          NadoBro
        </span>
      )}
    </div>
  );
}
