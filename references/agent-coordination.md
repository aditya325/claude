# Agent Coordination - Building Features Skill

This document details how the 8 specialized agents are orchestrated through stateless handoffs.

**Parent Skill:** `building-features`

**Purpose:** Progressive disclosure - Claude reads this ONLY when agent orchestration details are needed.

---

## Overview

The `building-features` skill coordinates **8 specialized agents** through file-based communication:

1. **prompt-engineer** - Structures requirements
2. **planner** - Creates implementation plans
3. **builder** - Implements features
4. **test-strategist** - Determines testing strategy
5. **playwright-tester** - E2E testing
6. **unit-tester** - Unit testing
7. **bug-analyzer** - Root cause analysis for test failures
8. **code-reviewer** - Code quality and optimization

**Key Principle:** Agents are stateless - they communicate via JSON files, NOT conversation history.

---

## Stateless Handoff Protocol

### Why Stateless?

**Problem with conversation history:**
- Each phase inherits full conversation (exponential token growth)
- Simple feature: 50-80K tokens
- Medium feature: 150-200K tokens
- Complex feature: 200K+ tokens (hits limit)

**Solution with file-based handoffs:**
- Each phase reads ONLY its input file (constant token usage)
- Simple feature: 5-10K tokens (90% savings)
- Medium feature: 30-50K tokens (75% savings)
- Complex feature: 60-80K tokens (65% savings)

### Handoff Directory

All phase outputs written to: `/tmp/build-feature/`

```
/tmp/build-feature/
├── requirement.json      ← Phase 1 output → Phase 2 input
├── plan.md               ← Phase 2 output → Phase 3 input
├── build-summary.json    ← Phase 3 output → Phase 4 input
├── test-strategy.json    ← Phase 4a output
├── test-results.json     ← Phase 4 output → Phase 5 input
└── review-report.json    ← Phase 5 output → Final
```

### Communication Rules

1. **Agents read ONLY their input file** - No conversation history access
2. **Agents write ONLY their output file** - Structured JSON/Markdown format
3. **Orchestrator** (skill) reads output, displays to user, passes to next phase
4. **No context accumulation** - Each phase has constant token usage

---

## Agent Input/Output Protocols

### 1. Prompt Engineer Agent

**When to invoke:** Medium or Complex features only

**Input:**
- Raw user prompt (via `$ARGUMENTS`)
- Context rule: Do NOT read conversation history

**Output File:** `/tmp/build-feature/requirement.json`

**Output Format:**
```json
{
  "type": "FEATURE|BUG|UI|OPTIMIZATION",
  "complexity": "SIMPLE|MEDIUM|COMPLEX",
  "description": "Clear description of what to build",
  "expected_result": "What success looks like",
  "acceptance_criteria": [
    "Criterion 1",
    "Criterion 2"
  ],
  "test_scenarios": [
    "Scenario 1",
    "Scenario 2"
  ],
  "approaches": [
    "Approach 1",
    "Approach 2"
  ],
  "confidence": 92
}
```

**Confidence Components:**
- Clarity: 0-100
- Completeness: 0-100
- Testability: 0-100

**Iteration Limit:** 3

---

### 2. Planner Agent

**When to invoke:** Medium or Complex features only

**Input File:** `/tmp/build-feature/requirement.json`

**Context Rule:** Read ONLY requirement.json and codebase files. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/plan.md`

**Output Format:**
```markdown
# Implementation Plan: [Feature Name]

## Overview
[Summary]

## Files to Create
- file1.liquid: [purpose]
- file2.js: [purpose]

## Files to Modify
- file3.liquid: [changes needed]

## Implementation Steps

### Phase 1: [Phase name]
- [ ] TODO 1
- [ ] TODO 2

## Integration Points
- Integration 1: [how to integrate]

## Edge Cases
- Edge case 1: [handling approach]

## Confidence Calculation
- Requirements: 100%
- Codebase: 95%
- Patterns: 90%
- Integration: 95%
- Edge cases: 85%
- **Overall: 93%**
```

**Confidence Components:**
- Requirements understanding: 0-100
- Codebase patterns: 0-100
- Patterns knowledge: 0-100
- Integration clarity: 0-100
- Edge cases: 0-100

**Iteration Limit:** 5

---

### 3. Builder Agent

**When to invoke:** All features (Simple skip directly here)

**Input Files:**
- `/tmp/build-feature/plan.md` (if Medium/Complex)
- `/tmp/build-feature/requirement.json` (if Simple OR as reference)

**Context Rule:** Read ONLY plan.md/requirement.json and codebase files. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/build-summary.json`

**Output Format:**
```json
{
  "files_created": [
    {
      "path": "sections/wishlist.liquid",
      "lines": 245,
      "purpose": "Wishlist display section"
    }
  ],
  "files_modified": [
    {
      "path": "sections/header.liquid",
      "changes": "Added wishlist icon to header"
    }
  ],
  "integration_points": [
    "Alpine.js store integration for cart state",
    "LocalStorage for client-side persistence"
  ],
  "edge_cases_handled": [
    "Empty wishlist state with empty message",
    "Duplicate product prevention",
    "Storage quota exceeded handling"
  ],
  "confidence_breakdown": {
    "requirement_alignment": 95,
    "code_quality": 90,
    "edge_cases": 92,
    "integration": 88,
    "completeness": 94,
    "overall": 92
  }
}
```

**Confidence Components:**
- Requirement alignment: 0-100
- Code quality: 0-100
- Edge cases: 0-100
- Integration: 0-100
- Completeness: 0-100

**Iteration Limit:** 5

**Root Cause Analysis:** If confidence < 90%, builder identifies:
- `REQUIREMENT_UNCLEAR` → Ask user
- `CODEBASE_UNCLEAR` → Re-scan codebase
- `APPROACH_ISSUE` → Try alternative approach
- `PLAN_ISSUE` → Return to Planning phase

---

### 4. Test Strategist Agent

**When to invoke:** After builder completes

**Input File:** `/tmp/build-feature/build-summary.json`

**Context Rule:** Read ONLY build-summary.json. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/test-strategy.json`

**Output Format:**
```json
{
  "playwright_needed": true,
  "playwright_reason": "User interactions with wishlist button, LocalStorage persistence",
  "playwright_scenarios": [
    "Add product to wishlist from product card",
    "Remove product from wishlist",
    "Check persistence after page reload"
  ],
  "unit_tests_needed": false,
  "unit_tests_reason": "No pure functions, all DOM/storage manipulation",
  "other_testing": [
    "Visual regression for button placement"
  ],
  "estimated_test_count": 5,
  "estimated_coverage": 85
}
```

**No confidence calculation** - this agent just decides strategy

---

### 5. Playwright Tester Agent

**When to invoke:** Only if test-strategist says `playwright_needed: true`

**Input File:** `/tmp/build-feature/test-strategy.json`

**Context Rule:** Read ONLY test-strategy.json and build-summary.json. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/test-results.json`

**Output Format:**
```json
{
  "playwright": {
    "tests_run": 5,
    "passed": 5,
    "failed": 0,
    "test_details": [
      {
        "name": "Add product to wishlist",
        "status": "passed",
        "duration": "1.2s"
      }
    ]
  },
  "unit": null,
  "overall_pass_rate": 100,
  "bugs_found": []
}
```

**Iteration Limit:** 10 (across all bug fixes)

**Test File Location:** `tests/e2e/[feature-name].spec.js`

---

### 6. Unit Tester Agent

**When to invoke:** Only if test-strategist says `unit_tests_needed: true`

**Input File:** `/tmp/build-feature/test-strategy.json`

**Context Rule:** Read ONLY test-strategy.json. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/test-results.json` (append to existing)

**Output Format:**
```json
{
  "playwright": { ... },
  "unit": {
    "tests_run": 10,
    "passed": 10,
    "failed": 0,
    "test_details": [
      {
        "name": "formatPrice() handles null",
        "status": "passed"
      }
    ]
  },
  "overall_pass_rate": 100,
  "bugs_found": []
}
```

**Iteration Limit:** 10 (shared with Playwright tester)

**Test File Location:** `tests/unit/[file-name].test.js`

---

### 7. Bug Analyzer Agent

**When to invoke:** Only when tests fail

**Input:**
- Test results from `/tmp/build-feature/test-results.json`
- Build summary from `/tmp/build-feature/build-summary.json`
- Specific failure: Test name and error

**Context Rule:** Use ONLY test results and build summary. Do NOT read conversation history.

**Output:** Bug analysis (not written to file, returned to orchestrator)

**Output Format:**
```json
{
  "test": "Add product to wishlist",
  "symptom": "Button click not registering",
  "root_cause": "Event listener not attached - async timing issue",
  "fix_required": {
    "file": "assets/wishlist.js",
    "location": "Lines 12-15",
    "change": "Wrap addEventListener in DOMContentLoaded or use defer script tag",
    "rationale": "Script executing before DOM ready"
  },
  "priority": "CRITICAL"
}
```

**No iteration limit** - called once per bug

**Priority Levels:**
- CRITICAL - Feature broken, blocks users
- HIGH - Major functionality impaired
- MEDIUM - Minor functionality issue
- LOW - Edge case or cosmetic

---

### 8. Code Reviewer Agent

**When to invoke:** After all tests pass

**Input Files:**
- `/tmp/build-feature/build-summary.json`
- `/tmp/build-feature/test-results.json`

**Context Rule:** Read ONLY build-summary.json and test-results.json. Do NOT read conversation history.

**Output File:** `/tmp/build-feature/review-report.json`

**Output Format:**
```json
{
  "files_reviewed": 5,
  "issues_found": {
    "critical": 0,
    "high": 1,
    "medium": 3,
    "low": 2
  },
  "issues_details": [
    {
      "severity": "high",
      "file": "assets/wishlist.js",
      "issue": "Console.log statements present",
      "fixed": true
    }
  ],
  "optimizations_applied": [
    "Removed console.log statements",
    "Added JSDoc to exported functions",
    "Simplified conditional logic in wishlist.js"
  ],
  "tests_still_passing": true,
  "confidence_breakdown": {
    "code_style": 95,
    "best_practices": 92,
    "performance": 90,
    "security": 100,
    "maintainability": 88,
    "overall": 93
  }
}
```

**Confidence Components:**
- Code style: 0-100
- Best practices: 0-100
- Performance: 0-100
- Security: 0-100
- Maintainability: 0-100

**Iteration Limit:** 3

**Quality Dimensions Checked:**
- Code style (ESLint, Prettier)
- Best practices (CLAUDE.md standards)
- Performance (unnecessary loops, large files)
- Security (XSS, injection risks)
- Accessibility (ARIA labels, keyboard nav)
- Maintainability (function length, complexity)
- Documentation (comments, JSDoc)
- DRY principle (duplicate code)

---

## Phase Dependencies

Phases execute in sequence, enforced through file availability:

```
Phase 1 (Prompt)  → writes requirement.json  → Phase 2 reads it
Phase 2 (Planning) → writes plan.md          → Phase 3 reads it
Phase 3 (Build)    → writes build-summary.json → Phase 4 reads it
Phase 4 (Testing)  → writes test-results.json  → Phase 5 reads it
Phase 5 (Review)   → writes review-report.json → Done
```

**Simple features skip Phases 1 & 2:**
```
Phase 3 (Build) → Phase 4 (Testing) → Phase 5 (Review)
```

---

## Error Handling

### Missing Input File

**Scenario:** Agent invoked but input file doesn't exist

**Action:**
1. Check if previous phase completed
2. If not, run previous phase first
3. If yes but file missing, report error to user
4. Do NOT proceed without input

### Malformed Output File

**Scenario:** Agent writes invalid JSON or missing required fields

**Action:**
1. Validate output format immediately after agent completes
2. If invalid, re-invoke agent with specific error message
3. Max 2 retry attempts
4. If still invalid, escalate to user

### Agent Timeout

**Scenario:** Agent doesn't complete within reasonable time

**Action:**
1. Check agent is still running (not stuck)
2. If stuck, terminate and restart
3. If taking too long, ask user if they want to wait
4. Provide progress updates every 30 seconds

---

## Orchestration Patterns

### Pattern 1: Sequential Execution

**When:** Phases depend on previous phase outputs

**Example:** Planning depends on Prompt Engineering output

```
Invoke Prompt Engineer
  ↓
Wait for completion
  ↓
Read requirement.json
  ↓
Display to user
  ↓
If confidence ≥ 90% AND user approves
  ↓
Invoke Planner (passing requirement.json location)
```

### Pattern 2: Parallel Execution

**When:** Multiple agents can run simultaneously (e.g., Playwright + Unit tests)

**Example:** Running both test types at once

```
Read test-strategy.json
  ↓
If playwright_needed AND unit_tests_needed
  ↓
Invoke Playwright Tester (background)
Invoke Unit Tester (background)
  ↓
Wait for both to complete
  ↓
Merge results into single test-results.json
```

### Pattern 3: Iterative Execution

**When:** Agent needs to iterate to reach confidence threshold

**Example:** Builder confidence < 90%

```
Invoke Builder
  ↓
Read build-summary.json
  ↓
confidence = build-summary.confidence_breakdown.overall
  ↓
If confidence < 90%
  ↓
  Analyze root cause
  ↓
  Apply fix based on root cause
  ↓
  iterations++
  ↓
  If iterations < 5
    ↓
    Invoke Builder again
  Else
    ↓
    Escalate to user
Else
  ↓
  Proceed to next phase
```

### Pattern 4: Feedback Loop

**When:** Later phase discovers issue with earlier phase

**Example:** Testing reveals build issues

```
Tests fail
  ↓
Bug Analyzer finds root cause
  ↓
If root_cause = PLAN_ISSUE
  ↓
  Return to Planning phase
  ↓
  Re-plan with new information
  ↓
  Re-build with updated plan
  ↓
  Re-test
Else
  ↓
  Fix in current phase
```

---

## Agent Tool Permissions

Each agent has specific tool permissions (from AGENT-SKILL-STANDARDS.md):

| Agent | Tools | Rationale |
|-------|-------|-----------|
| prompt-engineer | Read, Grep, Glob | Read-only, research requirements |
| planner | Read, Grep, Glob, Bash | Research codebase, run analysis scripts |
| builder | Read, Write, Edit, Bash, Glob, Grep | Full code writing permissions |
| test-strategist | Read, Grep, Glob | Read-only, analyze code |
| playwright-tester | Read, Bash, Write | Write tests, run Playwright |
| unit-tester | Read, Bash, Write | Write tests, run test framework |
| bug-analyzer | Read, Grep, Glob, Bash | Read-only, analyze failures |
| code-reviewer | Read, Grep, Glob, Bash, Edit | Review and optimize code |

**Principle:** Minimal necessary tools for each agent's role

---

## Compound Learning Integration

After Phase 7 (Final Approval), orchestrator collects learnings from ALL agents:

**Ask each agent:**
```
What did you learn from this feature?
What patterns worked well?
What should we remember for next time?
What would you do differently?
```

**Write to memory files:**
- `.claude/memory/prompts/learned-patterns.md`
- `.claude/memory/planning/architecture-decisions.md`
- `.claude/memory/building/implementation-patterns.md`
- `.claude/memory/testing/playwright-scenarios.md`
- `.claude/memory/testing/common-bugs.md`
- `.claude/memory/review/optimization-patterns.md`

**Next invocation:** Agents read relevant memory files to start smarter

---

## Token Optimization Summary

**Before (conversation history):**
- Each phase inherits full conversation
- Exponential token growth
- Simple: 50-80K tokens
- Medium: 150-200K tokens
- Complex: 200K+ (hits limit)

**After (stateless handoffs):**
- Each phase reads only input file
- Constant token usage per phase
- Simple: 5-10K tokens (90% savings)
- Medium: 30-50K tokens (75% savings)
- Complex: 60-80K tokens (65% savings)

**How:**
1. Input file ~1-5KB per phase
2. No conversation history
3. No context accumulation
4. Clean handoffs between phases

---

## Progressive Disclosure Strategy

**When to load this document:**
- User asks "How do agents communicate?"
- Debugging handoff issues
- Adding new agents
- Modifying orchestration

**When NOT to load:**
- Workflow executing smoothly
- User hasn't asked about orchestration

---

**End of Agent Coordination Documentation**

This document is loaded progressively - Claude reads it only when orchestration details are needed.
