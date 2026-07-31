import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const VIDEO_MP4 = `${import.meta.env.BASE_URL}media/nadobro-demo.mp4`;
const VIDEO_WEBM = `${import.meta.env.BASE_URL}media/nadobro-demo.webm`;
const VIDEO_POSTER = `${import.meta.env.BASE_URL}media/nadobro-demo-poster.jpg`;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [needsTap, setNeedsTap] = useState(false);

  // Muted autoplay is allowed by most browsers, but not all: iOS Low Power Mode,
  // "reduce motion" data-saver modes and some hardened browsers still block it.
  // Attempt playback explicitly and fall back to a tap affordance so the demo is
  // never silently stuck on the poster frame.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const attempt = () => {
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise
          .then(() => {
            if (!cancelled) setNeedsTap(false);
          })
          .catch(() => {
            if (!cancelled) setNeedsTap(true);
          });
      }
    };

    attempt();
    video.addEventListener('loadeddata', attempt);

    // Browsers that refuse programmatic autoplay will almost always allow it once
    // the visitor has interacted with the page at all. Retry on the first gesture
    // so the demo starts on its own instead of waiting for a deliberate tap.
    const gestures = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const;
    const onGesture = () => {
      attempt();
      gestures.forEach((g) => window.removeEventListener(g, onGesture));
    };
    gestures.forEach((g) =>
      window.addEventListener(g, onGesture, { once: true, passive: true }),
    );

    return () => {
      cancelled = true;
      video.removeEventListener('loadeddata', attempt);
      gestures.forEach((g) => window.removeEventListener(g, onGesture));
    };
  }, []);

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    void video
      .play()
      .then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true));
  };

  return (
    <section
      className="relative flex flex-col items-center px-5 sm:px-6 pt-32 pb-16 sm:pt-36 sm:pb-24 md:pt-44 md:pb-28 overflow-hidden"
      data-testid="section-hero"
    >
      {/* Volumetric glow */}
      <div className="hero-glow" />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Headline — owner's exact copy */}
        <motion.h1
          className="font-display text-[clamp(2.05rem,10.6vw,2.6rem)] sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] mb-5 sm:mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          data-testid="text-hero-headline"
        >
          Trading doesn't have to be
          <br />
          <span className="text-accent">complicated.</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          data-testid="text-hero-subheadline"
        >
          Trade perpetual futures on Nado without ever leaving Telegram. Market making, delta neutral, copy trading and an AI analyst, all in the same chat.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
        >
          <a
            href="https://t.me/Nadbro_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-foreground text-background text-base font-semibold hover:opacity-90 transition-opacity"
            data-testid="button-cta-hero"
          >
            Open Bot
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M6 8H10M10 8L8 6M10 8L8 10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </motion.div>
      </div>

      {/* Product video - the centerpiece */}
      <motion.div
        className="relative z-10 w-full max-w-6xl mx-auto mt-10 sm:mt-16 md:mt-20"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
        data-testid="container-hero-video"
      >
        <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50 bg-card">
          <video
            ref={videoRef}
            poster={VIDEO_POSTER}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="NadoBro executing a perpetual futures trade from a Telegram message"
            className="w-full h-auto block"
            data-testid="video-product-demo"
          >
            {/* H.264 first: smaller file, and the only option Safari/iOS accepts.
                Chromium builds shipped without proprietary codecs skip it and
                fall through to VP9. */}
            <source src={VIDEO_MP4} type="video/mp4" />
            <source src={VIDEO_WEBM} type="video/webm" />
          </video>

          {needsTap && (
            <button
              type="button"
              onClick={handleManualPlay}
              className="absolute inset-0 flex items-center justify-center bg-background/20 transition-colors hover:bg-background/10"
              aria-label="Play the product demo"
              data-testid="button-play-demo"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-background shadow-lg">
                <Play className="h-6 w-6 translate-x-[2px]" fill="currentColor" />
              </span>
            </button>
          )}
        </div>

        {/* Caption — owner's exact copy */}
        <motion.p
          className="text-center text-sm text-muted-foreground mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8, ease: 'easeOut' }}
          data-testid="text-video-caption"
        >
          Trade perps as easily as sending a message.
        </motion.p>

        {/* Subtle glow under video */}
        <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-accent/10 blur-3xl rounded-full" />
      </motion.div>
    </section>
  );
}
