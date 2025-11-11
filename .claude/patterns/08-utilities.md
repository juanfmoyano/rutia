---
last_updated: 2025-11-11
version: 1.0
lines: ~80
scope: Reusable utilities - createEnum, timestamps, validateQuery
---

# Utility Patterns

Patterns for reusable utilities: createEnum, timestamps, validateQuery.

---

## 8.1 createEnum Utility

**Purpose**: Type-safe enums for text-based enum fields.

### What It Returns

- `enumObj`: TypeScript enum object for code usage
- `dbEnum`: Database-compatible array for schema definition

### Rules

- Uses `createEnum()` utility (NOT manual enum object)
- Both `enumObj` and `dbEnum` exported
- `dbEnum` used in Drizzle table definition
- `dbEnum` used in Zod schema validation
- Type exported for TypeScript usage
- Enum values use UPPER_CASE (screaming snake case)

### Common Mistakes

- Define manual enum object
- Hardcode array in multiple places
- Not export both enumObj and dbEnum
- Not export TypeScript type

### Why This Utility

Single source of truth for enums across Drizzle, Zod, and TypeScript. Type-safe everywhere.

**Related**: 01-database.md §1.3 (Enum pattern), 06-naming.md §6.3 (Enum naming)

---

## 8.2 timestamps Utility

**Purpose**: Standard timestamp fields for all entity tables (createdAt, updatedAt, deletedAt).

### What It Provides

- `createdAt`: Non-nullable timestamp, auto-set on insert
- `updatedAt`: Non-nullable timestamp, auto-updated
- `deletedAt`: Nullable timestamp for soft deletes

### Rules

- Table definition includes `...timestamps()` spread operator
- Timestamps added via spread (NOT manually defined)
- Create schema omits `createdAt`, `updatedAt`, `deletedAt`
- Update schema omits timestamps (inherited from Create)
- ALL entity tables use timestamps utility (consistency)

### Common Mistakes

- Manually define timestamp fields
- Not omit timestamps in Create schema
- Use different timestamp field names
- Inconsistent timestamp usage across entities

### Why This Utility

- Consistent timestamp fields across ALL entities
- Supports soft deletes via `deletedAt`
- Automatic tracking of creation and updates

**Related**: 01-database.md §1.4 (Timestamps pattern)

---

## 8.3 validateQuery Utility

**Purpose**: Type-safe query parameter validation with Zod schemas.

### Behavior

- Validates params against Zod schema using `.safeParse()`
- Throws descriptive error with field-level issues if validation fails
- Returns typed data if validation succeeds

### Rules

- Query functions use `validateQuery()` (NOT manual validation)
- Query schema exported from module
- Query type exported from module
- validateQuery called BEFORE using params in service layer
- Destructure typed result from validateQuery

### Common Mistakes

- Use manual validation with try-catch
- No validation at all
- Not use returned typed data
- Not export schema and type

### Why This Utility

- Type-safe validation at query boundaries
- Descriptive errors show which fields failed validation
- Single line validates and types params

**Related**: 02-server-layer.md §2.5 (Query functions), 03-schemas.md §3.2 (Schema composition)

---