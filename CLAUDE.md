# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LTI (Talent Tracking System) is a full-stack talent management application with a React frontend, Express/Node.js backend, and PostgreSQL database.

## Development Commands

### Database
```bash
podman compose up -d       # Start PostgreSQL container
podman compose down        # Stop containers
```

### Backend (`cd backend`)
```bash
npm install
npm run dev                # Development with hot-reload (ts-node-dev)
npm run build              # Compile TypeScript to dist/
npm start                  # Run compiled output
npm test                   # Run Jest test suite
npx prisma generate        # Regenerate Prisma client after schema changes
npx prisma migrate dev     # Apply schema migrations
```

### Frontend (`cd frontend`)
```bash
npm install
npm start                  # Dev server on port 3000
npm run build              # Production build
npm test                   # Run Jest tests
```

### Running a single test
```bash
# Backend
cd backend && npx jest --testPathPattern="<filename>"

# Frontend
cd frontend && npx jest --testPathPattern="<filename>"
```

## Architecture

**Ports:** Frontend → `localhost:3000`, Backend API → `localhost:3010`

**Backend** (`backend/src/index.ts`): Express app exported alongside the Prisma client instance — both are exported so test files can import them directly. Swagger dependencies are installed but not yet wired up.

**Database** (`backend/prisma/schema.prisma`): Prisma ORM with PostgreSQL. Connection string is read from `backend/.env.local` via the `DATABASE_URL` environment variable. Required variables (see `backend/.env.template`): `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`. The `docker-compose.yml` reads from `backend/.env.local` as well.

**Frontend** (`frontend/src/`): Standard Create React App + TypeScript scaffold. Tests live in `src/tests/`.

**Tests** (`backend/src/tests/`): Use Jest + Supertest against the exported Express app. Note: the existing `app.test.ts` expects `"Hello World!"` but the server currently returns `"Hola LTI!"` — the test will fail until one is aligned with the other.

## Key Config Files

| File | Purpose |
|------|---------|
| `backend/tsconfig.json` | Compiles to `dist/`, target ES5, CommonJS modules |
| `frontend/tsconfig.json` | No emit (CRA handles it), ESNext modules, JSX react-jsx |
| `backend/.eslintrc.js` | ESLint + Prettier (single quotes, trailing commas) |
| `backend/jest.config.js` | ts-jest, matches `*.test.ts` files under `src/tests/` |
| `frontend/jest.config.js` | ts-jest, roots in `src/tests/` |
