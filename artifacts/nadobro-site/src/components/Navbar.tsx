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
  // The page is ~10,000px on a phone, so the mobile chip row covers every
  // major section. Desktop keeps its curated trio; scrolling is cheap there.
  { label: 'Markets', href: '#markets', testId: 'link-markets', mobileOnly: true },
  { label: 'Specs', href: '#specs', testId: 'link-specs', mobileOnly: true },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80"
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Three tracks with equal 1fr flanks, so the centre column lands on the
            true midpoint of the bar rather than wherever the logo happens to end. */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 gap-4">
          <div className="flex items-center">
            <Logo />
          </div>

          {/* Section jumps collapse below md. Scrolling still reaches every one
              of them, so a hamburger would add a layer for no new content. */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.filter((link) => !link.mobileOnly).map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-testid={link.testId}
              >
                {link.label}
              </a>
            ))}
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
            chip row stands in. Same NAV_LINKS array, so the two cannot drift.
            No open/close state — cheaper than a hamburger and never covers
            the hero. Sections offset with scroll-mt-28 below md to clear
            navbar (64px) + this row (~44px). */}
        <div
          className="md:hidden flex items-center gap-2 overflow-x-auto pb-2.5 -mx-4 px-4 no-scrollbar"
          data-testid="nav-mobile-sections"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="shrink-0 px-3 py-1.5 rounded-full border border-border bg-muted/50 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              data-testid={`${link.testId}-mobile`}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
