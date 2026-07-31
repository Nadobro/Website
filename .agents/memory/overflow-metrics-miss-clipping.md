---
name: Overflow metrics miss clipped text
description: Why a "no horizontal scroll" audit result can coexist with visibly cut-off text, and what to check instead.
---

A DOM overflow scan that compares `documentElement.scrollWidth` / `body.scrollWidth`
against `clientWidth` will report a page as clean even when headline text is
visibly sliced off at the right edge.

**Why:** any ancestor with `overflow-hidden` (very common on hero sections that
carry a decorative blurred glow) clips the child instead of extending the
scrollable area. The scroll widths stay equal to the viewport width, so the
"is there horizontal scroll" check passes. The per-element
`getBoundingClientRect()` sweep still lists the offender, but it lists the
decorative glow at the same time, and the real defect gets buried as
"decorative, non-blocking".

**How to apply:** when auditing a page at narrow widths, never accept
`docScrollWidth === vw` as proof the layout is fine. Require a screenshot at the
narrowest target width and read the text in it. When triaging the offender list,
separate elements that are *intentionally* bleeding (glows, gradients, ambient
blobs inside `overflow-hidden`) from text and interactive elements, which are
never supposed to appear there.

The durable fix for a headline that outruns narrow phones is a fluid
`clamp(min,Nvw,max)` font size rather than another breakpoint: pick the `vw`
slope so the value reaches the old fixed maximum right around the width where it
used to still fit, so larger phones keep the original look and only narrower
ones scale down.
