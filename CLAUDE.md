# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A small standalone Node/Express microservice ("Pincode Locator API") that finds the nearest pincode from a list and calculates distance between two pincodes, using free reverse-geocoding (OpenStreetMap Nominatim) + great-circle distance (`geolib`). Consumed by the `IMS_BackEnd` Spring Boot backend (`OrderService.java`) for warehouse-allocation logic, and used standalone via its deployed URL `https://inventory-navigatorapi.onrender.com`. Part of a multi-repo Supply Chain Management System alongside `IMS_BackEnd`, `ims_frontend`, and `IMS_Admin`.

## Commands

- `npm install`
- `npm start` — runs `nodemon index.js`, listens on **port 3000 (hardcoded** in `index.js`, not configurable via env var). Since `ims_frontend`/`IMS_Admin` (CRA) also default to port 3000, don't run this alongside them without changing one of the ports.

No test suite is configured (`npm test` is a placeholder that exits with an error).

## Architecture

Tiny and flat — three files of substance:

- `index.js` — Express app entrypoint; mounts all routes under `/api`.
- `Routers/routes.js` — two POST endpoints:
  - `POST /api/find-nearest` — body `{ pincode, pincodes: [...] }` → `{ nearest_pincode }`.
  - `POST /api/get-distance` — body `{ source, destination }` → `{ distance }` (km).
- `Utils/nearestWarehouse.js` / `Utils/getDistance.js` — both geocode pincodes via the public Nominatim API (`https://nominatim.openstreetmap.org/search`, no API key needed, but rate-limited — be mindful of request volume) and compute distance with `geolib.getPreciseDistance`.

No database — fully stateless, every request re-geocodes via the external Nominatim call. If iterating on this locally against `IMS_BackEnd`, note that the backend currently points at the **deployed** version of this API by hardcoded URL, not localhost — update `distanceApiUrl` in `IMS_BackEnd`'s `OrderService.java` if you need the backend to hit your local instance.
