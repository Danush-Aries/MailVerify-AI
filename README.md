# MailVerify AI

Privacy-first browser-based bulk email routing checker. [Open the app](https://danush-aries.github.io/MailVerify-AI/) once Pages is enabled.

## Features
- Syntax checks, duplicate removal, DNS MX and fallback checks
- Up to 1,000 entries per batch, simple CSV/TXT imports, CSV export
- Domain caching and sequential rate-limited requests
- No API key or backend required

Only domains are sent to Google Public DNS. Mailbox names stay in the browser. Routing availability is not proof of mailbox existence. ASCII address subset only; imports are simple delimiter-separated lists, not general CSV parsing. SMTP, catch-all and disposable checks are not implemented.

## Local development
Run `python3 -m http.server 8000` and open http://localhost:8000.

## Tests
Run `node --test core.test.mjs` with Node 18+. DNS fixtures are mocked.

## Deployment
Settings → Pages → Deploy from a branch → main → / (root) → Save.
