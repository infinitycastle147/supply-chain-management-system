# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status: decommissioned, no longer part of the running system

This service's functionality (geocode a pincode, compute distance between two locations) was ported into `IMS_BackEnd` as native Java code — `Services/DistanceService.java`, backing `OrderService.calculateDistance()`. `IMS_BackEnd` no longer calls out to this service at all; nothing in the codebase references it anymore.

While porting, two pre-existing bugs were found and fixed as part of the merge (this service's contract was never actually being hit correctly, so the old auto-replenishment/warehouse-transfer-routing feature had never worked):

- `IMS_BackEnd`'s caller POSTed `{"from": ..., "to": ...}`, but this service's `/api/get-distance` route destructures `{source, destination}` — those arrived as `undefined` on every real call.
- The caller passed raw **warehouse IDs** as if they were pincodes; this service always tried to geocode a warehouse ID string, which was never going to resolve.

The Java replacement resolves warehouse ID → pincode via `WareHouseRepo` first, then geocodes via the same public Nominatim endpoint this service used, and computes distance with a plain Haversine formula (differs from this service's `geolib.getPreciseDistance` — a Vincenty-based formula — by well under 1% for terrestrial distances, immaterial for warehouse-routing decisions). It also actually populates the `GlobalDistances` Mongo collection as a cache, which this service's Java caller never did (dead cache — every call fell through to the external service). Verified end-to-end: placed an order exceeding a warehouse's stock and confirmed a `W2WOrder` was created via a real cross-warehouse distance calculation, with no crash (previously this path threw `NumberFormatException`).

Why: this repo was one of two standalone microservices (the other being `analytics-api`) that existed only to be called by `IMS_BackEnd`. Splitting it into a separate repo/process bought no real benefit and caused several of the local-dev bugs chased earlier in this project's history (hardcoded cross-service URLs, dead deployed endpoints, and — as it turned out — a contract mismatch nobody had caught).

**This repo is kept for history only.** It is not run locally and its code is not deployed anywhere. See `IMS_BackEnd/CLAUDE.md` for where this logic now lives.

## What this was (historical reference)

A small standalone Node/Express microservice ("Pincode Locator API") that found the nearest pincode from a list and calculated distance between two pincodes, using OpenStreetMap Nominatim + `geolib` — see git history for `index.js`/`Routers/`/`Utils/` prior to decommissioning for the original implementation.
