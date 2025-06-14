# Faith Fusion - Youth Community Platform

## Overview
Faith Fusion is a full-stack web application designed as a digital community platform for youth to connect, grow spiritually, and build lasting friendships. The platform provides features for social interaction, event management, prayer requests, mentorship, and community engagement through a gamified points and badges system.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: Radix UI primitives with custom Shadcn/ui components
- **Styling**: Tailwind CSS with CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Framework**: Express.js with Node.js
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth with OpenID Connect
- **Session Management**: Express sessions with in-memory storage
- **API Design**: RESTful endpoints following conventional patterns
- **Middleware**: Custom error handling and request logging

### Data Storage Solutions
- **Database**: PostgreSQL (configured via Drizzle)
- **ORM**: Drizzle ORM with type-safe queries
- **Schema**: Centralized schema definitions in `shared/schema.ts`
- **Migrations**: Drizzle Kit for database migrations
- **Session Storage**: Database-backed session storage for authentication

## Key Components

### Authentication System
- **Provider**: Replit Auth integration
- **Session Management**: Secure session handling with PostgreSQL storage
- **User Management**: Automatic user creation and profile management
- **Authorization**: Route-level protection with authentication middleware

### Database Schema
- **Users**: Profile information, roles, points, badges, and progression
- **Posts**: Community posts with categories (announcement, prayer, celebration, devotional, photo)
- **Comments**: Threaded commenting system for posts
- **Events**: Event management with RSVP functionality
- **Prayer Requests**: Anonymous and public prayer request system
- **Messages**: Direct messaging between users
- **Mentorship**: Mentor-mentee relationship management
- **Stars**: Recognition system for community contributions

### API Structure
- **Authentication**: `/api/auth/*` - User authentication and profile management
- **Posts**: `/api/posts/*` - CRUD operations for community posts
- **Events**: `/api/events/*` - Event creation, management, and RSVP
- **Prayer**: `/api/prayer-requests/*` - Prayer request management
- **Users**: `/api/users/*` - User profile and social features
- **Mentorship**: `/api/mentors/*` - Mentorship program management

### Frontend Pages
- **Landing**: Welcome page for unauthenticated users
- **Home**: Main community feed with posts and quick actions
- **Events**: Event listing and creation interface
- **Prayer**: Prayer request board with anonymous options
- **Profile**: User profile with progress tracking and achievements

## Data Flow

### Authentication Flow
1. User accesses protected route
2. Authentication middleware checks session
3. If unauthenticated, redirect to Replit Auth
4. On successful auth, create/update user profile
5. Establish session and redirect to requested page

### Content Creation Flow
1. User creates content (post, event, prayer request)
2. Client validates data using Zod schemas
3. API endpoint processes request with authentication check
4. Database transaction creates content and updates user points
5. Client invalidates queries to refresh UI

### Real-time Updates
- Query invalidation triggers automatic refetching
- Optimistic updates for better user experience
- Error boundaries handle failed operations gracefully

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database driver
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management
- **react-hook-form**: Form state management and validation
- **zod**: Runtime type validation and schema definition

### UI Dependencies
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **lucide-react**: Icon library
- **date-fns**: Date manipulation utilities

### Authentication Dependencies
- **openid-client**: OpenID Connect authentication
- **passport**: Authentication middleware
- **express-session**: Session management

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20 with Replit infrastructure
- **Database**: PostgreSQL 16 provided by Replit
- **Hot Reload**: Vite development server with HMR
- **Port Configuration**: Server runs on port 5000, exposed on port 80

### Production Build
- **Frontend**: Vite builds static assets to `dist/public`
- **Backend**: ESBuild bundles server code to `dist/index.js`
- **Static Files**: Express serves built frontend from `dist/public`
- **Process**: Single Node.js process handles both API and static file serving

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required)
- **SESSION_SECRET**: Session encryption key
- **REPLIT_DOMAINS**: Allowed domains for CORS
- **NODE_ENV**: Environment mode (development/production)

## Changelog
- June 14, 2025. Initial setup

## User Preferences
Preferred communication style: Simple, everyday language.