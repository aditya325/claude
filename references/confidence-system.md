# Confidence System - Building Features Skill

This document details the confidence gating system used throughout the SDLC workflow.

**Parent Skill:** `building-features`

**Purpose:** Progressive disclosure - Claude reads this ONLY when confidence calculation details are needed.

---

## Overview

Every phase in the workflow requires **≥90% confidence** to proceed. This ensures quality gates at each stage.

**Core Principle:** Confidence is calculated objectively using the `confidence.js` script, not subjectively estimated.

---

## Confidence Thresholds

| Phase | Threshold | Tool |
|-------|-----------|------|
| Prompt Engineering | 90% | `node confidence.js prompt` |
| Planning | 90% | `node confidence.js planning` |
| Building | 90% | `node confidence.js build` |
| Testing | 90% | `node confidence.js testing` |
| Code Review | 90% | `node confidence.js review` |

**Universal Rule:** If confidence < 90%, iterate to improve. If still < 90% after max iterations, escalate to user.

---

## Phase 1: Prompt Engineering Confidence

### Calculation

```bash
node .claude/skills/building-features/scripts/confidence.js prompt \
  [clarity],[completeness],[testability]
```

**Formula:**
```
confidence = (clarity × 0.4) + (completeness × 0.4) + (testability × 0.2)
```

### Breakdown Components

| Component | Weight | Measures |
|-----------|--------|----------|
| **Clarity** | 40% | How well the requirement is understood |
| **Completeness** | 40% | All necessary information present |
| **Testability** | 20% | Can we define success criteria |

### Triggers for Low Confidence

| Issue | Trigger | Action |
|-------|---------|--------|
| Clarity < 90% | Ambiguous wording, multiple interpretations | Ask clarifying questions |
| Completeness < 90% | Missing acceptance criteria, edge cases unclear | Request more details |
| Testability < 90% | Can't define "done", success unclear | Define measurable outcomes |

### Iteration Limit

**Max iterations:** 3

**If still < 90% after 3 iterations:**
```
⚠️ ESCALATION: Requirement Clarity Stuck at [X]%

Options:
a) Proceed with current understanding (risky)
b) Ask more specific questions
c) User provides more detailed requirements
d) Break into smaller features
```

---

## Phase 2: Planning Confidence

### Calculation

```bash
node .claude/skills/building-features/scripts/confidence.js planning \
  [requirements],[codebase],[patterns],[integration],[edges]
```

**Formula:**
```
confidence = (requirements × 0.25) + (codebase × 0.25) + (patterns × 0.20) +
             (integration × 0.20) + (edges × 0.10)
```

### Breakdown Components

| Component | Weight | Measures |
|-----------|--------|----------|
| **Requirements Understanding** | 25% | How well we understand what to build |
| **Codebase Patterns** | 25% | Found similar patterns in codebase |
| **Patterns Knowledge** | 20% | Know best practices for this type |
| **Integration Clarity** | 20% | How it integrates with existing code |
| **Edge Cases** | 10% | Identified potential edge cases |

### Triggers for Low Confidence

| Issue | Trigger | Action |
|-------|---------|--------|
| Requirements < 90% | Requirement unclear or ambiguous | Ask user for clarification |
| Codebase < 90% | No similar patterns found | Scan deeper, research best practices |
| Patterns < 90% | Multiple conflicting approaches | Ask user which to use |
| Integration < 90% | Integration points unclear | Map dependencies, ask about constraints |
| Edges < 90% | Edge cases not identified | Brainstorm edge cases, research common issues |

### Iteration Limit

**Max iterations:** 5

**If still < 90% after 5 iterations:**
```
⚠️ ESCALATION: Planning Stuck at [X]%

Options:
a) Proceed anyway (not recommended)
b) Research more (what should I look into?)
c) User provides guidance on approach
d) Simplify scope
```

---

## Phase 3: Building Confidence

### Calculation

```bash
node .claude/skills/building-features/scripts/confidence.js build \
  [requirement_alignment],[code_quality],[edge_cases],[integration],[completeness]
```

**Formula:**
```
confidence = (requirement_alignment × 0.30) + (code_quality × 0.25) +
             (edge_cases × 0.20) + (integration × 0.15) + (completeness × 0.10)
```

### Breakdown Components

| Component | Weight | Measures |
|-----------|--------|----------|
| **Requirement Alignment** | 30% | Built what was asked for |
| **Code Quality** | 25% | Follows CLAUDE.md standards |
| **Edge Cases** | 20% | All edge cases handled |
| **Integration** | 15% | Integrates correctly with existing code |
| **Completeness** | 10% | Feature is complete, nothing missing |

### Triggers for Low Confidence

| Issue | Trigger | Root Cause | Action |
|-------|---------|------------|--------|
| Requirement Alignment < 90% | Doesn't match requirement | REQUIREMENT_UNCLEAR | Ask user for clarification |
| Code Quality < 90% | Violates CLAUDE.md standards | CODEBASE_UNCLEAR | Re-scan codebase, check CLAUDE.md |
| Edge Cases < 90% | Not all handled | APPROACH_ISSUE | Try alternative approach from plan |
| Integration < 90% | Doesn't integrate properly | PLAN_ISSUE | Return to Planning phase |
| Completeness < 90% | Feature incomplete | REQUIREMENT_UNCLEAR | Ask user what's missing |

### Root Cause Analysis

When confidence < 90%, builder identifies root cause:

| Root Cause | Meaning | Resolution |
|------------|---------|------------|
| `REQUIREMENT_UNCLEAR` | Requirement wasn't clear enough | Ask user for clarification |
| `CODEBASE_UNCLEAR` | Don't understand codebase patterns | Re-scan, check CLAUDE.md |
| `APPROACH_ISSUE` | Current approach isn't working | Try alternative from plan |
| `PLAN_ISSUE` | Plan was wrong/incomplete | Return to Planning phase |

### Iteration Limit

**Max iterations:** 5

**If still < 90% after 5 iterations:**
```
⚠️ ESCALATION: Build Stuck at [X]%

Options:
a) Proceed to testing (will catch issues there)
b) User reviews code and provides guidance
c) Start over with different approach
d) Simplify feature scope
```

---

## Phase 4: Testing Confidence

### Calculation

```bash
node .claude/skills/building-features/scripts/confidence.js testing \
  [playwright_pass_rate],[unit_test_pass_rate],[coverage],[edge_cases],[stability]
```

**Formula:**
```
confidence = (playwright_pass_rate × 0.35) + (unit_test_pass_rate × 0.25) +
             (coverage × 0.20) + (edge_cases × 0.15) + (stability × 0.05)
```

### Breakdown Components

| Component | Weight | Measures |
|-----------|--------|----------|
| **Playwright Pass Rate** | 35% | E2E tests passing (0-100%) |
| **Unit Test Pass Rate** | 25% | Unit tests passing (0-100%) |
| **Code Coverage** | 20% | % of code covered by tests |
| **Edge Cases Covered** | 15% | Edge cases have test coverage |
| **Test Stability** | 5% | Tests don't flake |

### Triggers for Low Confidence

| Issue | Trigger | Action |
|-------|---------|--------|
| Playwright < 90% | E2E tests failing | Analyze failures, fix bugs, re-test |
| Unit Tests < 90% | Unit tests failing | Fix failing tests |
| Coverage < 90% | Insufficient test coverage | Write more tests for uncovered code |
| Edge Cases < 90% | Edge cases not tested | Add tests for edge cases |
| Stability < 90% | Flaky tests | Fix flaky tests, improve test reliability |

### Bug Fixing Loop

When tests fail:

1. **Delegate to bug-analyzer** → Get root cause analysis
2. **Fix root cause** → Not symptom
3. **Re-run tests** → Verify fix
4. **Repeat** → Until all tests pass

Each bug fix is ONE iteration. Max 10 total iterations.

### Iteration Limit

**Max iterations:** 10 (across all bug fixes)

**If still < 90% after 10 iterations:**
```
⚠️ ESCALATION: Testing Stuck at [X]%

Options:
a) Accept current test state (document known issues)
b) User manually investigates failing tests
c) Adjust acceptance criteria
d) Continue fixing (override iteration limit)
```

---

## Phase 5: Code Review Confidence

### Calculation

```bash
node .claude/skills/building-features/scripts/confidence.js review \
  [code_style],[best_practices],[performance],[security],[maintainability]
```

**Formula:**
```
confidence = (code_style × 0.20) + (best_practices × 0.25) + (performance × 0.20) +
             (security × 0.25) + (maintainability × 0.10)
```

### Breakdown Components

| Component | Weight | Measures |
|-----------|--------|----------|
| **Code Style** | 20% | ESLint, Prettier, naming conventions |
| **Best Practices** | 25% | CLAUDE.md standards, Shopify best practices |
| **Performance** | 20% | No unnecessary loops, optimized code |
| **Security** | 25% | No XSS, injection risks, OWASP compliance |
| **Maintainability** | 10% | Function length, complexity, documentation |

### Quality Dimensions Checked

**All of these must be checked:**

✓ **Code style** - ESLint, Prettier compliance
✓ **Best practices** - CLAUDE.md standards followed
✓ **Performance** - No unnecessary operations, optimized
✓ **Security** - No vulnerabilities (XSS, injection, etc.)
✓ **Accessibility** - ARIA labels, keyboard navigation
✓ **Maintainability** - Function length < 50 lines, low complexity
✓ **Documentation** - Comments, JSDoc where appropriate
✓ **DRY principle** - No duplicate code

### Triggers for Low Confidence

| Issue | Trigger | Action |
|-------|---------|--------|
| Code Style < 90% | Formatting issues, naming violations | Run Prettier, fix naming |
| Best Practices < 90% | Violates CLAUDE.md standards | Apply standards (Tailwind, no inline styles) |
| Performance < 90% | Inefficient code | Optimize loops, reduce complexity |
| Security < 90% | Security vulnerability found | Fix vulnerability |
| Maintainability < 90% | Functions too long, poor naming | Refactor, improve names |

### Issue Severity

Issues are categorized by severity:

| Severity | Examples | Action |
|----------|----------|--------|
| **CRITICAL** | Security vulnerabilities, data loss risks | MUST fix before proceeding |
| **HIGH** | Best practice violations, performance issues | MUST fix before proceeding |
| **MEDIUM** | Code style issues, minor violations | Should fix, can document if blocked |
| **LOW** | Suggestions, improvements | Nice to have |

**Rule:** All CRITICAL and HIGH issues MUST be resolved to reach 90% confidence.

### Re-Testing After Review

**CRITICAL:** After code review optimizations, ALWAYS re-run tests.

If tests fail after code review:
- Code review broke something
- Send back to Build phase to fix
- Re-review after fix

### Iteration Limit

**Max iterations:** 3

**If still < 90% after 3 iterations:**
```
⚠️ ESCALATION: Code Review Stuck at [X]%

All CRITICAL and HIGH issues resolved.
Remaining are MEDIUM/LOW.

Options:
a) Accept current quality (document tech debt)
b) User manually reviews code
c) Continue refactoring (override iteration limit)
d) Ship as-is, address in future iteration
```

---

## Iteration Limits Summary

| Phase | Max Iterations | Reason for Limit |
|-------|----------------|------------------|
| Prompt Engineering | 3 | Requirements should stabilize quickly |
| Planning | 5 | More complex, needs exploration |
| Building | 5 | Implementation may need approach changes |
| Testing | 10 | Bug fixing can take multiple attempts |
| Code Review | 3 | Should be mostly right after testing |

**Why iteration limits?**
- Prevent infinite loops
- Force decision points
- Escalate to user when stuck
- Maintain token efficiency

---

## Escalation Decision Tree

When a phase is stuck at iteration limit with < 90% confidence:

```
START: Confidence < 90% at iteration limit
    ↓
Is this a REQUIREMENT issue?
    YES → Ask user for clarification → Restart phase
    NO → Continue
    ↓
Is this a CODEBASE issue?
    YES → Research deeper, check CLAUDE.md → Retry
    NO → Continue
    ↓
Is this an APPROACH issue?
    YES → Try alternative approach from plan → Retry
    NO → Continue
    ↓
Is this a PLAN issue?
    YES → Return to Planning phase
    NO → Continue
    ↓
ESCALATE TO USER with options:
    a) Proceed anyway (risky)
    b) Provide guidance
    c) Simplify scope
    d) Override iteration limit
```

---

## Confidence Calculation Examples

### Example 1: Prompt Engineering

**Inputs:**
- Clarity: 95%
- Completeness: 90%
- Testability: 85%

**Calculation:**
```
confidence = (95 × 0.4) + (90 × 0.4) + (85 × 0.2)
           = 38 + 36 + 17
           = 91%
```

**Result:** ✅ PASS (≥90%)

---

### Example 2: Planning (Low Confidence)

**Inputs:**
- Requirements: 95%
- Codebase: 70% ← LOW
- Patterns: 90%
- Integration: 85%
- Edges: 80%

**Calculation:**
```
confidence = (95 × 0.25) + (70 × 0.25) + (90 × 0.20) + (85 × 0.20) + (80 × 0.10)
           = 23.75 + 17.5 + 18 + 17 + 8
           = 84.25%
```

**Result:** ❌ FAIL (<90%)

**Root Cause:** Codebase patterns at 70% (need to scan deeper)

**Action:** Re-scan codebase for patterns, research best practices

---

### Example 3: Testing (All Passing)

**Inputs:**
- Playwright: 100% (5/5 passed)
- Unit Tests: 100% (10/10 passed)
- Coverage: 85%
- Edge Cases: 95%
- Stability: 100%

**Calculation:**
```
confidence = (100 × 0.35) + (100 × 0.25) + (85 × 0.20) + (95 × 0.15) + (100 × 0.05)
           = 35 + 25 + 17 + 14.25 + 5
           = 96.25%
```

**Result:** ✅ PASS (≥90%)

---

## Progressive Disclosure Strategy

**When to load this document:**
- Phase confidence < 90% and user asks "why?"
- User wants to understand confidence calculation
- Debugging why a phase is stuck
- Adjusting iteration limits

**When NOT to load:**
- Confidence ≥ 90% (just proceed)
- Workflow executing smoothly
- User hasn't asked about confidence

---

**End of Confidence System Documentation**

This document is loaded progressively - Claude reads it only when confidence details are needed.
