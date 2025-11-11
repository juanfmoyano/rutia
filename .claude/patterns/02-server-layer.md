---
last_updated: 2025-11-07
version: 1.0
lines: 319
scope: Server actions, queries, transactions, caching
---

# Server Layer Patterns

Patterns for server actions, queries, transactions, caching, and use-case extraction.

---

## 2.1 Transaction Context Pattern

**Rule**: Service methods that modify data MUST accept optional `tx` parameter for transaction support.

### Validation Checklist

- [ ] Service method params type uses `WithTx<TParams>` utility
- [ ] Method destructures `{ tx, ...data }` from params
- [ ] Method uses `this.getDb(tx)` to get correct DB instance
- [ ] Works both with and without transaction (no method duplication)

### Correct Implementation ✓

```typescript
// Utility type (in core/transactions)
type WithTx<TParams> = TParams & { tx?: Transaction };

// Service method
class TeamService extends BaseService {
  async create({ tx, ...data }: WithTx<CreateTeamParams>): Promise<Team> {
    const db = this.getDb(tx); // Use tx if provided, else this.db
    return db.insert(teamsTable).values(data).returning();
  }
}

// Usage with transaction
return transactionManager.execute(async (tx) => {
  const team = await teamService.create({ ...data, tx });
  await teamMemberService.create({ teamId: team.id, tx });
  return team;
});

// Usage without transaction
const team = await teamService.create(data); // Works too
```

### Why This Pattern

Type-safe transactions without duplicating service methods. Single method works in both contexts.

**Related**: 04-services.md §4.2 (Method signatures)

---

## 2.2 Cache Tag Management

**Rule**: ALL cache tags MUST come from centralized factory in `core/cache/cache-tags.ts`.

### Validation Checklist

- [ ] Tag defined in `CacheTags` object (NOT hardcoded strings)
- [ ] Tag function accepts relevant IDs for parameterization
- [ ] Actions use `revalidateTag(CacheTags.xxx())`
- [ ] Queries use `tags: [CacheTags.xxx()]` in unstable_cache
- [ ] No raw tag strings anywhere (all via CacheTags)

### Common Mistakes ❌

```typescript
// ❌ Hardcoded tag strings
revalidateTag("team:123"); // Typo-prone
revalidateTag(`team:${teamId}`); // Inconsistent format

// ❌ Tags defined locally
const teamTag = `team:${id}`;
```

### Correct Implementation ✓

```typescript
// core/cache/cache-tags.ts - Centralized factory
export const CacheTags = {
  team: (id: string) => `team:${id}` as const,
  teamList: (userId?: string) => (userId ? `teams:user:${userId}` : ("teams:list" as const)),
};

// In action - revalidation
import { CacheTags } from "@/modules/core/cache/cache-tags";
revalidateTag(CacheTags.team(teamId));
revalidateTag(CacheTags.teamList(user.id));

// In query - cache tagging
const teams = await unstable_cache(
  async () => teamService.getAllForUser(userId),
  ["teams", userId],
  { tags: [CacheTags.teamList(userId)], revalidate: 60 },
)();
```

### Why This Pattern

- Prevents typos (single definition)
- Type-safe tag generation
- Easy to find all tag usage (search "CacheTags")

---

## 2.3 Use-Case Extraction Rule

**Rule**: Extract to use-case ONLY when >50 lines OR reusable from multiple entry points.

### When to Keep Inline

- ✓ Simple CRUD (<50 lines)
- ✓ Single validation + service call
- ✓ Not reused elsewhere
- ✓ Straightforward flow

### When to Extract to Use-Case

- ✓ Complex logic >50 lines
- ✓ Multiple service calls needing coordination
- ✓ Reusable from actions, API routes, cron jobs, etc.
- ✓ Needs isolated unit testing
- ✓ Business logic that changes frequently

### Pattern Comparison

```typescript
// ✓ Simple - keep inline
export const createTeam = actionClient
  .inputSchema(CreateTeamSchema)
  .action(async ({ parsedInput }) => {
    const user = await authService.requireAuth();
    const team = await teamService.create(parsedInput);
    revalidateTag(CacheTags.teamList(user.id));
    return team;
  });

// ✓ Complex - extract to use-case
export const createTeamWithMembers = actionClient.action(async ({ parsedInput }) => {
  return createTeamWithMembersUseCase.execute(parsedInput);
});
```

### Why This Pattern

Avoid premature abstraction. Extract only when complexity or reusability justifies it.

---

## 2.4 Server Actions Pattern

**Rule**: Server actions in `modules/{entity}/actions.ts` MUST start with "use server" and follow standard structure.

### Validation Checklist

- [ ] File starts with `"use server";` directive
- [ ] Uses `actionClient` from core
- [ ] Uses `.inputSchema(Schema)` for validation
- [ ] Calls `authService.requireAuth()` for authentication
- [ ] Checks authorization if resource-specific (e.g., ownership)
- [ ] Calls service layer (NOT direct DB access)
- [ ] Revalidates affected cache tags via `revalidateTag()`
- [ ] Uses `transactionManager` for multi-entity operations
- [ ] Schemas imported from `action-schemas.ts` (NOT `schema.ts`)

### Common Mistakes ❌

```typescript
// ❌ Missing "use server"
import { actionClient } from "@/modules/core/actions/client";

// ❌ No auth check
export const createTeam = actionClient.action(async ({ parsedInput }) => {
  return teamService.create(parsedInput); // Anyone can call
});

// ❌ No cache invalidation
export const updateTeam = actionClient.action(async ({ parsedInput }) => {
  const updated = await teamService.update(parsedInput);
  return updated; // Cache never invalidated
});
```

### Correct Implementation ✓

```typescript
"use server";

import { actionClient } from "@/modules/core/actions/client";
import { CreateTeamSchema, UpdateTeamSchema } from "./action-schemas";
import { teamService } from "./service";
import { authService } from "@/modules/auth/service";
import { revalidateTag } from "next/cache";
import { CacheTags } from "@/modules/core/cache/cache-tags";

export const createTeam = actionClient
  .inputSchema(CreateTeamSchema)
  .action(async ({ parsedInput }) => {
    const user = await authService.requireAuth(); // Auth
    const team = await teamService.create(parsedInput);
    revalidateTag(CacheTags.teamList(user.id)); // Cache
    return team;
  });

export const updateTeam = actionClient
  .inputSchema(UpdateTeamSchema)
  .action(async ({ parsedInput }) => {
    const user = await authService.requireAuth(); // Auth
    const team = await teamService.getById({ id: parsedInput.id });
    if (team.ownerId !== user.id) throw new Error("Unauthorized"); // Authorization

    const updated = await teamService.update(parsedInput);
    revalidateTag(CacheTags.team(updated.id)); // Cache
    return updated;
  });
```

### Why This Pattern

Type-safe mutations with built-in validation, authentication, authorization, and cache invalidation.

**Related**: 09-frontend.md §9.7 (Schema separation for client imports)

---

## 2.5 Query Functions Pattern

**Rule**: Query functions in `modules/{entity}/queries.ts` MUST export schemas, validate params, check auth, and use caching.

### Validation Checklist

- [ ] Query schema exported with name pattern `Get{Entity}QuerySchema`
- [ ] Query type exported with pattern `Get{Entity}QueryParams`
- [ ] Function uses `validateQuery(Schema, params)` for validation
- [ ] Function calls `authService.requireAuth()` for auth
- [ ] Function checks authorization if resource-specific
- [ ] Cacheable queries use `unstable_cache` with tags
- [ ] Cache keys include entity-specific IDs
- [ ] Cache tags use centralized `CacheTags`

### Common Mistakes ❌

```typescript
// ❌ No schema/validation
export async function getTeam(id: string) {
  return teamService.getById({ id }); // No validation, no auth
}

// ❌ Missing cache for list queries
export async function listTeams(userId: string) {
  return teamService.getAllForUser({ userId }); // Should be cached
}
```

### Correct Implementation ✓

```typescript
import { unstable_cache } from "next/cache";
import { validateQuery } from "@/modules/core/queries/validate";
import { TeamSchema } from "./schema";
import { CacheTags } from "@/modules/core/cache/cache-tags";
import { teamService } from "./service";
import { authService } from "@/modules/auth/service";
import { z } from "zod";

// Export schema + type
export const GetTeamQuerySchema = TeamSchema.pick({ id: true });
export type GetTeamQueryParams = z.infer<typeof GetTeamQuerySchema>;

export async function getTeam(params: GetTeamQueryParams) {
  const { id } = validateQuery(GetTeamQuerySchema, params); // Validate
  const user = await authService.requireAuth(); // Auth
  const team = await teamService.getById({ id });
  if (team.ownerId !== user.id) throw new Error("Unauthorized"); // Authorization
  return team;
}

export async function listTeams(params: ListTeamsQueryParams) {
  const { limit, offset } = validateQuery(ListTeamsQuerySchema, params);
  const user = await authService.requireAuth();

  return unstable_cache(
    async () => teamService.getAllForUser({ userId: user.id, limit, offset }),
    ["teams", user.id, String(limit), String(offset)], // Cache key
    { tags: [CacheTags.teamList(user.id)], revalidate: 60 }, // Cache config
  )();
}
```

### Why This Pattern

Type-safe queries with automatic caching, validation, and proper authorization.

**Related**: 08-utilities.md §8.3 (validateQuery), 02-server-layer.md §2.2 (Cache tags)

---

## 2.6 Authentication Defense in Depth

**Rule**: Use `requireAuth()` at BOTH page level (UX) AND query/action level (security).

### Validation Checklist

- [ ] Protected pages call `await authService.requireAuth()` (prevents content flash)
- [ ] ALL query functions call `await authService.requireAuth()` (security boundary)
- [ ] ALL action functions call `await authService.requireAuth()` (security boundary)
- [ ] Auth is NOT only in middleware (insufficient for App Router)

### Why Both Layers?

- **Page auth**: UX benefit (early redirect, no flash of protected content)
- **Query/Action auth**: Security requirement (protects data even if called from API route or other context)
- **NOT redundant**: Different purposes, different threat models

### Correct Implementation ✓

```typescript
// Page - Early redirect for UX
export default async function ProtectedPage() {
  await authService.requireAuth(); // Prevents flash
  return <Content />;
}

// Query - Security boundary + user context
export async function getUserData(params) {
  const user = await authService.requireAuth(); // Independent security
  return db.query().where(eq(table.userId, user.id));
}

// Action - Security boundary for mutations
export const updateData = actionClient.action(async ({ parsedInput }) => {
  const user = await authService.requireAuth(); // Required
  return service.update({ ...parsedInput, userId: user.id });
});
```

### Why This Pattern

Defense in depth. Queries/actions are secure when called from ANY context (pages, API routes, server components, future features).

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
