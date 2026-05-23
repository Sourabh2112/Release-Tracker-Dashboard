# Release Tracker Dashboard

Enterprise release validation dashboard for manually collecting post-production release information and showing it in a searchable manager view.

## Tech Stack

- Frontend: React + TypeScript + Vite
- Backend: Spring Boot REST API
- Database target: PostgreSQL

## Project Layout

```text
release-tracker-dashboard/
├── frontend/   React dashboard, release form, and release detail views
├── backend/    Spring Boot REST API
└── docs/       Architecture and API notes
```

## Main Flow

1. User opens the dashboard.
2. User clicks `New Release`.
3. User fills release details and validation checklist rows.
4. Backend stores the release.
5. Dashboard displays searchable release records.
6. User clicks a release to view detailed information.
7. Closing the detail page returns to the dashboard.

## Run Locally

Install Node package tooling and Maven if they are not already available.

```bash
cd frontend
npm install
npm run dev
```

```bash
cd backend
mvn spring-boot:run
```

The frontend expects the backend at `http://localhost:8080`.
