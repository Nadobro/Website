---
name: Diagnosing a failing git push on Replit
description: How to tell a missing GitHub link from a broken token service from an org permission block, using the shape of what replit-git-askpass returns.
---

**Rule:** when `gitPush` returns `UNAUTHENTICATED` / `CLI_ERROR`, inspect the *shape* of what `replit-git-askpass` hands back before concluding anything about the user's GitHub setup.

**Why:** the askpass helper does not fail loudly. When its backend does not answer, it prints a plain English sentence to stdout where the token belongs, and git dutifully sends that sentence as the password. GitHub then replies `Invalid username or token. Password authentication is not supported for Git operations.` — which reads exactly like a credential problem the user caused, and sends you off telling them to fix GitHub settings that were never the issue. Observed value: the literal string `GitHub token request timed out`, returned consistently after a fixed 30s wait.

**How to apply:**

Check the shape without ever printing the value:

```bash
P=$(timeout 45 replit-git-askpass "Password for 'https://token@github.com': ")
echo "${#P}"                                   # length
printf '%s' "$P" | wc -w                       # a token is 1 word; a sentence is several
printf '%s' "$P" | grep -qE '[[:space:]]' && echo "has whitespace -> NOT a token"
case "$P" in ghp_*|gho_*|ghu_*|ghs_*|github_pat_*) echo valid-prefix;; *) echo no-token-prefix;; esac
```

Real GitHub tokens are one whitespace-free word: `ghp_`/`gho_`/`ghu_`/`ghs_` are 40 chars, `github_pat_` is 93+. Anything containing a space is a message, not a credential.

Then read the result:

- **Whitespace / multiple words** → Replit's token service is failing. Nothing in the user's GitHub or org configuration can fix this. Retry a few times to establish whether it is intermittent or hard; a constant timeout at the same duration is a platform-side failure.
- **Empty, exit 124** → same class of problem, caught mid-hang. Give it a longer timeout to get the message.
- **Valid token prefix but push still fails 403** → *now* it is a permissions question: organization third-party access approval, or a GitHub App installed without that specific repo selected.

**Distinguishing checks that avoid dead ends:**

- `git ls-remote origin` succeeding proves nothing about push rights on a **public** repo — anonymous read needs no credential. Use `git push --dry-run` for the real answer.
- A 401/"Invalid username or token" means authentication never succeeded, so the request never got far enough to be an org-permission block. An org restriction surfaces as **403 after** authenticating.
- The GitHub **connector** integration and the **Git provider** account link are separate systems. Approving the connector grants API access to sandbox code and does **not** give git a push credential. Do not treat a working connector as evidence that git should work.
