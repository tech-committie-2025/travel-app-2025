# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Travel Spark** — A travel destination suggestion app for Japan. Users pick a departure station, set a time or budget limit, and get a list of nearby places with isochrone map visualization.

## Repository Structure

```
travel-app-2025/
├── apps/
│   ├── backend/    # NestJS REST API (port 3001)
│   └── frontend/   # React + Vite SPA (port 5173)
└── infra/
    └── docker-compose.yml  # PostgreSQL 16
```

**Package manager**: Yarn 4.9.4 (Berry). Use `yarn` for all package operations.

## Commands

### Database (run from `apps/backend/`)
```bash
# Start PostgreSQL
docker compose -f infra/docker-compose.yml up -d

# Create/run migrations
yarn prisma:migrate

# Seed data
yarn seed

# Reset DB (destructive)
yarn prisma:reset
```

### Backend (run from `apps/backend/`)
```bash
yarn start:dev       # dev with watch
yarn build           # compile
yarn test            # unit tests (Jest)
yarn test:e2e        # e2e tests
yarn test:cov        # coverage
yarn lint            # ESLint with auto-fix
```

### Frontend (run from `apps/frontend/`)
```bash
yarn dev             # Vite dev server
yarn build           # TypeScript check + Vite build
yarn lint            # ESLint
```

### Run a single test (from `apps/backend/`)
```bash
yarn test --testPathPattern=<filename>
```

## Environment Variables

**Backend** (`apps/backend/.env`):
```
DATABASE_URL=postgresql://appuser:apppass@localhost:5432/travel_spark
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

**Frontend** (`apps/frontend/.env`):
```
VITE_API_BASE=http://localhost:3001
```

## Architecture

### Data Model (Prisma)
- **Station** — Train/subway stations with lat/lng
- **StationEdge** — Graph edges between stations with `minutes` and `priceYen` costs (bidirectional by default)
- **Place** — Tourist spots/destinations linked to their nearest station via `nearestStationId`, with `categoryInternal` (SIGHTSEEING, NATURE, SHOPPING, ENTERTAINMENT, LEISURE)

### Backend Modules (`apps/backend/src/modules/`)
- **stations** — `GET /stations` (name search), `GET /stations/nearest` (by coords)
- **isochrone** — `GET /isochrone/stations` — runs Dijkstra's algorithm on the StationEdge graph to return all stations reachable within a time or cost limit; returns station list with paths
- **suggest** — `GET /suggest` — calls IsochroneService to get reachable stations, then queries Places linked to those stations; falls back to `Place.estMinutes`/`priceYen` if no origin station is given
- **health** — `GET /health`

Infrastructure layer is in `apps/backend/src/infra/` (Prisma module + repositories for Station, StationEdge, Place).

### Frontend Architecture (`apps/frontend/src/`)
- **`SearchContext`** (`features/search/SearchContext.tsx`) — Central React Context holding all search state (origin station, time/yen limits, categories, sort order, results, hover/select state). Consumed by all UI components.
- **`MapPanel`** (`components/map/MapPanel.tsx`) — Leaflet map that independently fetches isochrone data and renders a concave polygon (via `@turf/concave`) around reachable stations, plus clustered place markers. Map/card interaction is coordinated via `hoveredPlaceId`/`selectedPlaceId` in SearchContext.
- **`SearchPanel`/`SearchDrawer`** — Desktop sidebar vs. mobile FAB+drawer layout for the search form.

### Data Pipeline Scripts (`apps/backend/scripts/`)
One-time scripts for building the seed data: fetch stations/places from OSM, calculate nearest stations, generate station edges from OSM transit data.
