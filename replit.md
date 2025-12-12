# نظام متابعة الأعمال الكتابية (Written Work Tracking System)

## Overview

This is an Arabic RTL (Right-to-Left) school administration dashboard for tracking written academic work and student progress. The system manages teachers, students, and academic sheets/subjects with portfolio tracking capabilities. Data is initially parsed from Excel files and stored in a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight routing library)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom CSS variables for theming
- **Build Tool**: Vite with custom plugins for Replit integration

The frontend follows a pages-based structure under `client/src/pages/` with protected routes requiring authentication. Components are organized in `client/src/components/ui/` using the shadcn/ui pattern.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Session Management**: express-session with MemoryStore (development) or connect-pg-simple (production-ready)
- **Authentication**: Simple username/password authentication with session-based auth
- **API Pattern**: RESTful endpoints under `/api/` prefix

The backend serves as both an API server and static file server in production. Routes are registered in `server/routes.ts` with a storage abstraction layer in `server/storage.ts`.

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` - contains three main tables:
  - `sheets`: Academic subjects/categories
  - `teachers`: Teacher records with portfolio metadata (JSON)
  - `students`: Student records with assessment data
- **Migrations**: Managed via `drizzle-kit push`

### Build System
- **Client Build**: Vite outputs to `dist/public`
- **Server Build**: esbuild bundles server code to `dist/index.cjs`
- **Custom Build Script**: `script/build.ts` handles both client and server builds with dependency bundling optimization

## External Dependencies

### Database
- PostgreSQL database (required)
- Connection via `DATABASE_URL` environment variable

### Authentication
- Environment variables for admin credentials:
  - `ADMIN_USERNAME` (defaults to "admin")
  - `ADMIN_PASSWORD` (defaults to "admin123")
  - `SESSION_SECRET` for session encryption

### Key NPM Packages
- `drizzle-orm` + `drizzle-zod`: Database ORM and validation
- `@tanstack/react-query`: Client-side data fetching
- `xlsx`: Excel file parsing for initial data import
- `date-fns` with `arSA` locale: Date formatting for Arabic

### Data Import
- Excel parser scripts in `script/` directory extract teacher and student data from attached Excel files
- Parsed data stored in `client/src/data/report-data.json` for seeding
- Seed script at `server/seed.ts` populates the database