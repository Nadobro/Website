---
name: Concurrent edits to one file race
description: Two edit calls issued in the same batch against the same file can both report failure while one silently applies.
---

# Never batch two edits against the same file

Issuing two string-replacement edits to the *same* file in one parallel batch
races. Observed outcome: **both calls reported "old_string did not appear
verbatim", yet the file on disk had actually been modified.** Chasing the
phantom failure wastes a round trip and, worse, invites a "corrective" edit on
top of a change that already landed.

**Why:** each call reads the file, applies its replacement, and writes the whole
buffer. Concurrent read-modify-write means one write is lost and both callers
can end up comparing against content that no longer matches.

**How to apply:**
- Edits to *different* files batch safely — keep doing that.
- For two or more changes to one file, use a single `node <<'EOF'` heredoc that
  asserts an exact match count per replacement before writing. The assertion
  turns a silent partial application into a loud failure.
- If a batched edit ever reports a match failure, `grep` the file before retrying.
  Assume nothing about whether it applied.
