# Supply Chain Management System

A role-based inventory and supply-chain platform: warehouse stock, supply and return orders,
warehouse-to-warehouse transfers, delivery management, and an admin back-office.

> This repository consolidates six earlier repositories into one project. Full git history of each
> was preserved (secrets and build artifacts were scrubbed from history).
>
> Two of the six — `inventory-navigatorAPI` (pincode/distance lookup) and the first-version
> backend `IMS` — have since been deleted outright: both were fully superseded (the former ported
> natively into `backend/`'s `DistanceService`, the latter never exposed a single working
> endpoint) and are preserved only in git history, not as files. See `docs/ARCHITECTURE.md` for
> the full legacy-coverage writeup.

## Layout

| Path | What it is | Origin repo |
|---|---|---|
| `web/` | Current unified role-aware frontend (React 19, TypeScript, Vite, TanStack Query, shadcn/ui) | `ims-web` |
| `backend/` | Spring Boot REST API with JWT auth | `IMS_BackEnd` |
| `legacy/admin-frontend/` | Earlier admin back-office (Create React App) | `IMS_Admin` |
| `legacy/ops-frontend/` | Earlier multi-role operations app (Create React App) | `ims_frontend` |

`legacy/` is kept for history and is superseded by `web/` and `backend/`.

## Running

### With Docker (whole stack)

```bash
cp .env.example .env   # fill in a real JWT_SECRET — see the comment in .env.example
docker compose up --build
```

Brings up MongoDB, the backend (`http://localhost:8080`), and the frontend
(`http://localhost:5173`) together. `JWT_SECRET` must be valid Base64 that decodes to at least 64
bytes (`openssl rand -base64 64`) — the app signs tokens with HS512, which requires a key of that
size; anything shorter or non-Base64 fails silently as a 401 on every request, not a clear startup
error.

### Without Docker

See `web/README.md` for the frontend. For the backend, copy
`backend/src/main/resources/application.properties.example` to `application.properties`, fill in your
database settings, and set the `JWT_SECRET` environment variable before starting.

## Seeding demo data

`scripts/seed-dev-data.py` (stdlib `requests`, run with `python3 scripts/seed-dev-data.py` against a
running `docker compose up` stack) creates one account per role, two warehouses with stock, a
supplier catalog, and a couple of sample orders — enough to explore every screen without starting
from an empty database. It bootstraps its own auth by self-registering a customer first, since the
backend only checks that a request has *a* valid token, not which role it belongs to (see the
security note in `docs/ARCHITECTURE.md`).
