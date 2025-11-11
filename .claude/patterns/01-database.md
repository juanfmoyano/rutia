---
last_updated: 2025-11-11
version: 1.0
lines: ~120
scope: Database schemas, tables, enums, data layer
---

# Database Patterns

Patterns for database schemas, tables, enums, and data layer organization.

---

## 1.1 Provider Agnosticism Principle

**Rule**: Database schemas and service interfaces MUST NEVER expose third-party provider implementation details.

### Rules

- Schema fields use generic names (NOT provider-specific)
- Service interfaces expose generic methods (NOT provider-specific)
- Provider-specific code confined to implementation internals only
- Can theoretically switch providers without changing public interfaces

### Common Mistakes

- Define `{specificProviderName}Id` as field name
- Define `getBy{specificProviderName}Id` as service method
- Expose provider-specific types in service interfaces

### Why This Pattern

Prevents vendor lock-in. Enables switching providers without refactoring consumers.

**Related**: 06-naming.md §6.4 (Database field naming)

---

## 1.2 Three-Schema Pattern

**Rule**: EVERY database entity MUST have exactly 3 schemas: Base (select), Create (insert), Update.

### Rules

- Base schema exists using `createSelectSchema(table)`
- Create schema exists using `createInsertSchema(table, validations).omit(timestamps)`
- Update schema extends Create + adds `id` + makes modifiable fields `.partial()`
- Types inferred with `z.infer<typeof Schema>` (NEVER Drizzle `$inferSelect`)
- All three schemas exported from module's `schema.ts`
- All three types exported from module's `schema.ts`
- No other export, schema or type should be defined here

### Common Mistakes

- Use `$inferSelect` or `$inferInsert` from Drizzle table
- Define a create/update property using zod constructor directly
- Miss exporting one of the three schemas or types
- Define additional schemas not following this pattern

### Why This Pattern

- **Single source of truth**: Schemas define both validation and types
- **Type safety**: Zod ensures runtime + compile-time correctness
- **Consistency**: Same pattern across all entities

**Related**: 03-schemas.md §3.1 (Type inference), 03-schemas.md §3.2 (Composition)

---

## 1.3 Enum Pattern

**Rule**: Use `createEnum` utility for ALL text-based enum fields.

### Rules

- Enum defined using `createEnum()` utility (NOT manual object)
- Both `enumObj` and `dbEnum` exported
- `dbEnum` used in Drizzle table definition
- `dbEnum` used in Zod schema validation
- Type exported for TypeScript usage
- Enum is defined once; Drizzle, Zod, and TypeScript use the return values from utility

### Common Mistakes

- Define manual enum object instead of using utility
- Hardcode array values in multiple places
- Export only one of the two returned values
- Not export the TypeScript type

### Why This Pattern

Type-safe enums with single source of truth across Drizzle, Zod, and TypeScript.

**Related**: 08-utilities.md §8.1 (createEnum implementation), 06-naming.md §6.3 (Enum naming)

---

## 1.4 Timestamps Utility

**Rule**: ALL entity tables MUST use `timestamps()` utility (adds createdAt, updatedAt, deletedAt).

### Rules

- Table definition includes `...timestamps()`
- Timestamps added via spread operator (NOT manually)
- Schema omits timestamps in Create schema

### Why This Pattern

- Consistent timestamp fields across all entities
- Supports soft deletes via `deletedAt`
- Automatic tracking of creation and updates

**Related**: 08-utilities.md §8.2 (timestamps implementation)

---

## 1.5 Table Configuration Pattern

**Rule**: Table configuration function MUST return ARRAY of constraints (NOT object).

### Rules

- ALL extra configurations declared OUTSIDE table fields
- Table fields just define field shape, type, nullability, default value
- Configuration function returns `[...]` array (NOT `{...}` object)
- Indexes defined in configuration array
- Foreign keys defined in configuration array
- Composite primary keys defined in configuration array
- Primary keys defined in configuration array
- Constraints defined in configuration array

### Common Mistakes

- Return object instead of array (object notation is deprecated)
- Use inline `references()` in field definition
- Use inline `primaryKey()` in field definition
- Define indexes or constraints in field definitions

### Why This Pattern

Cleaner syntax, follows Drizzle's recommended pattern, better type inference.

---

## 1.6 Foreign Key Definition

**Rule**: Foreign keys MUST be defined in table configuration function (NOT inline in column).

### Rules

- Foreign keys in configuration array (NOT inline `.references()`)
- Explicit `name` provided for each foreign key
- `onDelete` behavior specified (cascade, set null, restrict)

### Common Mistakes

- Use inline `.references()` method in field definition
- Omit explicit name for foreign key
- Not specify `onDelete` behavior

### Why This Pattern

- Clearer separation of concerns
- Explicit naming for better error messages
- Consistent with other constraints (indexes, primary keys)

---