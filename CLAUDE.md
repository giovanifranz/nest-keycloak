# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a monorepo containing an authentication system with two applications:
- **Backend**: NestJS REST API (TypeScript) with Better Auth integration
- **Frontend**: React application with Vite (TypeScript)

The backend now includes authentication infrastructure using Better Auth, Prisma ORM for database operations, and Docker Compose for local development services (PostgreSQL databases and Keycloak).

## Repository Structure

```
auth-keycloak/
├── backend/               # NestJS backend application
│   ├── src/
│   │   ├── auth.ts        # Better Auth configuration
│   │   ├── user/          # User module (controller, module)
│   │   ├── generated/     # Prisma generated client
│   │   ├── app.module.ts  # Root module with AuthModule
│   │   └── main.ts        # Application entry point
│   ├── prisma/
│   │   └── schema.prisma  # Prisma database schema
│   ├── test/              # E2E tests
│   └── dist/              # Compiled output (generated)
├── frontend/              # React frontend application
│   └── src/               # Application source code
└── compose.yml            # Docker Compose for local services
```

## Common Development Commands

### Docker Services

Start the required services (PostgreSQL and Keycloak) from the project root:

```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# View logs
docker compose logs -f

# Services available:
# - postgres-keycloak: PostgreSQL for Keycloak (port 5432)
# - postgres-api: PostgreSQL for API/Better Auth (port 5433)
# - keycloak: Keycloak server (port 8080)
#   Admin console: http://localhost:8080 (admin/admin)
```

### Backend (NestJS)

All backend commands should be run from the `backend/` directory using `pnpm`:

```bash
# Install dependencies
pnpm install

# Development
pnpm run start          # Start in normal mode
pnpm run start:dev      # Start in watch mode (recommended for development)
pnpm run start:debug    # Start in debug mode with watch

# Building
pnpm run build          # Compile TypeScript to dist/

# Production
pnpm run start:prod     # Run compiled production build

# Database (Prisma)
npx prisma generate     # Generate Prisma client
npx prisma migrate dev  # Run migrations in development
npx prisma studio       # Open Prisma Studio GUI

# Testing
pnpm run test           # Run unit tests
pnpm run test:watch     # Run tests in watch mode
pnpm run test:cov       # Run tests with coverage report
pnpm run test:e2e       # Run end-to-end tests

# Code Quality
pnpm run lint           # Run ESLint with auto-fix
pnpm run format         # Format code with Prettier
```

### Frontend (React + Vite)

All frontend commands should be run from the `frontend/` directory using `pnpm`:

```bash
# Install dependencies
pnpm install

# Development
pnpm run dev            # Start Vite dev server with HMR

# Building
pnpm run build          # Type-check and build for production

# Production
pnpm run preview        # Preview production build locally

# Code Quality
pnpm run lint           # Run ESLint
```

## Architecture Details

### Backend Architecture

- **Framework**: NestJS 11.x with Express
- **Language**: TypeScript 5.x with strict configuration
- **Module System**: NodeNext (ESM-compatible)
- **Authentication**: Better Auth 1.4.x with NestJS integration (`@thallesp/nestjs-better-auth`)
- **ORM**: Prisma 7.x with PostgreSQL
- **Entry Point**: [src/main.ts](backend/src/main.ts) - bootstraps NestJS application on port 5000 (or PORT env var)
  - **Important**: `bodyParser: false` is required for Better Auth
- **Root Module**: [src/app.module.ts](backend/src/app.module.ts) - includes AuthModule, UserModule
- **Structure**: Standard NestJS module-based architecture
  - Controllers handle HTTP routing
  - Services contain business logic
  - Modules organize related functionality

**Authentication Setup**:
- [src/auth.ts](backend/src/auth.ts) - Better Auth configuration
- [src/user/user.controller.ts](backend/src/user/user.controller.ts) - User endpoints with session management
  - `/users/me` - Authenticated route (requires session)
  - `/users/public` - Public route (uses `@AllowAnonymous()` decorator)
  - `/users/optional` - Optional auth (uses `@OptionalAuth()` decorator)
- Session injection via `@Session()` decorator
- Authentication decorators: `@AllowAnonymous()`, `@OptionalAuth()`

**Database Setup**:
- [prisma/schema.prisma](backend/prisma/schema.prisma) - Database schema
- Prisma client generated to `src/generated/prisma/`
- Custom output directory configured via `prisma.config.ts`
- PostgreSQL database (port 5433 via Docker Compose)

**Key TypeScript Config**:
- Uses decorators (`experimentalDecorators`, `emitDecoratorMetadata`)
- NodeNext module resolution for modern ESM support
- Outputs to `dist/` directory
- Source maps enabled for debugging

### Frontend Architecture

- **Framework**: React 19.x with TypeScript
- **Build Tool**: Vite 7.x with SWC for Fast Refresh
- **Entry Point**: `src/main.tsx` - renders React root with StrictMode
- **Main Component**: `src/App.tsx` - currently the default Vite + React starter
- **Styling**: CSS modules (App.css, index.css)
- **Module System**: ESM

## Development Workflow

1. **Initial Setup**:
   ```bash
   # Start Docker services (PostgreSQL and Keycloak)
   docker compose up -d

   # Install backend dependencies
   cd backend && pnpm install

   # Generate Prisma client
   npx prisma generate

   # Run database migrations (if any)
   npx prisma migrate dev
   ```

2. **Backend Development**:
   - Use `pnpm run start:dev` for automatic recompilation on file changes
   - Backend runs on port 5000 by default
   - NestJS CLI (`nest`) is available for generating resources
   - Better Auth endpoints available at `/api/auth/*`
   - Database changes require `prisma generate` after schema updates

3. **Frontend Development**:
   - Use `pnpm run dev` for hot module replacement
   - Vite provides fast refresh during development

4. **Testing Strategy**:
   - Backend uses Jest with ts-jest transformer
   - Unit tests: `*.spec.ts` files co-located with source
   - E2E tests: in `backend/test/` directory with separate Jest config
   - Frontend currently has no test setup

## Important Notes

- This project uses `pnpm` as the package manager (not npm or yarn)
- Both applications are independent - run them separately during development
- **Docker Compose is required** for local development (provides PostgreSQL and Keycloak)
- Backend port changed from 3000 to **5000**
- Better Auth requires `bodyParser: false` in NestJS configuration
- Prisma client is generated to `src/generated/prisma/` (custom location)
- Backend uses NestJS decorators extensively - ensure `experimentalDecorators` is enabled
- Frontend uses React 19 with the latest patterns (createRoot, StrictMode)

## Available Services

- **Backend API**: http://localhost:5000
- **Keycloak Admin Console**: http://localhost:8080 (admin/admin)
- **PostgreSQL (Keycloak)**: localhost:5432 (keycloak/keycloak)
- **PostgreSQL (API)**: localhost:5433 (api/api)
