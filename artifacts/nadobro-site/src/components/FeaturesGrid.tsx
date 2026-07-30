import { motion } from 'framer-motion';
import { Terminal, BarChart3, Bell, Users, FlaskConical, Vault } from 'lucide-react';

const features = [
  {
    icon: Terminal,
    title: 'Trade Console',
    description: 'Natural-language order entry. Type a sentence, get a signed preview, confirm to execute.',
  },
  {
    icon: BarChart3,
    title: 'Portfolio Deck',
    description: 'Live position tracking with real-time PnL, margin health, and liquidation prices.',
  },
  {
    icon: Bell,
    title: 'Alert Engine',
    description: 'Price and deposit alerts delivered directly in Telegram. Set thresholds, get notified.',
  },
  {
    icon: Users,
    title: 'Refer Friends',
    description: 'Share your referral link and earn. Track your network growth and rewards in-bot.',
  },
  {
    icon: FlaskConical,
    title: 'Strategy Lab',
    description: 'Paper-trading mode for testing strategies before risking capital. Full feature parity.',
  },
  {
    icon: Vault,
    title: 'Nado Vault',
    description: 'Non-custodial architecture. Your keys, your funds. The bot signs, you approve.',
  },
];

export function FeaturesGrid() {
  return (
    <section className="relative py-32 px-6 border-t border-border" data-testid="section-features">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl mb-4" data-testid="text-features-headline">
            Built for traders who live in Telegram
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-features-subheadline">
            Every capability you need to manage positions, track PnL, set alerts, and test strategies — inside the chat interface you already use.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                className="border border-border rounded-xl p-6 bg-card hover:border-accent/50 transition-colors"
                data-testid={`card-feature-${i}`}
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-accent" />
                </div>
                <h3 className="font-semibold text-lg mb-2" data-testid={`text-feature-title-${i}`}>
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-feature-description-${i}`}>
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
