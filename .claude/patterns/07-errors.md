---
last_updated: 2025-11-07
version: 1.0
lines: 155
scope: Error handling strategy, throw-based approach
---

# Error Handling Patterns

Patterns for error handling strategy in services and application layers.

---

## 7.1 Throw-Based Strategy

**Rule**: Services MUST throw errors for expected single results. NEVER return null/undefined.

### Validation Checklist

- [ ] Service methods for single results return `Promise<Entity>` (NOT `Promise<Entity | null>`)
- [ ] Methods throw descriptive errors including entity type and identifying info
- [ ] Error messages format: `"{Entity} with {field} {value} not found"`
- [ ] List methods return empty arrays `Promise<Entity[]>` (NOT null)
- [ ] Errors thrown for validation failures, not found, unauthorized

### Why Throw Instead of Null?

- **Forces error handling**: Callers must handle errors explicitly
- **Prevents null pointer exceptions**: No accidental null access
- **Clear failure modes**: Errors describe what went wrong
- **Type safety**: Return types don't need `| null` checks

### Common Mistakes ❌

```typescript
// ❌ Returning null for not found
async getById(params: Pick<Team, "id">): Promise<Team | null> {
  const team = await db.query.teamsTable.findFirst({ ... });
  return team ?? null; // Caller might forget null check
}

// ❌ Generic error message
if (!team) throw new Error("Not found"); // What entity? What ID?

// ❌ Returning null for lists
async getAll(): Promise<Team[] | null> {
  const teams = await db.query.teamsTable.findMany();
  return teams.length > 0 ? teams : null; // Should return []
}
```

### Correct Implementation ✓

```typescript
import type { Team, CreateTeam } from "./schema";

class TeamService extends BaseService {
  // ✓ Single result: throws descriptive error
  async getById(params: Pick<Team, "id">): Promise<Team> {
    const db = this.getDb();
    const team = await db.query.teamsTable.findFirst({
      where: eq(teamsTable.id, params.id),
    });

    // Descriptive error with entity type and ID
    if (!team) {
      throw new Error(`Team with id ${params.id} not found`);
    }

    return team;
  }

  // ✓ List result: returns empty array (NOT null)
  async getAllForUser(params: Pick<Team, "ownerId">): Promise<Team[]> {
    const db = this.getDb();
    return db.query.teamsTable.findMany({
      where: eq(teamsTable.ownerId, params.ownerId),
    });
    // Returns [] if none found (NOT null)
  }

  // ✓ Validation error: descriptive message
  async create({ tx, ...data }: WithTx<CreateTeam>): Promise<Team> {
    if (!data.name?.trim()) {
      throw new Error("Team name cannot be empty");
    }

    const db = this.getDb(tx);
    const [team] = await db.insert(teamsTable).values(data).returning();
    return team;
  }
}
```

### Error Message Patterns

| Scenario     | Pattern                                          | Example                                             |
| ------------ | ------------------------------------------------ | --------------------------------------------------- |
| Not found    | `"{Entity} with {field} {value} not found"`      | `"Team with id abc123 not found"`                   |
| Validation   | `"{Field} {constraint}"`                         | `"Team name cannot be empty"`                       |
| Unauthorized | `"Unauthorized to {action} {entity}"`            | `"Unauthorized to update team"`                     |
| Conflict     | `"{Entity} with {field} {value} already exists"` | `"User with email john@example.com already exists"` |

### Handling Errors in Actions/Queries

```typescript
// Action layer handles service errors
export const getTeam = actionClient.inputSchema(GetTeamSchema).action(async ({ parsedInput }) => {
  try {
    const team = await teamService.getById(parsedInput);
    return team;
  } catch (error) {
    // Error is already descriptive from service
    throw error; // Let actionClient handle it
  }
});

// Query layer: let errors bubble up
export async function getTeam(params: GetTeamQueryParams) {
  const { id } = validateQuery(GetTeamQuerySchema, params);
  const user = await authService.requireAuth();

  // Service throws if not found - we let it bubble
  const team = await teamService.getById({ id });

  if (team.ownerId !== user.id) {
    throw new Error("Unauthorized to view team");
  }

  return team;
}
```

---

## Future Patterns

### Custom Error Classes (Planned)

```typescript
// Future enhancement: typed error classes
class NotFoundError extends Error {
  constructor(entity: string, field: string, value: string) {
    super(`${entity} with ${field} ${value} not found`);
    this.name = "NotFoundError";
  }
}

class UnauthorizedError extends Error {
  constructor(action: string, entity: string) {
    super(`Unauthorized to ${action} ${entity}`);
    this.name = "UnauthorizedError";
  }
}

// Usage
if (!team) throw new NotFoundError("Team", "id", params.id);
if (team.ownerId !== user.id) throw new UnauthorizedError("update", "team");
```

When custom error classes are implemented, update services to use them instead of generic `Error`.

---

**VALIDATION REQUIRED**: Check pattern above ✓ before returning code. Services must throw descriptive errors, never return null for expected single results.
