const axios = require('axios');
const { generateEmail } = require('../templates/emailTemplate');
const { delay } = require('../utils/rateLimiter');
const logger = require('../utils/logger');

async function sendEmails(prospects, dryRun = false) {
  logger.stage(4, `Sending emails via Brevo${dryRun ? ' [DRY RUN]' : ''}`);
  const sent = [];
  const failed = [];

  for (const prospect of prospects) {
    const { subject, body } = generateEmail(prospect, process.env.FROM_NAME);

    if (dryRun) {
      logger.info(`  [DRY RUN] Would send to ${prospect.email} — "${subject}"`);
      sent.push({ ...prospect, subject, dryRun: true });
      continue;
    }

    try {
      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: {
            name: process.env.FROM_NAME,
            email: process.env.FROM_EMAIL
          },
          to: [{
            email: prospect.email,
            name: `${prospect.firstName} ${prospect.lastName}`
          }],
          subject,
          textContent: body
        },
        {
          headers: {
            'api-key': process.env.BREVO_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );
      logger.success(`  ✓ Sent to ${prospect.email}`);
      sent.push({ ...prospect, subject });
    } catch (err) {
      logger.error(`  ✗ Failed for ${prospect.email}: ${err?.response?.data?.message || err.message}`);
      failed.push({ ...prospect, error: err.message });
    }

    await delay(500);
  }

  logger.success(`Email summary: ${sent.length} sent, ${failed.length} failed`);
  return { sent, failed };
}

module.exports = { sendEmails };