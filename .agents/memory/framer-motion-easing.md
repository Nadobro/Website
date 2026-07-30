---
name: Framer Motion easing and AnimatePresence typing
description: Two constraints that fail the typecheck or silently drop animations in Framer Motion.
---

## `ease` in a typed `Variants` object rejects a cubic-bezier array

Writing `ease: [0.16, 1, 0.3, 1]` inside an object annotated as `Variants` fails
the TypeScript build.

**Why:** the array is widened to `number[]`, but the declaration wants the
fixed-length bezier tuple, so it does not match the easing union.

**How to apply:** prefer a named easing string (`'easeOut'`, `'easeInOut'`). If a
custom curve is genuinely needed, assert the tuple with `as const` so it keeps its
length.

## `AnimatePresence mode="wait"` requires exactly one child

`mode="wait"` with several simultaneous children drops or freezes exits.

**How to apply:** either render a single child at a time, or drop `mode` and give
every child a stable unique `key`.
