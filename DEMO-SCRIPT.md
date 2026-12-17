# Demo video plan (60–90 seconds, screen recording)

1. (0:00) Hook, face or voice: “My inbox mixes real interviews with scams.
   I built an OpenClaw agent with three minds to tell them apart.”
2. (0:10) Show `data/inbox.json` — 8 mock messages, no real mail.
3. (0:20) Terminal: `openclaw skills info tri-mind-triage` → “✓ Ready”.
4. (0:30) Ask OpenClaw (chat channel or dashboard): “Triage my inbox.”
   Show it running `node src/triage.mjs` via its tools.
5. (0:45) Show `out/report.md`: interview 85 act-today; Observer silent on
   clean mail, flags phishing + pay-to-apply scam; Morality blocks both.
6. (1:05) Re-run: state file means only changes surface.
7. (1:15) Close: “Worker acts, Observer watches sparsely, Morality blocks.
   Tri-Mind AGI, on OpenClaw. Repo link below.”

Record on the Dell (OBS/Win+G) or phone screen-record. Upload unlisted/public
YouTube, paste link into the DEV post Demo section. No credentials on screen.
