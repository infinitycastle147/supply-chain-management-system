# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The back-office admin panel for the IMS (Inventory Management System) — part of a multi-repo Supply Chain Management System. React 18 (Create React App), Tailwind + shadcn/radix-ui components. Talks to the `IMS_BackEnd` Spring Boot API. Sibling repo `ims_frontend` is the operational/customer-facing app (delivery man, supplier, warehouse manager, customer roles); this repo is exclusively for admin/staff use — managing employees, products, warehouses, and every order type.

Note: `package.json` `name` field still says `"ims_frontend"` (copy-pasted from the sibling repo) — this is cosmetic only, doesn't affect behavior.

## Commands

- `npm install`
- `npm start` — dev server on port 3000 by default (CRA). Since `ims_frontend` also defaults to port 3000, run one on a different port when working with both simultaneously, e.g. `PORT=3002 npm start`.
- `npm run build` — production build.
- `npm test` — CRA/Jest test runner (interactive watch mode).

## Architecture

### API base URL

`src/Services/index.js` exports `url`, currently hardcoded to the **deployed** backend (`https://REMOVED_PASSWORD-ims.onrender.com`), with a commented-out `http://localhost:8080` alternative. Toggle this when you want the app to hit a local backend instead of production.

All API calls live under `src/Services/*Service.js` (one per domain: Admin, Customer, Supplier, DeliveryMan, WManager, Order, ReturnOrder, SupplyOrder, RSO, W2WOrder, Product, Warehouse, Auth, EmployeeProfile, CommonOrder). Auth uses a JWT stored in `localStorage`; `src/App.js` calls `Login_F` (from `AuthService`) on mount using stored `email`/`password` to re-validate the session (rather than just trusting a stored flag).

### Routing (`src/App.js`)

Single flat router, no per-role gating (this whole app *is* the admin role). Key route groups:
- `/all/*` — list/table views for every entity: admin, deliveryMan, supplier, wmanager, customer, order, return-order, supply-order, return-supply-order, w2wOrder, products (`src/Pages/Tables/*Table.js`).
- `/employee/add`, `/update/employee/:id` — staff CRUD.
- `/product/add`, `/update/product/:id`, `/product/:id` — product CRUD.
- `/view/warehouse/:id` — warehouse detail.
- `/view/{supplier,delivery-man,wmanager,customer,admin}/:id` — shared `EmployeeProfile` component per role, with role-specific sub-routes for viewing that person's orders (e.g. `/view/wmanager/:id/w2w-orders`, `/view/supplier/:id/return-supply-orders`).
- `/view-order/:type/:id` — generic order detail view.

### Structure

- `src/Pages/` — route-level views, including `Pages/Tables/` (per-entity list views) and role subfolders (`Pages/Customer/`, `Pages/Supplier/`, `Pages/WManager/`).
- `src/Employee/`, `src/Orders/`, `src/Product/` — domain-specific components used by the pages above.
- `src/Custom_Components/` — shared hand-built components (Navbar, UpdateProduct, etc.).
- `src/components/ui/` — shadcn-style primitives (Radix-based), configured via `components.json` + `jsconfig.json` path aliases.
- `src/lib/` — shared utilities.
