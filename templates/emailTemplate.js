function generateEmail(prospect, fromName) {
  const firstName = prospect.firstName || 'there';
  const company = prospect.company || 'your company';
  const title = prospect.title || '';

  const subject = `Cutting hidden subscription costs at ${company}`;

  const body = `Hi ${firstName},

I came across ${company} and noticed you're ${title ? `working as ${title}` : 'in a leadership role'} — you're likely the person who feels the pain of SaaS sprawl most directly.

At SubSpace, we built the first subscription marketplace that automatically identifies every active subscription across your organization, flags the ones nobody's using, and handles cancellations for you — no chasing finance, no manual audits.

Most teams we work with find 20-30% of their SaaS spend is invisible waste. Takes about 15 minutes to connect and see your own number.

Worth a quick look this week?

${fromName}
SubSpace | Stop paying for what you don't use
`;

  return { subject, body };
}

module.exports = { generateEmail };