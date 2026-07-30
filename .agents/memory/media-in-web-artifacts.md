---
name: Media in web artifacts
description: Asset URL rules under an artifact base path, and the H.264 decode gap that makes hero videos look broken to the testing agent.
---

## Asset URLs must go through `import.meta.env.BASE_URL`

Static assets referenced from app code must be built as
`` `${import.meta.env.BASE_URL}media/file.ext` ``, never as a root-relative
`/media/file.ext`.

**Why:** artifacts are served under a path prefix through the workspace proxy. A
root-relative URL escapes the prefix and resolves against the proxy root, so the
asset 404s in the preview even though it exists on disk and serves fine when you
curl the dev server's own port directly. `BASE_URL` already ends in a slash — do
not add another.

**How to apply:** any `<img>`, `<video>`, `<source>`, font, or `fetch()` of a file
in the artifact's `public/` directory.

## The testing agent's Chromium has no H.264 decoder

A hero `<video>` that plays perfectly in the preview will be reported as
completely dead by the Playwright testing subagent, with:

- `networkState: 3` (NO_SOURCE)
- `readyState: 0`
- `videoWidth: 0` / `videoHeight: 0`

**Why:** the bundled Chromium is an open-source build without proprietary codecs,
so it rejects H.264/MP4 outright. This is a decoder gap, not a bad path.

**How to read the symptom:** distinguish it from an autoplay block before you
start debugging paths.

- `networkState: 3` + `videoWidth: 0` → the source was **rejected** (codec or 404).
  If `curl` returns 200 with the right `content-type`, it is the codec.
- `readyState >= 1` + `paused: true` → the media loaded fine; this is an
  **autoplay policy** block, a completely different fix.

**How to apply:** ship a VP9/WebM `<source>` next to the MP4. Put the MP4 **first**
so Safari/iOS and normal Chrome take the smaller, more compatible file; codec-limited
builds skip it and fall through to WebM. This also makes playback actually verifiable
end-to-end instead of permanently unverifiable.

## Autoplay needs a fallback, not just the `autoplay` attribute

`muted` + `playsInline` + `autoplay` is still refused by iOS Low Power Mode, data-saver
modes, and hardened browsers.

**How to apply:** call `video.play()` explicitly, `.catch()` into a state flag that
renders a tap-to-play button, and retry `play()` once on the first `pointerdown` /
`keydown` / `touchstart` / `scroll`. Most blocked cases recover silently on that first
gesture, so the visitor never sees the button. Keep any fallback scrim free of
`backdrop-blur` — it makes the product demo underneath look out of focus.
