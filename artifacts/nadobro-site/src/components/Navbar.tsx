import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

/**
 * In-page section jumps rather than outbound links. The external ones (docs,
 * X, GitHub) all still live in the footer, which is where people look for them
 * once they have finished reading.
 */
const NAV_LINKS = [
  { label: 'Features', href: '#features', testId: 'link-features' },
  { label: 'Strategies', href: '#strategies', testId: 'link-strategies' },
  { label: 'Vault', href: '#vault', testId: 'link-vault' },
];

// The mobile chip row is the only section navigation below md, so it also
// carries the sections that would overcrowd the desktop bar. The row scrolls
// horizontally, so extra chips cost nothing at narrow widths.
const MOBILE_NAV_LINKS = [
  ...NAV_LINKS,
  { label: 'Markets', href: '#markets', testId: 'link-markets' },
  { label: 'Specs', href: '#specs', testId: 'link-specs' },
];

const SECTION_IDS = MOBILE_NAV_LINKS.map((link) => link.href.slice(1));

/**
 * Scroll-spy: reports the id of the section currently in view, or null when
 * none is (e.g. in the hero above the first section). One IntersectionObserver
 * with a band-shaped rootMargin — a section is "current" while it crosses the
 * upper part of the viewport — rather than scroll-event polling.
 */
function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const visible = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        }
        if (visible.size === 0) {
          // Between sections (or above the first one): keep the last active
          // chip only if we've scrolled past it; clear when back in the hero.
          const first = document.getElementById(ids[0]);
          if (first && first.getBoundingClientRect().top > window.innerHeight * 0.3) {
            setActive(null);
          }
          return;
        }
        // Topmost intersecting section wins.
        const topmost = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
        setActive(topmost[0]);
      },
      // Narrow horizontal band ~30% down the viewport, so exactly one long
      // section intersects at a time even on a ~10,000px page.
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(',')]);

  return active;
}

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const activeSection = useActiveSection(SECTION_IDS);
  const chipRowRef = useRef<HTMLDivElement>(null);

  // Keep the active chip visible in the horizontally scrollable row. Scroll
  // the row itself rather than scrollIntoView, which would also scroll the
  // page vertically on some browsers.
  useEffect(() => {
    const row = chipRowRef.current;
    if (!row || !activeSection) return;
    const chip = row.querySelector<HTMLElement>(`[data-section="${activeSection}"]`);
    if (!chip) return;
    const target = chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2;
    row.scrollTo({ left: target, behavior: 'smooth' });
  }, [activeSection]);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80"
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* At md+ the flanks are equal 1fr tracks, so the centre column lands on
            the true midpoint of the bar rather than wherever the logo happens to
            end. Below md the centre column is empty, and an equal-flank split
            gives the logo less room than the caps wordmark needs, so it collided
            with the theme toggle. There, let the logo and the actions take their
            natural width and give the slack to the empty middle instead. */}
        <div className="grid grid-cols-[auto_1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center h-16 gap-2 md:gap-4">
          <div className="flex items-center">
            <Logo />
          </div>

          {/* Section jumps collapse below md. Scrolling still reaches every one
              of them, so a hamburger would add a layer for no new content. */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.slice(1);
              return (
                <a
                  key={link.label}
                  href={link.href}
                  aria-current={isActive ? 'true' : undefined}
                  className={`text-sm transition-colors ${
                    isActive
                      ? 'text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  data-testid={link.testId}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2 sm:gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              data-testid="button-theme-toggle"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <a
              href="https://t.me/Nadbro_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-foreground text-background text-sm font-medium whitespace-nowrap hover:opacity-90 transition-opacity"
              data-testid="button-cta-nav"
            >
              Open Bot
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="hidden sm:block"
              >
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M6 8H10M10 8L8 6M10 8L8 10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        {/* Sub-md: the desktop links above are hidden, so a slim scrollable
            chip row stands in. MOBILE_NAV_LINKS extends the desktop list.
            No open/close state — cheaper than a hamburger and never covers
            the hero. Sections offset with scroll-mt-28 below md to clear
            navbar (64px) + this row (~44px). Scroll-spy marks the chip for
            the section in view and centres it in the row. */}
        <div
          ref={chipRowRef}
          className="md:hidden flex items-center gap-2 overflow-x-auto pb-2.5 -mx-4 px-4 no-scrollbar"
          data-testid="nav-mobile-sections"
        >
          {MOBILE_NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.slice(1);
            return (
              <a
                key={link.label}
                href={link.href}
                data-section={link.href.slice(1)}
                aria-current={isActive ? 'true' : undefined}
                className={`shrink-0 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-foreground/60 bg-foreground/10 text-foreground'
                    : 'border-border bg-muted/50 text-muted-foreground hover:text-foreground'
                }`}
                data-testid={`${link.testId}-mobile`}
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
