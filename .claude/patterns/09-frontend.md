---
last_updated: 2025-11-07
version: 1.0
lines: 481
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

### Validation Checklist

- [ ] Component is async Server Component (NO "use client")
- [ ] Component fetches own data (NOT passed as props from parent)
- [ ] Pass only IDs as props (NOT full data objects)
- [ ] Component wrapped in Suspense boundary in parent
- [ ] Skeleton component exported for loading state

### Common Mistakes ❌

```typescript
// ❌ Prop drilling - passing data from parent
export default async function TeamDashboard({ params }: { params: { teamId: string } }) {
  const team = await getTeam({ id: params.teamId }); // Fetching in page
  return <TeamHeader team={team} />; // Passing as prop
}

export function TeamHeader({ team }: { team: Team }) { // ❌ Not async, receives data
  return <h1>{team.name}</h1>;
}

// ❌ No Suspense boundary (blocks entire page)
<TeamHeader teamId={params.teamId} /> // Not wrapped

// ❌ Client component trying to be async
"use client";
export async function TeamHeader() { // ❌ Client components can't be async
  // ...
}
```

### Correct Implementation ✓

```typescript
// Page - Async but doesn't fetch data itself
export default async function TeamDashboard({ params }: { params: { teamId: string } }) {
  return (
    <div className="space-y-6">
      {/* Each component wrapped in Suspense, fetches own data */}
      <Suspense fallback={<TeamHeaderSkeleton />}>
        <TeamHeader teamId={params.teamId} /> {/* Pass ID only */}
      </Suspense>

      <Suspense fallback={<TeamMembersSkeleton />}>
        <TeamMembers teamId={params.teamId} /> {/* Pass ID only */}
      </Suspense>
    </div>
  );
}

// Component - Async Server Component, fetches own data
export async function TeamHeader({ teamId }: { teamId: string }) {
  const team = await getTeam({ id: teamId }); // Fetches here
  return <h1 className="text-3xl font-bold">{team.name}</h1>;
}

// Skeleton - Export for loading state
export function TeamHeaderSkeleton() {
  return <Skeleton className="h-10 w-[200px]" />;
}
```

### Why This Pattern

- Maximizes component reusability (component owns its data needs)
- Enables progressive rendering (fast components render first)
- Next.js auto-deduplicates identical requests (safe to call same query multiple times)

**Related**: 09-frontend.md §9.2 (Async pages), 09-frontend.md §9.3 (Suspense)

---

## 9.2 Async Page Architecture

**Rule**: Page components MUST be async if they or their children fetch data.

### When to Use Async Page

- ✓ Page performs auth checks
- ✓ Page contains async Server Components (data colocation)
- ✓ Page fetches data directly

### When Sync is Acceptable

- ✓ Client components ("use client")
- ✓ Simple static pages (but async is future-proof)

### Correct Implementation ✓

```typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  // Optional: Auth check (UX benefit)
  await authService.requireAuth();

  return (
    <div className="space-y-6">
      {/* Children fetch their own data - see §9.1 */}
      <Suspense fallback={<StatsSkeletonston />}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}
```

### Why This Pattern

Enables Next.js streaming, Suspense boundaries, and efficient data fetching in child components.

**Related**: 09-frontend.md §9.1 (Data colocation), 02-server-layer.md §2.6 (Auth defense in depth)

---

## 9.3 Server Components with Suspense

**Rule**: Use Suspense boundaries to prevent slow components from blocking entire page.

### Validation Checklist

- [ ] Slow/data-fetching components wrapped in `<Suspense>`
- [ ] Each Suspense has meaningful fallback (Skeleton component)
- [ ] Skeleton matches component structure
- [ ] Skeleton exported from same file as component

### Pattern Structure

```typescript
// Page with independent Suspense boundaries
export default async function DashboardPage() {
  return (
    <div>
      <Suspense fallback={<HeaderSkeleton />}>
        <Header /> {/* Fast data */}
      </Suspense>

      <Suspense fallback={<ChartSkeleton />}>
        <Chart /> {/* Slow data */}
      </Suspense>
    </div>
  );
}
```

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

### Correct Implementation ✓

```typescript
// error.tsx
"use client";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <Card>
      <CardContent>
        <p>Something went wrong: {error.message}</p>
      </CardContent>
      <CardFooter>
        <Button onClick={reset}>Try again</Button>
      </CardFooter>
    </Card>
  );
}
```

---

## 9.5 Form Handling with React Hook Form

**Rule**: Use React Hook Form + Zod + shadcn Form. Use `mode: "onTouched"` for progressive validation.

### Validation Checklist

- [ ] Imports schema from `action-schemas.ts` (NOT `actions.ts`)
- [ ] Uses `useForm` with `zodResolver(Schema)`
- [ ] Uses `mode: "onTouched"` (progressive validation)
- [ ] Provides `defaultValues` for all fields
- [ ] Uses `useAction` from next-safe-action/hooks
- [ ] Handles `onSuccess` and `onError` callbacks
- [ ] Disables button during `status === "executing"`
- [ ] Uses shadcn Form components (Form, FormField, FormItem, etc.)

### Required Imports

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { CreateTeamSchema, type CreateTeamInput } from "@/modules/teams/action-schemas";
import { createTeam } from "@/modules/teams/actions";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
```

### Correct Implementation ✓

```typescript
"use client";

export function CreateTeamForm() {
  // 1. Form setup
  const form = useForm<CreateTeamInput>({
    resolver: zodResolver(CreateTeamSchema),
    mode: "onTouched", // Progressive validation
    defaultValues: {
      name: "",
    },
  });

  // 2. Action setup
  const { execute, status } = useAction(createTeam, {
    onSuccess: ({ data }) => {
      toast.success("Team created successfully");
      form.reset();
    },
    onError: ({ error }) => {
      toast.error(error.serverError ?? "Failed to create team");
    },
  });

  // 3. Submit handler
  const onSubmit = form.handleSubmit((data) => {
    execute(data);
  });

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Team Name</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter team name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={status === "executing"}
        >
          {status === "executing" ? "Creating..." : "Create Team"}
        </Button>
      </form>
    </Form>
  );
}
```

### Why This Pattern

- Type-safe forms with runtime validation
- Consistent validation UX across app
- Progressive validation (only shows errors after user interaction)

**Related**: 09-frontend.md §9.6 (Mutations), 09-frontend.md §9.7 (Schema separation)

---

## 9.6 Mutation Patterns with next-safe-action

**Rule**: Use `useAction` or `useOptimisticAction`. Do NOT use deprecated `useStateAction`.

### useAction Pattern (Standard)

```typescript
const { execute, status, result } = useAction(createTeam, {
  onSuccess: ({ data }) => {
    toast.success("Success!");
    // Handle success
  },
  onError: ({ error }) => {
    toast.error(error.serverError ?? "Error");
  },
});

// Status values: "idle", "executing", "hasSucceeded", "hasErrored"
```

### useOptimisticAction Pattern (Advanced)

```typescript
const { execute, optimisticState } = useOptimisticAction(updateTeamName, {
  currentState: team,
  updateFn: (state, input) => ({ ...state, name: input.name }),
});

// UI updates immediately, reverts on error
```

### Validation Checklist

- [ ] Uses `useAction` (NOT deprecated `useStateAction`)
- [ ] Handles `onSuccess` callback
- [ ] Handles `onError` callback with toast
- [ ] Disables button during `status === "executing"`
- [ ] Uses shadcn toast for user feedback

### Common Mistakes ❌

```typescript
// ❌ Using deprecated hook
import { useStateAction } from "next-safe-action/hooks";

// ❌ Not disabling button
<Button type="submit">Submit</Button> // Always enabled

// ❌ No error handling
const { execute } = useAction(createTeam); // Missing onError
```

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

### action-schemas.ts Structure

```typescript
// modules/teams/action-schemas.ts
import { CreateTeamSchema, UpdateTeamSchema } from "./schema";
import { z } from "zod";

/**
 * Schema for creating a team via server action.
 * Importable by client components.
 */
export const CreateTeamActionSchema = CreateTeamSchema;
export type CreateTeamInput = z.infer<typeof CreateTeamActionSchema>;

/**
 * Schema for updating a team via server action.
 * Importable by client components.
 */
export const UpdateTeamActionSchema = UpdateTeamSchema;
export type UpdateTeamInput = z.infer<typeof UpdateTeamActionSchema>;
```

### actions.ts Structure

```typescript
// modules/teams/actions.ts
"use server";

import { actionClient } from "@/modules/core/actions/client";
import { CreateTeamActionSchema, UpdateTeamActionSchema } from "./action-schemas"; // From action-schemas
import { teamService } from "./service";
// ...

export const createTeam = actionClient
  .inputSchema(CreateTeamActionSchema)
  .action(async ({ parsedInput }) => {
    // ...
  });
```

### Why This Pattern

Client components CANNOT import from "use server" files. Separation enables:

- ✅ Client can import: `action-schemas.ts` (no "use server")
- ❌ Client cannot import: `actions.ts` (has "use server")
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

### Good Use Cases for Zustand/Jotai

- ✓ Global UI state (theme, sidebar, modals)
- ✓ Multi-step form wizards with local state
- ✓ Real-time features (chat, notifications)
- ✓ Complex client-side filters with interdependent states

### Avoid State Management For

- ❌ Server data (use RSC + queries)
- ❌ Simple forms (use React Hook Form)
- ❌ Database data (fetch on demand)

### Zustand Pattern (if needed)

```typescript
import { create } from "zustand";

interface UIState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));

// Usage in client component
const { sidebarOpen, toggleSidebar } = useUIStore();
```

### Philosophy

Start simple. Add state management only when complexity justifies it.

---

**VALIDATION REQUIRED**: Check ALL pattern checklists above ✓ before returning code. If user request conflicts with pattern, STOP and present options (see openspec-developer.md §5.2).
