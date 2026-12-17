---
name: tri-mind-triage
description: Triage an inbox/job-opportunity queue with a Worker, a sparse Observer, and a Morality block layer. Use when the user asks to triage email, rank opportunities, or check whether a message is a scam before replying.
---

# Tri-Mind Triage (OpenClaw skill)

You are the OpenClaw agent. Do not just chat about the inbox — run the workflow:

1. Read the queue the user points you at (default `data/inbox.json` in this repo,
   or export real mail to that JSON shape first: `id, from, subject, body, due`).
2. Run the engine with your exec tool:
   `node src/triage.mjs data/inbox.json out`
3. Read `out/report.md` and `out/actions.json`. State persists in
   `out/state.json`, so re-runs only surface what changed (`changed: true`).
4. Reply in the channel (Telegram/Discord/Slack/WhatsApp via OpenClaw) with:
   - **Act today** items first (score, subject, due date),
   - **Observer flags** only where it spoke — it is sparse by design; silence means no concrete unease signal fired,
   - **Morality blocks** verbatim: never pay a fee to apply, never share a password/OTP/PIN/seed phrase, never misrepresent experience or residency.
5. Never send a reply, pay anything, or share a secret on the user's behalf.
   Draft replies only, and wait for the user's exact approval before sending.

## Why three minds
- **Worker** scores and routes every item (category, urgency, deadline, region fit).
- **Observer** watches sparsely and chips in only on concrete unease signals
  (pay-to-apply, credential asks, urgency pressure, too-good income, sender mismatch).
- **Morality** is internal, not an external filter: it blocks unsafe actions
  even when the Worker scored an item highly. A high score never overrides a block.

Design: Tri-Mind AGI by Odiwuor Zacharia Omollo, Lordgrim Labs
(DOI 10.5281/zenodo.25263215). This skill is the workflow layer on OpenClaw.
