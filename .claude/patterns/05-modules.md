---
last_updated: 2025-11-11
version: 1.0
lines: ~90
scope: Module structure, entity modules, integration modules
---

# Module Structure Patterns

Patterns for organizing code into modules: entity modules, integration modules, core module, and database organization.

---

## 5.1 Core Module

**Rule**: `core` module contains ONLY shared functionality used by 3+ modules OR foundational infrastructure.

### When to Add to Core

- Used by 3+ modules
- Foundational infrastructure (transactions, cache, base services)
- Generic patterns (pagination, search, sorting schemas)
- Shared types and utilities

### NEVER Add to Core

- Entity-specific functionality
- Used by only 1-2 modules
- Business logic tied to specific features

### Core Module Structure

```
modules/core/
├── actions/          # actionClient, base action utilities
├── cache/            # CacheTags factory
├── queries/          # validateQuery, PaginationSchema, etc.
├── services/         # BaseService
├── transactions/     # TransactionManager, WithTx utility
└── types/            # Shared types
```

### Why This Pattern

Prevents core module bloat. Code graduates to core only when proven to be widely used.

---

## 5.2 Entity Module Structure

**Rule**: Database-backed entities follow standard module structure.

### Standard Structure

```
modules/{entity}/
├── schema.ts             # Three-schema pattern + types
├── service.ts            # extends BaseService
├── actions.ts            # Server actions ("use server")
├── action-schemas.ts     # Schemas importable by client
├── queries.ts            # Query functions
└── use-cases/            # Optional: >50 lines or reusable logic (can be queries or actions)
    └── complex-operation.ts
    └── reusable-operation.ts
```


### Rules

- `schema.ts` has Base, Create, Update schemas (three-schema pattern)
- `service.ts` extends BaseService and exports simple instance
- `actions.ts` starts with `"use server"` directive
- `action-schemas.ts` exists for client-importable schemas
- `queries.ts` exports schemas and query functions
- use-cases only for complex logic (>50 lines) or reusable across entry points

**Related**: 01-database.md §1.2 (Three-schema), 04-services.md §4.1 (BaseService), 02-server-layer.md §2.4-2.5 (Actions/Queries)

---

## 5.3 Integration Module Structure

**Rule**: Integration-only modules (no database) use simplified structure.

### Standard Structure

```
modules/{integration}/
├── types.ts              # TypeScript types for API responses or service methods and service interface
├── schemas.ts            # Optional: Zod schemas for validation
└── service.ts            # Simple class (NO BaseService), instantiate specific provider
└── providers/            # Agnostic module to change provider
    └── provider-1.ts
    └── provider-2.ts

```


### Rules

- Service does NOT extend BaseService
- Service exported as simple instance
- Types defined for external API responses or service methods and service interface
- Schemas only if validation needed (for service methods)

**Related**: 04-services.md §4.1 (When NOT to use BaseService), 01-database.md §1.1 (Provider agnosticism)

---

## 5.4 Database Organization

**Rule**: Database schemas organized in `modules/db/schemas/` with central export and separate relations.

### Standard Structure

modules/db/
├── schema.ts                                  # Central export (imports all schemas)
├── schemas/
  │ ├── entity.ts                              # entityTable definition
  │ ├── entity-relations.ts                    # Drizzle relations (prevents circular deps)
  │ └── ...
├── utils/
├── create-enum.ts                             # createEnum utility 
└── timestamps.ts                              # timestamps utility
└── db-service.ts                              # Singleton DB instance


### Rules

- Each entity has own file in `schemas/`
- Relations in separate `-relations.ts` files (prevents circular dependencies)
- Central `schema.ts` exports all tables and relations
- Utils in `utils/` directory
- DBService is singleton

### Why Separate Relations

Prevents circular dependency issues when entities reference each other.

**Related**: 01-database.md (All database patterns)

---