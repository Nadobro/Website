import { motion, useInView } from 'framer-motion';
import { Wallet, MessageCircle, Zap } from 'lucide-react';
import { useRef } from 'react';

const steps = [
  {
    icon: Wallet,
    title: 'Connect Wallet',
    description: 'Link your 1CT signer wallet securely to NadoBro in seconds.',
  },
  {
    icon: MessageCircle,
    title: 'Type a Trade',
    description: 'Use natural language. Any strategy, any size, any leverage.',
  },
  {
    icon: Zap,
    title: 'NadoBro Executes',
    description: 'Instant confirmation, live PnL monitoring, zero hassle.',
  },
];

export function HowItWorks() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section
      id="how-it-works"
      data-testid="how-it-works-section"
      className="relative py-32"
      ref={ref}
    >
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            Three steps to smarter trading
          </h2>
        </motion.div>

        <div className="relative">
          {/* Connecting Line */}
          <svg
            className="absolute top-1/2 left-0 w-full h-1 -translate-y-1/2 hidden lg:block"
            style={{ zIndex: 0 }}
          >
            <motion.line
              x1="15%"
              y1="50%"
              x2="85%"
              y2="50%"
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeDasharray="1000"
              strokeDashoffset={isInView ? 0 : 1000}
              initial={{ strokeDashoffset: 1000 }}
              animate={{ strokeDashoffset: isInView ? 0 : 1000 }}
              transition={{ duration: 2, ease: 'easeOut' }}
              opacity="0.3"
            />
          </svg>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="flex flex-col items-center text-center"
                data-testid={`step-${index}`}
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 border-2 border-primary/30 flex items-center justify-center backdrop-blur-sm">
                    <step.icon className="w-10 h-10 text-primary" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed max-w-xs">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
