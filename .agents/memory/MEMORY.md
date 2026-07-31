# Memory Index

- [Media in web artifacts](media-in-web-artifacts.md) — assets need `import.meta.env.BASE_URL`; the test browser has no H.264 decoder, so hero videos need a WebM source to be verifiable.
- [Framer Motion easing](framer-motion-easing.md) — a bezier number array in a typed `Variants` breaks the typecheck; `AnimatePresence mode="wait"` needs a single child.
- [Scroll-reveal false contrast](scroll-reveal-false-contrast.md) — visual QA that screenshots right after scrolling catches fade-ins mid-flight and reports it as low contrast; measure settled opacity first.
- [Task merges revive deleted code](task-merge-revives-edits.md) — re-grep files you edited while a task was in flight, and re-check `HEAD`: merges can move it to a subrepl branch so commits miss main.
- [Deep-section screenshots](spa-deep-section-screenshots.md) — hash anchors never work in an SPA (element absent at parse time); hoist the section to the top of App instead.
- [Nado market data](nado-market-data.md) — the docs page shows a 3-asset schema sample, not the universe; the live gateway endpoint is public and CORS-open.
- [Wordmark art vs typeface](font-matching-workflow.md) — accent marks inside letters mean it is drawn art and no font will be accepted; cut the raster instead, and re-check the narrowest breakpoint after.
- [Concurrent edits race](concurrent-edits-race.md) — two edits to one file in one batch can both report failure while one silently applies; use a node heredoc with match assertions.
- [Overflow metrics miss clipping](overflow-metrics-miss-clipping.md) — `overflow-hidden` keeps scrollWidth equal to the viewport, so a "no horizontal scroll" audit still hides cut-off text; demand a narrow-width screenshot.
- [Two @types/react copies](duplicate-react-types.md) — Expo pins an older line than the web catalog, so `Ref<T> is not assignable to Ref<T>`; tsconfig `paths` does not fix it and a global override risks the mobile app.
- [NadoBro declined work](nadobro-declined-work.md) — Bro Chat stays a text tile with no screenshot, plus other turned-down page additions; the owner prefers an honest gap over invented UI.
- [Playwright e2e on Replit](playwright-on-replit.md) — Nix-store Chromium and version pinning, preview build over dev server, and why smooth scrolling makes scroll walks lie.
- [Cutting logo backgrounds](logo-background-removal.md) — corner floodfill leaves letter counters opaque; key the background colour globally and preview on the destination dark.
- [CORS allowlists and SRI](cors-and-sri-hardening.md) — the cors origin callback never rejects, it only omits the header; SRI failing closed kills unguarded inline code after it.
- [Diagnosing a failing git push](replit-git-credential-diagnosis.md) — askpass returns an English sentence as the password when its backend times out; check word count before blaming GitHub settings.
- [Trusting the Host header](host-header-handling.md) — a header in a URL base is a one-request process kill; validate hostnames instead of escaping them, and beware `$&` in `String.replace`.
