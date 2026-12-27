# Scaffolding a new project from zero

This is what this workspace's apps are built on. It is a Next.js +
Turborepo monorepo seeded from the official shadcn/ui monorepo template, with
one shared `packages/ui` used by every app.

## 1. Monorepo skeleton

```bash
npx create-turbo@latest -e with-shadcn my-project
cd my-project
```

This gives you the layout every app in this workspace follows:

```
.
├── apps/            # one Next.js app per product/site
├── packages/
│   ├── ui/          # shared shadcn/ui components, Tailwind config, globals.css
│   ├── eslint-config/
│   └── typescript-config/
├── turbo.json
├── package.json      # workspaces: ["apps/*", "packages/*"]
└── tsconfig.json
```

Keep `turbo.json` tasks minimal and generic (`build`, `lint`, `format`,
`typecheck`, `dev`) — don't bake app-specific logic into it; that belongs in
each app's own `package.json` scripts.

## 2. shadcn/ui setup

The template ships `packages/ui` pre-wired for shadcn. Add components from
the **app**, not the package, so shadcn resolves the right `components.json`:

```bash
pnpm dlx shadcn@latest add button -c apps/<app-name>
```

Generated components land in `packages/ui/src/components` and are consumed
via the package's `exports` map:

```json
"exports": {
  "./globals.css": "./src/styles/globals.css",
  "./postcss.config": "./postcss.config.mjs",
  "./lib/*": "./src/lib/*.ts",
  "./components/*": "./src/components/*.tsx",
  "./hooks/*": "./src/hooks/*.ts"
}
```

```tsx
import { Button } from "@workspace/ui/components/button";
```

Never hand-roll a duplicate `Button`/`Card`/`Input` inside an app — check
`packages/ui/src/components` first and extend it there if it's missing a
variant.

## 3. Adding a new app

```bash
cd apps
npx create-next-app@latest <app-name>
```

Then wire it into the workspace: point its `tsconfig.json` at
`@workspace/typescript-config`, its `eslint.config.js` at
`@workspace/eslint-config`, add `@workspace/ui` as a dependency, and import
`@workspace/ui/globals.css` + `@workspace/ui/postcss.config` instead of
duplicating Tailwind setup per app.

Next.js's own `next dev` will auto-generate a per-app `AGENTS.md` with
framework-version breaking-change warnings (the `<!-- BEGIN/END:nextjs-agent-rules -->`
block). Commit it — don't delete it, it regenerates anyway. See
`03-file-scoping-rules.md` for what else does/doesn't belong in that file.

## 4. What NOT to add at the root

- No backend/API code, no server framework, no database client — this
  template is frontend-only. If the product needs a backend, it lives in a
  sibling repo or a clearly separated `services/` tree with its own
  CLAUDE.md, never sharing the frontend's root instruction files (see
  `03-file-scoping-rules.md`).
- No app-specific brand assets, fonts, or copy at the root — those live
  under the owning `apps/<name>/`.
