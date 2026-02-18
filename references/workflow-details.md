# Workflow Details - Building Features Skill

This document contains detailed phase-by-phase instructions for the complete SDLC workflow.

**Parent Skill:** `building-features`

**Purpose:** Progressive disclosure - Claude reads this ONLY when detailed phase instructions are needed.

---

## Table of Contents

- [Phase 0: Complexity Detection](#phase-0-complexity-detection)
- [Phase 1: Prompt Engineering](#phase-1-prompt-engineering)
- [Phase 2: Planning](#phase-2-planning)
- [Phase 3: Building](#phase-3-building)
- [Phase 4: Testing](#phase-4-testing)
- [Phase 5: Code Review](#phase-5-code-review)
- [Phase 6: Compound Learning](#phase-6-compound-learning)
- [Phase 7: Final Approval & Git Commit](#phase-7-final-approval--git-commit)
- [Feedback Loop Summary](#feedback-loop-summary)

---

## Phase 0: Complexity Detection

### Step 0.1: Initialize Handoff Directory

```bash
# Clean and create handoff directory
bash .claude/scripts/init-handoff.sh
```

This creates `/tmp/build-feature/` for phase communication.

### Step 0.2: Detect Feature Complexity

```bash
node .claude/skills/building-features/scripts/complexity-detector.js "$ARGUMENTS"
```

**Based on output:**

**If SIMPLE:**
- Skip Prompt Engineering
- Skip Planning
- Go directly to Build Phase

**If MEDIUM or COMPLEX:**
- Full workflow (all 5 phases)

**Confirm with user:**
```
🔍 COMPLEXITY DETECTED: [SIMPLE/MEDIUM/COMPLEX]

Based on analysis:
- Estimated files: [N]
- Integration points: [list]
- Dependencies: [list]

Recommended workflow: [SIMPLE/FULL]

Is this correct? (yes/no/let me adjust)
```

If user confirms, proceed. If not, adjust based on their input.

---

## Phase 1: Prompt Engineering

**When to run:** Medium or Complex features only

**Goal:** Convert raw prompt into structured, unambiguous requirement

### Step 1.1: Delegate to Prompt Engineer

Use the `prompt-engineer` agent:

```
TASK: Structure this requirement

INPUT:
---
Raw Prompt: $ARGUMENTS
---

OUTPUT FILE: /tmp/build-feature/requirement.json

INSTRUCTIONS:
1. Auto-detect type (Feature/Bug/UI/Optimization)
2. Auto-detect complexity (Simple/Medium/Complex)
3. Structure requirement with clarity
4. Calculate requirement clarity confidence
5. Write result to OUTPUT FILE

JSON FORMAT:
{
  "type": "FEATURE|BUG|UI|OPTIMIZATION",
  "complexity": "SIMPLE|MEDIUM|COMPLEX",
  "description": "Clear description",
  "expected_result": "What success looks like",
  "acceptance_criteria": ["criterion 1", "criterion 2"],
  "test_scenarios": ["scenario 1", "scenario 2"],
  "approaches": ["approach 1", "approach 2"],
  "confidence": 92
}

CONTEXT RULE: Use ONLY the raw prompt above. Do NOT read conversation history.

Confidence gate: ≥ 90%
Max iterations: 3
```

### Step 1.2: Read & Display Output

```bash
# Read the requirement file
cat /tmp/build-feature/requirement.json | jq '.'
```

Extract and display:
- Type
- Complexity
- Description
- Confidence score

### Step 1.3: Confidence Check

```
📊 REQUIREMENT CLARITY: [X]%

Threshold: 90%
Status: [PASS/FAIL]
```

**If < 90%:**
- Prompt engineer asks clarifying questions
- User answers
- Re-calculate clarity
- Max 3 iterations

**If still < 90% after 3 iterations:**
```
⚠️ ESCALATION: Requirement Clarity Stuck at [X]%

After 3 iterations, still below 90%.

Current gaps:
- [Gap 1]
- [Gap 2]

Options:
a) Proceed with current understanding (risky)
b) Let me ask more specific questions
c) You provide more detailed requirements
d) Break this into smaller features

What would you like to do?
```

**If ≥ 90%:**
✅ Proceed to Step 1.4 (User Approval)

### Step 1.4: Request User Approval

**CRITICAL:** Show the structured requirement to user and request approval.

```
📋 REQUIREMENT APPROVAL REQUIRED

[Display complete requirement from requirement.json]

Do you approve this requirement to proceed to planning?

Options:
- yes - Approve and proceed to planning phase
- no - Reject and tell me what's wrong
- modify - Request specific changes

What would you like to do?
```

**If user approves (yes):**
✅ Proceed to Phase 2

**If user rejects (no):**
- Ask what's wrong
- Update requirement based on feedback
- Re-calculate confidence
- Request approval again
- Max 3 iterations

**If user wants modifications (modify):**
- Ask for specific changes
- Apply modifications
- Re-calculate confidence if needed
- Request approval again
- Max 3 iterations

---

## Phase 2: Planning

**When to run:** Medium or Complex features only

**Goal:** Create detailed, executable plan with TODOs

### Step 2.1: Delegate to Planner

Use the `planner` agent:

```
TASK: Create detailed implementation plan

INPUT FILE: /tmp/build-feature/requirement.json

OUTPUT FILE: /tmp/build-feature/plan.md

INSTRUCTIONS:
1. Read requirement from INPUT FILE
2. Scan codebase for similar patterns
3. Research best practices
4. Identify integration points
5. Plan for edge cases
6. Create step-by-step TODOs
7. If COMPLEX: Break into phases
8. Write plan to OUTPUT FILE

PLAN FORMAT (Markdown):
---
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
---

CONTEXT RULE: Read ONLY requirement.json and codebase files. Do NOT read conversation history.

Confidence gate: ≥ 90%
Max iterations: 5
```

### Step 2.2: Read & Display Plan

```bash
# Read the plan
cat /tmp/build-feature/plan.md
```

Display plan to user with confidence score.

### Step 2.3: Confidence Check

Run confidence calculator:

```bash
node .claude/skills/building-features/scripts/confidence.js planning \
  [requirements],[codebase],[patterns],[integration],[edges]
```

Display output:

```
📊 PLANNING CONFIDENCE CALCULATION

Overall Confidence: [X]%
Threshold: 90%
Status: [PASS/FAIL]

Breakdown:
- Requirements understanding: [X]%
- Codebase patterns found: [X]%
- Integration clarity: [X]%
- Edge cases identified: [X]%
- Execution sequence: [X]%
```

**If < 90%:**

Triggers:
- ❌ Requirements unclear → Ask user for clarification
- ❌ No similar patterns found → Scan codebase deeper, research best practices
- ❌ Multiple conflicting approaches → Ask user which to use
- ❌ Dependencies unclear → Map dependencies, ask about constraints

Iterate and re-calculate. Max 5 iterations.

**If still < 90% after 5 iterations:**
```
⚠️ ESCALATION: Planning Stuck at [X]%

After 5 iterations, confidence still below 90%.

Current confidence: [X]%
Blocking issues:
- [Issue 1]
- [Issue 2]

Options:
a) Proceed anyway (not recommended)
b) Let me research more (what should I look into?)
c) You provide guidance on approach
d) Simplify scope

What would you like to do?
```

**If ≥ 90%:**

Show plan to user:

```
📋 IMPLEMENTATION PLAN
━━━━━━━━━━━━━━━━━━━━

[Display plan details from plan.md]

Plan Confidence: [X]% ✅

Approve this plan? (yes/no/modify)
```

If approved → ✅ Proceed to Phase 3

---

## Phase 3: Building

**When to run:** All features (Simple skip to here directly)

**Goal:** Implement feature according to plan (or directly for simple features)

### Step 3.1: Delegate to Builder

Use the `builder` agent:

```
TASK: Implement the feature

INPUT FILES:
- /tmp/build-feature/plan.md (if Medium/Complex)
- /tmp/build-feature/requirement.json (if Simple OR as reference)

OUTPUT FILE: /tmp/build-feature/build-summary.json

INSTRUCTIONS:
1. Read plan/requirement from INPUT FILES
2. Execute TODOs systematically
3. Follow CLAUDE.md coding standards
4. Handle all edge cases
5. Self-assess alignment
6. Write summary to OUTPUT FILE

BUILD SUMMARY FORMAT (JSON):
{
  "files_created": [
    {"path": "sections/wishlist.liquid", "lines": 245, "purpose": "Wishlist display section"}
  ],
  "files_modified": [
    {"path": "sections/header.liquid", "changes": "Added wishlist icon to header"}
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

CONTEXT RULE: Read ONLY plan.md/requirement.json and codebase files. Do NOT read conversation history.

Confidence gate: ≥ 90%
Max iterations: 5

If confidence < 90%, analyze WHY:
- Requirement unclear? → Ask user
- Codebase patterns unclear? → Re-scan
- Approach not optimal? → Try alternative from plan
- Plan not optimal? → Return to Planning phase
```

### Step 3.2: Read & Display Build Summary

```bash
# Read the build summary
cat /tmp/build-feature/build-summary.json | jq '.'
```

Display:
- Files created (with line counts)
- Files modified (with change summary)
- Integration points
- Edge cases handled
- Confidence score

### Step 3.3: Confidence Check

Run confidence calculator:

```bash
node .claude/skills/building-features/scripts/confidence.js build \
  [requirement_alignment],[code_quality],[edge_cases],[integration],[completeness]
```

Display output:

```
📊 BUILD CONFIDENCE CALCULATION

Overall Confidence: [X]%
Threshold: 90%
Status: [PASS/FAIL]

Breakdown:
- Requirement alignment: [X]%
- Code quality: [X]%
- Edge cases handled: [X]%
- Integration correctness: [X]%
- Feature completeness: [X]%
```

**If < 90%:**

Builder analyzes WHY confidence is low:

```
🔍 ANALYZING LOW CONFIDENCE

Current: [X]%
Gap analysis:
- Requirement alignment: [X]% → [Issue if <90]
- Code quality: [X]% → [Issue if <90]
- Edge cases: [X]% → [Issue if <90]
- Integration: [X]% → [Issue if <90]
- Completeness: [X]% → [Issue if <90]

Root cause: [REQUIREMENT_UNCLEAR/CODEBASE_UNCLEAR/APPROACH_ISSUE/PLAN_ISSUE]
```

**Based on root cause:**

| Root Cause | Action |
|------------|--------|
| `REQUIREMENT_UNCLEAR` | Ask user for clarification |
| `CODEBASE_UNCLEAR` | Re-scan codebase for patterns, check CLAUDE.md |
| `APPROACH_ISSUE` | Try alternative approach from plan |
| `PLAN_ISSUE` | Return to Planning phase (plan was wrong) |

Iterate and re-calculate. Max 5 iterations.

**If still < 90% after 5 iterations:**
```
⚠️ ESCALATION: Build Stuck at [X]%

After 5 iterations, confidence still below 90%.

Current state:
- Files created: [list]
- Main issue: [description]
- Attempted solutions: [list]

The build is functional but confidence indicates issues.

Options:
a) Proceed to testing anyway (will catch issues there)
b) You review the code and provide guidance
c) Start over with different approach
d) Simplify feature scope

What would you like to do?
```

**If ≥ 90%:**

Show summary:

```
✅ BUILD COMPLETE
━━━━━━━━━━━━━━━

Build Confidence: [X]% ✅

Files Created: [N]
[List files with line counts from build-summary.json]

Files Modified: [N]
[List files with change summary from build-summary.json]

Integration Points:
✓ [Integration 1]
✓ [Integration 2]

Edge Cases Handled:
✓ [Edge case 1]
✓ [Edge case 2]

Ready for testing.
```

✅ Proceed to Phase 4

---

## Phase 4: Testing

**Goal:** Comprehensive testing with Playwright + Unit tests, bug-free feature

This phase has 4 sub-agents working together:
1. **Test Strategist** - Decides what testing is needed
2. **Playwright Tester** - E2E testing (when needed)
3. **Unit Tester** - Function-level testing
4. **Bug Analyzer** - Root cause analysis for failures

### Step 4.1: Delegate to Test Strategist

Use the `test-strategist` agent:

```
TASK: Determine testing strategy

INPUT FILE: /tmp/build-feature/build-summary.json

OUTPUT FILE: /tmp/build-feature/test-strategy.json

INSTRUCTIONS:
1. Read build summary from INPUT FILE
2. Analyze files created/modified
3. Determine what testing is needed
4. Write strategy to OUTPUT FILE

TEST STRATEGY FORMAT (JSON):
{
  "playwright_needed": true,
  "playwright_reason": "User interactions with wishlist button, LocalStorage persistence",
  "playwright_scenarios": [
    "Add product to wishlist from product card",
    "Remove product from wishlist",
    "Check persistence after page reload",
    "Handle duplicate product addition",
    "Empty wishlist state display"
  ],
  "unit_tests_needed": false,
  "unit_tests_reason": "No pure functions, all DOM/storage manipulation",
  "other_testing": ["Visual regression for button placement"],
  "estimated_test_count": 5,
  "estimated_coverage": 85
}

CONTEXT RULE: Read ONLY build-summary.json. Do NOT read conversation history.
```

### Step 4.2: Read & Display Strategy

```bash
cat /tmp/build-feature/test-strategy.json | jq '.'
```

Display:

```
📋 TEST STRATEGY
━━━━━━━━━━━━━━━

Playwright Testing: [YES/NO]
Reason: [why/why not]
Test scenarios: [list if yes]

Unit Testing: [YES/NO]
Functions to test: [list if yes]

Other Testing: [list]

Estimated test count: [N]
Estimated coverage: [X]%
```

### Step 4.3: Execute Testing (Parallel)

**If Playwright needed:**

Delegate to `playwright-tester` agent:

```
TASK: Write and run Playwright tests

INPUT FILE: /tmp/build-feature/test-strategy.json

OUTPUT FILE: /tmp/build-feature/test-results.json (partial)

INSTRUCTIONS:
1. Read test strategy from INPUT FILE
2. Read build summary for context
3. Write Playwright tests for scenarios
4. Store tests in: tests/e2e/[feature-name].spec.js
5. Run tests and report results
6. Write results to OUTPUT FILE

TEST RESULTS FORMAT (JSON):
{
  "playwright": {
    "tests_run": 5,
    "passed": 5,
    "failed": 0,
    "test_details": [...]
  },
  "unit": null,
  "overall_pass_rate": 100,
  "bugs_found": []
}

CONTEXT RULE: Read ONLY test-strategy.json and build-summary.json. Do NOT read conversation history.

Max iterations: 10 (bug fixing loop)
```

**If Unit tests needed:**

Delegate to `unit-tester` agent:

```
TASK: Write and run unit tests

INPUT FILE: /tmp/build-feature/test-strategy.json

OUTPUT FILE: /tmp/build-feature/test-results.json (append to existing)

INSTRUCTIONS:
1. Read test strategy
2. Write unit tests for functions
3. Store tests in: tests/unit/[file-name].test.js
4. Run tests and append results to OUTPUT FILE

CONTEXT RULE: Read ONLY test-strategy.json. Do NOT read conversation history.

Max iterations: 10
```

### Step 4.4: Read & Display Test Results

```bash
cat /tmp/build-feature/test-results.json | jq '.'
```

Display:

```
🧪 TEST RESULTS
━━━━━━━━━━━━━━

Playwright Tests:
✓ Passed: [N]
✗ Failed: [N]
Total: [N]

Unit Tests:
✓ Passed: [N]
✗ Failed: [N]
Total: [N]

Overall Pass Rate: [X]%
```

### Step 4.5: Bug Fixing Loop (If Failures)

**If any tests failed:**

For EACH failure, delegate to `bug-analyzer` agent:

```
TASK: Analyze test failure and find root cause

INPUT:
---
Test Results: [from test-results.json]
Build Summary: [from build-summary.json]
Specific Failure: [test name and error]
---

OUTPUT: Bug analysis with fix recommendation

INSTRUCTIONS:
1. Analyze the test failure
2. Find ROOT CAUSE (not symptom)
3. Suggest proper fix
4. Explain why this fix addresses root cause

BUG ANALYSIS FORMAT:
{
  "test": "[test name]",
  "symptom": "[what failed]",
  "root_cause": "[actual underlying issue]",
  "fix_required": {
    "file": "[file path]",
    "location": "[line numbers]",
    "change": "[what needs to change]",
    "rationale": "[why this fixes root cause]"
  },
  "priority": "CRITICAL|HIGH|MEDIUM|LOW"
}

CONTEXT RULE: Use ONLY test results and build summary. Do NOT read conversation history.
```

**Fix bugs ONE AT A TIME:**

Send to `builder` agent:

```
TASK: Fix this bug

INPUT:
---
Bug Analysis: [from bug-analyzer]
Build Summary: [from build-summary.json]
---

INSTRUCTIONS:
- Fix root cause, not symptom
- Don't break anything else
- Update build-summary.json if needed

CONTEXT RULE: Use ONLY bug analysis and build summary.
```

After fix → **Re-run tests** → Check if fixed

Repeat for next bug until all tests pass.

### Step 4.6: Confidence Check

After all tests pass:

```bash
node .claude/skills/building-features/scripts/confidence.js testing \
  [playwright_pass_rate],[unit_test_pass_rate],[coverage],[edge_cases],[stability]
```

```
📊 TESTING CONFIDENCE CALCULATION

Overall Confidence: [X]%
Threshold: 90%
Status: [PASS/FAIL]

Breakdown:
- Playwright tests: [X]% pass rate
- Unit tests: [X]% pass rate
- Code coverage: [X]%
- Edge cases covered: [X]%
- Test stability: [X]%
```

**If < 90%:**
- More tests needed?
- Flaky tests to fix?
- Coverage gaps?

Iterate. Max 10 iterations total (across all test fixes).

**If still < 90% after 10 iterations:**
```
⚠️ ESCALATION: Testing Stuck at [X]%

After 10 iterations (bug fixes), confidence still below 90%.

Current state:
- Tests passing: [N]/[Total]
- Remaining issues: [list]
- Attempts made: [summary]

Options:
a) Accept current test state (document known issues)
b) You manually investigate failing tests
c) Adjust acceptance criteria
d) Continue fixing (override iteration limit)

What would you like to do?
```

**If ≥ 90%:**

```
✅ TESTING COMPLETE
━━━━━━━━━━━━━━━━━

Testing Confidence: [X]% ✅

Playwright: [N]/[N] passed
Unit Tests: [N]/[N] passed
Coverage: [X]%

All tests passing. Feature is functionally correct.

Ready for code review.
```

### Step 4.7: Auto-Cleanup Test Artifacts

**IMPORTANT: After all tests pass successfully**

Remove test files and coverage reports before proceeding to code review:

```bash
# Remove test directory (E2E and unit tests)
rm -rf tests/

# Remove coverage reports
rm -rf coverage/

echo "✅ Test artifacts cleaned"
```

**Why cleanup?**
- `tests/` contains 100+ test files (~50MB+) - not production code
- `coverage/` contains HTML reports and JSON data - diagnostic only
- These should never be committed to git
- Keeps repository clean and git history focused on actual code

**What remains:**
- ✅ Source code files (all your actual implementation)
- ✅ Configuration changes (tailwind.config.js, package.json)
- ❌ Test files (deleted)
- ❌ Coverage reports (deleted)

✅ Proceed to Phase 5

---

## Phase 5: Code Review

**Goal:** Production-ready, optimized, maintainable code

### Step 5.1: Delegate to Code Reviewer

Use the `code-reviewer` agent:

```
TASK: Review and optimize code

INPUT FILES:
- /tmp/build-feature/build-summary.json
- /tmp/build-feature/test-results.json

OUTPUT FILE: /tmp/build-feature/review-report.json

INSTRUCTIONS:
1. Read build summary and test results from INPUT FILES
2. Review all files created/modified
3. Check all quality dimensions
4. Apply optimizations
5. Re-run tests to verify nothing broke
6. Write report to OUTPUT FILE

REVIEW REPORT FORMAT (JSON):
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
    "Simplified conditional logic in wishlist.js",
    "Improved variable naming for clarity"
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

CHECK ALL OF:
✓ Code style (ESLint, Prettier)
✓ Best practices (CLAUDE.md standards)
✓ Performance (unnecessary loops, large files)
✓ Security (XSS, injection risks)
✓ Accessibility (ARIA labels, keyboard nav)
✓ Maintainability (function length, complexity)
✓ Documentation (comments, JSDoc)
✓ DRY principle (duplicate code)

CONTEXT RULE: Read ONLY build-summary.json and test-results.json. Do NOT read conversation history.

Confidence gate: ≥ 90%
Max iterations: 3
```

### Step 5.2: Read & Display Review Report

```bash
cat /tmp/build-feature/review-report.json | jq '.'
```

Display:

```
👁️ CODE REVIEW REPORT
━━━━━━━━━━━━━━━━━━━

Files Reviewed: [N]

Issues Found:
- CRITICAL: [N]
- HIGH: [N]
- MEDIUM: [N]
- LOW: [N]

Optimizations Applied:
✓ [Optimization 1]
✓ [Optimization 2]

Code Quality Score: [X]%
```

### Step 5.3: Re-Test After Code Review

**ALWAYS re-test after code review changes:**

```
🔄 RE-TESTING AFTER CODE REVIEW

Running all tests again...

Playwright: [N]/[N] passed
Unit Tests: [N]/[N] passed
```

**If tests fail:**
- Analyze: Did code review break something?
- Send back to Build phase to fix
- Re-review after fix
- Loop until tests pass

**If tests pass:**
Proceed to confidence check

### Step 5.4: Confidence Check

```bash
node .claude/skills/building-features/scripts/confidence.js review \
  [code_style],[best_practices],[performance],[security],[maintainability]
```

```
📊 CODE REVIEW CONFIDENCE CALCULATION

Overall Confidence: [X]%
Threshold: 90%
Status: [PASS/FAIL]

Breakdown:
- Code style: [X]%
- Best practices: [X]%
- Performance: [X]%
- Security: [X]%
- Maintainability: [X]%
```

**If < 90%:**
- Apply more optimizations
- Fix remaining issues
- Re-test
- Max 3 iterations

**If still < 90% after 3 iterations:**
```
⚠️ ESCALATION: Code Review Stuck at [X]%

After 3 iterations, code quality still below 90%.

Remaining issues:
- [Issue 1]
- [Issue 2]

All CRITICAL and HIGH issues resolved.
Remaining are MEDIUM/LOW.

Options:
a) Accept current quality (document tech debt)
b) You manually review code
c) Continue refactoring (override iteration limit)
d) Ship as-is, address in future iteration

What would you like to do?
```

**If ≥ 90%:**

```
✅ CODE REVIEW COMPLETE
━━━━━━━━━━━━━━━━━━━━━

Code Quality: [X]% ✅

All checks passed:
✓ Style
✓ Best practices
✓ Performance
✓ Security
✓ Accessibility
✓ Maintainability
✓ Documentation
✓ DRY

Tests still passing after optimizations.

Feature is production-ready.
```

✅ Proceed to Phase 6

---

## Phase 6: Compound Learning

**Goal:** Capture learnings so next feature is faster/better

### Step 6.1: Collect Learnings from Each Phase

**Ask Prompt Engineer (if used):**
```
What did you learn about structuring this type of requirement?
Any patterns in how the user describes features?
Any common clarification questions?
```

**Ask Planner (if used):**
```
What architectural decisions were made?
What patterns did you discover in the codebase?
What integration approach worked well?
Any gotchas for next time?
```

**Ask Builder:**
```
What implementation patterns worked well?
What edge cases were tricky?
What would you do differently next time?
Any new patterns to document?
```

**Ask Test Strategist/Testers:**
```
What test scenarios should we remember?
What bugs were common/surprising?
What testing patterns worked well?
```

**Ask Code Reviewer:**
```
What optimizations were most impactful?
What quality issues were common?
What best practices should be emphasized?
```

### Step 6.2: Capture to Memory Files

Write learnings to appropriate files:

**.claude/memory/prompts/learned-patterns.md**
```markdown
### [YYYY-MM-DD] Feature: [Name]

Pattern: [What we learned about requirements]
Example: [Specific example]
Next time: [Guidance for future]
```

**.claude/memory/planning/architecture-decisions.md**
```markdown
### [YYYY-MM-DD] Feature: [Name]

Decision: [What architectural choice was made]
Context: [Why this choice]
Pattern: [Codebase pattern used]
Integration: [How it integrates]
Reference: [File locations]
```

**.claude/memory/building/implementation-patterns.md**
```markdown
### [YYYY-MM-DD] Feature: [Name]

Pattern: [Implementation pattern used]
Code Example:
```[language]
[Code snippet]
```
When to use: [Guidance]
Avoid: [Anti-patterns]
Files: [Locations]
```

**.claude/memory/testing/playwright-scenarios.md** (if Playwright used)
```markdown
### [YYYY-MM-DD] Feature: [Name]

Test Scenario: [Description]
Code:
```javascript
[Playwright test code]
```
Coverage: [What it tests]
Edge cases: [What to remember]
```

**.claude/memory/testing/common-bugs.md**
```markdown
### [YYYY-MM-DD] Feature: [Name]

Bug: [Description]
Root Cause: [Actual cause]
Symptom: [How it manifested]
Fix: [What fixed it]
Prevention: [How to avoid next time]
```

**.claude/memory/review/optimization-patterns.md**
```markdown
### [YYYY-MM-DD] Feature: [Name]

Optimization: [What was optimized]
Before: [Code/metric before]
After: [Code/metric after]
Impact: [Performance/quality gain]
Pattern: [When to apply this]
```

### Step 6.3: Confirm Learnings Captured

```
🧠 COMPOUND LEARNING CAPTURED
━━━━━━━━━━━━━━━━━━━━━━━━━━

Learnings saved to:
✓ .claude/memory/prompts/learned-patterns.md
✓ .claude/memory/planning/architecture-decisions.md
✓ .claude/memory/building/implementation-patterns.md
✓ .claude/memory/testing/playwright-scenarios.md
✓ .claude/memory/testing/common-bugs.md
✓ .claude/memory/review/optimization-patterns.md

These will be read by agents next time to:
- Start with higher understanding
- Avoid known pitfalls
- Apply proven patterns
- Build faster and better

The system just got smarter! 🚀
```

---

## Phase 7: Final Approval & Git Commit

### Step 7.1: Present Complete Summary

```
═══════════════════════════════════════════════════════
✅ FEATURE COMPLETE - PRODUCTION READY
═══════════════════════════════════════════════════════

Feature: $ARGUMENTS

📊 CONFIDENCE SCORES (All ≥90%)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[If Medium/Complex:]
Requirement Clarity:  [X]% ✅
Planning:            [X]% ✅

Build:               [X]% ✅
Testing:             [X]% ✅
Code Quality:        [X]% ✅

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📁 FILES CREATED/MODIFIED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Created: [N] files
[List with line counts from build-summary.json]

Modified: [N] files
[List with change summary from build-summary.json]

Total lines changed: [N]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧪 TESTING SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Playwright Tests: [N]/[N] passed
Unit Tests: [N]/[N] passed
Code Coverage: [X]%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👁️ CODE REVIEW SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Code style: PASSED
✓ Best practices: PASSED
✓ Performance: OPTIMIZED
✓ Security: PASSED
✓ Accessibility: PASSED
✓ Maintainability: PASSED
✓ Documentation: PASSED

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📈 ITERATION SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[If Medium/Complex:]
Phase 1 (Prompt):     [N] iterations
Phase 2 (Planning):   [N] iterations
Phase 3 (Build):      [N] iterations
Phase 4 (Testing):    [N] iterations, [N] bugs fixed
Phase 5 (Review):     [N] iterations

Total phases: [N]
Total iterations: [N]

[If Simple:]
Direct build (simple feature)
Testing: [N] iterations
Review: [N] iterations

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧠 LEARNING CAPTURED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Implementation patterns documented
✓ Test scenarios saved
✓ Common bugs recorded
✓ Optimizations captured

Next similar feature will be faster and better!

═══════════════════════════════════════════════════════
```

### Step 7.2: Request Git Commit Approval

```
📝 READY TO COMMIT

The feature is complete and production-ready.

Proposed commit message:

"""
[Feature Type]: [Short description]

[Detailed description of what was built]

Changes:
- Created [N] files
- Modified [N] files
- Added [feature/capability]
- Tests: [N] Playwright, [N] unit

All tests passing. Code reviewed and optimized.

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
"""

Should I create this commit? (yes/no/modify message)
```

**If yes:**
```bash
git add [list of files]
git commit -m "$(cat <<'EOF'
[Commit message here]
EOF
)"
```

**If no:**
- Don't commit
- User can commit manually later

### Step 7.3: Done!

```
🎉 FEATURE SHIPPED!

The feature has been built with optimal token efficiency:
✅ Properly planned
✅ Well implemented
✅ Thoroughly tested
✅ Code reviewed
✅ Optimized
✅ Ready for production

Git committed: [yes/no]

Next steps:
1. Review changes if desired
2. Test in dev environment
3. Deploy to staging
4. Deploy to production

The system learned from this feature and will be
smarter next time! 🧠🚀
```

---

## Feedback Loop Summary

Throughout the workflow, these feedback loops exist:

```
Testing → Builder
(fix bugs, re-test)

Code Review → Testing
(verify changes, re-test)

Code Review → Builder
(if tests fail after review)

Builder → Planner
(if plan was wrong)

Planner → Prompt Engineer
(if requirements unclear)

All phases → User
(if stuck at iteration limit)
```

---

**End of Workflow Details**

This document is loaded progressively - Claude reads sections only when needed during workflow execution.
