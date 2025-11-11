---
last_updated: 2025-11-11
version: 1.0
lines: ~120
scope: Naming conventions for schemas, types, services, enums
---

# Naming Conventions

Naming patterns for schemas, types, services, enums, and database fields.

---

## 6.1 Schemas & Types Naming

**Rule**: Follow strict naming patterns for all schemas, types, tables, and queries.

### Rules

- Drizzle tables use `{entity}Table` pattern (camelCase + "Table")
- Zod schemas use `{Entity}Schema` pattern (PascalCase + "Schema")
- Types use `{Entity}` pattern (PascalCase, no "Schema" suffix)
- Create schemas use `Create{Entity}Schema` pattern
- Update schemas use `Update{Entity}Schema` pattern
- Query schemas use `{Action}{Entity}QuerySchema` pattern
- Types inferred from schemas (NOT manual definitions)

### Common Mistakes

- Wrong table naming (missing "Table" suffix or wrong case)
- Wrong schema naming (wrong suffix or case)
- Type name conflicts with schema name
- Use "I" prefix for types

### Why This Pattern

- **Instant recognition**: Suffix indicates purpose (Table/Schema/Type)
- **IDE autocomplete**: Groups related items together
- **Search effectiveness**: Easy to find all schemas/tables/types
- **Prevents conflicts**: Type names don't collide with schema names

**Related**: 01-database.md §1.2 (Three-schema pattern), 03-schemas.md §3.1 (Type inference)

---

## 6.2 Service Naming

**Rule**: Service classes use PascalCase + "Service", exports use camelCase + "Service".

### Rules

- Service class names use `{Entity}Service` pattern (PascalCase + "Service")
- Service exports use `{entity}Service` pattern (camelCase + "Service")
- Integration services also follow same pattern
- Service exports are simple instances (NOT singletons with getInstance)

### Common Mistakes

- Missing "Service" suffix in class name
- Wrong case for class or export
- Use singleton pattern instead of simple instance

### Why This Pattern

- **Consistent naming**: Same pattern for all services (entity or integration)
- **Clear purpose**: "Service" suffix indicates business logic layer
- **Simple exports**: Direct instantiation (no singleton complexity)

**Related**: 04-services.md §4.1 (BaseService pattern), 05-modules.md §5.2 (Module structure)

---

## 6.3 Enum Naming

**Rule**: Enum names use PascalCase + Type/Status suffix, values use UPPER_CASE.

### Rules

- Enum names use `{Concept}Type` or `{Concept}Status` pattern (PascalCase + suffix)
- Enum values use `UPPER_CASE` (screaming snake case)
- Enum created with `createEnum()` utility (NOT manual object)
- Both `enumObj` and `dbEnum` exported
- Type exported for TypeScript usage

### Common Mistakes

- Missing "Type" or "Status" suffix
- Wrong case for enum name
- Wrong case for enum values (not UPPER_CASE)
- Manual enum instead of using createEnum utility

### Why This Pattern

- **Clear semantics**: "Type" vs "Status" indicates usage
- **Consistent casing**: UPPER_CASE values are standard for enums
- **Single source**: createEnum prevents duplication across Drizzle/Zod/TypeScript

**Related**: 01-database.md §1.3 (Enum pattern), 08-utilities.md §8.1 (createEnum utility)

---

## 6.4 Database Field Naming (Provider-Agnostic)

**Rule**: Database fields MUST use generic names, NEVER provider-specific names.

### Rules

- External IDs use `externalId` (NOT provider-specific like `{provider}Id`)
- Provider fields use generic names (`authProvider`, `paymentProvider`)
- Token fields use generic names (`accessToken`, `refreshToken`)
- No hardcoded provider names in schema field names
- Provider values stored as string data (NOT in field names)

### Common Mistakes

- Use provider-specific field names that lock to specific vendor
- Use boolean flags for providers instead of string field
- Create provider-specific tables

### Why This Pattern

- **Provider flexibility**: Switch providers without schema changes
- **No vendor lock-in**: Database schema independent of third-party services
- **Future-proof**: Add new providers without migrations

**Related**: 01-database.md §1.1 (Provider agnosticism principle)

---

## 6.5 Files & Directories Naming

**Rule**: Module directories use kebab-case singular, components use PascalCase, utilities use kebab-case.

### Rules

- Module directories use kebab-case (singular for entities)
- Component files use PascalCase with `.tsx` extension
- Hook files use kebab-case with `use-` prefix
- Utility files use kebab-case

### Common Mistakes

- Use plural for entity directories
- Use wrong case for component files
- Use underscores instead of hyphens
- Wrong file extensions

### Why This Pattern

- **Kebab-case modules**: Lowercase avoids case-sensitivity issues across OSes
- **Singular entities**: Matches service and schema naming conventions
- **PascalCase components**: Standard React convention for component files
- **Kebab-case utilities**: Easy to read, consistent with module naming

**Related**: 05-modules.md §5.2 (Entity module structure), 05-modules.md §5.3 (Integration module structure)

---

## Quick Reference Table

| Element           | Pattern           | Example              |
| ----------------- | ----------------- | -------------------- |
| Drizzle table     | `{entity}Table`   | `usersTable`         |
| Zod schema        | `{Entity}Schema`  | `UserSchema`         |
| Type              | `{Entity}`        | `User`               |
| Service class     | `{Entity}Service` | `UserService`        |
| Service export    | `{entity}Service` | `userService`        |
| Enum name         | `{Concept}Type`   | `MembershipType`     |
| Enum value        | `UPPER_CASE`      | `"ADMIN"`            |
| External ID field | `externalId`      | NOT provider-specific|
| Provider field    | `authProvider`    | NOT specific provider|
| Module dir        | `kebab-case`      | `user/`              |
| Component file    | `PascalCase.tsx`  | `UserList.tsx`       |
