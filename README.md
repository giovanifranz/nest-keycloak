# Authentication POC - Keycloak + NestJS + React

This is a Proof of Concept (POC) demonstrating authentication integration using Keycloak with a NestJS backend and React frontend.

## Overview

This monorepo project showcases:
- **Backend**: NestJS REST API with Better Auth integration
- **Frontend**: React application with TypeScript and Vite
- **Authentication**: Keycloak for identity and access management
- **Database**: PostgreSQL with Prisma ORM

## Architecture

- **NestJS Backend**: Handles API requests with session-based authentication via Better Auth
- **Keycloak**: Provides OAuth2/OpenID Connect authentication and user management
- **React Frontend**: Modern UI with Vite for fast development
- **Docker Compose**: Local development environment with PostgreSQL and Keycloak

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ and pnpm

### Installation

1. **Start Docker services** (PostgreSQL and Keycloak):
   ```bash
   docker compose up -d
   ```

2. **Setup backend**:
   ```bash
   cd backend
   pnpm install
   npx prisma generate
   npx prisma migrate dev
   pnpm run start:dev
   ```

3. **Setup frontend** (in a new terminal):
   ```bash
   cd frontend
   pnpm install
   pnpm run dev
   ```

## Available Services

- **Backend API**: http://localhost:5000
- **Frontend**: http://localhost:5173 (when running)
- **Keycloak Admin Console**: http://localhost:8080
  - Username: `admin`
  - Password: `admin`
- **PostgreSQL (Keycloak)**: `localhost:5432` (keycloak/keycloak)
- **PostgreSQL (API)**: `localhost:5433` (api/api)

## Project Structure

```
auth-keycloak/
├── backend/               # NestJS API
│   ├── src/
│   │   ├── auth.ts       # Better Auth configuration
│   │   ├── user/         # User module with authentication
│   │   └── generated/    # Prisma client
│   └── prisma/           # Database schema
├── frontend/             # React application
│   └── src/
└── compose.yml           # Docker services
```

## Authentication Endpoints

The backend provides the following authentication-related endpoints:

- `GET /users/me` - Get current user profile (authenticated)
- `GET /users/public` - Public endpoint (no auth required)
- `GET /users/optional` - Optional authentication endpoint
- `/api/auth/*` - Better Auth endpoints

## Technologies

### Backend
- NestJS 11.x
- Better Auth 1.4.x
- Prisma 7.x
- PostgreSQL
- TypeScript 5.x

### Frontend
- React 19.x
- Vite 7.x
- TypeScript
- SWC for Fast Refresh

### Infrastructure
- Keycloak 26.x
- PostgreSQL 17 Alpine
- Docker Compose

## Development

For detailed development instructions, see [CLAUDE.md](CLAUDE.md).

### Backend Development

```bash
cd backend
pnpm run start:dev      # Start with hot reload
pnpm run test           # Run tests
pnpm run lint           # Lint code
```

### Frontend Development

```bash
cd frontend
pnpm run dev            # Start dev server
pnpm run build          # Build for production
pnpm run lint           # Lint code
```

## Documentation

- [CLAUDE.md](CLAUDE.md) - Comprehensive development guide
- [Backend README](backend/README.md) - Backend-specific documentation

## License

UNLICENSED - This is a POC project.
