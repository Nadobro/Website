import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import logoMonogramImg from '@assets/0_Nadobro_Logo_no_v2_1785436629086.png';
import logoFullImg from '@assets/0_nadobro_logo_v2_1785436599418.png';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? theme === 'dark'
            ? 'bg-background/80 backdrop-blur-xl border-b border-border/50'
            : 'bg-background/90 backdrop-blur-xl border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src={theme === 'dark' ? logoMonogramImg : logoFullImg}
            alt="NadoBro"
            className={theme === 'dark' ? 'h-10 w-10' : 'h-10 w-auto'}
          />
        </div>

        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => scrollToSection('features')}
            className="nav-link text-sm font-medium tracking-wide uppercase"
            data-testid="link-features"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="nav-link text-sm font-medium tracking-wide uppercase"
            data-testid="link-how-it-works"
          >
            How It Works
          </button>
          <button
            onClick={() => scrollToSection('cta')}
            className="nav-link text-sm font-medium tracking-wide uppercase"
            data-testid="link-community"
          >
            Community
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-accent/10 transition-colors"
            aria-label="Toggle theme"
            data-testid="button-theme-toggle"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-primary" />
            ) : (
              <Moon className="w-5 h-5 text-primary" />
            )}
          </button>

          <a
            href="https://t.me/Nadbro_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="glow-button px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm tracking-wide uppercase border border-primary/30 hover:border-primary transition-all"
            data-testid="button-try-nadobro"
          >
            Try NadoBro
          </a>
        </div>
      </div>
    </nav>
  );
}
