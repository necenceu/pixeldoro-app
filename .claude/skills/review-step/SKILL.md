---
name: review-step
description: Review the latest committed step for correctness, spec compliance, and code quality — fix issues if found
argument-hint: "[step description or phase number]"
disable-model-invocation: true
---

Review the implementation for: **$ARGUMENTS**

## Procedure

### 1. Load context
- Read `CLAUDE.md` for coding conventions and architecture rules.
- Read `SPEC.md` for detailed requirements.
- Read `PLAN.md` to understand the step scope and what should have been built.

### 2. Identify what was built
- Run `git log --oneline -5` to see recent commits.
- Run `git diff HEAD~1 --stat` to see which files changed (adjust range if the step spans multiple commits).
- Read every file that was created or modified in the step.

### 3. Review checklist
Evaluate each point and note any failures:

- [ ] **PLAN.md match** — Does the implementation cover everything the step requires? Is anything missing or extra?
- [ ] **SPEC.md compliance** — Does it satisfy the relevant sections of SPEC.md? Check types, behavior, UI, and flow.
- [ ] **CLAUDE.md conventions** — Verify:
  - TypeScript strict, no `any`, `const` by default
  - One class/module per file, correct naming (PascalCase files for classes, camelCase for utils)
  - No DOM in canvas modules, no canvas in UI modules
  - Web Worker for timer (no `setInterval`/`setTimeout` for countdown)
  - Sprite frames and tilemap are data, not code
  - No barrel exports, no commented-out code
  - Comments explain why, not what
  - No unnecessary dependencies
- [ ] **Build passes** — Run `npm run build`. Zero errors.
- [ ] **Code quality** — Check for:
  - Unused imports or variables
  - Hardcoded values that should be in `config.ts`
  - Type errors or implicit `any`
  - Security issues (XSS, injection)
  - Over-engineering or scope creep beyond the step
- [ ] **Tests** — Run the test suite if one exists (`npm test`). All tests pass.
- [ ] **Lint/format** — Run linter/formatter if configured.

### 4. Verdict

If all checks pass:
- Output **PASS** with a brief summary of what was reviewed.
- Stop and report to the user.

If any check fails:
- Output **FAIL** with a numbered list of specific issues.
- Fix every issue yourself.
- Run `npm run build` again to confirm the fixes.
- Run tests again if applicable.
- Commit fixes with message: `fix: [description] (review $ARGUMENTS)`
- Output the updated verdict after fixes.
- Stop and report to the user.
