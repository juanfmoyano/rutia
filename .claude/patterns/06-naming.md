---
last_updated: 2025-11-07
version: 1.0
lines: 168
scope: Naming conventions for schemas, types, services, enums
---

# Naming Conventions

Naming patterns for schemas, types, services, enums, and database fields.

---

## 6.1 Schemas & Types Naming

**Rule**: Follow strict naming patterns for all schemas, types, tables, and queries.

### Validation Checklist

- [ ] Drizzle tables use `{entity}Table` pattern (camelCase + "Table")
- [ ] Zod schemas use `{Entity}Schema` pattern (PascalCase + "Schema")
- [ ] Types use `{Entity}` pattern (PascalCase, no "Schema" suffix)
- [ ] Create schemas use `Create{Entity}Schema` pattern
- [ ] Update schemas use `Update{Entity}Schema` pattern
- [ ] Query schemas use `{Action}{Entity}QuerySchema` pattern
- [ ] Types inferred from schemas (NOT manual definitions)

### Common Mistakes ❌

```typescript
// ❌ Wrong table naming
export const teams = sqliteTable("teams", { ... }); // Missing "Table" suffix
export const TeamsTable = sqliteTable("teams", { ... }); // Should be camelCase

// ❌ Wrong schema naming
export const team = createSelectSchema(teamsTable); // Should be PascalCase + Schema
export const TeamModel = createSelectSchema(teamsTable); // Wrong suffix

// ❌ Wrong type naming
export type TeamSchema = z.infer<typeof TeamSchema>; // Conflicts with schema name
export type ITeam = z.infer<typeof TeamSchema>; // No "I" prefix
export type team = z.infer<typeof TeamSchema>; // Should be PascalCase
```

### Correct Implementation ✓

**Drizzle Tables**:

```typescript
export const teamsTable = sqliteTable("teams", { ... });
export const teamMembersTable = sqliteTable("team_members", { ... });
export const teamInvitationsTable = sqliteTable("team_invitations", { ... });
```

**Zod Schemas**:

```typescript
export const TeamSchema = createSelectSchema(teamsTable);
export const CreateTeamSchema = createInsertSchema(teamsTable, { ... });
export const UpdateTeamSchema = CreateTeamSchema.extend({ ... });
```

**Types**:

```typescript
export type Team = z.infer<typeof TeamSchema>;
export type CreateTeam = z.infer<typeof CreateTeamSchema>;
export type UpdateTeam = z.infer<typeof UpdateTeamSchema>;
```

**Query Schemas**:

```typescript
export const GetTeamQuerySchema = TeamSchema.pick({ id: true });
export const ListTeamsQuerySchema = PaginationSchema.extend({ ... });
```

### Why This Pattern

- **Instant recognition**: Suffix indicates purpose (Table/Schema/Type)
- **IDE autocomplete**: Groups related items together
- **Search effectiveness**: Easy to grep for all schemas/tables/types
- **Prevents conflicts**: Type names don't collide with schema names

**Related**: 01-database.md §1.2 (Three-schema pattern), 03-schemas.md §3.1 (Type inference)

---

## 6.2 Service Naming

**Rule**: Service classes use PascalCase + "Service", exports use camelCase + "Service".

### Validation Checklist

- [ ] Service class names use `{Entity}Service` pattern (PascalCase + "Service")
- [ ] Service exports use `{entity}Service` pattern (camelCase + "Service")
- [ ] Integration services also follow same pattern (e.g., `WorkOSService`, `workosService`)
- [ ] Service exports are simple instances (NOT singletons with getInstance)

### Common Mistakes ❌

```typescript
// ❌ Wrong class naming
class Teams extends BaseService { ... } // Missing "Service" suffix
class teamService extends BaseService { ... } // Should be PascalCase

// ❌ Wrong export naming
export const TeamService = new TeamService(); // Should be camelCase
export const team = new TeamService(); // Missing "Service" suffix

// ❌ Singleton pattern (not needed)
class TeamService {
  private static instance: TeamService;
  static getInstance() { ... }
}
```

### Correct Implementation ✓

```typescript
// ✓ Database-backed service
class TeamService extends BaseService { ... }
export const teamService = new TeamService();

// ✓ Integration service
class WorkOSService { ... }
export const workosService = new WorkOSService();
```

### Why This Pattern

- **Consistent naming**: Same pattern for all services (entity or integration)
- **Clear purpose**: "Service" suffix indicates business logic layer
- **Simple exports**: Direct instantiation (no singleton complexity)

**Related**: 04-services.md §4.1 (BaseService pattern), 05-modules.md §5.2 (Module structure)

---

## 6.3 Enum Naming

**Rule**: Enum names use PascalCase + Type/Status suffix, values use UPPER_CASE.

### Validation Checklist

- [ ] Enum names use `{Concept}Type` or `{Concept}Status` pattern (PascalCase + suffix)
- [ ] Enum values use `UPPER_CASE` (screaming snake case)
- [ ] Enum created with `createEnum()` utility (NOT manual object)
- [ ] Both `enumObj` and `sqliteEnum` exported
- [ ] Type exported for TypeScript usage

### Common Mistakes ❌

```typescript
// ❌ Wrong enum naming
const TeamMember = createEnum([...]); // Missing "Type" suffix
const teamMemberType = createEnum([...]); // Should be PascalCase
const TeamMemberEnum = createEnum([...]); // Use "Type" or "Status"

// ❌ Wrong value casing
const { enumObj: TeamMemberType } = createEnum([
  "Owner",  // ❌ Should be UPPER_CASE
  "admin",  // ❌ Should be UPPER_CASE
]);

// ❌ Manual enum (not using createEnum)
const TeamMemberType = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
} as const;
```

### Correct Implementation ✓

```typescript
// ✓ Status enum
const { enumObj: InvitationStatus, sqliteEnum: invitationStatusEnum } = createEnum([
  "PENDING",
  "ACCEPTED",
  "DECLINED",
] as const);

export { InvitationStatus, invitationStatusEnum };
export type InvitationStatus = (typeof InvitationStatus)[keyof typeof InvitationStatus];

// ✓ Type enum
const { enumObj: TeamMemberType, sqliteEnum: teamMemberTypeEnum } = createEnum([
  "OWNER",
  "ADMIN",
  "MEMBER",
  "GUEST",
] as const);

export { TeamMemberType, teamMemberTypeEnum };
export type TeamMemberType = (typeof TeamMemberType)[keyof typeof TeamMemberType];
```

### Why This Pattern

- **Clear semantics**: "Type" vs "Status" indicates usage
- **Consistent casing**: UPPER_CASE values are standard for enums
- **Single source**: createEnum prevents duplication across Drizzle/Zod/TypeScript

**Related**: 01-database.md §1.3 (Enum pattern), 08-utilities.md §8.1 (createEnum utility)

---

## 6.4 Database Field Naming (Provider-Agnostic)

**Rule**: Database fields MUST use generic names, NEVER provider-specific names.

### Validation Checklist

- [ ] External IDs use `externalId` (NOT `workosId`, `auth0Id`, `clerkId`)
- [ ] Provider fields use generic names (`authProvider`, `paymentProvider`)
- [ ] Token fields use generic names (`accessToken`, `refreshToken`)
- [ ] No hardcoded provider names in schema field names
- [ ] Provider values stored as string data (NOT in field names)

### Common Mistakes ❌

```typescript
// ❌ Provider-specific field names
workosId: text("workos_id") // Locked to WorkOS
auth0UserId: text("auth0_user_id") // Locked to Auth0
stripeCustomerId: text("stripe_customer_id") // Locked to Stripe
workosAccessToken: text("workos_access_token") // Locked to WorkOS

// ❌ Boolean flags for providers
useWorkos: boolean() // What if we support multiple providers?
isStripeCustomer: boolean() // Should use provider field

// ❌ Provider-specific table names
export const workosUsersTable = sqliteTable("workos_users", { ... });
```

### Correct Implementation ✓

**External IDs**:

```typescript
// ✓ Provider-agnostic
externalId: text("external_id").notNull().unique();
authProvider: text("auth_provider").notNull(); // 'workos', 'auth0', 'clerk'
```

**Provider Fields**:

```typescript
// ✓ Generic naming
authProvider: text("auth_provider").notNull(); // Stores 'workos', 'auth0', etc.
paymentProvider: text("payment_provider"); // Stores 'stripe', 'paddle', etc.
```

**Token Fields**:

```typescript
// ✓ Generic tokens
accessToken: text("access_token");
refreshToken: text("refresh_token");
apiKey: text("api_key");
```

**Example Usage**:

```typescript
export const usersTable = sqliteTable("users", {
  id: text("id").primaryKey(),
  externalId: text("external_id").notNull().unique(),
  authProvider: text("auth_provider").notNull(), // 'workos'
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
});

// Query by provider
const workosUsers = await db.query.usersTable.findMany({
  where: eq(usersTable.authProvider, "workos"),
});
```

### Why This Pattern

- **Provider flexibility**: Switch auth/payment providers without schema changes
- **No vendor lock-in**: Database schema independent of third-party services
- **Future-proof**: Add new providers without migrations

**Related**: 01-database.md §1.1 (Provider agnosticism principle)

---

## 6.5 Files & Directories Naming

**Rule**: Module directories use kebab-case singular, components use PascalCase, utilities use kebab-case.

### Validation Checklist

- [ ] Module directories use kebab-case (e.g., `team-member/`)
- [ ] Module directories use singular for entities (e.g., `team/` NOT `teams/`)
- [ ] Component files use PascalCase (e.g., `TeamList.tsx`)
- [ ] Hook files use kebab-case with `use-` prefix (e.g., `use-team-data.ts`)
- [ ] Utility files use kebab-case (e.g., `team-utils.ts`)

### Common Mistakes ❌

```
// ❌ Wrong module directory naming
modules/Teams/         // Should be singular + kebab-case
modules/team_member/   // Should use hyphens, not underscores
modules/TeamMember/    // Should be kebab-case, not PascalCase

// ❌ Wrong component file naming
team-list.tsx          // Should be PascalCase
TeamList.ts            // Should have .tsx extension for components
TEAM_LIST.tsx          // Should be PascalCase, not UPPER_CASE

// ❌ Wrong utility file naming
TeamUtils.ts           // Should be kebab-case
team_utils.ts          // Should use hyphens, not underscores
useTeamData.ts         // Should be kebab-case: use-team-data.ts
```

### Correct Implementation ✓

**Module Directories**:

```
modules/team/          ✓ (singular, kebab-case)
modules/team-member/   ✓ (kebab-case)
modules/auth/          ✓ (singular)
```

**Component Files**:

```
TeamList.tsx           ✓ (component)
TeamMemberCard.tsx     ✓ (component)
InvitationDialog.tsx   ✓ (component)
```

**Hook Files**:

```
use-team-data.ts       ✓ (hook, kebab-case with use- prefix)
use-auth.ts            ✓ (hook)
use-invitation.ts      ✓ (hook)
```

**Utility Files**:

```
team-utils.ts          ✓ (utility, kebab-case)
date-formatter.ts      ✓ (utility)
validation-helpers.ts  ✓ (utility)
```

### Why This Pattern

- **Kebab-case modules**: Lowercase avoids case-sensitivity issues across OSes
- **Singular entities**: Matches service and schema naming conventions
- **PascalCase components**: Standard React convention for component files
- **Kebab-case utilities**: Easy to read, consistent with module naming

**Related**: 05-modules.md §5.2 (Entity module structure), 05-modules.md §5.3 (Integration module structure)

---

**Quick Reference Table**

| Element           | Pattern           | Example          |
| ----------------- | ----------------- | ---------------- |
| Drizzle table     | `{entity}Table`   | `teamsTable`     |
| Zod schema        | `{Entity}Schema`  | `TeamSchema`     |
| Type              | `{Entity}`        | `Team`           |
| Service class     | `{Entity}Service` | `TeamService`    |
| Service export    | `{entity}Service` | `teamService`    |
| Enum name         | `{Concept}Type`   | `TeamMemberType` |
| Enum value        | `UPPER_CASE`      | `"OWNER"`        |
| External ID field | `externalId`      | NOT `workosId`   |
| Provider field    | `authProvider`    | NOT `workos`     |
| Module dir        | `kebab-case`      | `team-member/`   |
| Component file    | `PascalCase.tsx`  | `TeamList.tsx`   |

---

**VALIDATION REQUIRED**: Check naming patterns above before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
