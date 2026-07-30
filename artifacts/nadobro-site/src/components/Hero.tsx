import { motion } from 'framer-motion';
import mascotImg from '@assets/0_Nadobro_mascot_trans_1785436617914.png';

export function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" as const },
    },
  };

  return (
    <section
      id="hero"
      data-testid="hero-section"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
    >
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8 z-10"
        >
          <motion.div variants={itemVariants}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm">
              <span className="w-2 h-2 bg-secondary rounded-full animate-pulse-glow"></span>
              <span className="text-sm font-mono font-medium text-primary tracking-wide">
                Live on Nado DEX
              </span>
            </div>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.9] tracking-tight"
          >
            Trade perps.
            <br />
            <span className="text-primary">From Telegram.</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl text-muted-foreground max-w-xl leading-relaxed"
          >
            Execute perpetual futures with natural language. NadoBro is your AI trading assistant on Nado DEX (Ink L2).
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-wrap gap-4"
          >
            <a
              href="https://t.me/Nadbro_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="glow-button px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-base tracking-wide uppercase border border-primary/30 hover:border-primary transition-all inline-flex items-center gap-2"
              data-testid="button-launch-telegram"
            >
              Launch on Telegram
            </a>
            <a
              href="https://nadobro.gitbook.io/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-transparent border-2 border-border hover:border-primary text-foreground rounded-lg font-semibold text-base tracking-wide uppercase transition-all inline-flex items-center gap-2"
              data-testid="button-read-docs"
            >
              Read Docs
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 blur-3xl"></div>
          <img
            src={mascotImg}
            alt="NadoBro Mascot"
            className="relative w-full max-w-md lg:max-w-lg animate-float-bob drop-shadow-2xl"
          />
        </motion.div>
      </div>
    </section>
  );
}
