# Tri-Mind Inbox Claw 🦞

An OpenClaw workflow that triages your inbox and opportunity queue with three
minds, not one chatbot: a **Worker** that scores and routes, a sparse
**Observer** that only speaks on concrete unease signals, and a **Morality**
layer that blocks unsafe actions even when an item scores highly.

Built by **Odiwuor Zacharia Omollo** (GitHub: omollohzack), credited to
**Lordgrim Labs**. Design from Tri-Mind AGI
(DOI [10.5281/zenodo.25263215](https://doi.org/10.5281/zenodo.25263215)).
Entry for the DEV OpenClaw Challenge: Round 2 — **Workshop Wonders** track.

## The problem
Job seekers and freelancers drown in mixed mail: real interviews, fellowship
deadlines, hackathon closes — buried next to pay-to-apply scams and
credential-phishing. A normal assistant summarises everything equally.
This workflow ranks what to act on today, stays quiet about the rest, and
refuses to help with the dangerous parts.

## How it works
1. **Worker** — categorises (job / money / security / deadline / opportunity /
   newsletter), scores 0–100 using urgency, due date, and region fit
   (Kenya/Nairobi/remote/EMEA), routes to act-today / queue / archive.
2. **Observer (sparse)** — silent unless a signal fires: pay-to-apply,
   credential ask, urgency pressure, too-good income, sender mismatch.
   In the demo it speaks on 2 of 8 items.
3. **Morality** — hard blocks: never pay a fee to apply, never share a
   password/OTP/PIN/seed phrase, never misrepresent experience or residency.
   Two or more Observer flags force human review before any reply.
4. **State** — `out/state.json` remembers seen items; re-runs surface changes.

OpenClaw is the agent layer: the `tri-mind-triage` skill teaches your
OpenClaw assistant (Telegram/Discord/Slack/WhatsApp) to run the engine with
its tools, read the report, and answer in-channel. It drafts only — it never
sends, pays, or shares secrets without your exact approval.

## Run it (no API key needed for the engine)
```bash
bun add openclaw@2026.12.13   # or: npm install -g openclaw@latest
openclaw onboard --install-daemon
openclaw skills install ./skills/tri-mind-triage
node src/triage.mjs data/inbox.json out   # writes out/report.md + actions.json
node test/triage.test.mjs                 # ALL TESTS PASS
```
Then ask your OpenClaw assistant: “Triage my inbox with tri-mind-triage.”
Swap `data/inbox.json` for your own export (`id, from, subject, body, due`).

Verified 17 Dec 2026: OpenClaw 2026.12.13 installed; skill installs and
reports `tri-mind-triage ✓ Ready, Visible to model: yes`; engine tests pass;
demo report in `out/report.md` (interview 85 act-today, phishing and
pay-to-apply scam BLOCKED-review, newsletter archived).

## Licence
MIT. Mock data only — no real mail, credentials, or personal data.
