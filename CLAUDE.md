# CLAUDE.md

This repo has three independently-owned parts. Each has its own instruction
file scoped to it — read that one when working inside it, not just this
root file.

| Directory | What it is | Instructions |
|---|---|---|
| `backend/` | Spring Boot 3.2 / Java 17 REST API, MongoDB-backed | `backend/CLAUDE.md` |
| `web/` | Vite + React SPA, the current frontend (shadcn/ui, Tailwind) | `web/CLAUDE.md` |
| `legacy/` | Two superseded frontends (`admin-frontend`, `ops-frontend`) being replaced by `web/` | reference only during the rewrite — see "Rewrite in progress" below |

Root-level facts that apply across all three:

## Running the stack

`docker-compose.yml` brings up `mongo` (port 27017), `backend` (port 8080),
and `web` (port 5173/80 depending on compose profile). `docker compose up`
from the repo root starts all three.

## Seeding demo data

`scripts/seed-dev-data.py` (stdlib + `requests`, run with `python
scripts/seed-dev-data.py` against a running stack) creates one account per
role, two warehouses with stock, a supplier catalog, and sample orders —
enough to explore every screen without an empty database. Demo accounts
(password `Demo@1234` for all): `admin@demo.local`, `wmanager1@demo.local`,
`supplier1@demo.local`, `delivery1@demo.local`, `customer@demo.local`. See
the security note in `docs/ARCHITECTURE.md` about the backend's auth model
before relying on role-based access being enforced server-side.

## Rewrite in progress

`legacy/admin-frontend` and `legacy/ops-frontend` are being consolidated
into the single role-aware SPA at `web/`. When working on `web/`, treat
`legacy/*` as a read-only reference for behavior parity (what a given
screen currently does) — don't edit it, and don't copy its UI conventions
forward uncritically; `web/CLAUDE.md` governs how the new frontend should
actually look and behave.

## Scope boundary

Backend-specific conventions (Spring layering, Mongo repo patterns, JWT
internals) belong only in `backend/CLAUDE.md`. Frontend-specific workflow
(which design/typography/verification skill to use, component reuse rules)
belongs only in `web/CLAUDE.md`. Don't duplicate either into this root file
— if a rule here starts describing one side's internals, move it to that
side's own file instead.
