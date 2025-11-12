# Development Conventions for Rutia

## ⚠️ CRITICAL: Pattern-Driven Development

This project uses **strict architectural patterns**. You MUST NOT deviate from these patterns.

---

## 📋 Before implementing ANY feature:

### Step 1: Load Pattern INDEX (MANDATORY)
```
ALWAYS read `.claude/patterns/INDEX.md` FIRST
```
- This file maps task types to required patterns
- Shows file sizes to optimize token usage
- Prevents loading unnecessary patterns

### Step 2: Identify Task Type
Match your task to one in INDEX.md "By Task Type":
- Creating Database Entity
- Adding Server Action
- Creating Query Function
- Building Frontend Component
- Creating Form with Validation
- Adding Integration Service
- Creating New Module
- Working with Transactions
- Handling Errors

### Step 3: Load ONLY Relevant Patterns
Based on INDEX.md guidance, load specific pattern files from `.claude/patterns/`:
- `01-database.md` - Database schemas, tables, enums
- `02-server-layer.md` - Actions, queries, cache, transactions
- `03-schemas.md` - Zod validation, type inference
- `04-services.md` - BaseService pattern
- `05-modules.md` - Module structure
- `06-naming.md` - Naming conventions
- `07-errors.md` - Error handling
- `08-utilities.md` - Utility functions
- `09-frontend.md` - React, forms, data fetching

**Example**: For "Adding Server Action" → Load only `02-server-layer.md` + `03-schemas.md`

### Step 4: Follow Pattern Rules Strictly
For EACH loaded pattern:
- ✅ Validate every rule from "Rules" section
- ⚠️ Avoid every mistake from "Common Mistakes" section
- ❓ Ask if anything unclear or missing

---

## 🚫 Never Do This:

1. **Load all patterns at once** (wastes tokens, overwhelms context)
2. **Deviate from patterns without asking** (breaks architectural consistency)
3. **Invent architecture not in patterns** (creates technical debt)
4. **Modify patterns without approval** (undermines team standards)
5. **Add code comments** (code must be self-documenting)
6. **Use non-English names** (all code in English)

---

## 🛑 When Pattern is Missing or Conflicts

If you encounter a situation NOT covered by patterns:
1. **STOP implementation**
2. **ASK user** with clear options
3. **WAIT for decision**
4. Do NOT improvise or guess

---

## 📝 Code Quality Rules

### Language
- All code in English (files, variables, types, functions)

### Comments
- **Zero tolerance for code comments**
- Code should be self-documenting ("story-teller")
- Use descriptive names for constants, methods, functions, values
- If you feel the need to comment, refactor instead

---

## ✅ Workflow Summary

```
1. Read `.claude/patterns/INDEX.md`
2. Identify task type
3. Load ONLY relevant patterns
4. Follow rules, avoid mistakes
5. Ask when unsure
6. Never deviate without approval
```

---