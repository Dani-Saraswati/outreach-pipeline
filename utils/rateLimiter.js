const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withRetry(fn, retries = 3, delayMs = 1500, label = 'call') {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const status = err?.response?.status;
      if (attempt === retries) throw err;
      if (status === 429 || status >= 500) {
        const wait = delayMs * attempt;
        console.warn(`  ⏳ ${label} failed (attempt ${attempt}), retrying in ${wait}ms...`);
        await delay(wait);
      } else {
        throw err;
      }
    }
  }
}

module.exports = { delay, withRetry };