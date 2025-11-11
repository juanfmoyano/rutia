---
last_updated: 2025-11-07
version: 1.0
lines: 145
scope: Reusable utilities - createEnum, timestamps, validateQuery
---

# Utility Patterns

Patterns for reusable utilities: createEnum, timestamps, validateQuery.

---

## 8.1 createEnum Utility

**Purpose**: Type-safe enums for SQLite text fields (SQLite doesn't have native enums).

### What It Returns

- `enumObj`: TypeScript enum object for code usage (`TeamMemberType.OWNER`)
- `sqliteEnum`: Drizzle-compatible array for schema definition

### Validation Checklist

- [ ] Uses `createEnum()` utility (NOT manual enum object)
- [ ] Both `enumObj` and `sqliteEnum` exported
- [ ] `sqliteEnum` used in Drizzle table definition
- [ ] `sqliteEnum` used in Zod schema validation
- [ ] Type exported for TypeScript usage
- [ ] Enum values use UPPER_CASE (screaming snake case)

### Common Mistakes ❌

```typescript
// ❌ Manual enum object
const TeamMemberType = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
} as const;

// ❌ Hardcoded array in multiple places
const table = sqliteTable("team_members", {
  type: text("type", { enum: ["OWNER", "ADMIN", "MEMBER"] }), // Duplicated
});
const schema = z.object({
  type: z.enum(["OWNER", "ADMIN", "MEMBER"]) // Duplicated again
});

// ❌ Not exporting both enumObj and sqliteEnum
const { enumObj: TeamMemberType } = createEnum([...]); // Missing sqliteEnum export

// ❌ Not exporting type
// Missing: export type TeamMemberType = ...
```

### Correct Implementation ✓

```typescript
import { createEnum } from "@/modules/db/utils";

// Define enum
const { enumObj: TeamMemberType, sqliteEnum: teamMemberTypeEnum } = createEnum([
  "OWNER",
  "ADMIN",
  "MEMBER",
  "GUEST",
] as const);

// Export both
export { TeamMemberType, teamMemberTypeEnum };
export type TeamMemberType = (typeof TeamMemberType)[keyof typeof TeamMemberType];

// Use in Drizzle schema
export const teamMembersTable = sqliteTable("team_members", {
  type: text("type", { enum: teamMemberTypeEnum }).notNull().default(TeamMemberType.MEMBER),
});

// Use in Zod schema
const schema = z.object({
  type: z.enum(teamMemberTypeEnum),
});

// Use in TypeScript
const role: TeamMemberType = TeamMemberType.ADMIN; // Fully typed
if (role === TeamMemberType.OWNER) {
  // ...
}
```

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

### Validation Checklist

- [ ] Table definition includes `...timestamps()` spread operator
- [ ] Timestamps added via spread (NOT manually defined)
- [ ] Create schema omits `createdAt`, `updatedAt`, `deletedAt`
- [ ] Update schema omits timestamps (inherited from Create)
- [ ] ALL entity tables use timestamps utility (consistency)

### Common Mistakes ❌

```typescript
// ❌ Manually defining timestamp fields
export const teamsTable = sqliteTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(), // Manual
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(), // Manual
  deletedAt: integer("deleted_at", { mode: "timestamp" }), // Manual
});

// ❌ Not omitting timestamps in Create schema
export const CreateTeamSchema = createInsertSchema(teamsTable, {
  name: z.string().min(1),
});
// Missing .omit({ id: true, createdAt: true, updatedAt: true, deletedAt: true })

// ❌ Using different timestamp field names
export const teamsTable = sqliteTable("teams", {
  created: integer("created", { mode: "timestamp" }), // Should be createdAt
  modified: integer("modified", { mode: "timestamp" }), // Should be updatedAt
});
```

### Correct Implementation ✓

```typescript
import { timestamps } from "@/modules/db/utils";

export const teamsTable = sqliteTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: text("owner_id").notNull(),
  ...timestamps(), // Adds createdAt, updatedAt, deletedAt
});

// In Create schema, omit timestamps
export const CreateTeamSchema = createInsertSchema(teamsTable, {
  name: z.string().min(1),
}).omit({
  id: true,
  createdAt: true, // From timestamps
  updatedAt: true, // From timestamps
  deletedAt: true, // From timestamps
});
```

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

### Validation Checklist

- [ ] Query functions use `validateQuery()` (NOT manual validation)
- [ ] Query schema exported from module (e.g., `GetTeamQuerySchema`)
- [ ] Query type exported from module (e.g., `GetTeamQueryParams`)
- [ ] validateQuery called BEFORE using params in service layer
- [ ] Destructuring typed result from validateQuery (e.g., `const { id } = validateQuery(...)`)

### Common Mistakes ❌

```typescript
// ❌ Manual validation with try-catch
export async function getTeam(params: GetTeamQueryParams) {
  try {
    const parsed = GetTeamQuerySchema.parse(params);
    // ... manual error handling
  } catch (error) {
    throw new Error("Invalid params");
  }
}

// ❌ No validation at all
export async function getTeam(params: { id: string }) {
  // Directly using unvalidated params
  return teamService.getById({ id: params.id });
}

// ❌ Not using returned typed data
export async function getTeam(params: GetTeamQueryParams) {
  validateQuery(GetTeamQuerySchema, params); // Not capturing result
  return teamService.getById({ id: params.id }); // Using unvalidated params
}

// ❌ Not exporting schema/type
// Missing exports in queries.ts:
// export const GetTeamQuerySchema = ...
// export type GetTeamQueryParams = ...
```

### Correct Implementation ✓

```typescript
import { validateQuery } from "@/modules/core/queries/validate";
import { z } from "zod";

// Define query schema
export const GetTeamQuerySchema = TeamSchema.pick({ id: true });
export type GetTeamQueryParams = z.infer<typeof GetTeamQuerySchema>;

export async function getTeam(params: GetTeamQueryParams) {
  // Validates and returns typed data
  const { id } = validateQuery(GetTeamQuerySchema, params);

  // id is now validated and typed as string
  const team = await teamService.getById({ id });
  return team;
}

// With pagination
export const ListTeamsQuerySchema = PaginationSchema.extend({
  userId: TeamSchema.shape.ownerId,
});

export async function listTeams(params: ListTeamsQueryParams) {
  const { limit, offset, userId } = validateQuery(ListTeamsQuerySchema, params);
  // All params validated and typed
  return teamService.getAllForUser({ userId, limit, offset });
}
```

### Why This Utility

- Type-safe validation at query boundaries
- Descriptive errors show which fields failed validation
- Single line validates and types params

**Related**: 02-server-layer.md §2.5 (Query functions), 03-schemas.md §3.2 (Schema composition)

---

**VALIDATION REQUIRED**: Use these utilities as documented. Don't reinvent enum handling, timestamps, or validation.
