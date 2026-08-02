# IMS Web

A single, role-aware React web app for the Inventory/Supply Chain Management System. It replaces two previously separate frontends (an admin back-office and a multi-role operations app) with one codebase, one login, and one design system, routing each authenticated user straight into the workspace their role owns.

> Built with React 19, TypeScript, Vite, TanStack Query/Table, Zustand, React Hook Form + Zod, and shadcn/ui (Radix + Tailwind CSS v4).

## Contents

- [Overview](#overview)
- [Roles & features](#roles--features)
- [Architecture](#architecture)
- [Flow diagrams](#flow-diagrams)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Screenshots](#screenshots)

## Overview

The backend issues a single JWT on login that already carries the user's role — there's no manual "select your role" step. The app decodes that token, persists the session, and redirects the user to `/{role}` where a route-level guard (`RequireRole`) enforces access on every navigation. One `AppShell` (sidebar, topbar, theme toggle) is reused across all five roles, with per-role navigation coming from a single config map.

## Roles & features

| Role | Base route | Capabilities |
|---|---|---|
| **Admin** | `/admin` | Dashboard/analytics, manage people (admins, warehouse managers, suppliers, delivery men, customers), products, warehouses, and every order type (customer, supply, return, warehouse-to-warehouse) |
| **Warehouse Manager** | `/wmanager` | Pending / in-transit / completed / cancelled orders for their warehouse, profile |
| **Supplier** | `/supplier` | In-transit / completed / cancelled supply orders, profile |
| **Delivery Man** | `/deliveryman` | Pending / completed deliveries, returns, profile |
| **Customer** | `/customer` | Product catalog, cart, order history, returns, profile |

Shared building blocks used across roles: a data table pattern (TanStack Table + skeleton/empty/error states), a record-view pattern for detail pages, an order-workflow pattern for status transitions, and a shared `ProfilePage` (view + inline edit + change password).

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React App]
    end
    UI -- "JWT (Bearer)" --> API[IMS_BackEnd\nSpring Boot REST API]
    API --> DB[(MongoDB)]

    subgraph UI[React App]
        direction TB
        Router[React Router] --> Guard[RequireRole guard]
        Guard --> Shell[AppShell: sidebar / topbar]
        Shell --> Features[Feature modules\nadmin / wmanager / supplier / deliveryman / customer]
        Features --> Query[TanStack Query]
        Query --> Client[Axios API client]
        AuthStore[Zustand auth store\npersisted session] --> Guard
        AuthStore --> Client
    end
```

## Flow diagrams

**Login & role-based redirect**

```mermaid
sequenceDiagram
    participant U as User
    participant L as Login page
    participant API as Auth API
    participant S as Auth store (Zustand)
    participant R as Router

    U->>L: Submit email + password
    L->>API: POST /auth/login
    API-->>L: { token, role, id, username }
    L->>S: setSession({ token, role, userId, email })
    S-->>S: persist to localStorage
    L->>R: navigate(/{role})
    R->>R: RequireRole checks session + role + token expiry
    R-->>U: Render role workspace or redirect to /login or /forbidden
```

**Order lifecycle (example: customer order)**

```mermaid
stateDiagram-v2
    [*] --> Pending: Customer places order
    Pending --> InTransit: Warehouse dispatches
    InTransit --> Delivered: Delivery man completes drop
    Pending --> Cancelled: Cancelled before dispatch
    InTransit --> ReturnRequested: Customer requests return
    ReturnRequested --> Returned: Return picked up
    Delivered --> [*]
    Cancelled --> [*]
    Returned --> [*]
```

## Tech stack

- **Framework:** React 19 + TypeScript, built with Vite
- **Routing:** React Router 7 (data router, nested layouts, role guards)
- **Data fetching:** TanStack Query (server cache) + Axios client
- **Tables:** TanStack Table
- **State:** Zustand (auth session, cart) with persisted storage
- **Forms:** React Hook Form + Zod resolvers
- **UI:** shadcn/ui on Radix primitives, Tailwind CSS v4, `next-themes` for dark/light mode
- **Other:** `recharts` (dashboard charts), `sonner` (toasts), `date-fns`, `jwt-decode`
- **Lint:** oxlint

## Project structure

```
src/
  app-shell/        # Sidebar/topbar shell, nav config, theme toggle
  components/
    ui/              # shadcn primitives
    patterns/        # Reusable composites: data-table, record-view, order-workflow, etc.
  features/
    admin/           # Dashboard, people, products, warehouses, orders
    wmanager/        # Warehouse manager workspace
    supplier/        # Supplier workspace
    deliveryman/      # Delivery man workspace
    customer/         # Catalog, cart, orders, returns
    auth/            # Login
    shared/          # NotFound, Forbidden, shared profile page
  hooks/             # Cross-cutting hooks (e.g. use-mobile)
  lib/
    api/             # One Axios-based API module per domain (auth, product, order, ...)
    auth/            # Auth store + JWT helpers
    cart/            # Cart store
    query/           # TanStack Query client setup
    types/           # Shared TS types
  routes/            # Router config + RequireAuth/RequireRole guards
```

## Getting started

Requires Node.js 20+ and a running instance of [IMS_BackEnd](../IMS_BackEnd) (Spring Boot API).

```bash
git clone <this-repo-url>
cd ims-web
npm install
cp .env.example .env   # point VITE_API_BASE_URL at your backend
npm run dev
```

The app runs at `http://localhost:5173` by default.

### Production build

```bash
npm run build     # type-checks (tsc -b) then builds to dist/
npm run preview   # serve the production build locally
```

`dist/` is a static bundle — deploy it behind any static host / CDN (Netlify, Vercel, S3+CloudFront, Nginx, etc.), with `VITE_API_BASE_URL` set at build time to your production API origin.

## Environment variables

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend REST API | `http://localhost:8080` |

See `.env.example`. Never commit a real `.env` — it's gitignored.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run oxlint |
| `npm run preview` | Preview the production build locally |

## Screenshots

_Screenshots are pending — the app requires an authenticated session against a live backend to capture role dashboards. Add PNGs under `docs/screenshots/` and reference them here, e.g.:_

```md
![Login](docs/screenshots/login.png)
![Admin dashboard](docs/screenshots/admin-dashboard.png)
```
