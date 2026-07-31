import { motion } from 'framer-motion';
import { Ticker } from './Ticker';

/**
 * Markets — crypto, FX, commodities, tokenized equities.
 * Real breadth across asset classes, not just crypto pairs.
 */
export function MarketsSection() {
  const assetClasses = [
    {
      category: 'Crypto',
      examples: ['BTC', 'ETH', 'SOL', 'HYPE'],
    },
    {
      category: 'FX',
      examples: ['EUR-USD'],
    },
    {
      category: 'Commodities',
      examples: ['WTI (oil)'],
    },
    {
      category: 'Equities (xStocks)',
      examples: ['SPY', 'QQQ', 'TSLA'],
    },
  ];

  return (
    <section id="markets" className="relative py-24 md:py-32 px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-markets">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <motion.h2
            className="font-display text-4xl md:text-5xl lg:text-6xl mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-markets-headline"
          >
            Trade more than crypto
          </motion.h2>
          <motion.p
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-markets-subheadline"
          >
            All perpetual futures and spot assets on Nado DEX. Crypto, FX, commodities, and tokenized equities via xStocks. New pairs appear automatically as Nado lists them.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {assetClasses.map((assetClass, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
              className="border border-border rounded-xl p-6 bg-card"
              data-testid={`card-market-${i}`}
            >
              <h3 className="font-semibold text-base mb-3 text-accent" data-testid={`text-market-category-${i}`}>
                {assetClass.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {assetClass.examples.map((example, j) => (
                  <span
                    key={j}
                    className="inline-block px-2.5 py-1 rounded-md bg-muted text-xs font-mono text-foreground"
                    data-testid={`tag-market-example-${i}-${j}`}
                  >
                    {example}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.p
          className="text-sm text-muted-foreground text-center mt-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
          data-testid="text-markets-footer"
        >
          All Nado perps are quoted in <Ticker>USDT0</Ticker>. Volume Bot trades Nado spot products (KBTC, WETH, USDC).
        </motion.p>
      </div>
    </section>
  );
}
