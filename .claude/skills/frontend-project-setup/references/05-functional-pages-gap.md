# What we've actually validated vs. what's still unproven

Honest accounting. Every app built in this workspace so far (reluworks,
reluworks-signal, wanderfolk, estate, skincare, docket's marketing surface)
is overwhelmingly **marketing/landing pages**: hero, case studies, brand
sections, one-shot narrative pages. `design-taste-frontend` was written and
tuned for exactly that genre — plain copy, a hero entrance, one or two
dealt moments per page, equal edges. It is explicitly scoped around
"landing page / company / product / shop / studio" sites.

**We do not yet have an equivalent proven skill or rule set for functional,
stateful, logged-in app pages**: dashboards, settings screens, forms with
validation, tables with sort/filter/pagination, multi-step flows, empty/
loading/error states, permission-gated UI. Don't assume
`design-taste-frontend`'s rules (hero entrance, dealt moments, marketing
copy voice) transfer cleanly to a settings page or a data table — they
mostly don't; a dense functional UI is judged on clarity and speed, not
narrative polish.

## What to do until a dedicated skill exists

Treat this as an open problem, not a solved one. When the next project
needs real functional pages (auth, dashboards, CRUD, admin), do this:

1. **Still run `design-taste-frontend`'s general principles** where they do
   transfer: real typography via `fontpool`, no generic AI-slop spacing/
   shadows, one coherent design system — but drop the landing-page-specific
   bits (hero entrance, "dealt moments," marketing photography rules) for
   screens where they don't apply.
2. **Look for a density/function-first design reference** before building:
   forms need label/error/help-text patterns and keyboard/tab order; tables
   need sort/filter/empty/loading states; dashboards need a grid that
   survives real (not mocked) data volumes. If no skill covers this yet,
   this is explicitly unproven — say so rather than applying landing-page
   taste rules to the wrong page type.
3. **Still go through `agent-browser` verification** — functional pages
   benefit *more* from browser verification than landing pages do, because
   bugs are about behavior (does the form submit, does the filter actually
   filter) not just visual polish. Drive the actual flow, not just a
   screenshot.
4. **Still use `fontpool-typography`** for any type on the page — this part
   generalizes fine regardless of page genre.
5. **Capture what you learn.** The first time a dashboard/settings/form
   page is built well in this workspace, that's the trigger to extract a
   new skill (e.g. `design-taste-functional` or similar) the same way
   `design-taste-frontend` was extracted for landing pages — don't let the
   lesson live only in one app's components.

## Other acknowledged gaps (update this list as they're closed)

- **Per-app `AGENTS.md` customization is unused.** Every app's `AGENTS.md`
  is still just the Next.js auto-generated boilerplate (see
  `03-file-scoping-rules.md`). No app has yet needed real app-specific
  agent rules, but the first one that does should get them appended there,
  not pushed into root files.
- **No accessibility-specific skill.** Taste and typography are covered;
  keyboard navigation, focus management, ARIA, and screen-reader behavior
  for interactive (non-marketing) components are not yet codified anywhere
  in this skill set.
- **No state-management/data-fetching convention documented.** Which
  pattern (server components, client fetch, a specific library) a given
  app uses isn't captured at the workspace level — it's implicit per app.
  Worth documenting per-app in that app's `AGENTS.md` once it stabilizes.
- **No testing skill.** Visual/behavioral verification goes through
  `agent-browser`; there's no equivalent workspace-level guidance for unit/
  integration test conventions.
