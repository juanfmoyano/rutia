---
last_updated: 2025-11-07
version: 1.0
lines: 137
scope: Service layer, BaseService, method signatures
---

# Service Patterns

Patterns for service layer organization, BaseService, method signatures, and exports.

---

## 4.1 BaseService Pattern

**Rule**: Database-backed services MUST extend BaseService. Integration services MUST NOT.

### Validation Checklist

- [ ] Database entity services extend `BaseService`
- [ ] Integration/API services do NOT extend `BaseService` (simple classes)
- [ ] Service uses `this.db` for database access
- [ ] Service uses `this.getDb(tx)` for transaction-aware access
- [ ] Service exported as simple instance: `export const teamService = new TeamService()`

### When to Use BaseService

- ✓ Service interacts with database (Drizzle queries)
- ✓ Service needs transaction support
- ✓ Entity-based services (teams, users, invitations)

### When NOT to Use BaseService

- ❌ Integration services (WorkOS, SendGrid, Stripe)
- ❌ External API clients
- ❌ Utility services (no database)

### Correct Implementation ✓

```typescript
// ✓ Database-backed entity service
import { BaseService } from "@/modules/core/services/base-service";

class TeamService extends BaseService {
  async getById(params: Pick<Team, "id">): Promise<Team> {
    const db = this.getDb(); // From BaseService
    const team = await db.query.teamsTable.findFirst({
      where: eq(teamsTable.id, params.id),
    });
    if (!team) throw new Error(`Team with id ${params.id} not found`);
    return team;
  }
}

export const teamService = new TeamService();

// ✓ Integration service (NO BaseService)
class WorkOSService {
  private client = new WorkOS(process.env.WORKOS_API_KEY);

  async getUser(id: string) {
    return this.client.users.getUser(id);
  }
}

export const workosService = new WorkOSService();
```

### Why This Pattern

- **BaseService provides**: Database access, transaction support via `getDb(tx)`
- **Simple instances**: No singletons needed for entity services
- **Clear separation**: Database services vs integration services

**Related**: 02-server-layer.md §2.1 (Transactions), 05-modules.md §5.2 (Module structure)

---

## 4.2 Service Method Signatures

**Rule**: Service methods MUST use parameter objects. NEVER individual arguments.

### Validation Checklist

- [ ] Method accepts single params object (NOT multiple arguments)
- [ ] Params type uses `Pick<Entity, "field">` or specific type
- [ ] Method throws descriptive errors for expected single results (NOT null/undefined)
- [ ] Method returns empty arrays for list results (NOT null)
- [ ] Transaction-aware methods use `WithTx<ParamsType>` utility

### Common Mistakes ❌

```typescript
// ❌ Individual arguments (hard to extend)
async getById(id: string): Promise<Team> {}

// ❌ Returning null for not found
async getById(params: Pick<Team, "id">): Promise<Team | null> {
  const team = await db.query.teamsTable.findFirst(...);
  return team ?? null; // ❌ Should throw
}

// ❌ Generic error message
if (!team) throw new Error("Not found"); // ❌ Not descriptive
```

### Correct Implementation ✓

```typescript
import type { Team, CreateTeam, UpdateTeam } from "./schema";
import type { WithTx } from "@/modules/core/transactions";

class TeamService extends BaseService {
  // ✓ Parameter object, throws on not found
  async getById(params: Pick<Team, "id">): Promise<Team> {
    const db = this.getDb();
    const team = await db.query.teamsTable.findFirst({
      where: eq(teamsTable.id, params.id),
    });
    if (!team) throw new Error(`Team with id ${params.id} not found`);
    return team;
  }

  // ✓ Transaction support with WithTx
  async create({ tx, ...data }: WithTx<CreateTeam>): Promise<Team> {
    const db = this.getDb(tx);
    const [team] = await db.insert(teamsTable).values(data).returning();
    return team;
  }

  // ✓ List returns empty array (NOT null)
  async getAllForUser(params: Pick<Team, "ownerId"> & { limit?: number }): Promise<Team[]> {
    const db = this.getDb();
    return db.query.teamsTable.findMany({
      where: eq(teamsTable.ownerId, params.ownerId),
      limit: params.limit ?? 50,
    });
  }
}
```

### Why This Pattern

- **Extensibility**: Easy to add params without breaking signature
- **Type safety**: Composed types from entity schemas
- **Clear errors**: Descriptive messages include entity type and identifying info
- **Null safety**: Throw instead of return null (forces error handling)

**Related**: 03-schemas.md §3.1 (Type inference), 02-server-layer.md §2.1 (WithTx), 07-errors.md §7.1 (Throw-based)

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
