---
name: Media in web artifacts
description: Asset URL rules under an artifact base path, the H.264 decode gap that makes hero videos look broken to the testing agent, and how to edit raster assets when there is no Python.
---

## There is no Python for image work; use ImageMagick

`python3` is **not on PATH** in this container, so PIL/Pillow is unavailable. Reach
for `magick` (ImageMagick 7) or `ffmpeg`, both of which are installed. Node is also
available if you only need to read image headers.

**How to apply:**

- Redact a region in place, keeping the surrounding art intact, by cloning the
  region, blurring it, and flattening it back at the same offset:
  `magick in.jpg \( +clone -crop WxH+X+Y +repage -blur 0x18 -repage +X+Y \) -flatten out.jpg`
  A strong blur reads as a deliberate redaction; a hard black box usually looks
  like a mistake on a dark, glowy background.
- To find the crop offsets, crop the suspected region and upscale it, then look at
  it. Guessing coordinates from a full-page screenshot is unreliable because the
  viewer rescales the image before you see it — convert through the ratio twice
  (page render → natural size) or you will be off by a large factor.
- Screenshots of dark UI compress dramatically with `-colors 128`, roughly a 70%
  PNG size cut with no visible loss on flat panels and small text. Do this before
  reaching for JPEG, which puts artifacts around fine UI type.
- Re-encoding a photographic JPEG with `-sampling-factor 4:4:4` can make the file
  *bigger* than the original. Use `4:2:0` unless there is saturated fine text.

## Screen user-supplied screenshots for private data before shipping them

When someone hands over a real app screenshot to use as proof on a public page,
read every line of it before wiring it in. Real ones routinely carry account
balances, wallet or referral codes, and unflattering figures the sender did not
think about.

**Why:** the sender is looking at the feature they want shown, not at the rest of
the frame. Publishing their balance is not recoverable once the page is live.

**How to apply:** name what you found, propose blurring it, and let them decide
rather than silently altering the image. Redacting private data is expected;
editing *displayed values* (prices, tickers, PnL) is doctoring evidence, so never
do that without an explicit instruction. Also mention rendering bugs you spot in
their generated cards — overlapping text in an auto-generated share card is their
bug to fix upstream, not something to paper over.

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

## "The video has no sound" is three different bugs; check them in order

Diagnose with `ffprobe` before editing any player code.

1. **No audio stream at all.** An optimised web encode can ship video-only, and
   nothing in the DOM will tell you: the element plays, `readyState` reaches 4,
   and `muted` toggles happily against silence. Confirm with
   `ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 f.mp4`
   — empty output means there is nothing to unmute.
2. **The audio is there but far too quiet.** Source recordings handed over by a
   user have measured as low as **-40 LUFS**, roughly 24 dB under the ~-16 LUFS
   web norm, which is inaudible on laptop speakers. Measure with
   `ffmpeg -i f.mp4 -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null -`.
3. **Only then** suspect the autoplay policy.

**Gotcha:** `ffmpeg -v error` *suppresses* `volumedetect` and `loudnorm` output,
because those print at info level. A silent result there means wrong verbosity,
not silent audio.

**How to add audio without disturbing a tuned visual encode:** mux, do not
re-encode. Map the video from the shipped file and the audio from the source,
`-c:v copy` so the picture is byte-identical, and apply the measured `loudnorm`
values as a second pass on the audio only. WebM will not accept AAC — use
`libopus` there and `aac` in the MP4. Add `-shortest`, since a source recording
is usually a few frames longer than the cut that shipped.

## Browsers never autoplay with sound for a first-time visitor

There is no workaround. `autoplay` without `muted` is refused outright, so a
soundtrack cannot be guaranteed to play on load.

**How to apply:** attempt unmuted playback, catch `NotAllowedError`, and fall
back to a muted play immediately so the demo still runs. Chrome scores media
engagement per site and does grant sound to returning visitors, so attempting is
worthwhile. Pair it with an always-visible sound toggle: a muted video gives no
hint that a soundtrack exists. Do **not** unmute on the first stray click
anywhere on the page — that ambushes people who are reading, and it fires on the
click that was meant for a call-to-action button. Mirror `video.muted` back into
component state via a `volumechange` listener, or the toggle's label will lie
whenever anything else changes it.
