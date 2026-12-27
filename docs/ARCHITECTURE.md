# Supply Chain Management System — Architecture & Legacy Coverage

*As of Dec 2026, consolidated from 6 source repos.*

A role-based inventory and supply-chain platform covering warehouse stock, customer orders,
supplier restocking, warehouse-to-warehouse transfers, returns, and delivery dispatch. This doc
traces how data moves through the live system (`web/` + `backend/`), then checks every capability
that three retired codebases (`legacy/ims-v1-backend`, `services/pincode-api`, and the two
remaining `legacy/` frontends) once had against it. The first two have since been deleted outright
— see §8.

## 1. Architecture

One frontend, one backend, one database. Two services that used to exist outside the backend have
both been folded in.

```mermaid
flowchart TB
    web["web/<br/><small>React 19 · Vite · TanStack Query</small>"]
    backend["backend/<br/><small>Spring Boot 3.2 · Java 17 · port 8080</small>"]
    mongo[("MongoDB<br/><small>db: inventory · 13 collections</small>")]
    nominatim["Nominatim (OSM)<br/><small>public geocoding API, no key</small>"]

    web -- "JWT in Authorization header, REST/JSON" --> backend
    backend -- "reads/writes" --> mongo
    backend -- "geocodes via" --> nominatim
```

**Two services used to sit outside the backend and no longer exist at all** — both were ported
natively into the Spring backend, and the files have since been deleted (preserved only in git
history, not as code in this repo):

- `inventory-navigatorAPI` (pincode/distance lookup, Node/Express) is now
  `Services/DistanceService.java` — and the port fixed two real bugs in the old wiring (a
  `{from,to}` vs `{source,destination}` field mismatch, and the backend passing raw warehouse IDs
  where a pincode was expected).
- The standalone analytics Flask app (never part of this repo) is now `AnalyticsService.java`,
  which also removed a self-HTTP-call-with-hardcoded-credentials pattern.

Neither of those two cross-service calls ever worked correctly in production before the port.

### Running it in containers

`docker-compose.yml` at the repo root brings up all three pieces — `mongo`, `backend`, `web`
(built from each directory's `Dockerfile`, `web/`'s multi-staged through an nginx image with an
SPA fallback for client-side routing). `backend/.dockerignore` and `web/.dockerignore` keep build
artifacts and `node_modules` out of the build context.

Two things that aren't obvious from the compose file alone, both found by actually running the
stack rather than just reading it:

- **`application.properties` is gitignored** (it can hold secrets) and isn't in the build
  context, so the `${MONGODB_URI}` placeholder inside it never resolves in a container built from
  a clean checkout — Spring Boot silently falls back to its hardcoded `localhost:27017` default,
  which is unreachable from inside the container. The compose file sidesteps this by setting
  `SPRING_DATA_MONGODB_URI` / `SPRING_DATA_MONGODB_DATABASE` directly, which Spring Boot's
  standard env-var binding picks up with no properties file needed at all.
- **`JWT_SECRET` must be valid Base64 decoding to >= 64 bytes.** `JwtHelper` decodes it as a
  Base64 signing key and signs with HS512, which requires a 512-bit (64-byte) key. Get either
  property wrong and every request — including login — fails identically: a generic
  "Full authentication is required" 401 with no mention of the secret, because the exception is
  thrown inside the security filter chain before it reaches any application code that could give
  a clearer error. Generate a valid one with `openssl rand -base64 64`, and watch out for shells
  that emit base64 output with wrapped `\r\n` line breaks if you're stripping newlines manually —
  `tr -d '\n'` alone can leave a stray `\r` embedded mid-secret.

## 2. Roles & permissions

Five roles share one app shell (`web/`); each gets its own nav and landing page, resolved from the
JWT at login — there's no role picker.

| Role | Scope | Capabilities |
|---|---|---|
| **Admin** | Network-wide | Manage every person, product, warehouse. View/action all 5 order types. Revenue & order analytics dashboard. |
| **Warehouse manager** | One warehouse | Request stock from a supplier. Request/track warehouse-to-warehouse transfers (new — see §7). Track restock + return-to-supplier status. |
| **Supplier** | Own account | See incoming restock requests for their own id. Approve/reject supply & return-supply orders. |
| **Delivery man** | One warehouse + availability flag | One queue spanning all 4 deliverable order types. |
| **Customer** | Own account | Browse catalog, cart, checkout. Track own orders, request returns. |

Customer and supplier accounts can now also be **self-registered** (see §7) — admin, warehouse
manager and delivery man accounts remain admin-provisioned only.

## 3. Security note

Role separation above is a **client-side convention only**. `SecurityConfig` requires
authentication for every non-auth endpoint but has no role matcher, and no controller carries
`@PreAuthorize`. Any logged-in user — customer included — can currently call admin or
warehouse-manager endpoints directly. The JWT carries a role claim; nothing on the server reads it
for authorization. Worth fixing before this API is exposed beyond trusted clients.

## 4. Domain model

MongoDB, schemaless — every cross-entity reference is a plain string id resolved in service code,
not a real join or `@DBRef`.

| Collection | Represents | Key fields |
|---|---|---|
| `users` | Login identity (role, email, bcrypt password) | role, email, password |
| `ware_houses` | One warehouse's stock | productIds[], quantities[], higherLimits[], lowerLimits[], managerId |
| `globalProducts` | Cross-warehouse stock index per product | warehouses[], quantities[] (parallel arrays) |
| `global_distances` | Cached warehouse↔warehouse distance | from, to, distance (read-through cache) |
| `orders` | Customer purchase from a warehouse | customerId, warehouseId, productId, status, deliveryManId |
| `supplyOrders` | Warehouse restock request to a supplier | warehouseId, supplierId, status, isdelivery_man_Available |
| `returnOrders` | Customer return of an `orders` row | orderId (FK), refundAmount, returnReason |
| `returnSupplyOrders` | Warehouse return to a supplier | orderId → supplyOrders, supplierId |
| `w2wOrders` | Warehouse-to-warehouse transfer | sWarehouseId (source), warehouseId (dest), orderId (nullable FK) |

No enforced relationships — `products`, `suppliers`, `customers`, `delivery_man`, `w_managers` and
`admins` round out the set, each a flat document; the same "mutate a parallel array by index"
stock-adjustment logic is duplicated across `OrderService`, `W2WOrderService` and
`SupplyOrderService` rather than centralized once on the warehouse itself.

## 5. Data flows

Four flows that explain most of the system's actual complexity — the rest is CRUD.

### Customer order — stock available

```mermaid
sequenceDiagram
    participant C as Customer
    participant O as OrderService
    participant W as Warehouse
    participant D as Delivery man
    C->>O: POST /api/order
    O->>O: price = (unit price + tax% + profit%) × qty
    O->>W: checkStock (globalProducts) — passes
    O->>W: decrement quantities[] at product index
    O->>D: assign first available delivery man (flips to unavailable)
    Note over O: status -> shipped (or pending if none free)
    D-->>O: delivered -> frees delivery man, stamps deliveredDateTime
```

### Customer order — stock short, triggers an automatic transfer

```mermaid
sequenceDiagram
    participant O as OrderService
    participant G as globalProducts
    participant Dist as DistanceService
    participant W2W as W2WOrder(s)
    O->>G: checkStock — fails (destination can't fully cover it)
    O->>Dist: rank candidate warehouses by stock ÷ distance
    Dist->>Dist: warehouse -> pincode -> geocode (Nominatim) -> Haversine
    Dist-->>O: cached in global_distances (one external call per pair)
    O->>W2W: create one or more transfers, status "shipped", linked via orderId
    Note over O: repeats across source warehouses until demand met,<br/>or throws if network-wide stock is insufficient
    O->>O: order can only reach "shipped" once every dependent<br/>W2W order is "delivered"; cancel while pending cascades too
```

### Warehouse restock

```mermaid
sequenceDiagram
    participant M as Warehouse manager
    participant S as Supplier
    participant D as Delivery man
    M->>S: POST /supply-order/wmanager/makeSupplierOrderByWId/{id}/data
    Note over M,S: total = wholesale price × qty, status "pending"
    S->>S: approve or reject (filtered by supplierId)
    S->>D: assign & deliver — same lifecycle as a customer order
```

### Returns

```mermaid
sequenceDiagram
    participant Origin as Customer / Warehouse
    participant R as returnOrders / returnSupplyOrders
    participant D as Delivery man
    Origin->>R: create return, carrying orderId back to the original order + returnReason
    R->>D: same delivery-man lifecycle as the forward trip
    Note over R,D: naming flips: pickupAddress on the way back<br/>vs deliveryAddress on the way out
```

## 6. Feature inventory — `web/`

- **Admin** — dashboard (revenue/orders/units/customers + revenue-by-month and by-product charts),
  full CRUD on people/products/warehouses, a unified list+detail view across all 5 order types
  driven by one config table.
- **Warehouse manager** — stock-request dialog to a supplier, transfer-request dialog to another
  warehouse (new, §7), status-bucketed views (pending / in-transit / completed / cancelled) across
  supply requests and returns-to-supplier in one tabbed page.
- **Supplier** — incoming supply- and return-supply-orders, approve/reject, same status-bucket
  pattern.
- **Delivery man** — one dashboard aggregating "my current job" across all 4 assignable order
  types, availability toggle, pending/completed/returns tabs.
- **Customer** — catalog, persisted cart, checkout (COD or online, choice of warehouse), order
  tracking, returns. Checkout can silently partial-fulfil — the UI explicitly warns "Only N of M
  items could be ordered" because the backend may split one cart into several order documents.
- **Shared** — profile view/edit and change-password for every role, self-registration for
  customer/supplier (§7), through shared components.

Built on a single Axios client with token-refresh-safe interceptors and TanStack Query (30s
staleTime, targeted cache invalidation per mutation) — no websockets or polling; freshness is
pull-based.

## 7. Legacy coverage check — and what it resolved

Every capability found in the three retired codebases, checked against what `web/` + `backend/`
actually does today. Two items below weren't just documented — they were genuine behavior gaps and
have since been closed; see each row for what changed.

| Legacy capability | Source | Status | Notes |
|---|---|---|---|
| Admin dashboard analytics | admin-frontend `Dashboard.jsx` | ✅ covered | Same endpoint, same metrics, same chart shapes. |
| CRUD: admin/supplier/deliveryman/wmanager/customer | admin-frontend | ✅ covered | One People module replaces 5 separate table pages. |
| CRUD: product, warehouse | admin-frontend | ✅ covered | |
| All 5 order types, list + detail (admin) | admin-frontend `ViewOrder.jsx` | ✅ covered | One generic list/detail pair driven by an order-type config. |
| Per-person order drill-down | admin-frontend | 🔧 **resolved** | Was a real gap: `PersonDetail.tsx` only rendered the record's own fields, no order history. Added `PersonOrderHistory.tsx`, wired into `PersonDetail.tsx` — customer (orders + returns), supplier (supply orders + return-supply orders), warehouse manager (its warehouse's orders + returns + transfers), each tab linking into the existing admin order-detail pages. Admin and delivery man have no equivalent in `web/`, matching the legacy app. |
| Delivery man unified queue across 4 order types | ops-frontend `Delivery_man/Dashboard` | ✅ covered | Backed by a dedicated `current-order` endpoint the legacy app didn't have. |
| Supplier SABDF / SABDT ("approved" split by delivery-man assignment) | ops-frontend `Supplier/SABDF,SABDT` | ✅ covered, reorganized | Verified against the backend: the split is on `deliveryManAvailable` (has a delivery man picked it up yet), **not** direction. The current app merges both into one "in-transit" bucket but still shows the real status label per card — nothing is lost, just unified. |
| WManager MABDF / MABDT (same split) | ops-frontend `WManager/MABDF,MABDT` | ✅ covered, reorganized | Same correction as above, manager side. |
| Warehouse manager visibility into W2W transfers | *(never existed)* | 🔧 **resolved** | Confirmed absent from **both** legacy frontends, not a regression — the backend already modeled a manager-initiated transfer (`W2WOrder.orderId` nullable for this case) with no UI anywhere. Added `web/wmanager/transfers`: incoming/outgoing transfer lists plus a request-transfer dialog (`RequestTransferDialog.tsx`, `WManagerTransfers.tsx`). |
| Customer order placement + cart | ops-frontend `Customer/Home.jsx` | ✅ improved | Legacy flow was a single page with no separate cart; `web/`'s Catalog + persisted Cart + checkout is strictly more built out. |
| Self-service registration | ops-frontend `Pages/Register.jsx` | 🔧 **resolved** | Was missing from `web/` (admin-only account creation). Restored: `POST /auth/register` now creates the `Customer`/`Supplier` record too (previously only created the login row), and `web/` has a public `/register` page for customer/supplier sign-up. |
| Change password / edit profile | both legacy apps (duplicated 2× each) | ✅ covered | One shared component replaces independent per-role implementations. |
| ims-v1-backend: Product/WareHouse/Order CRUD | `legacy/ims-v1-backend` (deleted) | 🗑 deleted | Its only controller (`HomeControlller.java`) had zero `@RequestMapping` methods — never reachable over HTTP, in this repo's own era or since. Removed from the repo entirely; history preserved in git. |
| Pincode/distance lookup | `services/pincode-api` (deleted) | 🗑 deleted | Ported into `DistanceService.java`, fixing two bugs that meant the original never worked correctly against the live backend. Removed from the repo entirely; history preserved in git. |

### What changed to close the two resolved gaps

**Self-registration** (`backend/src/main/java/com/project/ims/Controllers/AuthController.java`,
`Requests/Auth/SelfRegisterRequest.java`, `web/src/features/auth/Register.tsx`):
`POST /auth/register` is restricted to `role=customer` or `role=supplier`, rejects duplicate
emails, and now creates the matching `customers`/`suppliers` document (address + pincode) in the
same call — previously it only wrote the `users` login row, which meant a self-registered account
had no address on file and would have failed at checkout/restock time. `web/` gained a public
`/register` page (role tabs, linked from `/login`) that posts to it.

**Warehouse-manager transfer visibility**
(`web/src/features/wmanager/WManagerTransfers.tsx`, `RequestTransferDialog.tsx`): a new
`/wmanager/transfers` page with Incoming/Outgoing tabs (incoming via the existing
`GET /warehouse/{id}/w2w-orders`, which only matches on destination; outgoing filtered client-side
from `GET /api/w2worder` by source warehouse, following the same `extraFilter` pattern already used
elsewhere in this app) and a dialog to request a transfer from another warehouse, posting to the
existing `POST /api/w2worder`.

**Per-person order drill-down** (`web/src/features/admin/people/PersonOrderHistory.tsx`,
wired into `PersonDetail.tsx`): adds an "Order history" card below the person's own fields.
Customer → Orders / Returns tabs (`customerApi.orders`/`returnOrders`). Supplier → Supply orders /
Return supply orders tabs (`supplierApi.supplyOrders`/`returnSupplyOrders`). Warehouse manager →
Orders / Returns / Transfers tabs, scoped to that manager's warehouse
(`warehouseApi.orders`/`returnOrders`/`w2wOrders`), resolved the same way `useWManagerWarehouse`
already does it elsewhere in the app. Each card links into the existing admin order-detail route
for that order type. Admin and delivery man get no section, matching the legacy app, which never
had one for those two roles either.

No items remain open from the legacy coverage check.

## 8. Removal verdict

**Deleted:** `legacy/ims-v1-backend` and `services/pincode-api`. Neither was called by anything
live — the first never exposed a single working endpoint, the second was replaced by a corrected
native port. Both are gone from the working tree; full history remains in git for anyone who needs
to dig it up.

**Still present, safe to remove next:** `legacy/admin-frontend` and `legacy/ops-frontend`. Every
capability that mattered has a confirmed, usually improved, equivalent in `web/`, including all
three gaps that surfaced during this check (self-registration, warehouse-manager transfer
visibility, per-person order drill-down) — all closed (see §7). Nothing is blocking their removal;
they just haven't been deleted yet.
