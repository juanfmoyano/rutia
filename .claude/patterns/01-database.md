---
last_updated: 2025-11-07
version: 1.0
lines: 291
scope: Database schemas, tables, enums, data layer
---

# Database Patterns

Patterns for database schemas, tables, enums, and data layer organization.

---

## 1.1 Provider Agnosticism Principle

**Rule**: Database schemas and service interfaces MUST NEVER expose third-party provider implementation details.

### Validation Checklist

- [ ] Schema fields use generic names (`externalId` NOT `workosId`, `authProvider` NOT specific provider)
- [ ] Service interfaces expose generic methods (NOT provider-specific like `getByWorkosId`)
- [ ] Provider-specific code confined to implementation internals only
- [ ] Can theoretically switch providers without changing public interfaces

### Common Mistakes ❌

```typescript
// ❌ Provider-specific schema fields
const usersTable = sqliteTable("users", {
  workosId: text("workos_id"), // Locked to WorkOS
});

// ❌ Provider-specific interface
interface IUserService {
  getByWorkosId(id: string): Promise<User>; // Locked to WorkOS
}
```

### Correct Implementation ✓

```typescript
// ✓ Provider-agnostic schema
const usersTable = sqliteTable("users", {
  externalId: text("external_id").notNull().unique(),
  authProvider: text("auth_provider").notNull(), // 'workos', 'auth0', etc.
});

// ✓ Provider-agnostic interface
interface IUserService {
  getByExternalId(externalId: string): Promise<User>;
  syncFromAuthProvider(externalId: string): Promise<User>;
}

// ✓ Provider-specific ONLY internally
class UserService extends BaseService implements IUserService {
  async syncFromAuthProvider(externalId: string): Promise<User> {
    const workosUser = await workosClient.getUser(externalId); // OK internally
    return this.upsertUser({ externalId: workosUser.id, authProvider: "workos" });
  }
}
```

### Why This Pattern

Prevents vendor lock-in. Enables switching auth providers (WorkOS → Auth0 → Clerk) without refactoring consumers.

**Related**: 06-naming.md §6.4 (Database field naming)

---

## 1.2 Three-Schema Pattern

**Rule**: EVERY database entity MUST have exactly 3 schemas: Base (select), Create (insert), Update.

### Validation Checklist

- [ ] Base schema exists using `createSelectSchema(table)`
- [ ] Create schema exists using `createInsertSchema(table, validations).omit(timestamps)`
- [ ] Update schema extends Create + adds `id` + makes modifiable fields `.partial()`
- [ ] Types inferred with `z.infer<typeof Schema>` (NEVER Drizzle `$inferSelect`)
- [ ] All three schemas exported from module's `schema.ts`

### Common Mistakes ❌

```typescript
// ❌ Missing Create/Update schemas
export const TeamSchema = createSelectSchema(teamsTable);
export type Team = typeof teamsTable.$inferSelect; // ❌ Drizzle types

// ❌ Manual field redefinition instead of composition
export const UpdateTeamSchema = z.object({
  id: z.string(),
  name: z.string().optional(), // Should use .partial() on Create
});
```

### Correct Implementation ✓

```typescript
import { createSelectSchema, createInsertSchema } from "drizzle-zod";
import { teamsTable } from "@/modules/db/schemas/teams";
import { z } from "zod";

// 1. Base schema - from Drizzle table
export const TeamSchema = createSelectSchema(teamsTable);

// 2. Create schema - validation for inserts
export const CreateTeamSchema = createInsertSchema(teamsTable, {
  name: z.string().min(1).max(100), // Add validation
}).omit({ id: true, createdAt: true, updatedAt: true, deletedAt: true });

// 3. Update schema - derives from Create + id + partial
export const UpdateTeamSchema = CreateTeamSchema.extend({
  id: TeamSchema.shape.id,
}).partial({ name: true }); // Fields that can be updated

// 4. Types (ALWAYS z.infer)
export type Team = z.infer<typeof TeamSchema>;
export type CreateTeam = z.infer<typeof CreateTeamSchema>;
export type UpdateTeam = z.infer<typeof UpdateTeamSchema>;
```

### Why This Pattern

- **Single source of truth**: Schemas define both validation and types
- **Type safety**: Zod ensures runtime + compile-time correctness
- **Consistency**: Same pattern across all entities

**Related**: 03-schemas.md §3.1 (Type inference), 03-schemas.md §3.2 (Composition)

---

## 1.3 Enum Pattern for SQLite

**Rule**: Use `createEnum` utility for ALL text-based enum fields (SQLite doesn't have native enums).

### Validation Checklist

- [ ] Enum defined using `createEnum()` utility (NOT manual object)
- [ ] Both `enumObj` and `sqliteEnum` exported
- [ ] `sqliteEnum` used in Drizzle table definition
- [ ] `sqliteEnum` used in Zod schema validation
- [ ] Type exported for TypeScript usage

### Common Mistakes ❌

```typescript
// ❌ Manual enum object
const TeamMemberType = { OWNER: "OWNER", ADMIN: "ADMIN" };

// ❌ Hardcoded array in multiple places
const table = sqliteTable("teams", {
  type: text("type", { enum: ["OWNER", "ADMIN"] }), // Duplicated
});
const schema = z.object({ type: z.enum(["OWNER", "ADMIN"]) }); // Duplicated
```

### Correct Implementation ✓

```typescript
import { createEnum } from "@/modules/db/utils";

// Define enum once
const { enumObj: TeamMemberType, sqliteEnum: teamMemberTypeEnum } = createEnum([
  "OWNER",
  "ADMIN",
  "MEMBER",
  "GUEST",
] as const);

export { TeamMemberType, teamMemberTypeEnum };
export type TeamMemberType = (typeof TeamMemberType)[keyof typeof TeamMemberType];

// Use in Drizzle schema
export const teamMembersTable = sqliteTable("team_members", {
  type: text("type", { enum: teamMemberTypeEnum }).notNull().default(TeamMemberType.MEMBER),
});

// Use in Zod schema
const schema = z.object({ type: z.enum(teamMemberTypeEnum) });

// Use in TypeScript code
const role: TeamMemberType = TeamMemberType.ADMIN; // Fully typed
```

### Why This Pattern

Type-safe enums with single source of truth across Drizzle, Zod, and TypeScript.

**Related**: 08-utilities.md §8.1 (createEnum implementation), 06-naming.md §6.3 (Enum naming)

---

## 1.4 Timestamps Utility

**Rule**: ALL entity tables MUST use `timestamps()` utility (adds createdAt, updatedAt, deletedAt).

### Validation Checklist

- [ ] Table definition includes `...timestamps()`
- [ ] Timestamps added via spread operator (NOT manually)
- [ ] Schema omits timestamps in Create schema

### Correct Implementation ✓

```typescript
import { timestamps } from "@/modules/db/utils";

export const teamsTable = sqliteTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ...timestamps(), // Adds createdAt, updatedAt, deletedAt
});
```

### Why This Pattern

- Consistent timestamp fields across all entities
- Supports soft deletes via `deletedAt`
- Automatic tracking of creation and updates

**Related**: 08-utilities.md §8.2 (timestamps implementation)

---

## 1.5 Table Configuration Pattern

**Rule**: Table configuration function MUST return ARRAY of constraints (NOT object).

### Validation Checklist

- [ ] Configuration function returns `[...]` array (NOT `{...}` object)
- [ ] Indexes defined in configuration array
- [ ] Foreign keys defined in configuration array
- [ ] Composite primary keys defined in configuration array

### Common Mistakes ❌

```typescript
// ❌ Returns object instead of array
(table) => ({
  pk: primaryKey({ columns: [table.userId, table.teamId] }),
});
```

### Correct Implementation ✓

```typescript
export const teamMembersTable = sqliteTable(
  "team_members",
  {
    userId: text("user_id").notNull(),
    teamId: text("team_id").notNull(),
    type: text("type", { enum: teamMemberTypeEnum }).notNull(),
  },
  (table) => [
    // Returns ARRAY
    primaryKey({ columns: [table.userId, table.teamId] }),
    index("team_members_user_id_idx").on(table.userId),
    index("team_members_team_id_idx").on(table.teamId),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [usersTable.id],
      name: "team_members_user_id_fk",
    }).onDelete("cascade"),
  ],
);
```

### Why This Pattern

Cleaner syntax, follows Drizzle's recommended pattern, better type inference.

---

## 1.6 Foreign Key Definition

**Rule**: Foreign keys MUST be defined in table configuration function (NOT inline in column).

### Validation Checklist

- [ ] Foreign keys in configuration array (NOT inline `.references()`)
- [ ] Explicit `name` provided for each foreign key
- [ ] `onDelete` behavior specified (cascade, set null, restrict)

### Common Mistakes ❌

```typescript
// ❌ Inline foreign key definition
userId: text("user_id").references(() => usersTable.id, { onDelete: "cascade" });
```

### Correct Implementation ✓

```typescript
// ✓ In configuration function
export const teamMembersTable = sqliteTable(
  "team_members",
  {
    userId: text("user_id").notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [usersTable.id],
      name: "team_members_user_id_fk", // Explicit name
    }).onDelete("cascade"), // Explicit behavior
  ],
);
```

### Why This Pattern

- Clearer separation of concerns
- Explicit naming for better error messages
- Consistent with other constraints (indexes, primary keys)

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
