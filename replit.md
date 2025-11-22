# Mango POS Checkout System

## Overview

A Point of Sale (POS) checkout application designed for salons and spas. The system handles service bookings, staff assignments, client management, and payment processing with a focus on touch-optimized interfaces for tablet/terminal usage.

The application enables businesses to:
- Create and manage service tickets with multiple services and staff members
- Track client information and service history
- Process payments with multiple payment methods
- Apply discounts and calculate tax
- Monitor service status (not started, in progress, paused, completed)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using functional components and hooks

**UI Framework**: Shadcn/UI (Radix UI primitives) with Tailwind CSS
- Design system follows Fluent Design principles optimized for productivity
- Inter font family from Google Fonts
- Touch-first responsive design with tablet/POS terminal focus
- Spacing scale: 2, 4, 6, 8, 12, 16, 24 (Tailwind units)
- Custom color system with light/dark mode support via CSS variables

**State Management**: 
- React Query (@tanstack/react-query) for server state
- Local component state via React hooks (useState, useEffect)
- No global state management library (Redux, Zustand, etc.)

**Routing**: Wouter - lightweight client-side routing
- Currently minimal routes (Dashboard, 404)

**Key UI Patterns**:
- Modal/Dialog-based workflows for complex interactions
- Card-based layouts for grouping related information
- Dropdown menus and context menus for actions
- Toast notifications for user feedback
- Wizard pattern for multi-step ticket creation

**Animation**: Framer Motion for advanced interactions (drag-and-drop, reordering, transitions)

### Backend Architecture

**Runtime**: Node.js with Express.js server

**API Structure**: REST API with `/api` prefix
- Routes defined in `server/routes.ts`
- Middleware for JSON parsing with raw body capture (for webhook verification)
- Custom logging middleware for API requests

**Data Layer**:
- In-memory storage implementation (`MemStorage` class in `server/storage.ts`)
- Storage interface (`IStorage`) defines CRUD contracts
- Currently implements basic user operations (getUser, getUserByUsername, createUser)
- Designed to be swappable with database-backed implementation

**Development Setup**:
- Vite dev server with HMR (Hot Module Replacement)
- Server-side rendering middleware integration
- Custom error overlay plugin for runtime errors

### Data Storage Solutions

**Database**: PostgreSQL via Neon serverless driver
- Connection pooling with `@neondatabase/serverless`
- WebSocket support for serverless environments
- Currently minimal schema (users table only)

**ORM**: Drizzle ORM
- Schema-first approach with TypeScript types
- Schema defined in `shared/schema.ts`
- Migrations output to `./migrations` directory
- Zod integration for validation schemas

**Current Schema**:
```typescript
users: {
  id: uuid (primary key, auto-generated)
  username: text (unique, not null)
  password: text (not null)
}
```

**Note**: The application appears to be in early development stage. The extensive frontend components for POS functionality (services, tickets, payments, clients) are not yet connected to persistent backend storage.

### Authentication and Authorization

**Current State**: No authentication system implemented
- Basic user schema exists but no auth routes
- No session management or JWT implementation
- No password hashing utilities detected

**Considerations for Implementation**:
- User schema includes password field (suggests planned password-based auth)
- Express session support may be needed (package.json includes `connect-pg-simple`)

### External Dependencies

**Payment Processing**:
- Stripe integration (`@stripe/stripe-js`, `@stripe/react-stripe-js`)
- Components exist for payment modal with multiple payment methods (card, cash, gift card)
- No backend Stripe integration detected yet

**Database Service**:
- Neon serverless PostgreSQL
- Configured via `DATABASE_URL` environment variable
- WebSocket constructor override for serverless compatibility

**Design System**:
- Google Fonts API (Inter font family)
- Radix UI primitives for accessible components
- Tailwind CSS for utility-first styling
- Shadcn/UI component library (pre-styled Radix components)

**Development Tools**:
- Replit-specific plugins (cartographer, dev-banner, runtime error modal)
- TSX for TypeScript execution
- ESBuild for production builds
- Drizzle Kit for database migrations

**Validation**:
- Zod for runtime type validation
- React Hook Form with Zod resolver for form validation

**Utilities**:
- date-fns for date manipulation
- clsx + tailwind-merge for conditional class names
- nanoid for ID generation
- class-variance-authority for variant-based component APIs

### Component Architecture Highlights

**Main Pages**:
- Dashboard: Overview with ticket management
- Checkout: Full checkout flow (legacy/alternate implementation)

**Core Components**:
- TicketPanel: Main interface for creating/managing service tickets
- ServiceGrid/FullPageServiceSelector: Service browsing and selection
- ServiceList/ServiceListGrouped: Display services with staff grouping
- ClientSelector: Client search and creation
- PaymentModal: Multi-payment method processing with tip distribution
- CheckoutSummary/InteractiveSummary: Price calculation and discount handling

**Design Patterns**:
- Separation of display components from business logic
- Props-based component communication
- Mock data for development (MOCK_STAFF, MOCK_CLIENTS, SERVICES arrays)
- Example components for isolated development/testing