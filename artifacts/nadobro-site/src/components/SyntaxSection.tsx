import { motion } from 'framer-motion';

const examples = [
  { input: 'long 1.5 ETH at 2400 5x', label: 'Limit long with leverage' },
  { input: 'short 0.7 SPCX at 180 3x', label: 'Limit short, partial size' },
  { input: 'market buy 2 BTC 10x', label: 'Market order, max leverage' },
  { input: 'close my BTC position', label: 'Natural language close' },
];

export function SyntaxSection() {
  return (
    <section className="relative py-32 px-6" data-testid="section-syntax">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl mb-4" data-testid="text-syntax-headline">
            Real syntax
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-syntax-subheadline">
            Every command you type is parsed into a trade preview with action, product, size, price, leverage, and estimated margin. Reply "confirm" to execute.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {examples.map((example, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: "easeOut" }}
              className="border border-border rounded-xl p-6 bg-card hover:border-accent/50 transition-colors"
              data-testid={`card-syntax-example-${i}`}
            >
              <code className="block font-mono text-sm text-accent mb-2" data-testid={`text-syntax-input-${i}`}>
                {example.input}
              </code>
              <p className="text-sm text-muted-foreground" data-testid={`text-syntax-label-${i}`}>
                {example.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
