const axios = require('axios');
const logger = require('../utils/logger');
const { deduplicateDomains } = require('../utils/deduplicator');

async function findLookalikeDomains(seedDomain) {
  logger.stage(1, 'Finding lookalike companies via Ocean.io');
  logger.info(`Seed domain: ${seedDomain}`);

  try {
    const response = await axios.get(
      'https://app.ocean.io/api/v1/companies/lookalikes',
      {
        params: { domain: seedDomain, limit: 10 },
        headers: {
          'Authorization': `Token ${process.env.OCEAN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const raw = response.data?.companies || response.data?.data || response.data?.results || [];
    const domains = raw.map(c => c.domain || c.website).filter(Boolean);
    const unique = deduplicateDomains(domains);

    if (unique.length === 0) throw new Error('Empty response');

    logger.success(`Found ${unique.length} lookalike domains: ${unique.join(', ')}`);
    return unique;

  } catch (err) {
    logger.warn(`Ocean.io API failed: ${err?.response?.data?.message || err.message}`);
    logger.warn('Using fallback domains');
    return getFallback(seedDomain);
  }
}

function getFallback(seedDomain) {
  const fallbacks = {
    'notion.so': ['linear.app', 'airtable.com', 'coda.io', 'monday.com', 'clickup.com'],
    'stripe.com': ['braintree.com', 'square.com', 'adyen.com', 'paddle.com', 'chargebee.com'],
    'slack.com': ['discord.com', 'mattermost.com', 'zoom.us', 'webex.com', 'whereby.com'],
    'default': ['linear.app', 'airtable.com', 'coda.io', 'monday.com', 'clickup.com']
  };
  const domains = fallbacks[seedDomain] || fallbacks['default'];
  logger.info(`Fallback domains: ${domains.join(', ')}`);
  return domains;
}

module.exports = { findLookalikeDomains };