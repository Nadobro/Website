---
name: Task merges can revive deleted code and move HEAD off main
description: After a task agent's branch merges, re-check both your recent edits to the same files and which branch HEAD is on; reconciliation can restore removed code and leave commits landing off main.
---

**Rule:** when an automatic task merge lands, re-verify your own recent edits to the files that task touched. Do not assume your change survived.

**Why:** a task agent branches from the repo as it stood when the task started and works in isolation. Edits you make after that point diverge from its branch, and the merge has to reconcile two versions. The result is not always a clean keep-or-drop. Observed case: entries deleted from a shared nav-link array came back as entries carrying a new flag that hid them at one breakpoint only. The desktop view matched what the user had asked for, so a desktop screenshot looked like confirmation, while the mobile view still rendered the items the user had explicitly removed.

**How to apply:**
- When an `automatic_updates` block reports a merge, grep the files you edited in the previous few turns for the thing you removed or renamed. Absence in one render path is not absence from the file.
- Check every consumer of shared data, not just the one the user pointed at. Reconciliation that adds a conditional flag will pass a single-viewport check.
- A code review subagent reading the post-merge tree can restate the merged behaviour as intended and call it a pass. Confirm against the user's actual instruction, not against the code's internal consistency.

## HEAD can be left on the subrepl branch, silently

**Rule:** check `git rev-parse --abbrev-ref HEAD` immediately before committing, not just once per session.

**Why:** the merge machinery moves HEAD around. Observed twice: HEAD was on `main` for one commit, and by the next commit in the same session it had been moved to a `subrepl-*` branch with no message in the conversation. The commit succeeded and the tree was clean, so nothing looked wrong, but `main` had silently stopped receiving work and the two branches had each accumulated commits the other lacked.

**How to apply:**
- Read the branch name in `git log --oneline -1` output (`HEAD -> <branch>`) rather than assuming it. It is free and it is the only warning you get.
- To reconcile, diff both directions: `git log --oneline main..HEAD` and `git log --oneline HEAD..main`. The merged form of a task commit often exists on `main` under a *different* SHA than the original on the subrepl branch, so the branches are not simply ahead/behind.
- Prefer `git checkout main` then `git cherry-pick <your commit>` over merging the whole branch. Merging drags in the task agent's pre-merge duplicate of a commit that `main` already carries in reconciled form.
