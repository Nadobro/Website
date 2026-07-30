import { motion } from 'framer-motion';

/**
 * Real, verified Text-to-Trade syntax examples from the GitBook.
 * The current fake ones are deleted — these are the actual supported commands.
 */
const examples = [
  { input: 'long 0.1 BTC 10x', label: 'Leverage long at market' },
  { input: 'short 100 SOL 3x', label: 'Short with size and leverage' },
  { input: 'buy BTC 5x market', label: 'Market order, keyword order flexible' },
  { input: 'long 10 BTC 10x limit 88000', label: 'Limit order with entry price' },
  { input: 'short 2 ETH 5x limit 3500', label: 'Short limit with specific price' },
  { input: 'long BTC 10x tp 95000 sl 85000', label: 'Take-profit and stop-loss set' },
];

export function SyntaxSection() {
  return (
    <section className="relative py-24 md:py-32 px-6" data-testid="section-syntax">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2
            className="font-display text-4xl md:text-5xl lg:text-6xl mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-syntax-headline"
          >
            Real syntax
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-syntax-subheadline"
          >
            Type direction + size + asset + leverage. Add <code className="font-mono text-sm text-accent">market</code>, <code className="font-mono text-sm text-accent">limit &lt;price&gt;</code>, <code className="font-mono text-sm text-accent">tp &lt;price&gt;</code>, or <code className="font-mono text-sm text-accent">sl &lt;price&gt;</code>. Keyword order is flexible.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {examples.map((example, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: "easeOut" }}
              className="border border-border rounded-xl p-5 bg-card hover:border-accent/50 transition-colors"
              data-testid={`card-syntax-example-${i}`}
            >
              <code className="block font-mono text-sm text-accent mb-2 break-all" data-testid={`text-syntax-input-${i}`}>
                {example.input}
              </code>
              <p className="text-xs text-muted-foreground" data-testid={`text-syntax-label-${i}`}>
                {example.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
