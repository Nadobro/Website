import { motion } from 'framer-motion';

const steps = [
  {
    number: '01',
    title: 'Open the bot',
    description: 'Start a chat with @Nadbro_bot on Telegram. Connect your wallet or generate a new one.',
  },
  {
    number: '02',
    title: 'Type your trade',
    description: 'Use natural language: "long 1.5 ETH at 2400 5x". The bot parses your intent and returns a signed preview.',
  },
  {
    number: '03',
    title: 'Confirm or cancel',
    description: 'Review the trade details — action, size, price, leverage, margin. Reply "confirm" to execute or "cancel" to discard.',
  },
  {
    number: '04',
    title: 'Order hits the book',
    description: 'Your limit order is submitted to Nado DEX. Track your position, PnL, and margin health in the Portfolio Deck.',
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative py-32 px-6 border-t border-border" data-testid="section-how-it-works">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl mb-4" data-testid="text-how-headline">
            How it works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-how-subheadline">
            From sentence to filled order in four steps. No charting software, no browser tabs — just a conversation that ends in execution.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
              className="flex gap-6 border border-border rounded-xl p-6 bg-card hover:border-accent/50 transition-colors"
              data-testid={`card-step-${i}`}
            >
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <span className="font-mono text-sm font-bold text-accent" data-testid={`text-step-number-${i}`}>
                    {step.number}
                  </span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2" data-testid={`text-step-title-${i}`}>
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-step-description-${i}`}>
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
