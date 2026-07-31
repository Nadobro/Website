---
name: Two @types/react copies in this monorepo
description: Why web artifacts hit "Ref<T> is not assignable to Ref<T>" errors, and which fixes actually work.
---

This workspace resolves **two** copies of `@types/react`: the web artifacts take
the catalog range (`^19.2.0`), while the Expo mobile artifact drags in the
older line that Expo/React Native pins. Both land in the pnpm store side by
side.

The symptom is a type error where the two sides of the message look identical,
e.g. `Ref<HTMLDivElement> is not assignable to Ref<HTMLDivElement>`, with one
side showing a full `.pnpm/@types+react@<older>/...` path. The types are
structurally the same; TypeScript treats them as nominally distinct because
they come from different files.

**Who is affected:** third-party packages that reference React types but do
*not* declare `@types/react` as a peer dependency (react-day-picker and
lucide-react are the ones seen here). pnpm gives them no scoped symlink, so
TypeScript walks up to the hoisted `.pnpm/node_modules` fallback, which points
at the *older* copy, while app code resolves the newer one.

**What does NOT work:** adding a `paths` mapping for `react` in the artifact's
`tsconfig.json`. Verified directly — the mapping does not get applied to module
specifiers inside dependency `.d.ts` files, and the identical errors remain.

**What works, in order of preference:**
1. If the component wraps a library component, type its props with the
   library's own exported props type rather than a React built-in. For a
   lucide icon wrapper that means `LucideProps`, not `ComponentProps<'svg'>`.
   This is more accurate anyway, so it is a genuine fix rather than a patch.
2. Otherwise cast at the single assignment site and leave a comment naming the
   duplicate-types cause, so the next reader does not think it is a real bug.

**Why not force one version:** a root `pnpm.overrides` entry for
`@types/react` is monorepo-wide and would pull the Expo artifact off the
version Expo pins, risking a working mobile app to silence a couple of
cosmetic errors in unused scaffolding. Not worth it.

Also note the offending files are often unused shadcn scaffolding that no app
code imports, so the errors block the typecheck without affecting the product
at all. Check whether a failing `ui/` file is even imported before investing in
it.
