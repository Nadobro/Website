import { motion } from 'framer-motion';
import { useTheme } from './ThemeProvider';

export function CTASection() {
  const { theme } = useTheme();

  return (
    <section
      id="cta"
      data-testid="cta-section"
      className="relative py-32"
    >
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className={`${
            theme === 'dark' ? 'liquid-glass' : 'liquid-glass-light'
          } rounded-3xl p-12 md:p-16 text-center border-2 border-primary/30`}
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            NadoBro is live.
            <br />
            <span className="text-primary">Trade smarter, from anywhere.</span>
          </h2>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Join traders already using NadoBro on Nado DEX.
          </p>
          <a
            href="https://t.me/Nadbro_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="glow-button inline-flex px-10 py-5 bg-primary text-primary-foreground rounded-xl font-bold text-lg tracking-wide uppercase border-2 border-primary/50 hover:border-primary transition-all"
            data-testid="button-launch-telegram-cta"
          >
            Launch on Telegram
          </a>
        </motion.div>
      </div>
    </section>
  );
}
