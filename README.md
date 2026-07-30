# HabitTracker

A habit-tracking application built with .NET 10 and React 19.

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local database)

## Quick Start (Docker Compose)

Start the API and PostgreSQL database together:

```bash
docker compose up -d
```

The API will be available at `http://localhost:5000`. Verify with:

```bash
curl http://localhost:5000/health
```

## Manual Setup

### Database

Start PostgreSQL (or use Docker for just the database):

```bash
docker compose up db -d
```

This starts PostgreSQL on port 5432 with credentials `postgres/postgres` and database `habittracker`.

### Backend

```bash
cd src/HabitTracker.Api
dotnet restore
dotnet run
```

The API runs on `http://localhost:5000` by default.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server starts on `http://localhost:5173` and proxies `/api` requests to the backend.

## Development Scripts

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run test` | Run tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | Lint with ESLint |
| `npm run format` | Format with Prettier |
| `npm run typecheck` | Type-check without emitting |

### Backend

| Command | Description |
|---------|-------------|
| `dotnet run` | Start the API |
| `dotnet build` | Build the project |
| `dotnet test` | Run tests |

## Project Structure

```
habit-tracker/
├── src/
│   └── HabitTracker.Api/        # .NET 10 Minimal API
│       ├── Entities/             # Domain entities
│       ├── Features/             # Vertical slice feature modules
│       └── Infrastructure/       # Database context, auth middleware
├── frontend/                     # React 19 + TypeScript + Vite
│   └── src/
│       ├── api/                  # API client
│       ├── features/             # Feature modules
│       ├── lib/                  # Shared utilities
│       └── styles/               # Design tokens, global styles
├── docs/architecture/            # System design, API contract, ADRs
├── docker-compose.yml            # Local development environment
└── HabitTracker.sln              # .NET solution file
```

## Architecture

See [docs/architecture/system-design.md](docs/architecture/system-design.md) for the full architecture overview.

- **API contract**: [docs/architecture/openapi.yaml](docs/architecture/openapi.yaml)
- **Data model**: [docs/architecture/data-model.md](docs/architecture/data-model.md)
- **ADRs**: [docs/architecture/adr/](docs/architecture/adr/)
