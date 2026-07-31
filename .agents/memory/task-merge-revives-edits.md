---
name: Task merges can revive code you just deleted
description: After a task agent's branch merges, re-check any edits you made to the same files while it was in flight; reconciliation can silently restore removed code behind a conditional.
---

**Rule:** when an automatic task merge lands, re-verify your own recent edits to the files that task touched. Do not assume your change survived.

**Why:** a task agent branches from the repo as it stood when the task started and works in isolation. Edits you make after that point diverge from its branch, and the merge has to reconcile two versions. The result is not always a clean keep-or-drop. Observed case: entries deleted from a shared nav-link array came back as entries carrying a new flag that hid them at one breakpoint only. The desktop view matched what the user had asked for, so a desktop screenshot looked like confirmation, while the mobile view still rendered the items the user had explicitly removed.

**How to apply:**
- When an `automatic_updates` block reports a merge, grep the files you edited in the previous few turns for the thing you removed or renamed. Absence in one render path is not absence from the file.
- Check every consumer of shared data, not just the one the user pointed at. Reconciliation that adds a conditional flag will pass a single-viewport check.
- A code review subagent reading the post-merge tree can restate the merged behaviour as intended and call it a pass. Confirm against the user's actual instruction, not against the code's internal consistency.
