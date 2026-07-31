---
name: Cutting a white background off logo artwork
description: Why a corner floodfill silently leaves letter counters opaque, and the global colour key that actually works.
---

# Cutting a white background off logo artwork

The `removeImageBackground` callback is declared unimplemented in its own skill,
so background removal has to be done with ImageMagick (`magick`, not `convert`).

## The trap: a corner floodfill leaves enclosed counters opaque

`-fill none -draw "alpha 0,0 floodfill"` only clears background pixels
*connected* to the seed point. Every closed letterform keeps its white fill: the
counters of D, O, B, R, A and any hole inside a monogram. The outer edge looks
perfect, so the cut appears to have worked. The damage only shows once the art
is composited on a dark background, where those counters read as solid white
blobs.

**Always preview the cut composited on the destination background colour, never
on white or on a checkerboard.**

## What works instead

When the background is a single near-uniform colour and the artwork contains no
near-white pixels, key the colour globally:

    magick src.png -alpha set -fuzz 16% -transparent '#f8f8f8' -trim +repage PNG32:out.png

**Why:** a global key reaches inside the counters, which a floodfill cannot. It
is only safe because the brightest pixels in the art are still far from the
background in RGB distance, so they survive the fuzz. Check that assumption
before raising fuzz, or bright highlights start eroding.

**How to apply:** sample the corners first (`-format '%[pixel:p{2,2}]'`) for the
exact background colour, then sample a pixel *inside* a closed counter to
confirm it matches. If the same result holds across several fuzz levels, the
cut is robust rather than tuned to one threshold. Afterwards confirm the
channels are `srgba` and not `graya`, and that no light fringe survived:

    magick out.png -channel RGBA -fx "(a>0.15 && a<0.95 && (r+g+b)/3>0.88) ? 1 : 0" \
      -alpha off -colorspace gray -format 'fringe frac=%[fx:mean]\n' info:

A fringe fraction of 0 means the edges came away clean.
