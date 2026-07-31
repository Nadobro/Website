import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Volume2, VolumeX } from 'lucide-react';

const VIDEO_MP4 = `${import.meta.env.BASE_URL}media/nadobro-demo.mp4`;
const VIDEO_WEBM = `${import.meta.env.BASE_URL}media/nadobro-demo.webm`;
const VIDEO_POSTER = `${import.meta.env.BASE_URL}media/nadobro-demo-poster.jpg`;

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [needsTap, setNeedsTap] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // No browser will autoplay audio to a visitor who has not interacted with the
  // page yet, so sound on first paint can be asked for but never guaranteed.
  // Ask anyway: try unmuted, and drop to a muted play the moment the browser
  // refuses, so the demo never sits frozen on the poster frame. Chrome scores
  // engagement per site and does grant sound to returning visitors, so this is
  // worth attempting rather than assuming failure. Everyone else is one tap away
  // via the sound button.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let soundDecided = false;

    const playMuted = () => {
      video.muted = true;
      if (!cancelled) setIsMuted(true);
      return video
        .play()
        .then(() => {
          if (!cancelled) setNeedsTap(false);
        })
        .catch(() => {
          if (!cancelled) setNeedsTap(true);
        });
    };

    const attempt = () => {
      // Once the sound question is answered, later calls only resume playback;
      // they must not yank audio back on behind the visitor's back.
      if (soundDecided) {
        if (video.paused) void video.play().catch(() => undefined);
        return;
      }
      video.muted = false;
      void video
        .play()
        .then(() => {
          soundDecided = true;
          if (!cancelled) {
            setIsMuted(false);
            setNeedsTap(false);
          }
        })
        .catch((err: unknown) => {
          // NotAllowedError is the autoplay policy specifically refusing sound.
          // A decode or network hiccup should not permanently force muted.
          if (err instanceof DOMException && err.name === 'NotAllowedError') {
            soundDecided = true;
          }
          void playMuted();
        });
    };

    attempt();
    video.addEventListener('loadeddata', attempt);

    // The button has to describe the element, not our last guess about it.
    // Skipped until the autoplay probe settles, otherwise the optimistic
    // unmute and its rollback flicker both labels past the visitor on load.
    const syncMuted = () => {
      if (cancelled || !soundDecided) return;
      setIsMuted(video.muted);
    };
    video.addEventListener('volumechange', syncMuted);

    // Browsers that refuse programmatic autoplay will almost always allow it once
    // the visitor has interacted with the page at all. Retry on the first gesture
    // so the demo starts on its own instead of waiting for a deliberate tap.
    const gestures = ['pointerdown', 'keydown', 'touchstart', 'scroll'] as const;
    const onGesture = () => {
      // Resume only. Turning sound on off the back of an unrelated click is how
      // visitors get ambushed by audio, so that stays behind the sound button.
      if (video.paused) {
        void video
          .play()
          .then(() => {
            // Without this the tap prompt keeps sitting on top of a video
            // that has already started playing again.
            if (!cancelled) setNeedsTap(false);
          })
          .catch(() => undefined);
      }
      gestures.forEach((g) => window.removeEventListener(g, onGesture));
    };
    gestures.forEach((g) =>
      window.addEventListener(g, onGesture, { once: true, passive: true }),
    );

    return () => {
      cancelled = true;
      video.removeEventListener('loadeddata', attempt);
      video.removeEventListener('volumechange', syncMuted);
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

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    // The click itself is the gesture the browser was holding out for, so a
    // video that was blocked entirely can start here too.
    if (!nextMuted) void video.play().catch(() => undefined);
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

          {/* Always visible, because a muted demo gives the visitor no hint that
              there is a soundtrack at all. Sits above the tap-to-play overlay so
              it stays reachable when playback itself was blocked. */}
          <button
            type="button"
            onClick={toggleSound}
            className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-background/70 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-background/90"
            aria-pressed={!isMuted}
            aria-label={isMuted ? 'Turn the demo sound on' : 'Turn the demo sound off'}
            data-testid="button-toggle-sound"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isMuted ? 'Sound on' : 'Sound off'}</span>
          </button>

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
