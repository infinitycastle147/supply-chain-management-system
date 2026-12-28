# Dispatch — Supply Chain Management System

A role-based inventory and supply-chain platform: warehouse stock, supply and return orders,
warehouse-to-warehouse transfers, delivery management, and an admin back-office. Five roles —
admin, warehouse manager, supplier, delivery man, customer — share one login and one app shell,
each landing on the console their role owns.

> This repository consolidates six earlier repositories into one project. Full git history of each
> was preserved (secrets and build artifacts were scrubbed from history).
>
> Two of the six — `inventory-navigatorAPI` (pincode/distance lookup) and the first-version
> backend `IMS` — have since been deleted outright: both were fully superseded (the former ported
> natively into `backend/`'s `DistanceService`, the latter never exposed a single working
> endpoint) and are preserved only in git history, not as files. See `docs/ARCHITECTURE.md` for
> the full legacy-coverage writeup.

![Login](docs/screenshots/login.png)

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

## Demo credentials

Password for every account below is **`Demo@1234`**. Sign in at `http://localhost:5173/login` —
the role is read from the JWT, so there's no role picker; you land straight on that role's console.

| Role | Email | What you'll see |
|---|---|---|
| Admin | `admin@demo.local` | Dashboard, both warehouses, both suppliers, all 5 order types, 2 customers, 2 delivery men |
| Warehouse Manager | `wmanager1@demo.local` | Runs Mumbai Central Warehouse (115 units Industrial Bearings, 60 Steel Rods after the seeded order) |
| Warehouse Manager | `wmanager2@demo.local` | Runs Pune Warehouse — has a pending supply order waiting on the supplier |
| Supplier | `supplier1@demo.local` | Northline Traders — supplies Industrial Bearings & Steel Rods |
| Supplier | `supplier2@demo.local` | Coastal Supplies Co — has an incoming restock request to approve (seeded supply order) |
| Delivery Man | `delivery1@demo.local` | Scoped to Mumbai warehouse |
| Delivery Man | `delivery2@demo.local` | Scoped to Pune warehouse |
| Customer | `customer@demo.local` | Has one order already placed (5x Industrial Bearings, COD) — good one to check order tracking with |
| Customer | `customer2@demo.local` | Empty cart/history — good one to try placing a fresh order with |

## Screenshots

Captured against a `docker compose up` stack seeded with `scripts/seed-dev-data.py`.

| Admin — dashboard | Admin — orders |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin orders](docs/screenshots/admin-orders.png) |

| Warehouse manager — home | Supplier — home |
|---|---|
| ![Warehouse manager home](docs/screenshots/wmanager-home.png) | ![Supplier home](docs/screenshots/supplier-home.png) |

| Delivery man — dashboard | Customer — catalog |
|---|---|
| ![Delivery man dashboard](docs/screenshots/deliveryman-dashboard.png) | ![Customer catalog](docs/screenshots/customer-catalog.png) |

| Customer — order tracking |
|---|
| ![Customer orders](docs/screenshots/customer-orders.png) |
