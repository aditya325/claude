#!/usr/bin/env node

/**
 * Confidence Calculator for build-feature system
 *
 * Calculates objective confidence scores for all 5 phases.
 *
 * Usage:
 *   node confidence.js <phase> <scores>
 *
 * Phases: prompt | planning | build | testing | review
 *
 * Examples:
 *   node confidence.js prompt 100,90,85
 *   node confidence.js planning 100,90,85,75,70
 *   node confidence.js build 95,85,90,80,92
 *   node confidence.js testing 100,95,85,90,88
 *   node confidence.js review 95,90,88,92,85
 */

// Weight configurations for each phase
const WEIGHTS = {
  prompt: {
    completeness: 0.40,
    clarity: 0.40,
    testability: 0.20
  },
  planning: {
    requirementsUnderstanding: 0.25,
    codebasePatternsFound: 0.25,
    integrationClarity: 0.20,
    edgeCasesIdentified: 0.15,
    executionSequence: 0.15
  },
  build: {
    requirementAlignment: 0.30,
    codeQuality: 0.25,
    edgeCasesHandled: 0.20,
    integrationCorrectness: 0.15,
    featureCompleteness: 0.10
  },
  testing: {
    playwrightTests: 0.30,
    unitTests: 0.25,
    codeCoverage: 0.20,
    edgeCasesCovered: 0.15,
    testStability: 0.10
  },
  review: {
    codeStyle: 0.20,
    bestPractices: 0.25,
    performance: 0.20,
    security: 0.20,
    maintainability: 0.15
  }
};

function calculateWeightedAverage(scores, weights) {
  const keys = Object.keys(weights);

  if (scores.length !== keys.length) {
    throw new Error(`Expected ${keys.length} scores, got ${scores.length}`);
  }

  let total = 0;
  const breakdown = {};

  keys.forEach((key, index) => {
    const score = scores[index];
    const weight = weights[key];
    const contribution = score * weight;

    breakdown[key] = {
      score,
      weight: weight * 100,
      contribution: contribution.toFixed(2)
    };

    total += contribution;
  });

  return {
    confidence: Math.round(total * 100) / 100,
    breakdown,
    threshold: 90,
    passed: total >= 90
  };
}

function formatResult(phase, result) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`${phase.toUpperCase()} CONFIDENCE CALCULATION`);
  console.log('='.repeat(60));
  console.log();

  console.log('Breakdown:');
  console.log('-'.repeat(60));

  Object.entries(result.breakdown).forEach(([key, data]) => {
    const status = data.score >= 90 ? '✓' : data.score >= 75 ? '⚠️' : '✗';
    console.log(`${key.padEnd(30)} ${data.score}% (×${data.weight}%) = ${data.contribution} ${status}`);
  });

  console.log('-'.repeat(60));
  console.log();

  const statusIcon = result.passed ? '✅' : '❌';
  const statusText = result.passed ? 'PASSED' : 'FAILED';

  console.log(`Overall Confidence: ${result.confidence}% ${statusIcon}`);
  console.log(`Threshold: ${result.threshold}%`);
  console.log(`Status: ${statusText}`);
  console.log();

  if (!result.passed) {
    const deficit = result.threshold - result.confidence;
    console.log(`⚠️  Need ${deficit.toFixed(2)}% more to reach threshold`);
    console.log();

    // Suggest which areas to improve
    console.log('Suggestions to improve:');
    const lowScores = Object.entries(result.breakdown)
      .filter(([_, data]) => data.score < 90)
      .sort((a, b) => (b[1].weight - a[1].weight)); // Sort by weight (impact)

    lowScores.forEach(([key, data]) => {
      const improvement = 90 - data.score;
      const impact = (improvement * data.weight / 100).toFixed(2);
      console.log(`  • Improve ${key} by ${improvement}% → +${impact}% overall`);
    });
  }

  console.log('='.repeat(60));
  console.log();
}

// Convert verification metrics to scores
function metricsToScores(metrics) {
  const scores = {};

  // Validation passed: binary
  scores.validation = metrics.validationPassed ? 100 : 0;

  // ESLint errors: 0=100%, 1-5=80%, 6-10=60%, 11+=40%
  if (metrics.eslintErrors === 0) scores.eslint = 100;
  else if (metrics.eslintErrors <= 5) scores.eslint = 80;
  else if (metrics.eslintErrors <= 10) scores.eslint = 60;
  else scores.eslint = 40;

  // Prettier errors: 0=100%, 1-3=85%, 4-7=70%, 8+=50%
  if (metrics.prettierErrors === 0) scores.prettier = 100;
  else if (metrics.prettierErrors <= 3) scores.prettier = 85;
  else if (metrics.prettierErrors <= 7) scores.prettier = 70;
  else scores.prettier = 50;

  // File size warnings: 0=100%, 1=95%, 2-3=85%, 4+=70%
  if (metrics.fileSizeWarnings === 0) scores.fileSize = 100;
  else if (metrics.fileSizeWarnings === 1) scores.fileSize = 95;
  else if (metrics.fileSizeWarnings <= 3) scores.fileSize = 85;
  else scores.fileSize = 70;

  // Complexity: <30=100%, 30-50=90%, 50-70=80%, 70-100=70%, >100=50%
  if (metrics.complexity < 30) scores.complexity = 100;
  else if (metrics.complexity < 50) scores.complexity = 90;
  else if (metrics.complexity < 70) scores.complexity = 80;
  else if (metrics.complexity < 100) scores.complexity = 70;
  else scores.complexity = 50;

  return scores;
}

// Format verification justification
function formatVerification(metrics, scores) {
  console.log('Verification Results:');
  console.log('-'.repeat(60));

  const validIcon = metrics.validationPassed ? '✅' : '❌';
  console.log(`CLAUDE.md validation: ${validIcon} ${metrics.validationPassed ? 'PASSED' : 'FAILED'} (${scores.validation}%)`);
  console.log(`ESLint errors: ${metrics.eslintErrors} (${scores.eslint}%)`);
  console.log(`Prettier errors: ${metrics.prettierErrors} (${scores.prettier}%)`);
  console.log(`File size warnings: ${metrics.fileSizeWarnings} (${scores.fileSize}%)`);
  console.log(`Avg complexity: ${metrics.complexity}/file (${scores.complexity}%)`);
  console.log();
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].substring(2);
      const value = args[i + 1];

      // Convert boolean strings
      if (value === 'true') flags[key] = true;
      else if (value === 'false') flags[key] = false;
      // Convert numbers
      else if (!isNaN(value)) flags[key] = parseFloat(value);
      // Keep as string
      else flags[key] = value;

      i++; // Skip the value
    }
  }
  return flags;
}

function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error('Usage: node confidence.js <phase> <scores|flags>');
    console.error('  phase: prompt | planning | build | testing | review');
    console.error();
    console.error('Mode 1: Manual scores (for prompt, planning)');
    console.error('  scores: comma-separated list of scores (0-100)');
    console.error('  Example: node confidence.js prompt 100,90,85');
    console.error();
    console.error('Mode 2: Verified metrics (for build, review)');
    console.error('  flags: --validation-passed true --eslint-errors 0 ...');
    console.error('  Example: node confidence.js build \\');
    console.error('    --validation-passed true \\');
    console.error('    --eslint-errors 0 \\');
    console.error('    --prettier-errors 0 \\');
    console.error('    --file-size-warnings 1 \\');
    console.error('    --complexity 68');
    process.exit(1);
  }

  const phase = args[0].toLowerCase();

  // Validate phase
  if (!WEIGHTS[phase]) {
    console.error(`Error: Unknown phase "${phase}"`);
    console.error('Valid phases: prompt, planning, build, testing, review');
    process.exit(1);
  }

  try {
    let scores;
    let verificationMetrics;

    // Check if using verified mode (flags) or manual mode (scores)
    if (args[1].startsWith('--')) {
      // Verified mode: parse flags
      const flags = parseFlags(args.slice(1));

      verificationMetrics = {
        validationPassed: flags['validation-passed'] || false,
        eslintErrors: flags['eslint-errors'] || 0,
        prettierErrors: flags['prettier-errors'] || 0,
        fileSizeWarnings: flags['file-size-warnings'] || 0,
        complexity: flags['complexity'] || 0
      };

      // Convert metrics to scores
      const metricScores = metricsToScores(verificationMetrics);

      // Map to phase-specific metrics
      if (phase === 'build') {
        scores = [
          metricScores.validation,  // requirementAlignment (based on validation)
          metricScores.eslint,      // codeQuality
          metricScores.validation,  // edgeCasesHandled (based on validation)
          metricScores.prettier,    // integrationCorrectness (based on formatting)
          metricScores.validation   // featureCompleteness (based on validation)
        ];
      } else if (phase === 'review') {
        scores = [
          metricScores.prettier,    // codeStyle
          metricScores.validation,  // bestPractices
          metricScores.fileSize,    // performance
          metricScores.validation,  // security
          metricScores.complexity   // maintainability
        ];
      }

      // Show verification first
      formatVerification(verificationMetrics, metricScores);

    } else {
      // Manual mode: parse comma-separated scores
      scores = args[1].split(',').map(s => parseFloat(s.trim()));

      // Validate scores
      if (scores.some(s => isNaN(s) || s < 0 || s > 100)) {
        console.error('Error: All scores must be numbers between 0 and 100');
        process.exit(1);
      }
    }

    const result = calculateWeightedAverage(scores, WEIGHTS[phase]);
    formatResult(phase, result);

    // Exit with non-zero code if threshold not met
    process.exit(result.passed ? 0 : 1);

  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

// Export for testing
module.exports = {
  calculateWeightedAverage,
  WEIGHTS
};
