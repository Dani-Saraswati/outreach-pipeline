require('dotenv').config();
const fs = require('fs');
const path = require('path');
const logger = require('./utils/logger');
const { printTable, askConfirmation } = require('./utils/checkpoint');
const { findLookalikeDomains } = require('./stages/ocean');
const { findDecisionMakers } = require('./stages/prospeo');
const { resolveEmails } = require('./stages/eazyreach');
const { sendEmails } = require('./stages/brevo');

const args = process.argv.slice(2);
const seedDomain = args.find(a => !a.startsWith('--'));
const isDryRun = args.includes('--dry-run');
const limitArg = args.find(a => a.startsWith('--limit='));
const limit = limitArg ? parseInt(limitArg.split('=')[1]) : null;

if (!seedDomain) {
  console.error('\nUsage: node index.js <company.domain> [--dry-run] [--limit=N]\n');
  console.error('Examples:');
  console.error('  node index.js notion.so --dry-run');
  console.error('  node index.js stripe.com --limit=3');
  console.error('  node index.js slack.com\n');
  process.exit(1);
}

async function run() {
  console.log('\n' + '═'.repeat(60));
  console.log('  🚀 OUTREACH PIPELINE');
  console.log(`  Seed domain : ${seedDomain}`);
  console.log(`  Mode        : ${isDryRun ? 'DRY RUN (no emails sent)' : 'LIVE'}`);
  if (limit) console.log(`  Limit       : ${limit} contacts max`);
  console.log('═'.repeat(60) + '\n');

  const startTime = Date.now();
  const runLog = {
    seedDomain,
    dryRun: isDryRun,
    startedAt: new Date().toISOString(),
    stages: {}
  };

  try {
    // Stage 1 — Ocean.io
    const domains = await findLookalikeDomains(seedDomain);
    runLog.stages.ocean = { domains, count: domains.length };

    // Stage 2 — Prospeo
    const prospects = await findDecisionMakers(domains);
    runLog.stages.prospeo = { count: prospects.length };

    if (prospects.length === 0) {
      logger.warn('No prospects found. Exiting.');
      saveLog(runLog);
      process.exit(0);
    }

    // Stage 3 — Email verification
    let verified = await resolveEmails(prospects);
    runLog.stages.eazyreach = { count: verified.length };

    if (verified.length === 0) {
      logger.warn('No verified contacts to email. Pipeline complete.');
      saveLog(runLog);
      process.exit(0);
    }

    // Apply limit
    if (limit && verified.length > limit) {
      logger.warn(`Limiting to ${limit} contacts (from ${verified.length})`);
      verified = verified.slice(0, limit);
    }

    // Safety checkpoint
    printTable(verified);
    const confirmed = isDryRun ? true : await askConfirmation(verified.length);

    if (!confirmed) {
      logger.warn('Aborted by user. No emails sent. Log saved.');
      saveLog(runLog);
      process.exit(0);
    }

    // Stage 4 — Brevo
    const { sent, failed } = await sendEmails(verified, isDryRun);
    runLog.stages.brevo = { sent: sent.length, failed: failed.length };

    // Final summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log('\n' + '═'.repeat(60));
    console.log('  ✅ PIPELINE COMPLETE');
    console.log(`  Duration    : ${duration}s`);
    console.log(`  Domains     : ${domains.length}`);
    console.log(`  Prospects   : ${prospects.length}`);
    console.log(`  Verified    : ${verified.length}`);
    console.log(`  Sent        : ${sent.length}`);
    console.log(`  Failed      : ${failed.length}`);
    console.log('═'.repeat(60) + '\n');

    runLog.completedAt = new Date().toISOString();
    runLog.duration = `${duration}s`;
    saveLog(runLog);

  } catch (err) {
    logger.error(`Fatal pipeline error: ${err.message}`);
    runLog.fatalError = err.message;
    saveLog(runLog);
    process.exit(1);
  }
}

function saveLog(data) {
  const filePath = path.join(logger.outDir, `run_${logger.runId}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  logger.info(`Run log saved: ${filePath}`);
}

run();