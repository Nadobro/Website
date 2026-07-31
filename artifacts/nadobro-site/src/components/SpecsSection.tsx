import { motion } from 'framer-motion';

/**
 * Technical specifications — corrected facts.
 * The current "Max Leverage: 50x" is wrong as a blanket claim.
 * BTC and ETH support 50x, but other assets have per-asset caps.
 */
const specs = [
  { label: 'Venue', value: 'Nado DEX (CLOB on Ink L2)' },
  { label: 'Instruments', value: 'Perpetual futures and spot' },
  { label: 'Leverage', value: 'Up to 50x on BTC/ETH; per-asset caps elsewhere' },
  { label: 'Settlement', value: 'USDT0' },
  { label: 'Custody', value: 'Self-custody via Linked Signer (1CT)' },
  { label: 'Fees', value: 'Taker 1.5 bp / Maker rebate up to −0.8 bp / NadoBro builder fee 1 bp' },
  { label: 'Environments', value: 'Testnet and Mainnet' },
  { label: 'Interface', value: 'Telegram native' },
];

export function SpecsSection() {
  return (
    <section id="specs" className="relative py-24 md:py-32 px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-specs">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.h2
            className="font-display text-4xl md:text-5xl mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-specs-headline"
          >
            Technical specifications
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-specs-subheadline"
          >
            Everything runs on Nado DEX, an order-book exchange on Ink, Kraken's Ethereum rollup. Trade crypto, FX, commodities, and tokenized stocks.
          </motion.p>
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
              className={`flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-5 gap-2 sm:gap-4 ${
                i !== specs.length - 1 ? 'border-b border-border' : ''
              }`}
              data-testid={`row-spec-${i}`}
            >
              <span className="text-sm font-medium text-muted-foreground" data-testid={`text-spec-label-${i}`}>
                {spec.label}
              </span>
              <span className="font-mono text-sm font-semibold text-right" data-testid={`text-spec-value-${i}`}>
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
          className="mt-8 space-y-3"
        >
          <p className="text-sm text-muted-foreground text-center" data-testid="text-specs-volume">
            Nado has processed over <strong className="text-foreground">$75B in cumulative volume</strong>.
          </p>
          <p className="text-sm text-muted-foreground text-center" data-testid="text-specs-points">
            Nado Season 1 distributes <strong className="text-foreground">950,000 Nado points weekly</strong> to active users.
          </p>
          <div className="text-center">
            <a
              href="https://app.nado.xyz?join=fzposwx"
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}
