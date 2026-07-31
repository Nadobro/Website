import { motion } from 'framer-motion';

/**
 * Self-custody / Linked Signer (1CT) — the real self-custody story.
 * The current page mislabels "Nado Vault" as the custody feature, which is false.
 * This is the correct self-custody architecture.
 */
export function CustodySection() {
  return (
    <section id="custody" className="relative py-16 sm:py-24 md:py-32 px-5 sm:px-6 border-t border-border scroll-mt-28 md:scroll-mt-16" data-testid="section-custody">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <motion.h2
            className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-custody-headline"
          >
            Self-custody by design
          </motion.h2>
          <motion.p
            className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-custody-subheadline"
          >
            Your wallet keys stay yours. NadoBro trades through a Linked Signer (1CT), a separate key that can only act on one specific Nado subaccount and only for trading. It cannot deposit or withdraw assets to and from your account.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="border border-border rounded-2xl p-5 sm:p-8 md:p-10 bg-card"
        >
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
            <div>
              <h3 className="font-semibold text-base mb-3 flex items-center gap-2">
                <span className="text-accent text-lg" aria-hidden="true">✓</span>
                <span>What 1CT CAN do</span>
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Place, modify, and cancel orders on Nado</li>
                <li>• Mint and burn NLP for the Nado Vault</li>
                <li>• Execute strategy actions within your configured risk limits</li>
                <li>• Operate on one specific Nado subaccount only</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-base mb-3 flex items-center gap-2">
                <span className="text-destructive text-lg" aria-hidden="true">✗</span>
                <span>What 1CT CANNOT do</span>
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Move funds off Nado</li>
                <li>• Change account ownership</li>
                <li>• Access any wallet other than the one that linked it</li>
                <li>• Operate outside the budget and risk limits you set</li>
              </ul>
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-muted/30 border border-border/50">
            <h3 className="font-semibold text-sm mb-2 text-foreground">Generated on first onboarding</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3">
              A 1CT signer is generated on your device, encrypted at rest, and recognized by Nado as authorized to act on one specific subaccount. It executes trades within the budgets and risk parameters you configure.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Typing <code className="font-mono text-xs text-accent">/revoke</code> cancels all open NadoBro-placed orders, stops running strategies, de-authorizes the 1CT key on Nado, and clears the encrypted key from NadoBro's store.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
