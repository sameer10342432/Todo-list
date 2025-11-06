# TaskFlow - Smart Todo List Application

## Overview

TaskFlow is a full-stack todo list application built with a modern web stack. It provides task management capabilities with features like priorities, categories, due dates, and filtering. The application follows a clean, Linear-inspired design aesthetic with a focus on information density and scanability.

The application is structured as a monorepo with a React frontend, Express backend, and shared TypeScript types. It uses Drizzle ORM for database operations with PostgreSQL (via Neon serverless), and implements a RESTful API architecture.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for UI development
- **Vite** as the build tool and development server with HMR (Hot Module Replacement)
- **Wouter** for client-side routing (lightweight alternative to React Router)
- **TanStack Query** (React Query) for server state management and data fetching

**UI Component System**
- **shadcn/ui** component library based on Radix UI primitives
- **Tailwind CSS** for styling with custom design tokens
- Custom theme system supporting light/dark modes via React Context
- Design approach inspired by Linear, Notion, and Todoist aesthetics
- Typography using Inter/DM Sans fonts with JetBrains Mono for monospace elements

**State Management Pattern**
- Server state managed through TanStack Query with automatic cache invalidation
- Local UI state using React hooks (useState, useContext)
- Form state handling via react-hook-form with Zod validation
- Toast notifications for user feedback

**Design Decisions**
- Chose shadcn/ui for its composable, customizable components that can be directly modified
- TanStack Query provides automatic refetching, caching, and optimistic updates
- Tailwind CSS chosen for rapid development with consistent spacing (2, 3, 4, 6, 8 unit scale)
- Component-based architecture with clear separation between presentational and container components

### Backend Architecture

**Server Framework**
- **Express.js** as the HTTP server framework
- RESTful API design with JSON responses
- Custom middleware for request logging and error handling
- Development mode integrates Vite middleware for seamless full-stack development

**API Structure**
- Resource-based endpoints following REST conventions:
  - `GET /api/tasks` - List all tasks
  - `GET /api/tasks/:id` - Get single task
  - `POST /api/tasks` - Create task
  - `PATCH /api/tasks/:id` - Update task
  - `DELETE /api/tasks/:id` - Delete task
- Request validation using Zod schemas from shared types
- Consistent error responses with appropriate HTTP status codes

**Storage Layer Abstraction**
- `IStorage` interface defines storage contract
- `MemStorage` provides in-memory implementation for development/testing
- Database implementation would follow same interface (not yet implemented in codebase)
- This abstraction allows easy switching between storage backends without changing API routes

**Build & Deployment**
- Development: tsx for running TypeScript server with watch mode
- Production: esbuild bundles server code, Vite builds client assets
- Single deployment artifact with static assets served by Express

### Data Storage Solutions

**Database System**
- **PostgreSQL** via Neon serverless (@neondatabase/serverless package)
- **Drizzle ORM** for type-safe database queries and migrations
- Schema-first approach with automatic TypeScript type generation

**Schema Design**
```typescript
tasks table:
- id (UUID, primary key)
- title (text, required)
- description (text, nullable)
- completed (boolean, default false)
- priority (varchar: "high" | "medium" | "low")
- category (text, nullable)
- dueDate (timestamp, nullable)
- order (integer for manual sorting)

users table:
- id (UUID, primary key)
- username (text, unique)
- password (text)
```

**Data Validation**
- Drizzle-Zod integration generates Zod schemas from database schema
- Shared validation schemas used in both frontend and backend
- Type safety across the full stack through shared TypeScript types

**Migration Strategy**
- Drizzle Kit manages schema migrations
- `db:push` command for development (pushes schema changes directly)
- Migration files stored in `/migrations` directory

### External Dependencies

**Database & Infrastructure**
- **Neon Serverless Postgres** - Cloud PostgreSQL database with serverless driver
- Environment variable `DATABASE_URL` required for connection

**UI Component Libraries**
- **Radix UI** - Unstyled, accessible component primitives (accordion, dialog, dropdown, etc.)
- **Lucide React** - Icon library for UI elements
- **cmdk** - Command palette component
- **date-fns** - Date manipulation and formatting
- **embla-carousel-react** - Carousel/slider component
- **react-day-picker** - Calendar/date picker component

**Development Tools**
- **Replit-specific plugins** for development environment integration:
  - `@replit/vite-plugin-runtime-error-modal` - Error overlay
  - `@replit/vite-plugin-cartographer` - Code navigation
  - `@replit/vite-plugin-dev-banner` - Development banner

**Form Handling & Validation**
- **react-hook-form** - Form state management
- **@hookform/resolvers** - Validation resolver integration
- **zod** - Schema validation library
- **drizzle-zod** - Generates Zod schemas from Drizzle schema

**Styling & Theming**
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - Type-safe variant management for components
- **tailwind-merge** & **clsx** - Conditional class name utilities
- Custom CSS variables for theme tokens (light/dark mode support)

**Build & Development**
- **TypeScript** - Type safety across frontend and backend
- **tsx** - TypeScript execution for development server
- **esbuild** - Fast JavaScript/TypeScript bundler for production builds
- **Vite** - Frontend build tool and dev server

**Authentication Dependencies**
- **connect-pg-simple** - PostgreSQL session store (indicates session-based auth preparation)
- Note: Authentication routes not yet implemented but schema exists