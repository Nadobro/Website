import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Ticker } from './Ticker';

/**
 * Markets — crypto, FX, commodities, tokenized equities.
 * Real breadth across asset classes, not just crypto pairs.
 *
 * Symbols are curated by hand because asset class cannot be inferred from a
 * ticker: a new NFLX-PERP listing would be indistinguishable from a token, and
 * an "unknown means crypto" rule would eventually print something false.
 * The market counts, which are the part that actually goes stale, are read
 * live from Nado's public assets endpoint and fall back to the last verified
 * figures if the call fails. That keeps the page honest without letting a
 * third-party outage blank out a marketing section.
 */

const ASSETS_ENDPOINT = 'https://gateway.prod.nado.xyz/v2/assets';

// Verified against gateway.prod.nado.xyz/v2/assets on 31 July 2026.
const FALLBACK_COUNTS = { perps: 72, spot: 13 };

// The assets feed carries no tradability flag, so known non-tradable entries
// have to be named. NLP is the Nado LP vault token, not a market.
const NON_TRADABLE_SPOT = new Set(['NLP']);

const assetClasses = [
  {
    category: 'Crypto',
    blurb: 'Majors, L1s, DeFi and memes.',
    examples: ['BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'DOGE', 'HYPE', 'SUI', 'LINK', 'AVAX', 'TON', 'TAO', 'ONDO', 'ENA', 'kPEPE', 'kBONK'],
  },
  {
    category: 'Equities',
    blurb: 'US tech, index trackers, even private names.',
    examples: ['NVDA', 'TSLA', 'AAPL', 'MSFT', 'META', 'AMZN', 'GOOGL', 'AMD', 'MSTR', 'SPY', 'QQQ', 'SPCX'],
  },
  {
    category: 'FX',
    blurb: 'The three majors, on chain.',
    examples: ['EURUSD', 'GBPUSD', 'USDJPY'],
  },
  {
    category: 'Commodities',
    blurb: 'Oil and precious metals.',
    examples: ['WTI', 'XAG', 'XAUT'],
  },
];

const spotAssets = ['KBTC', 'WETH', 'USDC', 'XAUT0', 'wNVDAx', 'wTSLAx', 'wSPYx', 'wAAPLx'];

type Counts = { perps: number; spot: number };

/** Reads live market counts, silently keeping the fallback if anything fails. */
function useMarketCounts(): Counts {
  const [counts, setCounts] = useState<Counts>(FALLBACK_COUNTS);

  useEffect(() => {
    const controller = new AbortController();

    fetch(ASSETS_ENDPOINT, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: unknown) => {
        // Validate the shape rather than the values, so a legitimate zero on
        // one side is still trusted while an empty or reshaped payload is not.
        if (!Array.isArray(data) || data.length === 0) return;
        const looksLikeAssets = data.some((a) => a && typeof a === 'object' && 'market_type' in a);
        if (!looksLikeAssets) return;

        setCounts({
          perps: data.filter((a) => a?.market_type === 'perp').length,
          spot: data.filter((a) => a?.market_type === 'spot' && !NON_TRADABLE_SPOT.has(a?.symbol)).length,
        });
      })
      .catch(() => {
        /* Offline, blocked or reshaped. The fallback figures already render. */
      });

    return () => controller.abort();
  }, []);

  return counts;
}

/** Symbol chips as a labelled list, so screen readers can navigate them. */
function SymbolList({ label, symbols, testIdPrefix }: { label: string; symbols: string[]; testIdPrefix: string }) {
  return (
    <ul className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={label}>
      {symbols.map((symbol, j) => (
        <li
          key={symbol}
          className="inline-block px-2.5 py-1 rounded-md bg-muted text-xs font-mono text-foreground"
          data-testid={`${testIdPrefix}-${j}`}
        >
          {symbol}
        </li>
      ))}
    </ul>
  );
}

export function MarketsSection() {
  const { perps, spot } = useMarketCounts();

  return (
    <section id="markets" className="relative py-16 sm:py-24 md:py-32 px-5 sm:px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-markets">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <motion.h2
            className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-markets-headline"
          >
            Trade more than crypto
          </motion.h2>
          <motion.p
            className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-markets-subheadline"
          >
            Nado lists{' '}
            <strong className="text-foreground font-semibold" data-testid="text-markets-perp-count">
              {perps} perpetual markets
            </strong>{' '}
            and{' '}
            <strong className="text-foreground font-semibold" data-testid="text-markets-spot-count">
              {spot} tradable spot products
            </strong>
            , spanning crypto, tokenized equities, FX and commodities. NadoBro trades every one of them. The symbols below are a selection.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
          {assetClasses.map((assetClass, i) => (
            <motion.div
              key={assetClass.category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
              className="border border-border rounded-xl p-5 sm:p-6 bg-card"
              data-testid={`card-market-${i}`}
            >
              <h3 className="font-semibold text-base text-accent mb-1" data-testid={`text-market-category-${i}`}>
                {assetClass.category}
              </h3>
              <p className="text-xs text-muted-foreground mb-4">{assetClass.blurb}</p>
              <SymbolList
                label={`${assetClass.category} markets`}
                symbols={assetClass.examples}
                testIdPrefix={`tag-market-example-${i}`}
              />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
          className="border border-border rounded-xl p-5 sm:p-6 bg-card"
          data-testid="card-market-spot"
        >
          <h3 className="font-semibold text-base text-accent mb-1">Spot</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Held outright rather than as a position. Wrapped equities carry the <span className="font-mono">w…x</span> prefix.
          </p>
          <SymbolList label="Spot products" symbols={spotAssets} testIdPrefix="tag-market-spot" />
        </motion.div>

        <motion.p
          className="text-sm text-muted-foreground text-center mt-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
          data-testid="text-markets-footer"
        >
          Counts are read live from Nado. Perps trade as <span className="font-mono text-[0.94em]">SYMBOL-PERP</span> and are quoted in <Ticker>USDT0</Ticker>. Volume Bot trades Nado spot products such as KBTC, WETH and USDC.
        </motion.p>
      </div>
    </section>
  );
}
