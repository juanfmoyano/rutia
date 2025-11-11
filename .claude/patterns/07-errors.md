---
last_updated: 2025-11-11
version: 1.0
lines: ~60
scope: Error handling strategy, throw-based approach
---

# Error Handling Patterns

Patterns for error handling strategy in services and application layers.

---

## 7.1 Throw-Based Strategy

**Rule**: Services MUST throw errors for expected single results. NEVER return null/undefined.

### Rules

- Service methods for single results return `Promise<Entity>` (NOT `Promise<Entity | null>`)
- Methods throw descriptive errors including entity type and identifying info
- Error messages format: `"{Entity} with {field} {value} not found"`
- List methods return empty arrays `Promise<Entity[]>` (NOT null)
- Errors thrown for validation failures, not found, unauthorized

### Why Throw Instead of Null?

- **Forces error handling**: Callers must handle errors explicitly
- **Prevents null pointer exceptions**: No accidental null access
- **Clear failure modes**: Errors describe what went wrong
- **Type safety**: Return types don't need `| null` checks

### Common Mistakes

- Return null for not found instead of throwing
- Use generic error messages without context
- Return null for empty lists
- Inconsistent error message formats

### Error Message Patterns

| Scenario     | Pattern                                          | Example                                          |
| ------------ | ------------------------------------------------ | ------------------------------------------------ |
| Not found    | `"{Entity} with {field} {value} not found"`      | `"User with id abc123 not found"`                |
| Validation   | `"{Field} {constraint}"`                         | `"Name cannot be empty"`                         |
| Unauthorized | `"Unauthorized to {action} {entity}"`            | `"Unauthorized to update user"`                  |
| Conflict     | `"{Entity} with {field} {value} already exists"` | `"User with email john@test.com already exists"` |

### Why This Pattern

Forces explicit error handling, prevents null-related bugs, provides clear error context.

---

## Future Patterns

### Better error handling (Planned)

There will be some different type of errors:
- User facing errors: from frontend and backend I can throw errors with a descriptive message of what happened to the user. These errors will be shown using a toast on the frontend to notify the user. I shouldn't be notified with monitor/logging tools.
- Expected errors from business rules/app logic: they can be user facing errors or not, maybe just are being used for flow control, if the use case is relevant, notify the user with a message. I shouldn't be notified with monitor/logging tools.
- Non expected errors: these are the more critical ones, the errors that are placed to prevent an user from performing an unexpected action, should't expose the specific reasons to the user but should show a default message. I should be notified with monitor/logging tool immediately
- Server/runtime errors: shouldn't expose the specific reasons to the user but should show a default message. I should be notified with monitor/logging tool immedately.


---