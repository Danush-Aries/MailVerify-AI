# MailVerify AI

Free, open-source email verification using browser DNS and an optional self-hosted SMTP checker. No paid verification provider, API key or subscription is required. [Public DNS-only app](https://danush-aries.github.io/MailVerify-AI/).

## Features
- Up to 1,000 entries per batch, duplicate removal, simple CSV/TXT import, result filters, CSV export and stop control.
- DNS mode uses free Google Public DNS; only domain names leave the browser.
- Optional SMTP recipient checks against a server whose operator has authorized the checks. No messages sent; no DATA command, no third-party mailbox enumeration or catch-all probing.
- No external dependencies for the local Node.js backend.

## Mailbox verification

Install Node.js 22+, then clone and run:

```sh
git clone https://github.com/Danush-Aries/MailVerify-AI.git
cd MailVerify-AI
node server.mjs
```

Open http://127.0.0.1:8787. DNS mode works immediately. To enable SMTP mode, configure MAILVERIFY_SMTP_HOST, MAILVERIFY_SMTP_PORT (default 25), MAILVERIFY_SENDER (your own valid address), MAILVERIFY_AUTHORIZED_DOMAINS (comma-separated exact domains permitted by the server operator), and optionally MAILVERIFY_MAX_CHECKS (default 100, maximum 1000) before starting the server. Only the explicitly configured host is contacted; there is no automatic third-party MX probing. Configure a trusted mail server because the SMTP exchange is plaintext; use a controlled network or local tunnel. The UI requires consent, and the server limits request frequency and session count.

SMTP accepted means the recipient was accepted at RCPT, not that the mailbox exists or a message will be delivered. Explicit 550 5.1.1 recipient rejection is classified as undeliverable; ambiguous rejections, temporary errors and blocked SMTP are unknown. No catch-all guessing. Arbitrary external mailbox existence cannot be guaranteed without cooperation from the receiving system. Do not publish contact lists.

## Tests

`node --test core.test.mjs mailbox.test.mjs` — local SMTP fixture and DNS mocks; no external mail contacts.

## Deployment

GitHub Pages: Settings → Pages → Deploy from a branch → main → / (root) → Save. Pages serves DNS mode only; Node SMTP mode runs locally. No paid hosting required.
