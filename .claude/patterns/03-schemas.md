---
last_updated: 2025-11-07
version: 1.0
lines: 209
scope: Zod schemas, type inference, composition, validation
---

# Schema & Validation Patterns

Patterns for Zod schemas, type inference, composition, and validation.

---

## 3.1 Type Inference from Schemas

**Rule**: ALL types MUST be inferred from Zod schemas using `z.infer`. NEVER use Drizzle types.

### Validation Checklist

- [ ] All types use `z.infer<typeof Schema>` (NEVER Drizzle `$inferSelect` or `$inferInsert`)
- [ ] Types imported with `import type { Team, CreateTeam } from "./schema"`
- [ ] Service method signatures use composed types: `Pick<Team, "id">`, `Omit<Team, "createdAt">`
- [ ] Relationship types extend base types: `interface TeamWithMembers extends Team { members: TeamMember[] }`

### Common Mistakes ❌

```typescript
// ❌ Using Drizzle type inference
export type Team = typeof teamsTable.$inferSelect;
export type CreateTeam = typeof teamsTable.$inferInsert;

// ❌ Manually defining types
export type Team = {
  id: string;
  name: string;
  createdAt: Date;
};
```

### Correct Implementation ✓

```typescript
// schema.ts
export const TeamSchema = createSelectSchema(teamsTable);
export const CreateTeamSchema = createInsertSchema(teamsTable, {
  name: z.string().min(1),
}).omit({ id: true, createdAt: true, updatedAt: true, deletedAt: true });

export type Team = z.infer<typeof TeamSchema>; // ✓
export type CreateTeam = z.infer<typeof CreateTeamSchema>; // ✓

// service.ts
import type { Team, CreateTeam } from "./schema";

class TeamService extends BaseService {
  async getById(params: Pick<Team, "id">): Promise<Team> {
    // ✓ Composed type
    // ...
  }
}

// For relationships
export interface TeamWithMembers extends Team {
  members: TeamMember[];
}
```

### Why This Pattern

- **Single source of truth**: Zod schemas define BOTH validation AND types
- **Runtime safety**: Types match validation at runtime
- **Consistency**: All code uses same type system

**Related**: 01-database.md §1.2 (Three-schema pattern)

---

## 3.2 Schema Composition

**Rule**: ALWAYS compose schemas using Zod utilities. NEVER duplicate field definitions.

### Validation Checklist

- [ ] New schemas compose from existing schemas (NOT manual field redefinition)
- [ ] Update schemas derive from Create schemas (NOT from Base)
- [ ] Uses `.pick()` to select specific fields
- [ ] Uses `.omit()` to exclude fields
- [ ] Uses `.extend()` to add new fields
- [ ] Uses `.partial()` to make fields optional
- [ ] Uses `.shape.fieldName` to reference fields from other schemas
- [ ] Uses `.merge()` to combine schemas

### Zod Composition Utilities

| Utility                      | Purpose                       | Example                                                |
| ---------------------------- | ----------------------------- | ------------------------------------------------------ |
| `.pick({ field: true })`     | Select specific fields        | `TeamSchema.pick({ id: true, name: true })`            |
| `.omit({ field: true })`     | Exclude fields                | `CreateTeamSchema.omit({ createdAt: true })`           |
| `.extend({ field: schema })` | Add new fields                | `CreateTeamSchema.extend({ id: TeamSchema.shape.id })` |
| `.partial()`                 | Make all fields optional      | `CreateTeamSchema.partial()`                           |
| `.partial({ field: true })`  | Make specific fields optional | `CreateTeamSchema.partial({ name: true })`             |
| `.shape.fieldName`           | Reference field from schema   | `TeamSchema.shape.id`                                  |
| `.merge(otherSchema)`        | Combine schemas               | `TeamSchema.merge(AuditSchema)`                        |

### Common Mistakes ❌

```typescript
// ❌ Manual field redefinition (duplicates validation)
export const UpdateTeamSchema = z.object({
  id: z.string(), // Duplicated from TeamSchema
  name: z.string().optional(), // Should use .partial()
});

// ❌ Defining query schema from scratch
export const GetTeamQuerySchema = z.object({
  id: z.string(), // Duplicated from TeamSchema
});
```

### Correct Implementation ✓

```typescript
// Base schemas (from 01-database.md §1.2)
export const TeamSchema = createSelectSchema(teamsTable);
export const CreateTeamSchema = createInsertSchema(teamsTable, {
  name: z.string().min(1).max(100),
}).omit({ id: true, createdAt: true, updatedAt: true, deletedAt: true });

// ✓ Update derives from Create + adds id + makes fields partial
export const UpdateTeamSchema = CreateTeamSchema.extend({
  id: TeamSchema.shape.id, // Reference from base schema
}).partial({ name: true }); // Only updatable fields partial

// ✓ Query schema picks from base
export const GetTeamQuerySchema = TeamSchema.pick({ id: true });

// ✓ List query uses core pagination + team filters
export const ListTeamsQuerySchema = PaginationSchema.extend({
  userId: TeamSchema.shape.ownerId, // Reference from base
  includeDeleted: z.boolean().default(false),
});

// ✓ Complex composition
export const TeamWithMembersQuerySchema = TeamSchema.pick({ id: true }).extend({
  includePendingInvites: z.boolean().default(false),
});
```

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

- ✓ Generic patterns in `core/queries/schemas.ts`: `PaginationSchema`, `SearchSchema`, `SortSchema`
- ✓ One-off flags with clear purpose: `includeDeleted: z.boolean().default(false)` (document WHY in comment)
- ✓ Relationship loading flags: `includeMembers: z.boolean()`, `withDetails: z.boolean()`

### Invalid Use Cases

- ❌ Manually defining entity fields instead of using `.pick()` or `.shape`
- ❌ Duplicating validations that exist in entity schemas
- ❌ Creating custom fields when entity schema field should be used

### Validation Checklist

- [ ] If field relates to entity, uses schema composition (NOT custom definition)
- [ ] If pagination/sorting/filtering, uses utilities from `core/queries/schemas.ts`
- [ ] If one-off flag, has comment explaining WHY it's not from entity schema
- [ ] Custom fields are truly generic or relationship-loading flags

### Common Mistakes ❌

```typescript
// ❌ Custom field that should come from entity schema
export const GetTeamQuerySchema = z.object({
  teamId: z.string(), // Should use TeamSchema.shape.id
  name: z.string(), // Should use TeamSchema.shape.name
});

// ❌ Manually defining pagination
export const ListTeamsSchema = z.object({
  limit: z.number().min(1).max(100), // Should use PaginationSchema
  offset: z.number().min(0),
});
```

### Correct Implementation ✓

```typescript
// ✓ Compose from entity schemas
export const GetTeamQuerySchema = TeamSchema.pick({ id: true });

// ✓ Use core utilities for generic patterns
import { PaginationSchema } from "@/modules/core/queries/schemas";

export const ListTeamsQuerySchema = PaginationSchema.extend({
  userId: TeamSchema.shape.ownerId, // From entity schema
  includeDeleted: z.boolean().default(false), // One-off flag, documented purpose
});

// ✓ Relationship loading flags (documented)
export const GetTeamWithDetailsSchema = TeamSchema.pick({ id: true }).extend({
  // Relationship loading flags
  includeMembers: z.boolean().default(false),
  includePendingInvites: z.boolean().default(false),
});
```

### Why This Pattern

- **Prevents duplication**: Entity fields come from entity schemas
- **Consistency**: Validation rules stay in sync
- **Clear intent**: Custom fields have documented purpose

**Related**: 02-server-layer.md §2.5 (Query schemas), 08-utilities.md §8.3 (validateQuery)

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
