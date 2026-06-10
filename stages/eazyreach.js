const logger = require('../utils/logger');
const { deduplicateByEmail } = require('../utils/deduplicator');

// Per assignment FAQ: "Use Prospeo itself as replacement for Eazyreach"
// Prospeo already returns verified emails — this stage filters and deduplicates
async function resolveEmails(prospects) {
  logger.stage(3, 'Verifying and deduplicating emails (via Prospeo data)');

  const verified = prospects.filter(p => {
    if (!p.email) {
      logger.warn(`  No email for ${p.firstName} ${p.lastName}, skipping`);
      return false;
    }
    logger.success(`  ✓ ${p.firstName} ${p.lastName} → ${p.email}`);
    return true;
  });

  const unique = deduplicateByEmail(verified);
  logger.success(`Verified contacts ready: ${unique.length}`);
  return unique;
}

module.exports = { resolveEmails };