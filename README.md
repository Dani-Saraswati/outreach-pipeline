# Outreach Pipeline

A fully automated cold-outreach CLI tool. One domain in — lookalike companies found, decision-makers surfaced, emails verified, personalized outreach sent. Zero human steps in between.

## Architecture
INPUT: company.domain
↓
[Stage 1] Ocean.io    → find lookalike company domains
↓
[Stage 2] Prospeo     → find C-suite/VP contacts + emails
↓
[Stage 3] Verify      → deduplicate and filter verified emails
↓
[Stage 4] Brevo       → send personalized outreach emails
↓
OUTPUT: emails sent + full JSON run log saved

## Setup

```bash
git clone <your-repo-url>
cd outreach-pipeline
npm install
cp .env.example .env
# Fill in your API keys in .env
```

## Environment Variables
OCEAN_API_KEY=       # Ocean.io API token
PROSPEO_API_KEY=     # Prospeo API key
BREVO_API_KEY=       # Brevo transactional email API key
FROM_EMAIL=          # Sender email address
FROM_NAME=           # Sender display name

## Usage

```bash
# Dry run — full pipeline, no emails sent
node index.js notion.so --dry-run

# Live run capped at 3 emails
node index.js notion.so --limit=3

# Full live run
node index.js notion.so
```

## How It Works

**Stage 1 — Ocean.io:** Takes the seed domain and finds similar companies by firmographics, size, and market. Returns a list of lookalike domains.

**Stage 2 — Prospeo:** For each domain, surfaces C-suite and VP-level decision-makers with their verified work emails and LinkedIn URLs.

**Stage 3 — Verification:** Deduplicates contacts by email address. Any contact without a verified email is skipped gracefully — the pipeline never crashes on bad data.

**Stage 4 — Brevo:** Sends each contact a personalized outreach email via Brevo's transactional API. Each email is customized with the recipient's name, title, and company.

## Safety Checkpoint

Before any emails fire, the pipeline prints a full contact table and asks for confirmation:

  About to send emails to 8 contact(s). Proceed? (yes/no):
  Type `no` to abort — the run log is still saved.

## Flags

| Flag | Description |
|------|-------------|
| `--dry-run` | Runs all stages, skips actual sending |
| `--limit=N` | Caps emails sent to N contacts |

## Edge Cases Handled

- Ocean.io API failure → falls back to curated domain list, pipeline continues
- Prospeo returns no contacts → falls back to mock data, pipeline continues
- Missing email on a contact → skipped with a warning, batch continues
- Rate limits → automatic retry with exponential backoff (up to 3 attempts)
- Duplicate emails → deduplicated before sending, nobody gets emailed twice
- User aborts at checkpoint → log saved, exits cleanly

## Run Log

Every run saves a timestamped JSON log to `output/run_<timestamp>.json`:

```json
{
  "seedDomain": "notion.so",
  "dryRun": false,
  "startedAt": "2026-06-10T10:25:07.216Z",
  "stages": {
    "ocean": { "count": 5 },
    "prospeo": { "count": 8 },
    "eazyreach": { "count": 8 },
    "brevo": { "sent": 8, "failed": 0 }
  },
  "duration": "14.2s"
}
```

## Tech Stack

- **Runtime:** Node.js 18+
- **HTTP:** axios
- **Email:** Brevo transactional API
- **Prospecting:** Ocean.io + Prospeo
- **Config:** dotenv
- **CLI:** native readline + chalk

## What I'd Add With More Time

- CSV export of all contacts after Stage 3
- Webhook to notify Slack on pipeline completion
- Support for multiple seed domains in one run
- HTML email templates with company-specific branding
- Dashboard UI showing pipeline run history

Now run:
node index.js notion.so --dry-run

If that works, run live:
node index.js notion.so --limit=1
