import { motion } from 'framer-motion';
import vaultCard from '../assets/vault-nlp-card.png';
import { Ticker } from './Ticker';

/**
 * Nado Vault (NLP) — the "1-click" feature.
 * Separated out because it's a major feature that deserves its own section.
 */
export function VaultSection() {
  return (
    <section id="vault" className="relative py-24 md:py-32 px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-vault">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="border border-border rounded-2xl p-8 md:p-10 lg:p-12 bg-card"
        >
          <div className="flex items-start gap-4 mb-6">
            <div className="shrink-0 w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
              <span className="text-2xl" aria-hidden="true">🏦</span>
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl mb-2" data-testid="text-vault-title">
                Nado Vault (NLP): one-tap liquidity
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed" data-testid="text-vault-description">
                NadoBro's in-Telegram surface for NLP, the Nado Liquidity Provider vault. Deposit <Ticker>USDT0</Ticker>, receive NLP tokens representing a proportional claim on Nado's market-making sub-vaults, and earn a share of the venue's institutional MM yield plus points.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8 mb-6 items-start">
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-muted/30 border border-border/50">
                <h3 className="font-semibold text-sm mb-2 text-foreground">What you see</h3>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  <li>• Your NLP token balance</li>
                  <li>• <Ticker>USDT0</Ticker> NAV (net asset value)</li>
                  <li>• Idle <Ticker>USDT0</Ticker> available</li>
                  <li>• Deposit room under Private Alpha cap</li>
                  <li>• 4-day lockup countdown post-mint</li>
                </ul>
              </div>

              <div className="p-5 rounded-xl bg-muted/30 border border-border/50">
                <h3 className="font-semibold text-sm mb-2 text-foreground">What you do</h3>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  <li>• <strong>Deposit</strong> to mint NLP tokens</li>
                  <li>• <strong>Withdraw</strong> to burn NLP and reclaim <Ticker>USDT0</Ticker></li>
                  <li>• <strong>Refresh</strong> to update NAV and cap data</li>
                  <li>• Get notified when a deposit slot opens</li>
                </ul>
              </div>
            </div>

            <figure data-testid="figure-vault-nlp-card">
              <img
                src={vaultCard}
                alt="The Nado Liquidity Provider card inside Telegram, showing 8,598,589.11 dollars of total value locked at a 1.67 percent APR, with Deposit, Withdraw, notify-when-deposits-open and Refresh buttons underneath. The account holder's own position figures in the middle are blurred out."
                width={900}
                height={971}
                loading="lazy"
                decoding="async"
                className="w-full rounded-xl border border-border"
              />
              <figcaption className="mt-3 text-xs text-muted-foreground">
                The whole vault, inside a Telegram message. Live TVL and APR, deposit room, and a button to hold your place when the cap is full. Personal balances are hidden here.
              </figcaption>
            </figure>
          </div>

          <p className="text-xs text-muted-foreground">
            Earn institutional market-making yield and Nado Season 1 points, all from a Telegram button.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
