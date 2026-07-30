# Memory Index

- [Media in web artifacts](media-in-web-artifacts.md) — assets need `import.meta.env.BASE_URL`; the test browser has no H.264 decoder, so hero videos need a WebM source to be verifiable.
- [Framer Motion easing](framer-motion-easing.md) — a bezier number array in a typed `Variants` breaks the typecheck; `AnimatePresence mode="wait"` needs a single child.
- [Scroll-reveal false contrast](scroll-reveal-false-contrast.md) — visual QA that screenshots right after scrolling catches fade-ins mid-flight and reports it as low contrast; measure settled opacity first.
