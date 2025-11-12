# Rutia Project Guide

**Next.js 16** + **Drizzle ORM** + **Better Auth** + **Next-Safe-Action** + **shadcn/ui**

---

## 🏗️ Tech Stack

- **Framework**: Next.js 16 (App Router, React Server Components)
- **Database**: PostgreSQL (Neon) via Drizzle ORM
- **Auth**: Better Auth v1.3+
- **Validation**: Zod + drizzle-zod
- **Forms**: React Hook Form + @hookform/resolvers
- **UI**: shadcn/ui (Radix UI) + TailwindCSS v4
- **Actions**: next-safe-action
- **Linter**: Biome (NOT ESLint)
- **Runtime**: Bun (check lock file)

---

## 🚀 Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Production build
npm run start            # Start production server

# Code Quality
npm run lint             # Check code with Biome
npm run format           # Format code with Biome
npm run check            # Check and fix with Biome

# Database (Drizzle)
npm run db:generate      # Generate migrations from schema
npm run db:migrate       # Run migrations
npm run db:push          # Push schema directly (dev only)
npm run db:studio        # Open Drizzle Studio
npm run db:seed          # Seed database
npm run db:clear         # Clear database
```

---

## ⚠️ CRITICAL: Pattern-Driven Development

**YOU MUST follow strict architectural patterns**. Do NOT deviate without explicit approval.

### Before ANY implementation:

#### 1. Load Pattern INDEX (MANDATORY)
```
ALWAYS read `.claude/patterns/INDEX.md` FIRST
```
- Maps task types → required patterns
- Shows file sizes to optimize token usage
- Prevents loading unnecessary patterns

#### 2. Identify Task Type
Match your task to INDEX.md "By Task Type":
- Creating Database Entity
- Adding Server Action
- Creating Query Function
- Building Frontend Component
- Creating Form with Validation
- Adding Integration Service
- Creating New Module
- Working with Transactions
- Handling Errors

#### 3. Load ONLY Relevant Patterns
From `.claude/patterns/`:
- `01-database.md` - DB schemas, tables, enums
- `02-server-layer.md` - Actions, queries, cache, transactions
- `03-schemas.md` - Zod validation, type inference
- `04-services.md` - BaseService pattern
- `05-modules.md` - Module structure
- `06-naming.md` - Naming conventions
- `07-errors.md` - Error handling
- `08-utilities.md` - Utility functions
- `09-frontend.md` - React, forms, data fetching

**Example**: Adding Server Action → Load `02-server-layer.md` + `03-schemas.md` only

#### 4. Follow Pattern Rules Strictly
For each loaded pattern:
- ✅ Validate every "Rules" section item
- ⚠️ Avoid every "Common Mistakes" item
- ❓ Ask if anything unclear

---

## 🚫 Never Do This

1. **Load all patterns at once** (wastes tokens)
2. **Deviate from patterns without asking** (breaks architecture)
3. **Invent architecture not in patterns** (creates technical debt)
4. **Modify patterns without approval** (undermines standards)
5. **Add code comments** (code must be self-documenting)
6. **Use non-English names** (all code in English)
7. **Use ESLint/Prettier** (we use Biome)

---

## 🛑 When Pattern is Missing

If situation NOT covered by patterns:
1. **STOP** implementation
2. **ASK** user with clear options
3. **WAIT** for decision
4. Do NOT improvise or guess

---

## 📂 Core Project Structure

```
modules/           # Feature modules (entities, services, actions)
  ├─ {entity}/
  │  ├─ schema.ts         # DB table + 3 Zod schemas (Base/Create/Update)
  │  ├─ action-schemas.ts # Client-side schemas (for forms)
  │  ├─ service.ts        # Business logic layer
  │  ├─ actions.ts        # "use server" mutations
  │  └─ queries.ts        # Data fetching with caching
  ├─ core/          # Shared utilities, auth, cache, db
  └─ db/            # Database setup, migrations, seed

app/              # Next.js App Router
components/       # Shared UI components (shadcn)
lib/              # Utility functions
.claude/patterns/ # Architectural patterns (READ THESE!)
```

---

## 🔑 Core Files & Utilities

- **`modules/core/db/index.ts`**: Database connection + transaction manager
- **`modules/core/auth/service.ts`**: Auth service with `requireAuth()`
- **`modules/core/cache/cache-tags.ts`**: Centralized cache tag factory
- **`modules/core/lib/action-client.ts`**: Action client for next-safe-action
- **`modules/core/lib/utils.ts`**: Shared utilities (`createEnum`, `timestamps`, `validateQuery`)
- **`.claude/patterns/INDEX.md`**: **MUST READ FIRST** before any implementation

---

## 📝 Code Quality Rules

### Language
- All code in English (files, variables, types, functions)

### Comments
- **Zero tolerance for code comments**
- Code must be self-documenting
- Use descriptive names instead of comments
- If you feel the need to comment, refactor

### Formatting
- Use Biome (NOT Prettier/ESLint)
- Run `npm run check` before committing

---

## 🧪 Testing Strategy

(TODO: Add testing patterns once established)

---

## 🔄 Git Workflow

- Branch naming: Feature branches follow standard conventions
- Commit messages: Clear, descriptive, imperative mood
- Review patterns before implementing features

---

## ✅ Quick Reference

```
1. Read `.claude/patterns/INDEX.md`
2. Identify task type
3. Load ONLY relevant patterns
4. Follow rules, avoid common mistakes
5. Ask when unsure
6. Never deviate without approval
```

---