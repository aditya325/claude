---
name: building-features
description: Builds and ships production-ready features through confidence-gated SDLC workflow including prompt engineering, planning, implementation, testing (Playwright + unit tests), code review, and compound learning. Use when user requests new functionality, feature enhancements, or complex bug fixes requiring full development lifecycle.
disable-model-invocation: false
model: sonnet
---

# Building Features Skill

Orchestrates complete software development lifecycle for feature development using 90% confidence gates at every stage.

**Feature Request:** $ARGUMENTS

---

## When to Use This Skill

**Invoke this skill when:**
- User requests: "Add [feature]" / "Build [functionality]" / "Implement [capability]"
- User requests: "Fix [complex bug]" (requires testing + review)
- New features requiring E2E testing, code review, and production readiness

**Do NOT use this skill for:**
- Simple typo fixes or single-line changes
- Documentation-only updates
- Configuration changes without code
- Quick debugging or investigation (use Task tool with Explore agent)

---

## System Overview

This skill replicates complete development workflow through **8 specialized agents**:

```
0. Complexity Detection → Assess feature scope (informs phases 2-7)
1. Prompt Engineering   → Clarify requirements (ALL features)
2. Planning             → Detailed plan (Medium/Complex only)
3. Building             → Feature implementation (90% confidence)
4. Testing              → Playwright + Unit tests (90% confidence)
5. Code Review          → Optimized, production-ready (90% confidence)
6. Compound Learning    → Capture insights for next time
7. Final Completion     → Display results, ready for commit
```

**Every stage has:**
- ✅ 90% confidence gate (objective calculation via `confidence.js`)
- ✅ Assess → Iterate loop (max iterations per phase)
- ✅ Learning capture (compound learning)
- ✅ Feedback to previous stages if needed

---

## Design Philosophy: Always Clarify First

**Key Principle:** Phase 1 (Prompt Engineer) ALWAYS runs, regardless of feature complexity.

**Why?**
- ✅ Even "simple" features have design decisions (button position, icon, animations, colors, etc.)
- ✅ Clarifying upfront prevents rebuilds (saves way more tokens than a 2-3K clarification)
- ✅ User intent must be explicit before any building starts
- ✅ Prompt Engineer asks questions, doesn't read files (focused and efficient)

**Workflow:**
1. **Phase 1 (Prompt Engineer):** ALWAYS - Ask 3-5 clarifying questions (~2-3K tokens)
2. **Phase 2 (Planning):** CONDITIONAL - Only for Medium/Complex features (~10K tokens, skipped for Simple)
3. **Phases 3-7:** ALWAYS - Build, test, review, learn, commit

**Token Efficiency Result:**
- Simple features: 35-40K tokens (Phase 1 saves 5K vs old approach, skip Phase 2 saves 10K)
- Medium features: 50-55K tokens (Phase 1 saves 5K over generative approach)
- Complex features: Same as before (all phases run)

**User Benefit:**
- Never build the wrong thing (requirements always clarified first)
- Fast feedback on design decisions
- Built exactly what user wants

---

## Stateless Handoffs (Token Optimization)

**CRITICAL:** Each phase communicates via JSON/Markdown files, NOT conversation history.

### Handoff Directory

All phase outputs written to `/tmp/build-feature/`:

```
/tmp/build-feature/
├── requirement.json      ← Phase 1 → Phase 2
├── plan.md               ← Phase 2 → Phase 3
├── build-summary.json    ← Phase 3 → Phase 4
├── test-strategy.json    ← Phase 4a output
├── test-results.json     ← Phase 4 → Phase 5
├── review-report.json    ← Phase 5 → Final
└── token-tracker.json    ← Token usage tracking
```

### Token Savings

| Complexity | Before (conversation) | After (stateless) | Savings |
|------------|----------------------|-------------------|---------|
| Simple     | 50-80K tokens        | 5-10K tokens      | 90%     |
| Medium     | 150-200K tokens      | 30-50K tokens     | 75%     |
| Complex    | 200K+ tokens         | 60-80K tokens     | 65%     |

### Token Tracking & Budget Management

**IMPORTANT:** This skill includes automatic token tracking to prevent session exhaustion.

**Token Budget:** 200,000 tokens per session

**Automatic Tracking:**
- Token tracker initializes at workflow start
- Each phase logs estimated token usage
- Real-time status display after each phase
- **WARNING at 75%** (150K tokens used)
- **CRITICAL at 90%** (180K tokens used)

**Estimated Token Usage per Phase:**
- Phase 0 (Complexity): ~2K tokens
- Phase 1 (Prompt Engineering): ~2K tokens (consistent, questions only, no file reading)
- Phase 2 (Planning): ~10K tokens (conditional: Medium/Complex only)
- Phase 3 (Building): ~12K tokens
- Phase 4 (Testing): ~10-15K tokens (depends on bugs found; optimized testers: 4-6K each)
- Phase 5 (Code Review): ~8K tokens
- Phase 6 (Learning): ~2K tokens

**Total for Medium Feature:** ~46-51K tokens (23-25.5% of budget)
**Total for Simple Feature:** ~34-39K tokens (17-19.5% of budget, skips Phase 2 Planning)
**Total for Complex Feature:** ~60-75K tokens (30-37.5% of budget, all phases)

**For details:** See `references/agent-coordination.md`

---

## Workflow Execution

### STEP 0: Initialize & Detect Complexity

**0.1: Initialize Handoff Directory & Token Tracker**

```bash
bash .claude/scripts/init-handoff.sh
node .claude/skills/building-features/scripts/token-tracker.js init
```

**0.2: Detect Feature Complexity**

```bash
node .claude/skills/building-features/scripts/complexity-detector.js "$ARGUMENTS"
```

**Complexity Assessment:**
- **SIMPLE:** Small, straightforward features (1-3 files, simple logic)
  - Always runs: Phase 1 (Prompt Engineer), Phase 3-7
  - Skips: Phase 2 (Planning - not needed for simple features)

- **MEDIUM:** Regular features (3-5 files, some integration)
  - Runs all phases: 1-7

- **COMPLEX:** Large features (5+ files, multiple integrations, business logic)
  - Runs all phases: 1-7

**Confirm with user:**
```
🔍 COMPLEXITY DETECTED: [SIMPLE/MEDIUM/COMPLEX]

Estimated files: [N]
Integration points: [list]
Dependencies: [list]

Workflow:
- Phase 1 (Prompt Engineer): ALWAYS ✅
- Phase 2 (Planning): [YES for Medium/Complex, NO for Simple]
- Phases 3-7: Always

Is this correct? (yes/no/adjust)
```

---

### PHASE 1: Prompt Engineering

**When:** ALL features (Simple, Medium, and Complex)

**Goal:** Clarify user intent and get design decisions (quick, focused questions only)

**Agent:** `prompt-engineer`

**Output:** `/tmp/build-feature/requirement.json` with 90% clarity confidence

**Key Steps:**
1. Delegate to prompt-engineer agent with raw prompt
2. Agent asks clarifying questions (e.g., "position?", "icon?", "animations?")
3. Read and display requirement.json
4. Check confidence ≥ 90%
5. Request user approval
6. If < 90% confidence: iterate with more questions (max 3 rounds)
7. If user rejects requirement (after 3 iterations): escalate with options:
   - Option A: Accept requirement as-is (user responsibility for misalignment)
   - Option B: Reject and restart with new prompt
   - Option C: Simplify scope and clarify what's essential
8. If stuck: escalate to user for decision
9. **Track tokens:** Estimate ~2-3K tokens for this phase (questions only, no file reading)

**After Phase 1:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 1: Prompt Engineering" 3000
```

**For details:** See `references/workflow-details.md#phase-1`

---

### PHASE 2: Planning

**When:** Medium or Complex features only (skipped for Simple features)

**When On-Demand:** If builder encounters complexity that requires planning for a Simple feature:
- Builder can escalate requesting Phase 2 planning
- Planner creates plan.md on-demand
- Builder resumes with plan guidance
- Note: This escalates feature complexity from SIMPLE → MEDIUM

**Goal:** Create detailed, executable plan with TODOs and Architecture Decision Records

**Agent:** `planner`

**Input:** `/tmp/build-feature/requirement.json`

**Output:** `/tmp/build-feature/plan.md` with 90% planning confidence

**What's in the plan:**
- **Architecture Decision Record (ADR)** - Explains what architecture choice was made, why, what alternatives were considered, and what trade-offs were accepted
- Files to create/modify
- Integration points mapped
- Step-by-step TODOs
- Edge cases identified
- Pattern references from codebase

**Key Steps:**
1. Delegate to planner agent
2. Read and display plan.md (especially the ADR section)
3. Calculate confidence (requirements, codebase, patterns, integration, edges)
4. If < 90%: iterate based on root cause (max 5 times)
5. Request user approval
6. If stuck: escalate to user with options
7. **Track tokens:** Estimate ~10K tokens for this phase

**Confidence breakdown:**
- Requirements understanding: 25%
- Codebase patterns: 25%
- Patterns knowledge: 20%
- Integration clarity: 20%
- Edge cases: 10%

**After Phase 2:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 2: Planning" 10000
```

**For details:** See `references/workflow-details.md#phase-2` and `references/confidence-system.md#planning`

---

### PHASE 3: Building

**When:** All features

**Goal:** Implement feature according to plan (or directly from requirement for simple features)

**Agent:** `builder`

**Input:**
- `/tmp/build-feature/plan.md` (Medium/Complex features - from Phase 2)
- `/tmp/build-feature/requirement.json` (Simple features - skipped Phase 2)

**Output:** `/tmp/build-feature/build-summary.json` with 90% build confidence

**Key Steps:**
1. Delegate to builder agent
2. Read and display build-summary.json (files created/modified, integration points, edge cases)
3. Calculate confidence (alignment, quality, edges, integration, completeness)
4. If < 90%: analyze root cause and iterate (max 5 times)
   - REQUIREMENT_UNCLEAR → Ask user
   - CODEBASE_UNCLEAR → Re-scan codebase
   - APPROACH_ISSUE → Try alternative
   - PLAN_ISSUE → Return to Planning
5. If stuck: escalate to user with options
6. **Track tokens:** Estimate ~12K tokens for this phase

**Confidence breakdown:**
- Requirement alignment: 30%
- Code quality: 25%
- Edge cases: 20%
- Integration: 15%
- Completeness: 10%

**After Phase 3:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 3: Building" 12000
```

**For details:** See `references/workflow-details.md#phase-3` and `references/confidence-system.md#building`

---

### PHASE 4: Testing

**Goal:** Comprehensive testing with Playwright + Unit tests, bug-free feature

**Agents:** `test-strategist`, `playwright-tester`, `unit-tester`, `bug-analyzer`

**Input:** `/tmp/build-feature/build-summary.json`

**Output:** `/tmp/build-feature/test-results.json` with 90% testing confidence

**Key Steps:**
1. **Strategy:** Delegate to test-strategist → Determines if Playwright/unit tests needed

2. **Link Already Captured in Phase 1 (UPDATED):**
   - `playwrightUrl` was asked for during prompt-engineer clarifications
   - Stored in `/tmp/build-feature/requirement.json`
   - playwright-tester reads it from there (NO user prompt in Phase 4)
   - Link is validated before testing begins
   - ✅ **Benefit:** Prevents wasted Phase 3 work if URL is invalid

3. **Execute:** Run Playwright tester (with URL from Phase 1) and/or unit tester (can run in parallel)
4. **Results:** Read and display test-results.json
5. **Bug Fixing Loop:** If tests fail:
   - Delegate to bug-analyzer for root cause
   - Fix bugs one at a time
   - Re-run tests after each fix
   - Repeat until all pass (max 10 iterations)
5. Calculate confidence (playwright pass rate, unit test pass rate, coverage, edge cases, stability)
6. If stuck: escalate to user with options
7. **Track tokens:** Estimate ~15K tokens for this phase (includes bug fixes)

**Execution Model:**
- **Playwright tests:** Single browser worker, sequential scenario execution
  - ~5-10 seconds total execution time (optimized template-based tests)
  - Essential scenarios only (interaction, state, edge case - max 5 scenarios)
  - Real user-specified link from step 2
- **Unit tests:** Can run in parallel with Playwright (independent pure functions)
  - ~2-3 seconds execution time
  - Full coverage of pure functions, validations, calculations
- **Overall:** Both test suites complete efficiently without waiting

**Confidence breakdown:**
- Playwright pass rate: 35%
- Unit test pass rate: 25%
- Code coverage: 20%
- Edge cases covered: 15%
- Test stability: 5%

**Test locations:**
- E2E: `tests/e2e/[feature-name].spec.js`
- Unit: `tests/unit/[file-name].test.js`

**After Phase 4:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 4: Testing" 15000
```

**Auto-Cleanup (After all tests pass):**
```bash
# Remove test files and coverage artifacts
# These are diagnostic/CI-CD tools, not production code
rm -rf tests/ coverage/

echo "✅ Test artifacts cleaned up (tests/, coverage/)"
echo "✅ Only production code ready for commit"
```

**Why cleanup?**
- `tests/` - Contains E2E and unit tests (100+ files, 50MB+)
- `coverage/` - Contains HTML reports, JSON data (diagnostic only)
- These should NOT be committed to production
- Keeps git history clean and focused on actual code changes

**For details:** See `references/workflow-details.md#phase-4` and `references/confidence-system.md#testing`

---

### PHASE 5: Code Review

**Goal:** Production-ready, optimized, maintainable code

**Agent:** `code-reviewer`

**Input:** `/tmp/build-feature/build-summary.json` + `/tmp/build-feature/test-results.json`

**Output:** `/tmp/build-feature/review-report.json` with 90% code quality confidence

**Key Steps:**
1. Delegate to code-reviewer agent
2. Read and display review-report.json (issues found, optimizations applied)
3. **Conditional Re-testing (UPDATED):**
   - **If only comments/formatting/renames changed:** Skip Playwright tests, only validate standards
   - **If functional changes made:** Run full test suite:
     - Playwright tests: Run all scenarios against the same link from Phase 1
     - Unit tests: Run full coverage suite
     - Purpose: Verify code review changes didn't break functionality
   - This saves ~5-10% of phase cost for non-functional changes
4. Calculate confidence (style, practices, performance, security, maintainability)
5. If < 90%: apply more optimizations and re-test (max 3 iterations, only if functional)
6. If stuck: escalate to user with options
7. **Track tokens:** Estimate ~8K tokens for this phase

**Quality dimensions checked:**
- Code style (ESLint, Prettier)
- Best practices (CLAUDE.md standards)
- Performance (optimized code)
- Security (no vulnerabilities)
- Accessibility (ARIA, keyboard nav)
- Maintainability (function length, complexity)
- Documentation (comments, JSDoc)
- DRY principle (no duplicate code)

**Confidence breakdown:**
- Code style: 20%
- Best practices: 25%
- Performance: 20%
- Security: 25%
- Maintainability: 10%

**After Phase 5:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 5: Code Review" 8000
```

**Link Reuse in Phase 5:**
- Same Shopify store link from Phase 1 (requirement.json) is reused for Phase 5 re-testing
- No new user prompt needed (link was captured in Phase 1)
- Link is already validated from Phase 4 testing
- If link becomes invalid: Tests will fail and escalate to user
- All re-test results recorded in test-results.json

**For details:** See `references/workflow-details.md#phase-5` and `references/confidence-system.md#code-review`

---

### PHASE 6: Compound Learning

**Goal:** Capture learnings so next feature is faster/better

**Key Steps:**
1. Collect learnings from each agent:
   - Prompt Engineer: Requirement patterns
   - Planner: Architectural decisions
   - Builder: Implementation patterns
   - Testers: Test scenarios, common bugs
   - Code Reviewer: Optimization patterns
2. Write to memory files:
   - `.claude/memory/prompts/learned-patterns.md`
   - `.claude/memory/planning/architecture-decisions.md`
   - `.claude/memory/building/implementation-patterns.md`
   - `.claude/memory/testing/playwright-scenarios.md`
   - `.claude/memory/testing/common-bugs.md`
   - `.claude/memory/review/optimization-patterns.md`
3. Confirm learnings captured
4. **Track tokens:** Estimate ~2K tokens for this phase

**After Phase 6:**
```bash
node .claude/skills/building-features/scripts/token-tracker.js add "Phase 6: Learning" 2000
```

**Next time:** Agents read memory files to start smarter

**For details:** See `references/workflow-details.md#phase-6`

---

### PHASE 7: Final Completion Summary

**Goal:** Display complete feature summary and mark as done

**Key Steps:**
1. **Display Token Summary:**
   ```bash
   node .claude/skills/building-features/scripts/token-tracker.js summary
   ```

2. **Record Confidence & Complexity Predictions (NEW):**

   After each feature, record the predicted confidence and complexity vs actual:

   **Confidence Prediction Tracking:**
   ```bash
   # After each phase, record predicted vs actual confidence:
   node .claude/scripts/confidence-validator.js record "prompt-engineer" 90 "all user questions answered"
   node .claude/scripts/confidence-validator.js record "building" 93 "all unit tests passed"
   node .claude/scripts/confidence-validator.js record "testing" 92 "all playwright tests passed"
   node .claude/scripts/confidence-validator.js record "code-review" 94 "no issues found, no re-test failures"
   ```

   After 5 features:
   ```bash
   node .claude/scripts/confidence-validator.js analyze
   # Shows if 90% threshold is calibrated correctly
   ```

   **Complexity Prediction Tracking (NEW):**
   ```bash
   # Record whether complexity prediction was accurate
   node .claude/scripts/complexity-validator.js record "wishlist" "MEDIUM" "MEDIUM" "As expected"

   # Or if prediction was wrong:
   node .claude/scripts/complexity-validator.js record "cart-fix" "SIMPLE" "MEDIUM" "Required architectural changes"
   ```

   After 5 features:
   ```bash
   node .claude/scripts/complexity-validator.js analyze
   # Shows if detector is accurate, suggests improvements
   ```

3. Present complete summary to user:
   - All confidence scores (≥90%)
   - Files created/modified
   - Testing summary (Playwright + unit tests)
   - Code review summary
   - Iteration summary by phase
   - Learning captured
   - **Token usage summary**
3. Display completion status:
   ```
   ✅ FEATURE COMPLETE

   [Summary of what was built]

   Files Ready to Commit:
   - [files created/modified]

   Quality Gates Passed:
   - Requirements: ✅
   - Planning: ✅ (or N/A for Simple)
   - Building: ✅
   - Testing: ✅
   - Code Review: ✅

   Next Step: Commit the changes at your discretion
   ```
4. Done! Feature is ready.

**For details:** See `references/workflow-details.md#phase-7`

---

## Feedback Loops

Throughout workflow, these feedback loops exist:

```
Testing → Builder (fix bugs, re-test)
Testing → Prompt Engineer (if tests reveal fundamental requirement misalignment)
Code Review → Testing (verify changes, re-test)
Code Review → Builder (if tests fail after review)
Builder → Planner (if plan was wrong)
Planner → Prompt Engineer (if requirements unclear)
All phases → User (if stuck at iteration limit)
```

**Testing → Prompt Engineer:** If tests reveal that requirements were fundamentally misaligned (not an implementation bug), escalate back to Phase 1 to reclarify with user.

---

## Confidence Calculation Reference

All phases use objective `confidence.js` calculator:

```bash
# Prompt Engineering (3 components)
node .claude/skills/building-features/scripts/confidence.js prompt \
  [clarity],[completeness],[testability]

# Planning (5 components)
node .claude/skills/building-features/scripts/confidence.js planning \
  [requirements],[codebase],[patterns],[integration],[edges]

# Building (5 components)
node .claude/skills/building-features/scripts/confidence.js build \
  [alignment],[quality],[edges],[integration],[completeness]

# Testing (5 components)
node .claude/skills/building-features/scripts/confidence.js testing \
  [playwright],[unit],[coverage],[edges],[stability]

# Code Review (5 components)
node .claude/skills/building-features/scripts/confidence.js review \
  [style],[practices],[performance],[security],[maintainability]
```

**All must reach ≥90% to proceed.**

**For details:** See `references/confidence-system.md`

---

## Iteration Limits Summary

| Phase | Max Iterations | Reason |
|-------|----------------|--------|
| Prompt Engineering | 3 | Requirements should stabilize quickly |
| Planning | 5 | More complex, needs exploration |
| Building | 5 | Implementation may need approach changes |
| Testing | 10 | Bug fixing can take multiple attempts |
| Code Review | 3 | Should be mostly right after testing |

**Why limits?**
- Prevent infinite loops
- Force decision points
- Escalate to user when stuck
- Maintain token efficiency

**For details:** See `references/confidence-system.md#iteration-limits`

---

## 8 Specialized Agents

| Agent | Role | Input | Output | Max Iterations |
|-------|------|-------|--------|----------------|
| **prompt-engineer** | Structure requirements | Raw prompt | requirement.json | 3 |
| **planner** | Create implementation plan | requirement.json | plan.md | 5 |
| **builder** | Implement feature | plan.md / requirement.json | build-summary.json | 5 |
| **test-strategist** | Determine testing strategy | build-summary.json | test-strategy.json | - |
| **playwright-tester** | E2E testing | test-strategy.json | test-results.json | 10 |
| **unit-tester** | Unit testing | test-strategy.json | test-results.json | 10 |
| **bug-analyzer** | Root cause analysis | test failure | bug analysis | - |
| **code-reviewer** | Code quality & optimization | build + test results | review-report.json | 3 |

**All agents are stateless** - they read ONLY their input files, NOT conversation history.

**For details:** See `references/agent-coordination.md`

---

## Resources

### Detailed Documentation (Progressive Disclosure)

Load these ONLY when needed:

- **`references/workflow-details.md`** - Detailed phase-by-phase instructions (1,370 lines)
- **`references/confidence-system.md`** - Confidence calculation formulas and iteration limits (479 lines)
- **`references/agent-coordination.md`** - Agent orchestration patterns and handoff protocols (682 lines)

### Scripts

- **`scripts/confidence.js`** - Objective confidence calculator for all phases
- **`scripts/complexity-detector.js`** - Auto-detect feature complexity (Simple/Medium/Complex)
- **`scripts/token-tracker.js`** - Token usage tracker with budget warnings (NEW)

**Token Tracker Usage:**
```bash
# Initialize tracker
node scripts/token-tracker.js init

# Add phase token usage
node scripts/token-tracker.js add "Phase Name" 8000

# Show current status
node scripts/token-tracker.js status

# Show detailed summary
node scripts/token-tracker.js summary
```

### Additional Resources

- **`README.md`** - Skill overview and usage guide

---

## Success Criteria

The workflow succeeds when:

- ✅ All confidence gates passed (≥90%)
- ✅ All tests passing (Playwright + Unit)
- ✅ Code review approved
- ✅ Feature meets requirements
- ✅ Learnings captured for next time
- ✅ Token efficiency maintained
- ✅ Files ready to commit
- ✅ Completion summary displayed

---

## Execution Guidelines

**Before starting:**
1. Initialize handoff directory & token tracker
2. Detect complexity
3. Confirm workflow with user

**During execution:**
1. Don't skip confidence checks
2. Don't inflate scores (use objective calculator)
3. Fix bugs properly (root cause, not symptom)
4. Learn and document at every stage
5. Escalate to user when stuck (don't force through)
6. **Track tokens after each phase**
7. **Check budget warnings** - if approaching 75%, inform user

**After completion:**
1. Capture learnings
2. Display completion summary
3. Feature ready for commit
4. Celebrate! 🎉

---

**Now execute the workflow with optimal token efficiency!** 🚀

Remember: Build with quality AND efficiency. The system learns from every feature and gets smarter each time.
