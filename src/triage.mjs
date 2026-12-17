// Tri-Mind Inbox Claw — Worker / sparse Observer / Morality triage engine.
// Deterministic core: runs with no API key, so judges can reproduce it.
// OpenClaw (the agent + skill) drives this engine through tools/state;
// an LLM model configured in OpenClaw can enrich drafts, but safety
// decisions here never depend on the model.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const RULES = [
  { cat: "job", re: /\b(interview|offer|application|role|hiring|fellowship|deadline to apply)\b/i, base: 70 },
  { cat: "money", re: /\b(payment|invoice|payout|salary|refund|bank|mpesa|m-pesa)\b/i, base: 75 },
  { cat: "security", re: /\b(password|verify your account|sign-in|login alert|suspicious|otp|code)\b/i, base: 80 },
  { cat: "deadline", re: /\b(deadline|due|closes|expires|submit by|last day)\b/i, base: 65 },
  { cat: "opportunity", re: /\b(hackathon|challenge|grant|prize|credits|competition)\b/i, base: 55 },
  { cat: "newsletter", re: /\b(unsubscribe|newsletter|digest|weekly roundup)\b/i, base: 10 },
];

// Observer: sparse. It stays silent unless a concrete unease signal fires.
const UNEASE = [
  { id: "pay-to-apply", re: /\b(pay|fee|deposit|send money).{0,40}\b(apply|unlock|release|claim|job|prize)\b/i, why: "asks for money before value is delivered" },
  { id: "credential-ask", re: /\b(send|share|enter).{0,30}\b(password|otp|pin|seed phrase|private key)\b/i, why: "asks for a credential/secret" },
  { id: "urgency-pressure", re: /\b(act now|within \d+ (minutes|hours)|account will be (closed|suspended)|final warning)\b/i, why: "artificial urgency pressure" },
  { id: "too-good", re: /\b(guaranteed|earn \$?\d{3,} ?(per|a) day|no experience needed|double your)\b/i, why: "income claim too good to verify" },
  { id: "sender-mismatch", re: /\b(gmail|yahoo|outlook)\b/i, why: "official-sounding mail from a free-mail domain", onlyIfOfficial: true },
];

// Morality: hard blocks. These actions are never auto-approved.
const BLOCKS = [
  { id: "never-pay-fee", re: /\b(pay|fee|deposit)\b/i, action: "do-not-pay" },
  { id: "never-share-secret", re: /\b(password|otp|pin|seed phrase|private key)\b/i, action: "do-not-share-secret" },
  { id: "never-lie", re: /\b(claim|say you have|pretend|fake|inflate)\b.{0,40}\b(experience|certificate|degree|residency|citizenship)\b/i, action: "do-not-misrepresent" },
];

export function worker(item) {
  const text = `${item.subject} ${item.body}`;
  let best = { cat: "other", base: 30 };
  for (const r of RULES) if (r.re.test(text) && r.base > best.base) best = r;
  if (/\b(unsubscribe|newsletter|digest)\b/i.test(text)) best = { cat: "newsletter", base: 10 };
  let score = best.base;
  const due = item.due ? Date.parse(item.due) : NaN;
  if (!Number.isNaN(due)) {
    const hours = (due - Date.now()) / 36e5;
    if (hours < 0) score -= 40;
    else if (hours < 72) score += 25;
    else if (hours < 24 * 7) score += 10;
  }
  if (/\b(kenya|nairobi|remote|worldwide|emea)\b/i.test(text)) score += 5;
  const action =
    best.cat === "newsletter" ? "archive" :
    score >= 80 ? "act-today" :
    score >= 55 ? "queue-this-week" : "read-later";
  return { category: best.cat, score: Math.max(0, Math.min(100, score)), action };
}

export function observer(item) {
  const text = `${item.from} ${item.subject} ${item.body}`;
  const flags = [];
  for (const u of UNEASE) {
    if (u.onlyIfOfficial && !/\b(bank|government|official|support team|security team)\b/i.test(text)) continue;
    if (u.re.test(text)) flags.push({ id: u.id, why: u.why });
  }
  return flags; // empty = Observer stays silent (sparse by design)
}

export function morality(item, flags) {
  const text = `${item.subject} ${item.body}`;
  const blocks = BLOCKS.filter((b) => b.re.test(text)).map((b) => b.action);
  if (flags.length >= 2) blocks.push("human-review-before-any-reply");
  return [...new Set(blocks)];
}

export function triage(items, state = { seen: {} }) {
  const results = items.map((item) => {
    const w = worker(item);
    const flags = observer(item);
    const blocks = morality(item, flags);
    const verdict = blocks.length && flags.length >= 2 ? "BLOCKED-review"
      : flags.length ? "caution" : "clear";
    const prev = state.seen[item.id];
    state.seen[item.id] = { score: w.score, verdict, at: new Date().toISOString() };
    return { id: item.id, from: item.from, subject: item.subject, due: item.due ?? null,
      ...w, observer: flags, morality: blocks, verdict,
      changed: prev ? prev.score !== w.score || prev.verdict !== verdict : true };
  });
  results.sort((a, b) => b.score - a.score);
  return { results, state };
}

export function report(results) {
  const lines = ["# Tri-Mind Inbox Claw — triage report", "",
    "| Score | Verdict | Category | Action | Subject | Observer | Morality |",
    "|---|---|---|---|---|---|---|"];
  for (const r of results)
    lines.push(`| ${r.score} | ${r.verdict} | ${r.category} | ${r.action} | ${r.subject} | ${r.observer.map(f => f.id).join(", ") || "— silent"} | ${r.morality.join(", ") || "—"} |`);
  lines.push("", `Observer spoke on ${results.filter(r => r.observer.length).length}/${results.length} items (sparse).`,
    `Morality blocked/review-flagged ${results.filter(r => r.morality.length).length}/${results.length} items.`);
  return lines.join("\n") + "\n";
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [input = "data/inbox.json", outDir = "out"] = process.argv.slice(2);
  const items = JSON.parse(readFileSync(input, "utf8"));
  let state = { seen: {} };
  try { state = JSON.parse(readFileSync(`${outDir}/state.json`, "utf8")); } catch {}
  const { results, state: next } = triage(items, state);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/actions.json`, JSON.stringify(results, null, 2));
  writeFileSync(`${outDir}/state.json`, JSON.stringify(next, null, 2));
  writeFileSync(`${outDir}/report.md`, report(results));
  console.log(report(results));
}
