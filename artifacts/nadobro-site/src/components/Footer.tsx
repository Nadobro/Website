import { Logo } from './Logo';
import { SiGithub, SiX, SiTelegram } from 'react-icons/si';

export function Footer() {
  return (
    <footer className="relative border-t border-border px-6 py-16" data-testid="footer">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between gap-12">
          {/* Brand */}
          <div className="max-w-sm">
            <Logo className="mb-4" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              A Telegram-native trading bot for Nado DEX perpetual futures. Trade from anywhere, anytime — no browser required.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-product-heading">Product</h3>
              <ul className="space-y-2">
                <li>
                  <a 
                    href="https://t.me/Nadbro_bot" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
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
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-docs"
                  >
                    Docs
                  </a>
                </li>
                <li>
                  <a 
                    href="https://app.nado.xyz" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-nado"
                  >
                    Nado DEX
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-resources-heading">Resources</h3>
              <ul className="space-y-2">
                <li>
                  <a 
                    href="https://github.com/jayblitz/Nadobro_bot" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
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
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-guides"
                  >
                    Guides
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3" data-testid="text-footer-community-heading">Community</h3>
              <ul className="space-y-2">
                <li>
                  <a 
                    href="https://x.com/Nadobro_" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-testid="link-footer-twitter"
                  >
                    Twitter
                  </a>
                </li>
                <li>
                  <a 
                    href="https://t.me/Nadbro_bot" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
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
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-12 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground" data-testid="text-footer-copyright">
            © 2024 NadoBro. Non-custodial trading interface.
          </p>
          
          <div className="flex items-center gap-4">
            <a 
              href="https://github.com/jayblitz/Nadobro_bot" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="GitHub"
              data-testid="icon-footer-github"
            >
              <SiGithub className="w-5 h-5" />
            </a>
            <a 
              href="https://x.com/Nadobro_" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Twitter"
              data-testid="icon-footer-twitter"
            >
              <SiX className="w-5 h-5" />
            </a>
            <a 
              href="https://t.me/Nadbro_bot" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Telegram"
              data-testid="icon-footer-telegram"
            >
              <SiTelegram className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
