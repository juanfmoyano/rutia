---
last_updated: 2025-11-11
version: 1.0
lines: ~140
scope: Server actions, queries, transactions, caching
---

# Server Layer Patterns

Patterns for server actions, queries, transactions, caching, and use-case extraction.

---

## 2.1 Transaction Context Pattern

**Rule**: Service methods that modify data MUST accept optional `tx` parameter for transaction support.

### Rules

- Service method params type uses `WithTx<TParams>` utility
- Method destructures `{ tx, ...data }` from params
- Method uses `this.getDb(tx)` to get correct DB instance
- Works both with and without transaction (no method duplication)

### Why This Pattern

Type-safe transactions without duplicating service methods. Single method works in both contexts.

**Related**: 04-services.md §4.2 (Method signatures)

---

## 2.2 Cache Tag Management

**Rule**: ALL cache tags MUST come from centralized factory in `core/cache/cache-tags.ts`.

### Rules

- Tag defined in `CacheTags` object (NOT hardcoded strings)
- Tag function accepts relevant IDs for parameterization
- Actions use `revalidateTag(CacheTags.xxx())`
- Queries use `tags: [CacheTags.xxx()]` in unstable_cache
- No raw tag strings anywhere (all via CacheTags)

### Common Mistakes

- Hardcode tag strings in actions or queries
- Define tags locally instead of centrally
- Use inconsistent tag formats across different locations

### Why This Pattern

- Prevents typos (single definition)
- Type-safe tag generation
- Easy to find all tag usage

---

## 2.3 Use-Case Extraction Rule

**Rule**: Extract to use-case ONLY when >50 lines OR reusable from multiple entry points.

### When to Keep Inline

- Simple CRUD (<50 lines)
- Single validation + service call
- Not reused elsewhere
- Straightforward flow

### When to Extract to Use-Case

- Complex logic >50 lines
- Multiple service calls needing coordination
- Reusable from actions, API routes, cron jobs, etc.
- Needs isolated unit testing
- Business logic that changes frequently

### Why This Pattern

Avoid premature abstraction. Extract only when complexity or reusability justifies it.

---

## 2.4 Server Actions Pattern

**Rule**: Server actions in `modules/{entity}/actions.ts` MUST start with "use server" and follow standard structure.

### Rules

- File starts with `"use server";` directive
- Uses `actionClient` from core
- Uses `.inputSchema(Schema)` for validation
- Calls `authService.requireAuth()` for authentication
- Checks authorization if resource-specific
- Calls service layer (NOT direct DB access)
- Revalidates affected cache tags via `revalidateTag()`
- Uses `transactionManager` for multi-entity operations
- Schemas imported from `action-schemas.ts` (NOT `schema.ts`)

### Common Mistakes

- Missing "use server" directive
- No auth check allowing unauthorized access
- No cache invalidation after mutations
- Import schemas from wrong file

### Why This Pattern

Type-safe mutations with built-in validation, authentication, authorization, and cache invalidation.

**Related**: 09-frontend.md §9.7 (Schema separation for client imports)

---

## 2.5 Query Functions Pattern

**Rule**: Query functions in `modules/{entity}/queries.ts` MUST export schemas, validate params, check auth, and use caching.

### Rules

- Query schema exported with name pattern `Get{Entity}QuerySchema`
- Query type exported with pattern `Get{Entity}QueryParams`
- Function uses `validateQuery(Schema, params)` for validation
- Function calls `authService.requireAuth()` for auth
- Function checks authorization if resource-specific
- Cacheable queries use `unstable_cache` with tags
- Cache keys include entity-specific IDs
- Cache tags use centralized `CacheTags`

### Common Mistakes

- No schema or validation
- No auth check
- Missing cache for list queries
- Not using centralized cache tags

### Why This Pattern

Type-safe queries with automatic caching, validation, and proper authorization.

**Related**: 08-utilities.md §8.3 (validateQuery), 02-server-layer.md §2.2 (Cache tags)

---

## 2.6 Authentication Defense in Depth

**Rule**: Use `requireAuth()` at BOTH page level (UX) AND query/action level (security).

### Rules

- Protected pages call an special query or guard `requireAuth()` (prevents content flash) that will internally call `await authService.requireAuth()`
- ALL query functions call `await authService.requireAuth()` or use `requireAuth()` (security boundary)
- ALL action functions call `await authService.requireAuth()` or use `requireAuth` (security boundary)
- If the complexity grows, consider to use a middleware to protect pages instead of calling authService

### Why Both Layers?

- **Page auth**: UX benefit (early redirect, no flash of protected content)
- **Query/Action auth**: Security requirement (protects data even if called from different context)
- **NOT redundant**: Different purposes, different threat models

### Why This Pattern

Defense in depth. Queries/actions are secure when called from ANY context.

---