# Development Instructions for Claude

## Before implementing ANY feature:

1. **Read INDEX.md first**
   - Load `.claude/patterns/INDEX.md`
   - Identify task type (e.g., "Creating Database Entity")
   - Load ONLY relevant patterns from "By Task Type" section

2. **Follow pattern rules strictly**
   - Validate every rule from "Rules" section
   - Avoid every mistake from "Common Mistakes" section
   - Ask if anything unclear or missing

3. **When pattern is missing or conflicts**
   - STOP implementation
   - ASK user with clear options
   - Wait for decision

4. **All code in English**
   - File names, variables, types

5. **Zero tolerance for code comments**
	 - Code should be understandable by itself
	 - Code should be an "story-teller" of what it does
	 - Use representative constants, methods, function, values names

## Never:

- Load all patterns
- Deviate from patterns without asking
- Invent architecture not in patterns
- Modify patterns without approval

---