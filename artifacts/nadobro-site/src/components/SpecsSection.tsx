import { motion } from 'framer-motion';

const specs = [
  { label: 'Venue', value: 'Nado DEX (Ink L2)' },
  { label: 'Instrument', value: 'Perpetual Futures' },
  { label: 'Max Leverage', value: '50x' },
  { label: 'Custody', value: 'Non-custodial' },
  { label: 'Execution', value: 'Limit & Market orders' },
  { label: 'Interface', value: 'Telegram native' },
];

export function SpecsSection() {
  return (
    <section className="relative py-32 px-6 border-t border-border" data-testid="section-specs">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-display text-4xl md:text-5xl mb-4" data-testid="text-specs-headline">
            Technical specifications
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-specs-subheadline">
            Powered by Nado DEX on Ink L2. Up to 50x leverage on perpetual futures, non-custodial execution, and Telegram-native interface.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="border border-border rounded-xl overflow-hidden bg-card"
          data-testid="container-specs-table"
        >
          {specs.map((spec, i) => (
            <div
              key={i}
              className={`flex items-center justify-between px-6 py-5 ${
                i !== specs.length - 1 ? 'border-b border-border' : ''
              }`}
              data-testid={`row-spec-${i}`}
            >
              <span className="text-sm font-medium text-muted-foreground" data-testid={`text-spec-label-${i}`}>
                {spec.label}
              </span>
              <span className="font-mono text-sm font-semibold" data-testid={`text-spec-value-${i}`}>
                {spec.value}
              </span>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-8 text-center"
        >
          <a
            href="https://app.nado.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-accent hover:underline"
            data-testid="link-nado-dex"
          >
            Visit Nado DEX
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
