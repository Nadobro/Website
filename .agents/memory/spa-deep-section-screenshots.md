---
name: Screenshotting below-the-fold sections in a client-rendered SPA
description: Why hash-anchor screenshots always photograph the hero, and what to do instead.
---

**Hash anchors cannot work in a client-rendered SPA.** On a fresh load of
`/#some-section` the browser resolves the anchor while parsing the initial
HTML, before the app has mounted, so the element does not exist and the
viewport stays at the top. This is distinct from, and not fixed by, disabling
`scroll-behavior: smooth` — that only addresses a capture firing mid-travel.
Do not spend attempts toggling scroll CSS; it cannot help.

**Reach the section by changing what renders first,** not by scrolling to it:
temporarily hoist the target component to the top of the app tree, capture,
then restore from a byte-for-byte backup rather than re-editing by hand. Unused
imports left behind by the hoist do not break Vite, so the interim state
renders fine. Grep for leftovers before moving on.

**Give the capture a viewport tall enough to trigger scroll reveals.** A
Framer Motion `whileInView` with a negative `viewport.margin` will not fire for
an element near the bottom edge of a short viewport, so the section
photographs blank and reads as a rendering bug rather than a capture artifact.
