#!/usr/bin/env node

/**
 * Token Tracker for build-feature system
 *
 * Tracks token usage throughout the SDLC workflow to prevent budget exhaustion.
 *
 * Usage:
 *   node token-tracker.js init
 *   node token-tracker.js add <phase> <tokens>
 *   node token-tracker.js status
 *   node token-tracker.js summary
 *
 * Examples:
 *   node token-tracker.js init
 *   node token-tracker.js add "Phase 1: Prompt Engineering" 8000
 *   node token-tracker.js add "Phase 2: Planning" 10000
 *   node token-tracker.js status
 */

const fs = require('fs');
const path = require('path');

const TRACKER_FILE = '/tmp/build-feature/token-tracker.json';
const SESSION_BUDGET = 200000;
const WARNING_THRESHOLD = 0.75; // 75%

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

function initTracker() {
  const data = {
    sessionBudget: SESSION_BUDGET,
    phases: [],
    totalTokens: 0,
    startTime: new Date().toISOString()
  };

  ensureDirectory('/tmp/build-feature');
  fs.writeFileSync(TRACKER_FILE, JSON.stringify(data, null, 2));

  console.log(`${colors.green}✓${colors.reset} Token tracker initialized`);
  console.log(`${colors.gray}Session budget: ${SESSION_BUDGET.toLocaleString()} tokens${colors.reset}`);
}

function addPhase(phaseName, tokens) {
  if (!fs.existsSync(TRACKER_FILE)) {
    initTracker();
  }

  const data = JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8'));

  data.phases.push({
    name: phaseName,
    tokens: parseInt(tokens),
    timestamp: new Date().toISOString()
  });

  data.totalTokens += parseInt(tokens);

  fs.writeFileSync(TRACKER_FILE, JSON.stringify(data, null, 2));

  // Display status after adding
  displayStatus(data);

  // Check for warning threshold
  const percentUsed = (data.totalTokens / data.sessionBudget) * 100;
  if (percentUsed >= WARNING_THRESHOLD * 100) {
    displayWarning(data);
  }
}

function displayStatus(data = null) {
  if (!data) {
    if (!fs.existsSync(TRACKER_FILE)) {
      console.log(`${colors.red}✗${colors.reset} Token tracker not initialized. Run: node token-tracker.js init`);
      return;
    }
    data = JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8'));
  }

  const percentUsed = (data.totalTokens / data.sessionBudget) * 100;
  const remaining = data.sessionBudget - data.totalTokens;

  // Choose color based on usage
  let statusColor = colors.green;
  if (percentUsed >= 75) statusColor = colors.red;
  else if (percentUsed >= 50) statusColor = colors.yellow;

  console.log();
  console.log(`${colors.cyan}${colors.bright}TOKEN USAGE STATUS${colors.reset}`);
  console.log(`${colors.gray}${'─'.repeat(60)}${colors.reset}`);
  console.log(`Total used:      ${statusColor}${data.totalTokens.toLocaleString()}${colors.reset} tokens (${percentUsed.toFixed(1)}%)`);
  console.log(`Remaining:       ${colors.green}${remaining.toLocaleString()}${colors.reset} tokens`);
  console.log(`Session budget:  ${data.sessionBudget.toLocaleString()} tokens`);
  console.log();
}

function displayWarning(data) {
  const percentUsed = (data.totalTokens / data.sessionBudget) * 100;
  const remaining = data.sessionBudget - data.totalTokens;

  console.log();
  console.log(`${colors.red}${colors.bright}⚠️  TOKEN BUDGET WARNING${colors.reset}`);
  console.log(`${colors.red}${'═'.repeat(60)}${colors.reset}`);
  console.log(`${colors.yellow}You've used ${percentUsed.toFixed(1)}% of your session token budget.${colors.reset}`);
  console.log();
  console.log(`Current usage:   ${colors.red}${data.totalTokens.toLocaleString()}${colors.reset} / ${data.sessionBudget.toLocaleString()} tokens`);
  console.log(`Remaining:       ${colors.yellow}${remaining.toLocaleString()}${colors.reset} tokens`);
  console.log();
  console.log(`${colors.bright}Recommendation:${colors.reset}`);

  if (percentUsed >= 90) {
    console.log(`${colors.red}• Complete current feature and start a fresh session${colors.reset}`);
    console.log(`${colors.red}• You're at risk of hitting the token limit${colors.reset}`);
  } else if (percentUsed >= 75) {
    console.log(`${colors.yellow}• Consider wrapping up after this feature${colors.reset}`);
    console.log(`${colors.yellow}• Estimated remaining capacity: 1 medium feature${colors.reset}`);
  }

  console.log(`${colors.red}${'═'.repeat(60)}${colors.reset}`);
  console.log();
}

function displaySummary() {
  if (!fs.existsSync(TRACKER_FILE)) {
    console.log(`${colors.red}✗${colors.reset} Token tracker not initialized. Run: node token-tracker.js init`);
    return;
  }

  const data = JSON.parse(fs.readFileSync(TRACKER_FILE, 'utf8'));
  const percentUsed = (data.totalTokens / data.sessionBudget) * 100;
  const remaining = data.sessionBudget - data.totalTokens;

  console.log();
  console.log(`${colors.cyan}${colors.bright}TOKEN USAGE SUMMARY${colors.reset}`);
  console.log(`${colors.gray}${'═'.repeat(60)}${colors.reset}`);
  console.log();

  // Overall status
  let statusColor = colors.green;
  let statusText = 'HEALTHY';
  if (percentUsed >= 90) {
    statusColor = colors.red;
    statusText = 'CRITICAL';
  } else if (percentUsed >= 75) {
    statusColor = colors.yellow;
    statusText = 'WARNING';
  } else if (percentUsed >= 50) {
    statusColor = colors.yellow;
    statusText = 'MODERATE';
  }

  console.log(`${colors.bright}Status:${colors.reset} ${statusColor}${statusText}${colors.reset}`);
  console.log(`${colors.bright}Total:${colors.reset}  ${statusColor}${data.totalTokens.toLocaleString()}${colors.reset} / ${data.sessionBudget.toLocaleString()} tokens (${percentUsed.toFixed(1)}%)`);
  console.log();

  // Phase breakdown
  if (data.phases.length > 0) {
    console.log(`${colors.bright}Phase Breakdown:${colors.reset}`);
    console.log(`${colors.gray}${'─'.repeat(60)}${colors.reset}`);

    data.phases.forEach((phase, index) => {
      const phasePercent = (phase.tokens / data.totalTokens) * 100;
      console.log(`${colors.gray}${index + 1}.${colors.reset} ${phase.name}`);
      console.log(`   ${colors.cyan}${phase.tokens.toLocaleString()}${colors.reset} tokens (${phasePercent.toFixed(1)}% of total)`);
    });

    console.log();
  }

  // Capacity estimate
  console.log(`${colors.bright}Remaining Capacity:${colors.reset}`);
  console.log(`${colors.gray}${'─'.repeat(60)}${colors.reset}`);
  console.log(`Available:        ${colors.green}${remaining.toLocaleString()}${colors.reset} tokens`);

  // Estimate features remaining
  const simpleFeatures = Math.floor(remaining / 7500); // avg 5-10K
  const mediumFeatures = Math.floor(remaining / 40000); // avg 30-50K
  const complexFeatures = Math.floor(remaining / 70000); // avg 60-80K

  console.log(`Estimated capacity:`);
  console.log(`  ${colors.gray}•${colors.reset} ~${simpleFeatures} simple features (5-10K each)`);
  console.log(`  ${colors.gray}•${colors.reset} ~${mediumFeatures} medium features (30-50K each)`);
  console.log(`  ${colors.gray}•${colors.reset} ~${complexFeatures} complex features (60-80K each)`);
  console.log();

  // Session info
  const startTime = new Date(data.startTime);
  const duration = Math.round((new Date() - startTime) / 1000 / 60); // minutes

  console.log(`${colors.gray}Session started: ${startTime.toLocaleString()}${colors.reset}`);
  console.log(`${colors.gray}Duration: ${duration} minutes${colors.reset}`);
  console.log();

  console.log(`${colors.gray}${'═'.repeat(60)}${colors.reset}`);
  console.log();
}

function ensureDirectory(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Main execution
const [,, command, ...args] = process.argv;

switch (command) {
  case 'init':
    initTracker();
    break;

  case 'add':
    if (args.length < 2) {
      console.error(`${colors.red}Error:${colors.reset} Usage: node token-tracker.js add <phase_name> <tokens>`);
      process.exit(1);
    }
    addPhase(args[0], args[1]);
    break;

  case 'status':
    displayStatus();
    break;

  case 'summary':
    displaySummary();
    break;

  default:
    console.log(`${colors.cyan}Token Tracker - Usage:${colors.reset}`);
    console.log();
    console.log(`  ${colors.bright}init${colors.reset}                    Initialize token tracker`);
    console.log(`  ${colors.bright}add <phase> <tokens>${colors.reset}    Add phase token usage`);
    console.log(`  ${colors.bright}status${colors.reset}                  Show current token status`);
    console.log(`  ${colors.bright}summary${colors.reset}                 Show detailed summary`);
    console.log();
    console.log(`${colors.gray}Examples:${colors.reset}`);
    console.log(`  node token-tracker.js init`);
    console.log(`  node token-tracker.js add "Phase 1: Prompt Engineering" 8000`);
    console.log(`  node token-tracker.js add "Phase 2: Planning" 10000`);
    console.log(`  node token-tracker.js status`);
    console.log(`  node token-tracker.js summary`);
    console.log();
    process.exit(1);
}
