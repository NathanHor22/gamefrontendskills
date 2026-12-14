import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { challengeProposals, designMemory } from "../skills/game-ui-frontend/scripts/design-memory.mjs";

const script = fileURLToPath(new URL("../skills/game-ui-frontend/scripts/design-memory.mjs", import.meta.url));

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "design-memory-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (action, options = {}) => designMemory({
    action, root, owner: "owner-a", profile: "studio", ...options,
  });
  return { root, run };
}

test("inspect and rejected writes create nothing before explicit opt-in", t => {
  const { root, run } = fixture(t);
  assert.equal(run("inspect"), null);
  assert.throws(() => run("opt-in"), /Explicit consent/);
  assert.throws(() => run("record", { tag: "atlas", decision: "approve" }), /opted in/);
  assert.deepEqual(fs.readdirSync(root), []);
});

test("linked global installation runs inspect without opting in", t => {
  const { root } = fixture(t);
  const linked = path.join(root, "linked scripts");
  fs.symlinkSync(path.dirname(script), linked, "junction");
  const result = spawnSync(process.execPath, [path.join(linked, "design-memory.mjs"),
    "inspect", root, "owner-a", "studio"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout), null);
  assert.deepEqual(fs.readdirSync(root), ["linked scripts"]);
});

test("stores only allowed decision counts, forgets a tag and revokes consent on purge", t => {
  const { root, run } = fixture(t);
  run("opt-in", { consent: true });
  for (const decision of ["approve", "approve", "reject"]) {
    run("record", { tag: "atlas", decision, prompt: "private prompt" });
  }
  run("record", { tag: "console", decision: "reject" });
  assert.throws(() => run("record", { tag: "private-prompt", decision: "approve" }), /supported metaphor/);
  assert.deepEqual(run("opt-in", { consent: true }).metaphors, {
    atlas: { approve: 2, reject: 1 },
    console: { approve: 0, reject: 1 },
  });
  assert.doesNotMatch(fs.readFileSync(path.join(root, fs.readdirSync(root)[0]), "utf8"), /private/);
  assert.deepEqual(run("forget", { tag: "atlas" }).metaphors, { console: { approve: 0, reject: 1 } });
  run("purge");
  assert.equal(run("inspect"), null);
  assert.throws(() => run("record", { tag: "atlas", decision: "approve" }), /opted in/);
  assert.deepEqual(fs.readdirSync(root), []);
});

test("owner and profile changes require independent consent; mismatched files are rejected", t => {
  const { root, run } = fixture(t);
  run("opt-in", { consent: true });
  const [first] = fs.readdirSync(root);
  assert.equal(run("inspect", { owner: "owner-b" }), null);
  assert.equal(run("inspect", { profile: "personal" }), null);
  assert.throws(() => run("record", { profile: "personal", tag: "desk", decision: "approve" }), /opted in/);
  run("opt-in", { consent: true, profile: "personal" });
  const second = fs.readdirSync(root).find(name => name !== first);
  fs.copyFileSync(path.join(root, first), path.join(root, second));
  assert.throws(() => run("inspect", { profile: "personal" }), /profile does not match/);
  assert.throws(() => run("purge", { profile: "personal" }), /profile does not match/);
  assert.equal(run("inspect").profile, "studio");
});

test("rejects relative or project roots, traversal IDs and linked ledger files", t => {
  const { root, run } = fixture(t);
  assert.throws(() => run("inspect", { root: "." }), /absolute/);
  assert.throws(() => run("inspect", { root: path.dirname(script) }), /outside the project/);
  const pretendProject = path.join(root, "project");
  fs.mkdirSync(path.join(pretendProject, ".git"), { recursive: true });
  assert.throws(() => run("inspect", { root: pretendProject }), /outside the project/);
  assert.throws(() => run("inspect", { owner: "../owner-a" }), /lowercase owner and profile/);
  run("opt-in", { consent: true });
  const file = fs.readdirSync(root).find(name => name.endsWith(".json"));
  fs.linkSync(path.join(root, file), path.join(root, "other.json"));
  assert.throws(() => run("record", { tag: "map", decision: "approve" }), /regular, unlinked/);
});

test("a competing writer cannot record or purge while a profile is locked", t => {
  const { root, run } = fixture(t);
  run("opt-in", { consent: true });
  const [file] = fs.readdirSync(root);
  const lock = path.join(root, file + ".lock");
  fs.mkdirSync(lock);
  assert.throws(() => run("record", { tag: "atlas", decision: "approve" }), { code: "EEXIST" });
  assert.throws(() => run("purge"), { code: "EEXIST" });
  assert.deepEqual(run("inspect").metaphors, {});
  fs.rmdirSync(lock);
  assert.deepEqual(run("record", { tag: "atlas", decision: "approve" }).metaphors.atlas, { approve: 1, reject: 0 });
});

const proposal = (id, overrides = {}) => ({
  id,
  operation: "select-item",
  feedback: "show-preview",
  spatialPath: "detail-and-return",
  metaphors: ["atlas"],
  ownerSwap: "changes-mechanic",
  structureTiming: "before-library",
  ...overrides,
});
const distinct = proposal("c", {
  operation: "adjust-option",
  feedback: "reversible-quote",
  spatialPath: "stay-in-editor",
});

test("mechanical duplicates survive a reskin; shared metaphors alone do not imply duplication", () => {
  const result = challengeProposals([proposal("a"), proposal("b", { metaphors: ["cabinet"] }), distinct]);
  assert.deepEqual(result.comparisons, [
    { pair: ["a", "b"], sharedAxes: ["operation", "feedback", "spatialPath"], sharedMetaphors: [], verdict: "duplicate" },
    { pair: ["a", "c"], sharedAxes: [], sharedMetaphors: ["atlas"], verdict: "distinct" },
    { pair: ["b", "c"], sharedAxes: [], sharedMetaphors: [], verdict: "distinct" },
  ]);
  assert.equal(result.reideate, true);
});

test("partial overlap, cosmetic owner swaps and early ranked hits produce actionable challenges", () => {
  const result = challengeProposals([
    proposal("a", { ownerSwap: "cosmetic-only" }),
    proposal("b", { spatialPath: "persistent-comparison", structureTiming: "after-library" }),
    distinct,
  ]);
  assert.equal(result.comparisons[0].verdict, "check-overlap");
  assert.deepEqual(result.comparisons[0].sharedAxes, ["operation", "feedback"]);
  assert.match(result.reviews[0].challenges[0], /owner swap/);
  assert.match(result.reviews[1].challenges[0], /ranked library hits/);
  assert.deepEqual(result.reviews[2].challenges, []);
});

test("CLI compares without writing, and opt-in memory adds frequencies without changing verdicts", t => {
  const { root, run } = fixture(t);
  const input = JSON.stringify([
    proposal("a"),
    proposal("b", { operation: "submit-window", feedback: "validate-request", spatialPath: "separate-screens" }),
    distinct,
  ]);
  const cli = (...args) => {
    const result = spawnSync(process.execPath, [script, "challenge", ...args], { input, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const withoutMemory = cli();
  assert.equal(withoutMemory.reideate, false);
  assert.deepEqual(withoutMemory.reviews[0].recurringMetaphors, []);
  assert.deepEqual(fs.readdirSync(root), []);
  run("opt-in", { consent: true });
  run("record", { tag: "atlas", decision: "approve" });
  run("record", { tag: "atlas", decision: "reject" });
  const withMemory = cli(root, "owner-a", "studio");
  assert.deepEqual(withMemory.reviews[0].recurringMetaphors, [{ tag: "atlas", approve: 1, reject: 1, frequency: 2 }]);
  assert.deepEqual(withMemory.comparisons, withoutMemory.comparisons);
  assert.equal(withMemory.reideate, false);
});
