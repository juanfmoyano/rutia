---
last_updated: 2025-11-11
version: 1.0
lines: ~180
scope: Next.js App Router, RSC, data fetching, forms, state
---

# Frontend Patterns

Patterns for Next.js App Router, React Server Components, data fetching, forms, and state management.

---

## 9.0 Frontend Architecture Decisions

**Purpose**: Document WHY we chose specific frontend approaches.

### Decision 1: Data Colocation with Suspense

- **What**: Each Server Component fetches its own data
- **Why**: Maximizes reusability, enables progressive rendering, reduces coupling
- **Implication**: Pages async, Suspense boundaries required, avoid prop drilling

### Decision 2: Authentication Defense in Depth

- **What**: Auth checks at both page level (UX) and query/action level (security)
- **Why**: Page auth prevents flash, query/action auth protects data independently
- **Implication**: `requireAuth()` in multiple places is intentional, not redundant

### Decision 3: React Hook Form + Zod + shadcn

- **What**: All forms use RHF with zodResolver and shadcn Form components
- **Why**: Type-safe, consistent validation UX, integrates with design system
- **Implication**: Separate `action-schemas.ts` files required

---

## 9.1 Data Colocation Pattern

**Rule**: Each Server Component fetches its own data. Avoid prop drilling.

### Rules

- Component is async Server Component (NO "use client")
- Component fetches own data (NOT passed as props from parent)
- Pass only IDs as props (NOT full data objects)
- Component wrapped in Suspense boundary in parent
- Skeleton component exported for loading state

### Common Mistakes

- Prop drilling - passing full data from parent
- No Suspense boundary (blocks entire page)
- Client component trying to be async

### Why This Pattern

- Maximizes component reusability (component owns its data needs)
- Enables progressive rendering (fast components render first)
- Next.js auto-deduplicates identical requests

**Related**: 09-frontend.md §9.2 (Async pages), 09-frontend.md §9.3 (Suspense)

---

## 9.2 Async Page Architecture

**Rule**: Page components MUST be async if they or their children fetch data.

### When to Use Async Page

- Page performs auth checks
- Page contains async Server Components (data colocation)
- Page fetches data directly

### When Sync is Acceptable

- Client components ("use client")
- Simple static pages (but async is future-proof)

### Why This Pattern

Enables Next.js streaming, Suspense boundaries, and efficient data fetching in child components.

**Related**: 09-frontend.md §9.1 (Data colocation), 02-server-layer.md §2.6 (Auth defense in depth)

---

## 9.3 Server Components with Suspense

**Rule**: Use Suspense boundaries to prevent slow components from blocking entire page.

### Rules

- Slow/data-fetching components wrapped in `<Suspense>`
- Each Suspense has meaningful fallback (Skeleton component)
- Skeleton matches component structure
- Skeleton exported from same file as component

### Why This Pattern

- Non-blocking UI: Fast components render immediately
- Progressive rendering: Slow data streams when ready
- Better perceived performance

---

## 9.4 App Router File Structure

**Rule**: Use Next.js App Router conventions for automatic loading/error handling.

### File Conventions

```
app/{route}/
├── page.tsx        # Main component (async Server Component)
├── loading.tsx     # Loading UI (wraps page in Suspense)
├── error.tsx       # Error boundary ("use client" required)
└── not-found.tsx   # 404 page (optional)
```

### loading.tsx

- Renders while page.tsx loads
- Use shadcn Skeleton components or spinner
- Match page layout structure

### error.tsx

- MUST have `"use client"` directive
- Receives `error: Error` and `reset: () => void` props
- Use shadcn Card + Button for consistent UI

---

## 9.5 Form Handling with React Hook Form

**Rule**: Use React Hook Form + Zod + shadcn Form. Use `mode: "onTouched"` for progressive validation.

### Rules

- Imports schema from `action-schemas.ts` (NOT `actions.ts`)
- Uses `useForm` with `zodResolver(Schema)`
- Uses `mode: "onTouched"` (progressive validation)
- Provides `defaultValues` for all fields
- Uses `useAction` from next-safe-action/hooks
- Handles `onSuccess` and `onError` callbacks
- Disables button during `status === "executing"`
- Uses shadcn Form components
- Uses conditional FormDescription to prevent layout shifts (§9.5.1)

### Why This Pattern

- Type-safe forms with runtime validation
- Consistent validation UX across app
- Progressive validation (only shows errors after user interaction)

**Related**: 09-frontend.md §9.6 (Mutations), 09-frontend.md §9.7 (Schema separation)

---

## 9.5.1 Form Layout Stability Pattern

**Rule**: Prevent layout shifts when errors appear by conditionally hiding FormDescription.

### Rules

- Always include both FormDescription and FormMessage for fields with descriptions
- Use `cn()` utility with conditional hidden class based on field error state
- Check specific field error in form state, not general form state
- FormMessage automatically shows when field has error
- This reserves the same vertical space for either description or error message

### Why This Pattern

- Prevents jarring layout shifts when validation errors appear
- Maintains consistent vertical spacing in forms
- Better UX: form doesn't "jump" when user makes mistakes
- Space is always reserved for either help text or error message

**Related**: 09-frontend.md §9.5 (Form handling)

---

## 9.6 Mutation Patterns with next-safe-action

**Rule**: Use `useAction` or `useOptimisticAction`. Do NOT use deprecated `useStateAction`.

### Rules

- Uses `useAction` (NOT deprecated `useStateAction`)
- Handles `onSuccess` callback
- Handles `onError` callback with toast
- Disables button during `status === "executing"`
- Uses shadcn toast for user feedback

### Common Mistakes

- Use deprecated hook
- Not disable button during execution
- No error handling

**Related**: 09-frontend.md §9.5 (Forms), 02-server-layer.md §2.4 (Server actions)

---

## 9.7 Schema Separation Pattern

**Rule**: Action schemas MUST be in separate `action-schemas.ts` files (client components cannot import from "use server" files).

### File Structure

```
modules/{entity}/
├── schema.ts           # Entity schemas (Team, CreateTeam, UpdateTeam)
├── action-schemas.ts   # Action input schemas - importable by client
├── actions.ts          # Server actions - "use server" directive
└── queries.ts          # Query functions
```


### Why This Pattern

Client components CANNOT import from "use server" files. Separation enables:

- Client can import: `action-schemas.ts` (no "use server")
- Client cannot import: `actions.ts` (has "use server")
- Enables React Hook Form with zodResolver in client components

**Related**: 02-server-layer.md §2.4 (Server actions)

---

## 9.8 State Management Guidance

**Rule**: Prefer React Server Components + data colocation. Only use state management libraries when complexity requires it.

### Decision Tree

1. **Server data?** → Use RSC + data colocation (§9.1)
2. **Simple client state?** → Use `useState`
3. **Shared state (2-3 components)?** → Use prop drilling or Context API
4. **Complex client state?** → Use Zustand or Jotai

### Good Use Cases for State Management

- Global UI state (theme, sidebar, modals)
- Multi-step form wizards with local state
- Real-time features (chat, notifications)
- Complex client-side filters with interdependent states

### Avoid State Management For

- Server data (use RSC + queries)
- Simple forms (use React Hook Form)
- Database data (fetch on demand)

### Philosophy

Start simple. Add state management only when complexity justifies it.

---