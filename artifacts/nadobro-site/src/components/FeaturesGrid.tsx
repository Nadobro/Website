import { motion } from 'framer-motion';

/**
 * Core features — using the EXACT emojis and copy the owner specified.
 * The owner explicitly asked for the doc emojis — this is the one place
 * in this project where emojis are REQUIRED.
 */
const features = [
  {
    emoji: '⌨️',
    title: 'Text-to-Trade',
    description: 'Just type what you want. "long 0.5 BTC 10x" and you\'re done. No forms, no menus to learn.',
  },
  {
    emoji: '🤖',
    title: 'AI Agent (Bro Chat)',
    description: 'Powered by Grok & OpenAI. Live prices, sentiment analysis, Fear & Greed Index, and X search for alpha.',
  },
  {
    emoji: '📊',
    title: 'Market Making Strategies',
    description: 'Four ways to quote the book (GRID, Reverse GRID, Dynamic GRID, Mid Mode). A Tiny Budget Preset makes it work for small accounts too.',
  },
  {
    emoji: '📈',
    title: 'Automated Strategies',
    description: 'Volume Bot, Copy Trading and Delta Neutral, all live.',
  },
  {
    emoji: '🏦',
    title: 'Nado Vault (NLP)',
    description: 'One-tap deposit/withdraw into Nado\'s market-making LP vault. Get notified when a deposit slot opens.',
  },
  {
    emoji: '🔄',
    title: 'Dual Mode',
    description: 'Switch between Testnet and Mainnet instantly. Test strategies risk-free before going live.',
  },
  {
    emoji: '🏆',
    title: 'Points Tracker',
    description: 'Track your Nado Cost per Point efficiency in real time.',
  },
  {
    emoji: '🔐',
    title: 'Self-Custody',
    description: "Linked Signer via 1-click trading keeps you in control. NadoBro can't deposit or withdraw assets to and from your account.",
  },
];

export function FeaturesGrid() {
  return (
    <section id="features" className="relative py-16 sm:py-24 md:py-32 px-5 sm:px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-features">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 sm:mb-16">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4" data-testid="text-features-headline">
            Everything a trader needs
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-features-subheadline">
            From typing out a single trade to running a full market-making desk, all inside Telegram.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
              className="border border-border rounded-xl p-5 sm:p-6 bg-card hover:border-accent/50 transition-colors"
              data-testid={`card-feature-${i}`}
            >
              {/* Decorative: the title beneath carries the meaning, so keep the
                  glyph out of the accessibility tree rather than having a screen
                  reader announce "bar chart" before every card. */}
              <div className="text-3xl mb-3" aria-hidden="true" data-testid={`emoji-feature-${i}`}>
                {feature.emoji}
              </div>
              <h3 className="font-semibold text-base mb-2" data-testid={`text-feature-title-${i}`}>
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-feature-description-${i}`}>
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
