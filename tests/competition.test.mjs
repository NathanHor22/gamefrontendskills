import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { compare, createKey, freeze, render, verdict } from "../skills/game-ui-frontend/scripts/competition.mjs";

const viewports = { desktop: [1440, 900], phone: [390, 844] };
const phases = ["rest", "action", "intermediate", "settled"];
const dimensions = ["originality", "brand", "composition", "craft", "motion",
  "interaction", "environment", "accessibility", "performance"];
const gates = ["functional", "accessibility", "scrollOnly", "missingEvidence"];
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value));
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));

function setup(t) {
  const temp = prefix => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    return directory;
  };
  const root = temp("competition-test-");
  const task = path.join(root, "task.json");
  const pilotFile = path.join(root, "pilots.json");
  const labels = ["Private Alpha", "Private Beta", "Private Gamma"];
  const entries = labels.map((label, i) => {
    const directory = "private-" + i;
    fs.mkdirSync(path.join(root, directory));
    fs.writeFileSync(path.join(root, directory, "pilot.html"), label);
    return directory + "/pilot.html";
  });
  fs.mkdirSync(path.join(root, "assets"));
  fs.writeFileSync(path.join(root, "assets", "fixture.txt"), "Frozen asset");
  fs.writeFileSync(path.join(root, "brief.md"), "Frozen brief and expected outcome");
  write(task, { brief: "brief.md", inputs: "assets", action: "#go", viewports });
  write(pilotFile, entries);
  const key = createKey(labels);
  t.after(() => fs.rmSync(path.dirname(key), { recursive: true, force: true }));
  const expected = freeze(task);
  const known = new Map(read(key).pilots.map(({ label, id }) => [label, id]));
  async function capture(pilots, selector, options) {
    assert.equal(selector, "#go");
    const raw = temp("competition-mock-audition-");
    options.order = pilots.map(file => {
      assert.equal(known.get(fs.readFileSync(file, "utf8")), path.basename(path.dirname(file)));
      return path.basename(path.dirname(file));
    });
    const candidates = pilots.map((file, index) => {
      const id = "ABC"[index];
      const runs = Object.entries(viewports).map(([device, [width, height]]) => {
        const frames = Object.fromEntries(phases.map(phase => {
          const frame = id + "-" + device + "-" + phase + ".png";
          const bytes = Buffer.alloc(24);
          bytes.writeUInt32BE(width, 16);
          bytes.writeUInt32BE(height, 20);
          fs.writeFileSync(path.join(raw, frame), bytes);
          return [phase, { file: frame, issues: [file], scroll: [0, 0] }];
        }));
        return { device, frames, errors: options.failed === options.order[index] ? [file] : [], issues: [],
          axe: options.noAxe ? null : [] };
      });
      return { id, runs };
    });
    write(path.join(raw, "evidence.json"), { version: 1, candidates, comparisons: [], visuallyIdentical: [] });
    if (options.badSize) fs.writeFileSync(path.join(raw, "A-phone-rest.png"), Buffer.alloc(24));
    return raw;
  }
  async function run(options = {}) {
    const folder = await render(task, expected, key, pilotFile, (pilots, selector) => capture(pilots, selector, options));
    t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
    const report = read(path.join(folder, "evidence.json"));
    assert.deepEqual(report.candidates.map(candidate => candidate.id), options.order);
    return { folder, report };
  }
  function reviews(report, edit = () => {}) {
    const packet = { session: report.session, reviewers: ["R1", "R2"], reviews: [] };
    const evidence = ["evidence.json"];
    for (const reviewer of packet.reviewers) {
      for (const { id } of report.candidates) {
        packet.reviews.push({
          reviewer, candidate: id,
          dimensions: Object.fromEntries(dimensions.map(key => [key, { rating: 5, reason: "Observed", evidence }])),
          gates: Object.fromEntries(gates.map(key => [key, { status: "pass", reason: "Observed", evidence }])),
        });
      }
    }
    edit(packet);
    const file = path.join(root, "reviews.json");
    write(file, packet);
    return file;
  }
  return { root, task, pilotFile, expected, key, known, run, reviews };
}

test("capture preserves private IDs by pilot across sessions and scrubs report metadata", async t => {
  const fixture = setup(t);
  const failed = fixture.known.get("Private Alpha");
  const first = await fixture.run({ failed });
  const second = await fixture.run();
  assert.notEqual(first.report.session, second.report.session);
  assert.deepEqual(new Set(first.report.candidates.map(candidate => candidate.id)), new Set(fixture.known.values()));
  assert.deepEqual(new Set(second.report.candidates.map(candidate => candidate.id)), new Set(fixture.known.values()));
  assert.doesNotMatch(JSON.stringify(first.report), /Private|private-|pilot\.html/);
  const result = verdict(first.folder, fixture.reviews(first.report));
  assert.deepEqual(new Set(result.leaders), new Set([...fixture.known.values()].filter(id => id !== failed)));
  assert.deepEqual(result.candidates.find(candidate => candidate.id === failed).vetoes, ["functional"]);
});

test("freeze rejects drift, incompatible viewports and invalid local pilot packets", async t => {
  const fixture = setup(t);
  const { task, expected, key, pilotFile } = fixture;
  const never = () => assert.fail("Unexpected capture");
  fs.writeFileSync(path.join(fixture.root, "assets", "fixture.txt"), "Drift");
  assert.notEqual(freeze(task), expected);
  await assert.rejects(render(task, expected, key, pilotFile, never), /hash mismatch/);
  fs.writeFileSync(path.join(fixture.root, "assets", "fixture.txt"), "Frozen asset");
  write(pilotFile, ["https://example.test", "x", "y"]);
  await assert.rejects(render(task, expected, key, pilotFile, never), /relative local/);
  write(pilotFile, Array(3).fill("private-0/pilot.html"));
  await assert.rejects(render(task, expected, key, pilotFile, never), /distinct and disjoint/);
  write(pilotFile, ["private-0/pilot.html", "private-1/pilot.html", "private-2/pilot.html"]);
  await assert.rejects(fixture.run({ badSize: true }), /capture failed/);
  write(task, { ...read(task), viewports: { ...viewports, phone: [400, 800] } });
  assert.throws(() => freeze(task), /viewports/);
  assert.throws(() => createKey(["same", "same", "third"]), /distinct/);
});

test("verdict vetoes missing frames, omitted reviews, incomplete rubric and unavailable axe", async t => {
  const fixture = setup(t);
  const { folder, report } = await fixture.run();
  const [first, second, third] = report.candidates;
  fs.unlinkSync(path.join(folder, first.runs[0].frames.rest.file));
  const result = verdict(folder, fixture.reviews(report, packet => {
    packet.reviews = packet.reviews.filter(review => review.candidate !== second.id);
    delete packet.reviews.find(review => review.candidate === third.id).dimensions.brand;
  }));
  assert.ok(result.candidates.every(candidate => !candidate.eligible && candidate.vetoes.includes("missingEvidence")));
  assert.deepEqual(result.leaders, []);
  assert.equal(result.candidates.find(candidate => candidate.id === second.id).score, null);
  const absent = await fixture.run({ noAxe: true });
  assert.ok(verdict(absent.folder, fixture.reviews(absent.report)).candidates.every(candidate =>
    candidate.vetoes.includes("missingEvidence")));
  assert.throws(() => verdict(folder, fixture.reviews(report, packet => packet.reviews.push(packet.reviews[0]))), /Duplicate/);
  assert.throws(() => verdict(folder, fixture.reviews(report, packet => { packet.session = "wrong"; })), /capture session/);
});

test("baseline pairs reviewer and pilot IDs, reports point changes and tracks gate regressions", async t => {
  const fixture = setup(t);
  const [improved, regressed, unresolved] = fixture.known.values();
  const before = await fixture.run();
  const after = await fixture.run();
  const baseline = verdict(before.folder, fixture.reviews(before.report, packet => {
    for (const review of packet.reviews.filter(review => review.candidate === improved)) review.dimensions.brand.rating = 4;
  }));
  const current = verdict(after.folder, fixture.reviews(after.report, packet => {
    packet.reviews = packet.reviews.filter(review => review.candidate !== unresolved);
    for (const review of packet.reviews.filter(review => review.candidate === regressed)) {
      review.dimensions.brand.rating = 4;
      review.gates.functional.status = "fail";
    }
  }));
  const results = new Map(compare(baseline, current).map(result => [result.id, result]));
  assert.equal(results.get(improved).delta, 3);
  assert.equal(results.get(improved).direction, "improvement");
  assert.equal(results.get(improved).pairs[0].points.brand, 3);
  assert.equal(results.get(regressed).delta, -3);
  assert.equal(results.get(regressed).direction, "regression");
  assert.deepEqual(results.get(regressed).pairs[0].newVetoes, ["functional"]);
  assert.equal(results.get(unresolved).direction, "unresolved");
  assert.equal(results.get(unresolved).complete, false);
  assert.throws(() => compare(baseline, baseline), /distinct sessions/);
  assert.throws(() => compare(baseline, { ...current, taskHash: "different" }), /same frozen task/);
  assert.throws(() => compare(baseline, { ...current, candidates: current.candidates.slice(1) }), /same anonymous pilots/);
});

test("competition renders one local triplet through audition when Chromium is available", async t => {
  const { launch } = await import("../skills/game-ui-frontend/scripts/lib/browser.mjs");
  try {
    await (await launch()).close();
  } catch (error) {
    t.skip(error.message);
    return;
  }
  const fixture = setup(t);
  for (const [i, entry] of read(fixture.pilotFile).entries()) {
    fs.writeFileSync(path.join(fixture.root, entry), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sample</title><main><h1>Design ${i + 1}</h1>
<button type="button" id="go">Open sample</button><output>Ready</output></main>
<script>document.querySelector("#go").onclick = () => document.querySelector("output").value = "Opened";</script>`);
  }
  const folder = await render(fixture.task, fixture.expected, fixture.key, fixture.pilotFile);
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const report = read(path.join(folder, "evidence.json"));
  assert.equal(Object.keys(report.artifacts).length, 24);
  assert.ok(report.candidates.every(candidate => candidate.runs.every(run => run.errors.length === 0)));
});
