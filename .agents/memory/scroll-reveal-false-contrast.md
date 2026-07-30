---
name: Scroll-reveal reveals look like contrast bugs
description: Why automated visual QA reports "low contrast" on pages with whileInView fade-ins, and how to tell a real contrast failure from an animation artifact.
---

A visual-QA pass that scrolls a section into view and screenshots it **immediately** will
capture `whileInView` / scroll-triggered fade-ins part-way through their transition. The
report comes back as "text is washed out / unreadable / low contrast" across many sections
at once, often in both themes.

**Why:** the reveal animates `opacity` from 0 to 1 over ~0.5s with a stagger, so at capture
time different elements in the same section sit at different opacities. The giveaway is
*inconsistency within one section* — a heading looks grey while the paragraph beneath it is
crisp. A genuine token/contrast problem is uniform: every element using that token is
equally weak.

**How to apply:** before changing any colour token in response to such a report, ask the
tester to re-measure — scroll into view, wait ~2.5s, then report `getComputedStyle(el).opacity`,
the resolved `color`, the nearest opaque ancestor's `background-color`, and any ancestor with
opacity < 1. If everything settles at opacity 1, compute the real contrast ratio from those
rgb values and move on. Only treat it as a bug if an element is genuinely stuck below 1,
which means the reveal never fired.

Chasing the false positive is actively harmful: brightening already-compliant muted text to
"fix" it flattens the type hierarchy the design depends on.
