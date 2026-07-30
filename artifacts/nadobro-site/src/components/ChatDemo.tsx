import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const SEQUENCE_DELAY = 4000; // Pause between cycles

export function ChatDemo() {
  const [stage, setStage] = useState<'idle' | 'user-message' | 'typing' | 'bot-reply'>('idle');
  const { theme } = useTheme();

  useEffect(() => {
    const runSequence = async () => {
      setStage('idle');
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      setStage('user-message');
      await new Promise((resolve) => setTimeout(resolve, 1200));
      
      setStage('typing');
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      setStage('bot-reply');
      await new Promise((resolve) => setTimeout(resolve, SEQUENCE_DELAY));
      
      runSequence();
    };

    runSequence();
  }, []);

  return (
    <section
      id="chat-demo"
      data-testid="chat-demo-section"
      className="relative py-32"
    >
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Just type it. NadoBro handles the rest.
          </h2>
          <p className="text-xl text-muted-foreground">
            Natural language execution in milliseconds
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={`relative ${
            theme === 'dark' ? 'liquid-glass' : 'liquid-glass-light'
          } rounded-2xl p-8 max-w-2xl mx-auto min-h-[280px] flex flex-col`}
        >
          {/* Chat Header */}
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/50">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-primary font-bold text-lg font-mono">NB</span>
            </div>
            <div>
              <div className="font-semibold">NadoBro</div>
              <div className="text-xs text-muted-foreground font-mono">Active now</div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 space-y-4">
            <AnimatePresence>
              {(stage === 'user-message' || stage === 'typing' || stage === 'bot-reply') && (
                <motion.div
                  key="user-msg"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-end"
                >
                  <div className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl rounded-tr-sm max-w-[80%] font-mono text-sm">
                    Long 0.05 BTC 49x
                  </div>
                </motion.div>
              )}

              {stage === 'typing' && (
                <motion.div
                  key="typing-indicator"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex"
                >
                  <div className="bg-muted/50 px-6 py-3 rounded-2xl rounded-tl-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing-bounce" style={{ animationDelay: '0s' }}></span>
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing-bounce" style={{ animationDelay: '0.4s' }}></span>
                    </div>
                  </div>
                </motion.div>
              )}

              {stage === 'bot-reply' && (
                <motion.div
                  key="bot-reply"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex"
                >
                  <div className="bg-muted/50 px-6 py-4 rounded-2xl rounded-tl-sm max-w-[85%]">
                    <div className="flex items-start gap-2 mb-2">
                      <Check className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
                      <span className="font-semibold text-secondary">Order executed!</span>
                    </div>
                    <div className="space-y-1 text-sm font-mono">
                      <div>📊 Long BTC-PERP</div>
                      <div>💰 Size: 0.05 BTC | Lev: 49x</div>
                      <div>🎯 Entry: $67,420</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
