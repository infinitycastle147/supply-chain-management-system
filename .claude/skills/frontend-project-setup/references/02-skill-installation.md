# Installing the skill set and MCP servers

This workspace's capability comes from three kinds of installed pieces.
Don't install all of them into every new project — pick based on what the
project actually needs (see the table at the end).

## A. Claude Code skills tracked in `skills-lock.json`

Skills like `design-taste-frontend`, `agent-browser`, and the `threejs-*`
family in this workspace were installed from GitHub source repos and are
tracked in a root `skills-lock.json` (commit hash + source repo per skill),
living under `.claude/skills/<name>/` (and for `agent-browser` specifically,
the real files sit in `.agents/skills/agent-browser` and are symlinked into
`.claude/skills/`).

**Known source repos used in this workspace** (copy this list into a new
project rather than guessing):

| Skill | Source |
|---|---|
| `design-taste-frontend` | `Leonxlnx/taste-skill` (`skills/taste-skill/SKILL.md`) |
| `agent-browser` | `vercel-labs/agent-browser` (`skills/agent-browser/SKILL.md`) |
| `threejs-*` (11 skills) | `CloudAI-X/threejs-skills` |

The exact installer command depends on the Claude Code version/feature
you're using to manage skills (skill marketplace, a `skills` CLI, or manual
copy). **Verify the current install mechanism** before running anything —
don't assume a specific command; check `claude --help`, the Claude Code
skills documentation, or how this workspace's own `skills-lock.json` entries
were produced, then replicate it for the new repo pointing at the same
source repos above.

If a skill must be added manually: copy its `skills/<name>/SKILL.md` (and
any `references/`, `templates/`, `scripts/` alongside it) into
`.claude/skills/<name>/` in the new repo, and add a matching entry to
`skills-lock.json` so future audits can tell it's intentional, not drifted.

## B. MCP servers (project-scoped, in `.mcp.json`)

```json
{
  "mcpServers": {
    "fontpool": { "type": "stdio", "command": "npx", "args": ["-y", "fontpool"], "env": {} }
  }
}
```

Project-scoped MCP servers go in the repo's root `.mcp.json` so they're
versioned and shared with anyone who opens the repo. A user can locally
disable one without editing the shared file via
`.claude/settings.local.json` → `disabledMcpjsonServers` (gitignored —
personal, not shared).

## C. MCP servers that are machine-global, not project config

`gitnexus` is **not** in this workspace's `.mcp.json` — it's registered at
the user/machine level and then pointed at a specific indexed repo. For a
new project:

```bash
npx gitnexus analyze   # indexes the current repo, prints the repo name/stats
```

Then update the new project's root `CLAUDE.md`/`AGENTS.md` GitNexus section
with the printed repo name and symbol/relationship/flow counts (see the
template files — those numbers are per-repo and go stale; re-run
`gitnexus analyze` periodically and refresh them, the way this workspace's
commit history shows "chore: refresh GitNexus index stats" commits).

`agent-browser`'s CLI is also a one-time **machine** install, not per-repo:

```bash
npm i -g agent-browser && agent-browser install
```

## D. Decide what a new project actually needs

| If the project has... | Install |
|---|---|
| Any UI at all | `design-taste-frontend` |
| Any text/type on screen (always, basically) | `fontpool-typography` + the `fontpool` MCP server |
| Browser-testable pages (always, basically) | `agent-browser` (global CLI install once per machine, skill per repo) |
| 3D scenes, image-to-3D, WebGL/WebGPU work | the relevant `threejs-*` skills — don't install all 11 if the project only needs `-fundamentals` + `-react-three-fiber` |
| A codebase big/old enough to need call-graph safety | GitNexus (global MCP registration + `npx gitnexus analyze`) |
| Nothing visual (pure CLI/backend tooling) | None of the above — this whole skill package assumes a frontend UI project |

Don't install a skill speculatively "in case it's needed later" — an unused
skill in `.claude/skills/` is dead weight that still gets scanned for
relevance on every turn.
