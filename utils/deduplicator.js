function deduplicateDomains(domains) {
  return [...new Set(domains.map(d => d.toLowerCase().trim()))];
}

function deduplicateByEmail(prospects) {
  const seen = new Set();
  return prospects.filter(p => {
    if (!p.email) return false;
    const key = p.email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

module.exports = { deduplicateDomains, deduplicateByEmail };