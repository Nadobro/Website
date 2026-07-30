import { SiGithub, SiX } from 'react-icons/si';
import { Send, FileText } from 'lucide-react';
import logoFullImg from '@assets/0_nadobro_logo_v2_1785436599418.png';

export function Footer() {
  return (
    <footer data-testid="footer" className="relative py-16 border-t border-border/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-2">
            <img src={logoFullImg} alt="NadoBro" className="h-10 w-auto mb-4" />
            <p className="text-muted-foreground text-lg font-mono">
              Perpetual trading. In your pocket.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider mb-4">Product</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://t.me/Nadbro_bot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
                  data-testid="footer-link-telegram"
                >
                  <Send className="w-4 h-4" />
                  Telegram
                </a>
              </li>
              <li>
                <a
                  href="https://nadobro.gitbook.io/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
                  data-testid="footer-link-docs"
                >
                  <FileText className="w-4 h-4" />
                  Docs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider mb-4">Community</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://x.com/Nadobro_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
                  data-testid="footer-link-twitter"
                >
                  <SiX className="w-4 h-4" />
                  Twitter
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/jayblitz/Nadobro_bot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2"
                  data-testid="footer-link-github"
                >
                  <SiGithub className="w-4 h-4" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 text-center text-sm text-muted-foreground font-mono">
          © {new Date().getFullYear()} NadoBro. Built for traders who think in commands.
        </div>
      </div>
    </footer>
  );
}
