import { Logo } from './Logo';
import { SiGithub, SiX, SiTelegram } from 'react-icons/si';

export function Footer() {
  return (
    <footer className="relative border-t border-border px-5 sm:px-6 py-12 sm:py-16" data-testid="footer">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between gap-10 sm:gap-12">
          {/* Brand */}
          <div className="max-w-sm">
            <Logo className="mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Trade perpetual futures on Nado without ever leaving Telegram. Market making, delta neutral, copy trading and an AI analyst, all in the same chat.
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Built on Nado, powered by InkOnchain.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-product-heading">Product</h3>
              <ul className="space-y-1">
                <li>
                  <a 
                    href="https://t.me/Nadbro_bot" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-bot"
                  >
                    Open Bot
                  </a>
                </li>
                <li>
                  <a 
                    href="https://nadobro.gitbook.io/docs" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-docs"
                  >
                    Docs
                  </a>
                </li>
                <li>
                  <a 
                    href="https://app.nado.xyz?join=fzposwx" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-nado"
                  >
                    Nado DEX
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-resources-heading">Resources</h3>
              <ul className="space-y-1">
                <li>
                  <a 
                    href="https://github.com/jayblitz/Nadobro_bot" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-github"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a 
                    href="https://nadobro.gitbook.io/docs" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-guides"
                  >
                    Guides
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-community-heading">Community</h3>
              <ul className="space-y-1">
                <li>
                  <a 
                    href="https://x.com/Nadobro_" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-twitter"
                  >
                    Twitter
                  </a>
                </li>
                <li>
                  <a 
                    href="https://t.me/Nadobro1" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block py-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-telegram"
                  >
                    Telegram
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-10 sm:mt-12 pt-8 border-t border-border">
          <p className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left" data-testid="text-footer-copyright">© 2026 NadoBro. Your Trading Bro for Life, built on Nado, powered by InkOnchain</p>
          
          <div className="flex items-center gap-1">
            <a 
              href="https://github.com/jayblitz/Nadobro_bot" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="GitHub"
              data-testid="icon-footer-github"
            >
              <SiGithub className="w-5 h-5" />
            </a>
            <a 
              href="https://x.com/Nadobro_" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Twitter"
              data-testid="icon-footer-twitter"
            >
              <SiX className="w-5 h-5" />
            </a>
            <a 
              href="https://t.me/Nadbro_bot" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex p-1.5 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Telegram"
              data-testid="icon-footer-telegram"
            >
              <SiTelegram className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Risk disclaimer — required for a financial product */}
        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center leading-relaxed" data-testid="text-footer-disclaimer">
            Past results don't guarantee profits. Trading is risky and you may lose your funds. NadoBro is not liable for any loss of funds.
          </p>
        </div>
      </div>
    </footer>
  );
}
