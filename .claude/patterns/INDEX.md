# Pattern Index

Quick reference for agents to find relevant patterns based on task type.

## Pattern File Sizes (Load Budget Reference)

**Important**: Always load INDEX first (~50 lines), then load ONLY patterns needed for your specific task.

| File               | Lines | Load Priority | Best For                     |
| ------------------ | ----- | ------------- | ---------------------------- |
| 01-database.md     | ~290  | High          | Entity work, schemas, tables |
| 02-server-layer.md | ~320  | High          | Actions, queries, cache      |
| 03-schemas.md      | ~210  | High          | Validation, type inference   |
| 04-services.md     | ~138  | Medium        | Service patterns             |
| 05-modules.md      | ~172  | Medium        | Module structure             |
| 06-naming.md       | ~169  | Low           | Naming reference             |
| 07-errors.md       | ~156  | Low           | Error handling               |
| 08-utilities.md    | ~146  | Low           | Utility functions            |
| 09-frontend.md     | ~482  | High          | UI, forms, React patterns    |

**Load Strategy**:

- **Simple task** (single entity/action): Load 2-3 patterns (~400 lines total)
  - Example: Adding server action → Load 02, 03 only
- **Complex task** (multi-module feature): Load 4-5 patterns (~600 lines total)
  - Example: New entity with UI → Load 01, 03, 04, 05, 09
- **Target budget**: <600 lines per task
- **If exceeds budget**: Load patterns on-demand as you implement (not all upfront)

**How to use line counts**:

- Use "Lines" column to estimate total load before opening files
- Pick lowest total that covers your task
- Avoid loading "Low Priority" files unless absolutely needed
- Always check "By Task Type" below to determine what to load

---

## By Task Type

### Creating Database Entity

**Load**: `01-database.md`, `03-schemas.md`, `04-services.md`, `06-naming.md`

- Three-schema pattern (01 §1.2)
- Schema composition (03 §3.2)
- BaseService pattern (04 §4.1)
- Naming conventions (06)

### Adding Server Action

**Load**: `02-server-layer.md`, `03-schemas.md`

- Server actions pattern (02 §2.4)
- Schema composition (03 §3.2)
- Cache tag management (02 §2.2)

### Creating Query Function

**Load**: `02-server-layer.md`, `03-schemas.md`

- Query functions pattern (02 §2.5)
- Schema validation (03 §3.1)
- Cache management (02 §2.2)

### Building Frontend Component

**Load**: `09-frontend.md`

- Data colocation (09 §9.1)
- Async pages (09 §9.2)
- Suspense boundaries (09 §9.3)

### Creating Form with Validation

**Load**: `09-frontend.md`, `03-schemas.md`

- Form handling with RHF (09 §9.5)
- Schema separation (09 §9.7)
- Mutation patterns (09 §9.6)

### Adding Integration Service

**Load**: `05-modules.md`, `06-naming.md`

- Integration module structure (05 §5.3)
- Provider agnosticism (01 §1.1)
- Naming conventions (06)

### Creating New Module

**Load**: `05-modules.md`, `06-naming.md`

- Module structure (05 §5.2)
- Core module usage (05 §5.1)
- Naming conventions (06)

### Working with Transactions

**Load**: `02-server-layer.md`, `01-database.md`

- Transaction context pattern (02 §2.1)
- Service methods with tx (04 §4.2)

### Handling Errors

**Load**: `07-errors.md`

- Throw-based strategy (07 §7.1)

### Using Utilities

**Load**: `08-utilities.md`

- createEnum (08 §8.1)
- timestamps (08 §8.2)
- validateQuery (08 §8.3)

## Pattern Files

- **01-database.md** - Database schemas, tables, enums, timestamps, foreign keys
- **02-server-layer.md** - Transactions, cache, actions, queries, use-cases
- **03-schemas.md** - Zod schemas, validation, composition, type inference
- **04-services.md** - BaseService, method signatures, simple instances
- **05-modules.md** - Entity modules, integration modules, core module, DB organization
- **06-naming.md** - Schemas, types, services, enums, database fields
- **07-errors.md** - Throw-based error handling strategy
- **08-utilities.md** - createEnum, timestamps, validateQuery
- **09-frontend.md** - Data colocation, async pages, Suspense, forms, mutations, state

## Cross-Cutting Concerns

### Type Safety

Relevant patterns: `03-schemas.md` (§3.1 Type Inference), `06-naming.md`

### Provider Agnosticism

Relevant patterns: `01-database.md` (§1.1), `06-naming.md` (§6.5)

### Authentication

Relevant patterns: `02-server-layer.md` (§2.6 Defense in Depth), `09-frontend.md`

### Caching Strategy

Relevant patterns: `02-server-layer.md` (§2.2 Cache Tags), `09-frontend.md`

---

**Usage**: Agents should reference this index first to determine which pattern files to load for their specific task.
