# Rewriting an existing frontend

Neither of the other two quick-starts fit this case. "New project" assumes
nothing exists yet. "Audit" assumes the repo is already on this stack and
you're checking for drift. A rewrite starts from a *different* stack (or a
badly-aged version of this one) with real users, real content, and often a
live backend it must keep talking to. Treat it as its own path.

## 0. Decide what you're actually adopting

This package's example repo is a Turborepo monorepo with shared
`packages/ui`. That structure earns its cost at 3+ apps sharing a design
system. A single-app rewrite usually does **not** need a monorepo — don't
introduce Turborepo/workspaces just because this workspace has them. What
*does* transfer regardless of repo shape:

- `design-taste-frontend` + `fontpool-typography` for anything visual
- `agent-browser` for verification
- the file-scoping rules in `03-file-scoping-rules.md` (root vs app
  instructions, never mixing in backend concerns)
- GitNexus if the codebase is large/old enough that blast-radius matters

Pick the repo shape the project actually needs; pull in the workflow
regardless.

## 1. Inventory before touching code

Do this before writing a single line of new UI:

1. List every route/page in the current frontend. For each: is it staying
   content-wise, or is this rewrite also a redesign/re-architecture?
2. Classify each page: marketing/landing (→ `design-taste-frontend`
   applies cleanly) vs. functional/app (dashboard, form, settings, auth →
   read `05-functional-pages-gap.md`, these are **not** covered by proven
   taste rules yet — budget more scrutiny, not less).
3. Identify what the frontend currently calls on the backend: API routes,
   payload shapes, auth/session mechanism, webhooks. **The rewrite is
   frontend-only** (see the backend-boundary rule in
   `03-file-scoping-rules.md`) — the contract with the backend is a
   constraint to preserve, not something this rewrite touches. If the old
   frontend is the only documentation of that contract, capture it (request/
   response examples, auth headers, error shapes) before deleting the old
   code that calls it.
4. Note anything SEO/URL-contract sensitive: current URL slugs, meta tags,
   sitemap, redirects already in place. Changing a public URL without a
   redirect is a regression even if the new page looks better.
5. Pull real copy, images, and brand assets out of the old frontend now —
   they're easiest to find while the old code still runs.

## 2. Choose a rewrite strategy

| Strategy | When it fits |
|---|---|
| **Big-bang** (new frontend built fully in parallel, then one cutover) | Low traffic, no SEO stakes, small page count, or the old frontend is broken enough that partial coexistence isn't worth the integration cost. |
| **Incremental / strangler** (new stack built alongside the old one, routed in page-by-page, old pages deleted only once their replacement is verified) | Live production traffic, SEO-sensitive URLs, large page count, or any case where "down for a rewrite" isn't acceptable. Default to this unless the inventory in step 1 says otherwise. |

For incremental: decide the routing mechanism up front (reverse proxy by
path, a framework's own incremental adoption path, or subdomain-then-merge)
before building anything — this is an infrastructure decision, not a UI one,
and changing it mid-rewrite is expensive.

## 3. Set up the new stack

If starting genuinely fresh (new repo or new app folder): follow
`01-scaffold-from-scratch.md`, scoped per the decision in step 0. If
folding into an existing monorepo as a new `apps/<name>`: follow the
"Adding a new app" section there instead.

Then `02-skill-installation.md` for which skills/MCP servers this specific
project needs — same rule as new projects: don't install speculatively.

## 4. Rebuild page by page, verified against the old page

For each page in the inventory:

1. Marketing/landing page → `design-taste-frontend` → `fontpool-typography`
   for type → build.
2. Functional/app page → read `05-functional-pages-gap.md`'s interim
   guidance first; don't apply hero/dealt-moment rules that don't fit.
3. **Before deleting the old page**, use `agent-browser` to capture its
   actual behavior as the acceptance spec: snapshot the DOM/interaction
   states (not just a screenshot) for the flows that matter — form
   submission, filters, auth redirects, error states. The old page is the
   spec for *behavior parity*; the new page only needs to match it where
   parity is actually wanted (call out intentional behavior changes
   explicitly so they're reviewed, not silently inherited as "the old
   version did it differently").
4. Verify the new page with `agent-browser` end-to-end (drive the flow, not
   just look at it) before marking that route migrated.
5. Only delete the old page/route once its replacement passed verification
   and any redirect/SEO requirement from step 1.4 is in place.

## 5. Cutover and cleanup

- For incremental migrations, cut over route by route; keep the old
  frontend reachable (even if unlinked) until confident, then remove it.
- Once the rewrite is adopted, update the repo's root `CLAUDE.md`/
  `AGENTS.md` to describe the *new* stack — don't leave instructions that
  still reference the old framework/conventions once it's gone. If GitNexus
  indexed the old code, re-run `npx gitnexus analyze` after the old code is
  removed so impact analysis reflects the real codebase.
- Re-run the audit quick-start (above, in `SKILL.md`) once the rewrite is
  done and stable, to confirm the new setup actually matches this
  workflow rather than assuming it does because that was the intent.
