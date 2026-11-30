# Supply Chain Management System

A role-based inventory and supply-chain platform: warehouse stock, supply and return orders,
warehouse-to-warehouse transfers, delivery management, and an admin back-office.

> This repository consolidates six earlier repositories into one project. Full git history of each
> was preserved (secrets and build artifacts were scrubbed from history).

## Layout

| Path | What it is | Origin repo |
|---|---|---|
| `web/` | Current unified role-aware frontend (React 19, TypeScript, Vite, TanStack Query, shadcn/ui) | `ims-web` |
| `backend/` | Spring Boot REST API with JWT auth | `IMS_BackEnd` |
| `services/pincode-api/` | Node/Express pincode lookup and distance service (used for warehouse allocation) | `inventory-navigatorAPI` |
| `legacy/admin-frontend/` | Earlier admin back-office (Create React App) | `IMS_Admin` |
| `legacy/ops-frontend/` | Earlier multi-role operations app (Create React App) | `ims_frontend` |
| `legacy/ims-v1-backend/` | First version of the backend | `IMS` |

`legacy/` is kept for history and is superseded by `web/` and `backend/`.

## Running

See `web/README.md` for the frontend. For the backend, copy
`backend/src/main/resources/application.properties.example` to `application.properties`, fill in your
database settings, and set the `JWT_SECRET` environment variable before starting.
