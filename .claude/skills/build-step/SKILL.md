---
name: build-step
description: Implement a step from PLAN.md following project conventions, commit, and wait for approval
argument-hint: "[step description or phase number]"
disable-model-invocation: true
---

Implement the following step from PLAN.md: **$ARGUMENTS**

## Rules — follow these exactly

### 1. Read context first
- Read `CLAUDE.md` for all coding conventions, architecture rules, naming, and don'ts.
- Read `SPEC.md` for detailed requirements and expected behavior.
- Read `PLAN.md` to understand where this step fits in the overall build.

### 2. Follow all CLAUDE.md conventions
- TypeScript strict, vanilla — no frameworks, no npm deps for rendering/animation/audio.
- `const` by default. No `any`. Enums for finite states.
- One class/module per file, named after its export. PascalCase for classes, camelCase for utils.
- Web Worker for timer (`?worker` import). Never `setInterval`/`setTimeout` for timing.
- Canvas at 10–15 FPS with frame skipping. No DOM in canvas modules, no canvas in UI modules.
- Sprite frames and tilemap are data, not code. Early returns. No barrel exports.
- Comments explain **why**, not what. No commented-out code.

### 3. Implement the step
- Write clean, minimal code that satisfies only what this step requires.
- Do not add features, refactoring, or polish beyond the step scope.
- Do not add error handling for scenarios that can't happen.
- Verify the implementation works by running `npm run dev` or `npm run build`.

### 4. Test before committing
- Run `npm run build` to confirm no TypeScript or build errors.
- If the step involves runtime behavior, run `npm run dev` and verify manually.
- Fix any errors before proceeding.

### 5. Commit with a clear message
- Stage only the files relevant to this step.
- Write a concise commit message describing what was built (e.g., "Add PomodoroEngine state machine with Web Worker timer").
- Do not amend previous commits.

### 6. Check off the step in PLAN.md
- Mark the completed checkbox(es) in `PLAN.md` by changing `- [ ]` to `- [x]`.
- Commit the PLAN.md update together with the implementation, or as part of the same commit.

### 7. Stop and report
- After committing, **stop immediately**.
- Report what was completed, what files were created/modified, and any decisions made.
- **Wait for user approval before starting the next step.**
- Do NOT proceed to the next step autonomously.
