# Eizora Client Studio

A local-first client operations workspace for Eizora Labs, designed to become a multi-business product later.

## Current MVP slice
- Overview dashboard with client, lead, pipeline, and project metrics
- Client directory with local record creation and deletion
- Lead pipeline with stage changes and follow-up dates
- Project tracking with client, status, budget, and due date
- Search across leads, clients, and projects
- Persistent browser-local storage using IndexedDB (Dexie)
- Responsive desktop-first interface

## Architecture
- React + TypeScript + Vite
- Dexie / IndexedDB for browser-local records
- No backend, authentication, paid APIs, or cloud dependency
- No external font dependency; the UI uses system fonts
- Data export/import, tasks, proposals, invoices, and PWA support remain planned milestones

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Data ownership and safety
Records are stored in this browser's IndexedDB. Clearing browser site data can erase them, and this first slice does not yet include backup/restore. Do not use it as the sole record of important business data until export/import is implemented and tested.

## Product validation target
Manage a real Eizora lead from first contact through qualification, convert the work into a project, and keep the client record organized. The next milestone is reliable backup/restore before adding deeper finance and delivery workflows.
