---
name: Wordmark art vs typeface
description: Check whether a logo wordmark is drawn art before hunting for a font, plus the ImageMagick recipe for cutting and recolouring a raster wordmark.
---

# Check whether the wordmark is art before matching a font

Symptom: repeated rejected attempts to "find the right font" for a brand wordmark,
each one closer but still refused.

**The tell:** decorative marks *inside* the letterforms — accent dots, dashes,
circuit traces, notches. Those cannot come from a typeface. If they are present
the wordmark is drawn art, no font will ever be accepted, and the answer is to
cut the raster from the highest-resolution artwork available.

**Why:** a brand sheet may list a display typeface (for headings) that is *not*
the wordmark face. Reading the type spec as a wordmark spec sends you hunting
for a font that was never used.

**How to apply:** magnify a crop of the wordmark and look *inside* the letters
before doing anything else. Also check where else the brand renders the wordmark
— share cards, OG images, exported PNGs. Those reveal which colour variants
actually need to exist, and they are usually what someone means by "make it
consistent".

## Cutting a raster wordmark

Dark art on a light background — fuzz-remove the background, colour preserved:

```
magick src.png -crop WxH+X+Y +repage -fuzz 14% -transparent white -trim +repage out.png
```

Light art on a dark or gradient background — luminance as alpha, keeps RGB:

```
magick src.png \( +clone -colorspace gray -auto-level \) -alpha off \
  -compose CopyOpacity -composite out.png
```

Recolouring dark art to white while keeping coloured accents: build a mask, then
composite **onto the coloured original**. Compositing onto a white base as the
destination silently yields a `graya` image and the accents disappear.

```
magick wm.png -alpha on -fill white -colorize 100% whitebase.png
magick wm.png -alpha off -colorspace sRGB -fx "(g-b)>0.12 ? 1 : 0" -colorspace gray gmask.png
magick gmask.png -negate ngmask.png
magick wm.png whitebase.png ngmask.png -compose over -composite -colorspace sRGB PNG32:out.png
```

Verify with `magick identify -format '%[channels]'` — expect `srgba`, not `graya`.
A unique-colour count (`-format %k`) in the hundreds confirms the accents survived.

## Sizing a raster lockup

Drawn wordmarks carry their own tracking, so they are much wider per unit of
height than typeset text at the same cap height. Swapping text for artwork added
~25% width here and broke a header that previously fit. Always re-check the
narrowest breakpoint after such a swap.

## ImageMagick gotchas

- Use `magick`, not `convert`.
- Percentage crop **offsets are treated as pixels**; use absolute pixel origins.
- `-annotate` and `label:` fail without an explicit `-font <path.ttf>`.
- Google Fonts TTFs live at `raw.githubusercontent.com/google/fonts/main/ofl/<family>/`.
  Variable fonts have no `static/` dir, so offline renders only show weight 400.
- `/tmp` subdirectories can be reaped mid-session; re-create and re-download rather
  than assuming an earlier scratch dir survived.
