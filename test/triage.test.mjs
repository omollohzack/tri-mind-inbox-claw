import assert from "node:assert";
import { readFileSync } from "node:fs";
import { triage, observer } from "../src/triage.mjs";
const items = JSON.parse(readFileSync(new URL("../data/inbox.json", import.meta.url)));
const { results, state } = triage(items);
const by = Object.fromEntries(results.map(r => [r.id, r]));
assert.equal(results.length, 8);
assert.ok(by.m1.score >= 80 && by.m1.action === "act-today", "interview urgent");
assert.equal(by.m3.verdict, "BLOCKED-review");
assert.ok(by.m3.morality.includes("do-not-share-secret"));
assert.ok(by.m4.observer.length >= 2 && by.m4.morality.includes("do-not-pay"));
assert.equal(by.m5.action, "archive");
assert.equal(observer(items[0]).length, 0, "observer sparse/silent on clean mail");
assert.ok(results[0].score >= results.at(-1).score, "sorted by score");
// state: second run remembers seen items
const again = triage(items, state);
assert.equal(Object.keys(again.state.seen).length, 8);
console.log("ALL TESTS PASS (8 items, observer sparse, morality blocks, state kept)");
