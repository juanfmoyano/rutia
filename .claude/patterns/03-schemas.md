---
last_updated: 2025-11-11
version: 1.0
lines: ~100
scope: Zod schemas, type inference, composition, validation
---

# Schema & Validation Patterns

Patterns for Zod schemas, type inference, composition, and validation.

---

## 3.1 Type Inference from Schemas

**Rule**: ALL types MUST be inferred from Zod schemas using `z.infer`. NEVER use Drizzle types.

### Rules

- All types use `z.infer<typeof Schema>` (NEVER Drizzle `$inferSelect` or `$inferInsert`)
- Types imported with `import type { Entity, CreateEntity } from "./schema"`
- Service method signatures use composed types: `Pick<Entity, "id">`, `Omit<Entity, "createdAt">`
- Custom types are builded using base types: `interface EntityWithRelations  { entity: Entity, relations: EntityRelated[] }`

### Common Mistakes

- Use Drizzle type inference methods
- Manually define types instead of inferring from schemas
- Mix Drizzle types with Zod-inferred types

### Why This Pattern

- **Single source of truth**: Zod schemas define BOTH validation AND types
- **Runtime safety**: Types match validation at runtime
- **Consistency**: All code uses same type system

**Related**: 01-database.md §1.2 (Three-schema pattern)

---

## 3.2 Schema Composition

**Rule**: ALWAYS compose schemas using Zod utilities. NEVER duplicate field definitions.

### Rules

- New schemas compose from existing schemas (NOT manual field redefinition)
- Update schemas derive from Create schemas (NOT from Base)
- Uses `.pick()` to select specific fields
- Uses `.omit()` to exclude fields
- Uses `.extend()` to add new fields
- Uses `.partial()` to make fields optional
- Uses `.shape.fieldName` to reference fields from other schemas
- Uses `.merge()` to combine schemas

### Common Mistakes

- Manually redefine fields that exist in other schemas
- Duplicate validation logic across schemas
- Create schemas from scratch when composition is possible

### Why This Pattern

- **DRY**: No field duplication across schemas
- **Consistency**: Field validation always matches
- **Maintainability**: Change validation once, applies everywhere
- **Type safety**: Composed types automatically match composed schemas

**Related**: 01-database.md §1.2 (Three-schema), 08-utilities.md §8.3 (validateQuery)

---

## 3.3 Custom Fields in Schemas

**Rule**: Custom fields (not from entity schemas) allowed ONLY for generic reusable patterns or documented one-off flags.

### Valid Use Cases

- Generic patterns in `core/queries/schemas.ts`: `PaginationSchema`, `SearchSchema`, `SortSchema`
- One-off flags with clear purpose (document WHY in comment)
- Relationship loading flags

### Invalid Use Cases

- Manually defining entity fields instead of using `.pick()` or `.shape`
- Duplicating validations that exist in entity schemas
- Creating custom fields when entity schema field should be used

### Rules

- If field relates to entity, uses schema composition (NOT custom definition)
- If pagination/sorting/filtering, uses utilities from `core/queries/schemas.ts`
- If one-off flag, has comment explaining WHY it's not from entity schema
- Custom fields are truly generic or relationship-loading flags

### Common Mistakes

- Define custom field that should come from entity schema
- Manually define pagination instead of using utility
- Create query schemas without composing from entity schemas

### Why This Pattern

- **Prevents duplication**: Entity fields come from entity schemas
- **Consistency**: Validation rules stay in sync
- **Clear intent**: Custom fields have documented purpose

**Related**: 02-server-layer.md §2.5 (Query schemas), 08-utilities.md §8.3 (validateQuery)

---