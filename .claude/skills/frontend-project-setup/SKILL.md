---
name: frontend-project-setup
version: 1.0.0
description: >
  Bootstrap a new frontend project (or bring an existing one up to standard)
  with the same stack, skill set, and agent-instruction layout used across
  this workspace's apps: Next.js + Turborepo + shadcn/ui, the design-taste
  checker, fontpool typography, agent-browser verification, GitNexus code
  intelligence, and the file-scoping rules for CLAUDE.md/AGENTS.md. Use when
  starting a new project from scratch, rewriting/migrating an existing
  frontend off a different (or legacy) stack onto this workflow, or
  auditing a repo already on this stack for drift. Also the index for what
  this workspace has NOT yet solved well (see
  references/05-functional-pages-gap.md) so new work closes gaps instead of
  repeating landing-page-only habits.
---

# Frontend Project Setup

This is the meta-skill: it does not build UI itself, it sets up (or audits)
everything that has to exist *before* the other skills in this workspace are
useful — the repo layout, the agent-instruction files, the MCP servers, and
the installed skill set. Hand this skill folder to a fresh Claude Code
session in any new or existing frontend repo and it can reconstruct the setup
end to end.

## When to use this skill

- Starting a brand-new frontend project and want the same foundation as the
  rest of this workspace (monorepo, shadcn, design taste gate, fontpool,
  agent-browser, GitNexus).
- **Rewriting an existing project's frontend** — a different framework, a
  legacy version of this one, or a redesign of a live site with real users/
  content/backend to preserve. This is a distinct path from both "new" and
  "audit" — see `references/06-rewriting-an-existing-frontend.md`.
- Auditing a repo *already on this stack*: "is this set up right? what's missing?"
- Deciding *where* a rule or instruction file belongs (root vs app vs
  package) before adding one.
- Checking what this workspace still has not built good practices for —
  read `references/05-functional-pages-gap.md` first; this entire setup was
  proven on landing/marketing pages, not on dashboards, forms, or
  authenticated app shells.

## How the references are organized

| File | Answers |
|---|---|
| `references/01-scaffold-from-scratch.md` | How do I create the repo, monorepo config, shadcn/ui, and shared packages from zero? |
| `references/02-skill-installation.md` | How do I install the Claude Code skills and MCP servers this workflow depends on? |
| `references/03-file-scoping-rules.md` | Where does a given instruction belong — root CLAUDE.md, root AGENTS.md, app-level AGENTS.md, or a package README? What must never be shared with a backend? |
| `references/04-skill-workflow-decision-tree.md` | Given a task ("build this page", "add 3D", "verify this flow"), which skill(s) fire, in what order? |
| `references/05-functional-pages-gap.md` | What have we actually learned, and what's still unproven — functional/app pages (dashboards, forms, settings, auth) vs. landing pages. |
| `references/06-rewriting-an-existing-frontend.md` | Existing project, different/legacy stack, want to rewrite the frontend — inventory, strategy (big-bang vs. incremental), backend-contract preservation, page-by-page rebuild with behavior-parity verification, cutover. |
| `templates/CLAUDE.md.template` | Drop-in root CLAUDE.md for a new project (generalized, no workspace-specific numbers). |
| `templates/AGENTS.md.template` | Drop-in root AGENTS.md for a new project. |

## Availability

This skill is mirrored at the user/global level
(`~/.claude/skills/frontend-project-setup`), so it's automatically available
in *any* project on this machine without copying anything — Claude Code
picks it up by description whenever relevant. This repo's copy under
`.claude/skills/` is the source of truth; if you edit one, re-sync the
other (`cp -r` the whole folder both ways) so they don't drift.

To get this skill into a *different repo* as a versioned, shareable file
(so it travels with that repo for teammates/other machines, not just this
one), run `/install-frontend-setup <target-repo-path> [new|audit]` — a
global slash command (`~/.claude/commands/install-frontend-setup.md`) that
copies this folder there and kicks off the matching quick-start below.

## Quick start for a brand-new project

1. Read `references/01-scaffold-from-scratch.md` and run the scaffold.
2. Read `references/02-skill-installation.md` and install the skill set + MCP servers that actually apply to this project (don't cargo-cult threejs skills into a project with no 3D).
3. Copy `templates/CLAUDE.md.template` and `templates/AGENTS.md.template` to the repo root, fill in the placeholders, per `references/03-file-scoping-rules.md`.
4. Read `references/04-skill-workflow-decision-tree.md` so you know which skill to reach for per task type, and keep it current as new skills get installed.
5. Before building anything beyond a landing page, read `references/05-functional-pages-gap.md` — it is the honest list of what this setup has *not* validated yet.

## Quick start for rewriting an existing frontend

This is **not** the same as auditing — the repo isn't on this stack yet,
and it likely has a live backend, real content, and real users to not
break. Read `references/06-rewriting-an-existing-frontend.md` in full
before writing any code; the short version:

1. Inventory every existing page/route, classify each as marketing-style
   vs. functional (→ `05-functional-pages-gap.md` applies to the latter),
   and capture the backend contract, copy, assets, and SEO-sensitive URLs
   *before* anything old gets deleted.
2. Pick big-bang vs. incremental/strangler based on live-traffic and SEO
   stakes — default to incremental for anything already in production.
3. Scaffold the new stack (`01-scaffold-from-scratch.md`) scoped to what
   this project actually needs — don't force a monorepo onto a one-app
   rewrite.
4. Rebuild page by page, verifying each new page against the old page's
   actual behavior with `agent-browser` before deleting the old one.
5. Update root `CLAUDE.md`/`AGENTS.md` to describe the new stack once
   adopted, then run the audit quick-start below to confirm it actually
   landed where intended.

## Quick start for auditing an existing repo

Walk `references/03-file-scoping-rules.md`'s checklist against the repo's actual root/`apps/*`/`packages/*` files and report drift — don't assume the repo matches the template. (If the repo isn't on this stack at all yet, you want the rewrite quick-start above, not this one.)
