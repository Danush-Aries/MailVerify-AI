# MailVerify AI

Privacy-first bulk email verification. [Public DNS-only app](https://danush-aries.github.io/MailVerify-AI/).

## Features
- Up to 1,000 unique entries per batch, simple CSV/TXT imports, duplicate removal, filtering, CSV export and stop control
- Free browser-based syntax and DNS MX/fallback checks, domain caching
- Optional individual mailbox checks using ZeroBounce through a local, loopback-only backend
- No messages are sent. DNS mode shares domains with Google Public DNS; mailbox mode shares full addresses with ZeroBounce after consent.

## Mailbox verification

Install Node.js 22+, clone this repository and run:

```sh
git clone https://github.com/Danush-Aries/MailVerify-AI.git
cd MailVerify-AI
read -rs ZEROBOUNCE_API_KEY
export ZEROBOUNCE_API_KEY
export MAILVERIFY_MAX_CHECKS=100
node server.mjs
```

Enter your own provider key when prompted. Open http://127.0.0.1:8787, select mailbox mode, and confirm consent before verifying a list of contacts you are authorized to check. Set the request cap to match your available credits (1–1000). The cap resets on server restart and is not a provider-side spending limit. Check your provider balance first. Provider requests may cost credits; no provider requests occur until you opt in. Never commit your key or email lists. No need to send test messages.

Results: Likely deliverable (provider valid), Invalid / undeliverable, Risky (catch-all, abuse, spamtrap, do-not-mail), Unknown. Public DNS mode cannot establish mailbox existence. No verifier guarantees inbox delivery; sender reputation and filtering can cause bounces. This app supports a common ASCII address subset and simple email-only delimiter-separated imports, not arbitrary CSV columns.

## Tests
`node --test core.test.mjs mailbox.test.mjs` — mock providers and loopback runtime, no paid calls.

## Deployment
Settings → Pages → Deploy from a branch → main → / (root) → Save. GitHub Pages hosts the free DNS-only mode. The mailbox backend is intentionally local-only; it is not a public unauthenticated verification proxy.
