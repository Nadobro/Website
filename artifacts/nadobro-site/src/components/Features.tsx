import { motion, time } from 'framer-motion';
import { MessageSquare, Brain, Users, Grid3x3, Vault, DollarSign, FlaskConical } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { title } from 'process';

const features = [
  {
    icon: MessageSquare,
    title: 'Text-to-Trade',
    description: 'Type "Long 0.05 BTC 49x" and NadoBro executes it instantly. Natural language, zero friction.',
  },
  {
    icon: Brain,
    title: 'Conversational AI',
    description: 'Ask for market context, alpha insights, and trading assistance in plain English. NadoBro understands.',
  },
  {
    icon: Users,
    title: 'Copy Trading',
    description: 'Follow top traders and mirror their moves directly from chat. Learn from the best, execute like a pro.',
  },
  {
    icon: Grid3x3,
    title: 'Strategy Tools',
    description: 'Grid, Reverse Grid, Dynamic Grid, Mid Mode, Volume Bot, Delta Neutral. All accessible via commands.',
  },
  {
    icon: Vault,
    title: 'Vault Access & Alerts',
    description: 'Get notified when deposit opportunities appear in Nado Vaults. Never miss high-yield moments.',
  },
  {
    icon: DollarSign,
    title: 'Cost-per-Point Tracking',
    description: "Know exactly what you're spending to earn points and optimize your strategy in real-time.",
  },
  {
    icon: FlaskConical,
    title: 'Dual Mode',
    description: 'Test strategies safely with simulated funds before committing real capital. Risk-free experimentation.',
  },
];

export function Features() {
  const { theme } = useTheme();

  return (
    <section
      id="features"
      data-testid="features-section"
      className="relative py-32"
    >
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            Everything you need.
            <br />
            <span className="text-muted-foreground">Nothing you don't.</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`${
                theme === 'dark' ? 'liquid-glass' : 'liquid-glass-light'
              } rounded-xl p-8 group`}
              data-testid={`feature-card-${index}`}
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
