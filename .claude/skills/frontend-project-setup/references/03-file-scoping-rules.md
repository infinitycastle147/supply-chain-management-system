# Where does this instruction belong?

Four places can hold agent instructions in this layout. Putting a rule in
the wrong one either leaks it somewhere it doesn't apply, or hides it where
the agent won't see it when it matters.

| Location | Scope | Put here |
|---|---|---|
| root `CLAUDE.md` | Every agent session anywhere in the repo | Cross-app workflow rules: which skill to use for which task, verification commands (`npm run typecheck`/`lint`), the GitNexus "always do / never do" contract, pointers to per-task skill docs. Nothing app-specific. |
| root `AGENTS.md` | Same scope as root CLAUDE.md (CLAUDE.md does `@AGENTS.md`) | Framework-level facts that apply to every app: the "this Next.js is not the one you trained on" warning, the GitNexus resource table. Anything Next.js's own tooling auto-regenerates stays here, not duplicated into CLAUDE.md. |
| `apps/<name>/AGENTS.md` | That one app only | App-specific conventions: this app's brand voice, its specific component conventions, special routing/auth rules unique to it. **Currently unused in this workspace** — every app's `AGENTS.md` is still just the Next.js auto-generated boilerplate (the `<!-- BEGIN/END:nextjs-agent-rules -->` block). That's a gap: if an app grows real idiosyncrasies (its own auth flow, its own data layer), they belong appended below that auto-generated block, not pushed up into the root files where every other app would inherit them. |
| `packages/<name>/README.md` or doc comments | Anyone consuming that package | How to use the shared primitive (e.g. "check `packages/ui/src/components` before creating a duplicate"), not workflow instructions. |

## The backend-boundary rule

This workspace is **frontend-only at the root**. Concretely:

- No API route handler conventions, no database schema notes, no backend
  auth/session logic, no server infra (Docker, deploy configs for a
  backend service) in root `CLAUDE.md`/`AGENTS.md`. If a Next.js app has
  its own `app/api/*` route handlers, that's fine — it's still a frontend
  app's own concern — but *cross-service* backend rules (a separate Go/Python
  service, a shared database, infra shared with non-frontend teams) do not
  belong in this repo's root instruction files at all. They belong in the
  backend's own repo/CLAUDE.md.
- Reasoning: root CLAUDE.md/AGENTS.md apply to *every* agent session in
  *every* app in this repo. A backend-specific instruction (e.g. "never
  run migrations outside business hours") is noise for someone working on
  `apps/skincare`'s landing page and gives a false sense that this repo
  governs backend behavior it doesn't.
- If a project genuinely is full-stack (frontend + its own backend in the
  same repo), split instructions by directory: root file stays about
  cross-cutting repo mechanics (build system, monorepo layout) only; put
  frontend-specific workflow rules in a `apps/` or `frontend/`-scoped
  CLAUDE.md and backend-specific rules in a `services/` or
  `backend/`-scoped one. Claude Code resolves the nearest CLAUDE.md to the
  files being edited, so this naturally keeps them from leaking into each
  other's sessions.

## Audit checklist for an existing repo

1. Open root `CLAUDE.md`. Does every rule in it apply to *every* app? If a
   rule only makes sense for one app, move it to that app's `AGENTS.md`.
2. Open each `apps/<name>/AGENTS.md`. Is there anything *besides* the
   Next.js auto-generated block? If an app has grown real conventions,
   they should be here, not duplicated into every app via the root.
3. Check `.mcp.json` only holds servers every contributor should get by
   default. Anything personal/optional belongs in a gitignored
   `.claude/settings.local.json` → `disabledMcpjsonServers`, not deleted
   from `.mcp.json` just because one person doesn't use it.
4. Grep root `CLAUDE.md`/`AGENTS.md` for backend-shaped nouns (`database`,
   `migration`, `API key`, `session`, `deploy`) — any hit is a sign an
   instruction drifted in from the wrong scope.
5. Check GitNexus stats in root files aren't stale — compare against the
   last `npx gitnexus analyze` output.
