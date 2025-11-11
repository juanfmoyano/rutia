---
last_updated: 2025-11-11
version: 1.0
lines: ~70
scope: Service layer, BaseService, method signatures
---

# Service Patterns

Patterns for service layer organization, BaseService, method signatures, and exports.

---

## 4.1 BaseService Pattern

**Rule**: Database-backed services MUST extend BaseService. Integration services MUST NOT.

### Rules

- Database entity services extend `BaseService`
- Integration/API services do NOT extend `BaseService` (simple classes)
- Service uses `this.db` for database access
- Service uses `this.getDb(tx)` for transaction-aware access
- Services that could have provider changes can have a `types.ts` file where it defines the interface and `service.ts` file exports the instantiated service: `export const emailService: IEmailService = new SpecificEmailProviderService()``
- Service exported as simple instance: `export const entityService = new EntityService()`
- Services NEVER have business rules, they only act as repositories that interact with the database

### When to Use BaseService

- Service interacts with database (Drizzle queries)
- Service needs transaction support
- Entity-based services

### When NOT to Use BaseService

- Integration services (external APIs)
- External API clients
- Utility services (no database)

### Why This Pattern

- **BaseService provides**: Database access, transaction support via `getDb(tx)`
- **Simple instances**: No singletons needed for entity services
- **Clear separation**: Database services vs integration services

**Related**: 02-server-layer.md §2.1 (Transactions), 05-modules.md §5.2 (Module structure)

---

## 4.2 Service Method Signatures

**Rule**: Service methods MUST use parameter objects. NEVER individual arguments.

### Rules

- Method accepts single params object (NOT multiple arguments)
- Params type uses `Pick<Entity, "field">` or specific type
- Method throws descriptive errors for expected single results (NOT null/undefined)
- Method returns empty arrays for list results (NOT null)
- Transaction-aware methods use `WithTx<ParamsType>` utility

### Common Mistakes

- Use individual arguments instead of params object
- Return null for not found instead of throwing
- Use generic error messages without context
- Return null for empty lists instead of empty array

### Why This Pattern

- **Extensibility**: Easy to add params without breaking signature
- **Type safety**: Composed types from entity schemas
- **Clear errors**: Descriptive messages include entity type and identifying info
- **Null safety**: Throw instead of return null (forces error handling)

**Related**: 03-schemas.md §3.1 (Type inference), 02-server-layer.md §2.1 (WithTx), 07-errors.md §7.1 (Throw-based)

---