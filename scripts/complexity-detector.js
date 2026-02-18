#!/usr/bin/env node

/**
 * Complexity Detector
 *
 * Auto-detects feature complexity based on prompt analysis.
 *
 * Usage:
 *   node complexity-detector.js "Add wishlist button to product cards"
 *
 * Output:
 *   SIMPLE | MEDIUM | COMPLEX
 */

const prompt = process.argv[2];

if (!prompt) {
  console.error('Usage: node complexity-detector.js "<feature request>"');
  process.exit(1);
}

// Scoring factors (0-100 each)
let scores = {
  estimatedFiles: 0,
  estimatedLOC: 0,
  integrationPoints: 0,
  researchNeeded: 0,
  approachClarity: 0
};

// 1. Estimate Files Needed
const fileIndicators = {
  simple: ['change', 'update', 'fix typo', 'modify', 'color', 'text'],
  medium: ['add', 'create', 'new', 'implement', 'button', 'modal', 'form'],
  complex: ['system', 'engine', 'complete', 'full', 'redesign', 'refactor', 'architecture']
};

if (fileIndicators.complex.some(word => prompt.toLowerCase().includes(word))) {
  scores.estimatedFiles = 100; // 6+ files
} else if (fileIndicators.medium.some(word => prompt.toLowerCase().includes(word))) {
  scores.estimatedFiles = 50; // 3-5 files
} else {
  scores.estimatedFiles = 25; // 1-2 files
}

// 2. Estimate Lines of Code
const locIndicators = {
  simple: ['button', 'text', 'color', 'style', 'fix'],
  medium: ['feature', 'component', 'modal', 'form', 'add'],
  complex: ['system', 'engine', 'flow', 'process', 'complete']
};

if (locIndicators.complex.some(word => prompt.toLowerCase().includes(word))) {
  scores.estimatedLOC = 100; // 300+ lines
} else if (locIndicators.medium.some(word => prompt.toLowerCase().includes(word))) {
  scores.estimatedLOC = 50; // 50-300 lines
} else {
  scores.estimatedLOC = 25; // < 50 lines
}

// 3. Integration Points
const integrationKeywords = ['cart', 'checkout', 'account', 'api', 'database', 'metafield', 'app'];
const integrationCount = integrationKeywords.filter(word =>
  prompt.toLowerCase().includes(word)
).length;

if (integrationCount >= 3) {
  scores.integrationPoints = 100;
} else if (integrationCount >= 1) {
  scores.integrationPoints = 50;
} else {
  scores.integrationPoints = 0;
}

// 4. Research Needed
const researchKeywords = ['engine', 'algorithm', 'recommendation', 'search', 'filter', 'optimization'];
const needsResearch = researchKeywords.some(word =>
  prompt.toLowerCase().includes(word)
);

scores.researchNeeded = needsResearch ? 50 : 0;

// 5. Approach Clarity
const vagueKeywords = ['better', 'faster', 'improve', 'optimize', 'enhance'];
const isVague = vagueKeywords.some(word => prompt.toLowerCase().includes(word));

if (isVague) {
  scores.approachClarity = 100; // Unclear
} else if (prompt.split(' ').length < 5) {
  scores.approachClarity = 50; // Too brief
} else {
  scores.approachClarity = 0; // Clear
}

// Calculate overall complexity score
const weights = {
  estimatedFiles: 0.20,
  estimatedLOC: 0.20,
  integrationPoints: 0.20,
  researchNeeded: 0.20,
  approachClarity: 0.20
};

const complexityScore =
  scores.estimatedFiles * weights.estimatedFiles +
  scores.estimatedLOC * weights.estimatedLOC +
  scores.integrationPoints * weights.integrationPoints +
  scores.researchNeeded * weights.researchNeeded +
  scores.approachClarity * weights.approachClarity;

// Determine complexity level
let complexity;
if (complexityScore < 30) {
  complexity = 'SIMPLE';
} else if (complexityScore < 70) {
  complexity = 'MEDIUM';
} else {
  complexity = 'COMPLEX';
}

// Output
console.log(`
════════════════════════════════════════════════
COMPLEXITY DETECTION
════════════════════════════════════════════════

Prompt: "${prompt}"

Analysis:
────────────────────────────────────────────────
Estimated Files:      ${scores.estimatedFiles}% (×20%) = ${(scores.estimatedFiles * 0.2).toFixed(1)}
Estimated LOC:        ${scores.estimatedLOC}% (×20%) = ${(scores.estimatedLOC * 0.2).toFixed(1)}
Integration Points:   ${scores.integrationPoints}% (×20%) = ${(scores.integrationPoints * 0.2).toFixed(1)}
Research Needed:      ${scores.researchNeeded}% (×20%) = ${(scores.researchNeeded * 0.2).toFixed(1)}
Approach Clarity:     ${scores.approachClarity}% (×20%) = ${(scores.approachClarity * 0.2).toFixed(1)}
────────────────────────────────────────────────

Overall Complexity Score: ${complexityScore.toFixed(1)}%

Complexity Level: ${complexity}

Recommendation:
${complexity === 'SIMPLE' ? '→ Skip Prompt Engineering and Planning\n→ Go directly to Build phase' :
  complexity === 'MEDIUM' ? '→ Full workflow (all 5 phases)\n→ Prompt Engineering + Planning + Build + Test + Review' :
  '→ Full workflow with phase breakdown\n→ Plan will break this into multiple phases'}

════════════════════════════════════════════════
`);

// Exit code indicates complexity
// 0 = SIMPLE, 1 = MEDIUM, 2 = COMPLEX
process.exit(complexity === 'SIMPLE' ? 0 : complexity === 'MEDIUM' ? 1 : 2);
