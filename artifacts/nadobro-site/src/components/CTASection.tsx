import { motion } from 'framer-motion';

export function CTASection() {
  return (
    <section className="relative py-20 sm:py-32 md:py-40 px-5 sm:px-6 border-t border-border" data-testid="section-cta">
      <div className="max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-5 sm:mb-6" data-testid="text-cta-headline">
            Your trading bro for life
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 sm:mb-10 max-w-xl mx-auto" data-testid="text-cta-subheadline">Built on Nado, powered by InkOnchain. No need for trading desk, no browser, no chart. Just open the bot and start trading.</p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <a
              href="https://t.me/Nadbro_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-foreground text-background text-base font-semibold hover:opacity-90 transition-opacity"
              data-testid="button-cta-primary"
            >
              Open Bot
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                <path d="M6 8H10M10 8L8 6M10 8L8 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            
            <a
              href="https://nadobro.gitbook.io/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-full border border-border bg-card text-foreground text-base font-semibold hover:border-accent/50 transition-colors"
              data-testid="button-cta-secondary"
            >
              Read Docs
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
