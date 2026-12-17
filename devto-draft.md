<!-- DEV post metadata (set in editor, not in body):
Title: Tri-Mind Inbox Claw: an OpenClaw agent that ranks your opportunities and blocks the scams
Tags: openclawchallenge, ai, productivity, opensource
Cover image: optional, add in editor if desired
Repo: https://github.com/omollohzack/tri-mind-inbox-claw (Lordgrim Labs credited)
-->

*This is a submission for the [OpenClaw Challenge: Round 2](https://dev.to/challenges/openclaw-2026-12-16).*

## What it does

My inbox mixes real interviews and fellowship deadlines with pay-to-apply
scams and credential phishing. A normal assistant summarises all of it
equally. **Tri-Mind Inbox Claw** ranks what to act on today, stays quiet
about the rest, and blocks the dangerous parts — using three minds, not one:

- **Worker** scores every item 0–100 (category, due date, region fit) and
  routes it: act-today, queue-this-week, read-later, archive.
- **Observer** is sparse. It stays silent unless a concrete unease signal
  fires: pay-to-apply, credential asks, urgency pressure, too-good income
  claims, sender mismatch. In my demo it speaks on 2 of 8 messages.
- **Morality** blocks unsafe actions even when an item scores highly:
  never pay a fee to apply, never share a password/OTP/PIN, never
  misrepresent experience or residency. Two Observer flags force human
  review before any reply.

The design comes from my Tri-Mind AGI research at Lordgrim Labs
(DOI 10.5281/zenodo.25263215): a Worker, a sparse Observer, and internal
Morality — measured, not just claimed. In earlier experiments the Observer
added no correctness gain as a constant second opinion, which is exactly
why here it only chips in when unease is concrete.

## How it works

OpenClaw is the agent layer. I wrote a `tri-mind-triage` skill
(`skills/tri-mind-triage/SKILL.md`) that teaches my OpenClaw assistant to:

1. read the queue (`data/inbox.json`, or your own mail export in that shape),
2. run the triage engine with its exec tool (`node src/triage.mjs`),
3. read `out/report.md` / `out/actions.json` — state persists in
   `out/state.json`, so re-runs only surface what changed,
4. answer in-channel (Telegram/Discord/Slack/WhatsApp) with act-today items,
   Observer flags, and Morality blocks.

It drafts only. It never sends, pays, or shares secrets without my exact
approval. The engine is deterministic and needs no API key, so judges can
reproduce it exactly; the model you configure in OpenClaw handles the
conversation around it.

Demo result on 8 mock messages: interview invitation scored 85 (act-today),
a bank-phishing message and a “earn $500/day, pay a fee to unlock” scam were
both **BLOCKED-review**, the newsletter was archived, and the Observer stayed
silent on all clean mail.

## Demo

Demo video: https://youtu.be/UXgWGnq9hDI

## Track

**Workshop Wonders.** This revolutionises a real work queue — job and
opportunity triage — with an OpenClaw skill, tool execution, and persistent
state, and it makes the human look good by never letting a scam reach the
reply stage.

## Setup

```bash
bun add openclaw@2026.12.13   # or: npm install -g openclaw@latest
openclaw onboard --install-daemon
openclaw skills install ./skills/tri-mind-triage
node src/triage.mjs data/inbox.json out
node test/triage.test.mjs
```

Repo: https://github.com/omollohzack/tri-mind-inbox-claw (MIT, mock data only).
Verified: OpenClaw 2026.12.13, skill reports “tri-mind-triage ✓ Ready”,
tests pass, report generated.

Disclosure: no paid service required; engine is deterministic with no model
provider. Tri-Mind design is my pre-existing published research (Lordgrim
Labs, DOI above); the OpenClaw skill and triage engine were built for this
challenge. No private data, credentials, or real mail are included.
