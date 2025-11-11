---
last_updated: 2025-11-07
version: 1.0
lines: 171
scope: Module structure, entity modules, integration modules
---

# Module Structure Patterns

Patterns for organizing code into modules: entity modules, integration modules, core module, and database organization.

---

## 5.1 Core Module

**Rule**: `core` module contains ONLY shared functionality used by 3+ modules OR foundational infrastructure.

### When to Add to Core

- ✓ Used by 3+ modules
- ✓ Foundational infrastructure (transactions, cache, base services)
- ✓ Generic patterns (pagination, search, sorting schemas)
- ✓ Shared types and utilities

### NEVER Add to Core

- ❌ Entity-specific functionality
- ❌ Used by only 1-2 modules
- ❌ Business logic tied to specific features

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
└── use-cases/            # Optional: >50 lines or reusable logic
    └── create-with-members.ts
```

### Validation Checklist

- [ ] `schema.ts` has Base, Create, Update schemas (three-schema pattern)
- [ ] `service.ts` extends BaseService and exports simple instance
- [ ] `actions.ts` starts with `"use server"` directive
- [ ] `action-schemas.ts` exists for client-importable schemas
- [ ] `queries.ts` exports schemas and query functions
- [ ] use-cases only for complex logic (>50 lines) or reusable across entry points

### Example: Teams Module

```
modules/teams/
├── schema.ts             # TeamSchema, CreateTeamSchema, UpdateTeamSchema
├── service.ts            # TeamService extends BaseService
├── actions.ts            # createTeam, updateTeam, deleteTeam
├── action-schemas.ts     # Re-exports for client imports
├── queries.ts            # getTeam, listTeams with caching
└── use-cases/
    └── create-team-with-members.ts  # Complex multi-step operation
```

**Related**: 01-database.md §1.2 (Three-schema), 04-services.md §4.1 (BaseService), 02-server-layer.md §2.4-2.5 (Actions/Queries)

---

## 5.3 Integration Module Structure

**Rule**: Integration-only modules (no database) use simplified structure.

### Standard Structure

```
modules/{integration}/
├── types.ts              # TypeScript types for API responses
├── schemas.ts            # Optional: Zod schemas for validation
└── service.ts            # Simple class (NO BaseService)
```

### Validation Checklist

- [ ] Service does NOT extend BaseService
- [ ] Service exported as simple instance
- [ ] Types defined for external API responses
- [ ] Schemas only if validation needed

### Example: WorkOS Module

```
modules/workos/
├── types.ts              # WorkOSUser, WorkOSOrganization
├── schemas.ts            # Optional validation schemas
└── service.ts            # WorkOSService (simple class)
```

### Correct Implementation ✓

```typescript
// service.ts
import { WorkOS } from "@workos-inc/node";

class WorkOSService {
  private client = new WorkOS(process.env.WORKOS_API_KEY);

  async getUser(id: string): Promise<WorkOSUser> {
    return this.client.users.getUser(id);
  }
}

export const workosService = new WorkOSService();
```

**Related**: 04-services.md §4.1 (When NOT to use BaseService), 01-database.md §1.1 (Provider agnosticism)

---

## 5.4 Database Organization

**Rule**: Database schemas organized in `modules/db/schemas/` with central export and separate relations.

### Standard Structure

```
modules/db/
├── schema.ts              # Central export (imports all schemas)
├── schemas/
│   ├── teams.ts           # teamsTable definition
│   ├── teams-relations.ts # Drizzle relations (prevents circular deps)
│   ├── users.ts
│   ├── users-relations.ts
│   └── ...
├── utils/
│   ├── create-enum.ts     # createEnum utility
│   └── timestamps.ts      # timestamps utility
└── db-service.ts          # Singleton DB instance
```

### Validation Checklist

- [ ] Each entity has own file in `schemas/`
- [ ] Relations in separate `-relations.ts` files (prevents circular dependencies)
- [ ] Central `schema.ts` exports all tables and relations
- [ ] Utils in `utils/` directory
- [ ] DBService is singleton

### Why Separate Relations

```typescript
// ❌ Circular dependency if in same file
// teams.ts imports users.ts, users.ts imports teams.ts

// ✓ Relations in separate files
// schemas/teams.ts - just table definition
export const teamsTable = sqliteTable("teams", { ... });

// schemas/teams-relations.ts - relations
export const teamsRelations = relations(teamsTable, ({ one, many }) => ({
  owner: one(usersTable, { ... }),
  members: many(teamMembersTable),
}));
```

**Related**: 01-database.md (All database patterns)

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
