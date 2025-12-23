# DocLink Feed API

## Overview

DocLink is a REST microservice for managing a medical social feed, designed for healthcare professionals to share posts, articles, polls, and interact with each other. The system is built as a standalone microservice that does **not store user data** - instead, it receives doctor information via payload from an external system (MedHub integration). The application provides a complete social feed experience with posts, likes, comments, and poll voting functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas for runtime validation of API requests
- **API Design**: RESTful endpoints under `/api` prefix

### Why PostgreSQL over NoSQL
The project explicitly chose PostgreSQL for several reasons:
1. **Relational Integrity**: Social feeds have complex relationships (likes, comments, votes) that SQL handles natively
2. **Query Performance**: Counting votes, checking if users liked posts, and paginating comments is faster with relational indexes
3. **JSONB Flexibility**: Uses JSONB columns for variable content (poll options, image URLs) without sacrificing structure
4. **Unique Constraints**: Database-level enforcement prevents duplicate likes/votes

### Database Schema
The schema uses an external user ID pattern - users are not stored locally. Instead, author data (name, specialty, CRM, avatar) is passed with each request and stored as JSONB snapshots:
- `posts` - Main content with type enum (text, image, poll, article), JSONB payload for type-specific data
- `likes` - User-post relationship with unique constraint on (externalUserId, postId)
- `comments` - User comments on posts with author data snapshot
- `poll_votes` - Poll voting with unique constraint on (externalUserId, postId)

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack Query for server state
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS v4 with custom medical/clean theme palette
- **Build Tool**: Vite with custom plugins for Replit integration

### Project Structure
- `/client` - React frontend application
- `/server` - Express backend with routes, storage layer, and database connection
- `/shared` - Shared TypeScript schemas and types (Drizzle + Zod)
- `/migrations` - Database migrations managed by Drizzle Kit

### Key Design Patterns
1. **Storage Interface Pattern**: `IStorage` interface in `server/storage.ts` abstracts database operations
2. **Schema-First Validation**: Drizzle schemas generate Zod validators via `drizzle-zod`
3. **External User Pattern**: No local user table - external IDs reference MedHub users

## External Dependencies

### Database
- **PostgreSQL**: Primary data store (connection via `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe ORM with PostgreSQL dialect
- **Drizzle Kit**: Database migration and schema push tooling

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **Radix UI**: Accessible UI primitives (dialog, dropdown, avatar, etc.)
- **shadcn/ui**: Pre-built component library based on Radix
- **Tailwind CSS**: Utility-first styling with custom theme variables
- **Lucide React**: Icon library

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **TypeScript**: Type checking across the entire codebase

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal`: Error overlay in development
- `@replit/vite-plugin-cartographer`: Development tooling
- Custom `vite-plugin-meta-images`: OpenGraph image handling for Replit deployments