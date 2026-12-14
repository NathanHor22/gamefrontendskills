import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { audition, scoreReview } from "../skills/game-ui-frontend/scripts/audition.mjs";
import { launch } from "../skills/game-ui-frontend/scripts/lib/browser.mjs";

const dimensions = ["originality", "brand", "composition", "craft", "motion", "interaction", "environment", "accessibility", "performance"];
const gates = ["functional", "accessibility", "scrollOnly", "missingEvidence"];
const phases = ["rest", "action", "intermediate", "settled"];

function review(candidate = "A") {
  const entry = { reason: "The evidence supports this fixture assertion.", evidence: ["evidence.json"] };
  return {
    candidate,
    reviewer: "Independent reviewer",
    dimensions: Object.fromEntries(dimensions.map(name => [name, { ...entry, rating: 5 }])),
    gates: Object.fromEntries(gates.map(name => [name, { ...entry, status: "pass" }])),
  };
}

function completeReport() {
  const runs = ["desktop", "phone"].map(device => ({
    device, errors: [], issues: [], axe: [],
    frames: Object.fromEntries(phases.map(phase => [phase, { file: "A-" + device + "-" + phase + ".png" }])),
  }));
  return { version: 1, candidates: [{ id: "A", runs }], comparisons: [] };
}

test("benchmark weights and threshold are deterministic", () => {
  const input = review();
  input.dimensions.originality.rating = 4;
  input.dimensions.interaction.rating = 4;
  input.dimensions.craft.rating = 4;
  const result = scoreReview(completeReport(), input, () => true);
  assert.equal(result.score, 92);
  assert.equal(result.eligible, true);
  input.dimensions.performance.rating = 4;
  assert.equal(scoreReview(completeReport(), input, () => true).eligible, false);
  input.dimensions.motion.rating = 5.5;
  assert.throws(() => scoreReview(completeReport(), input, () => true), /integer/);
});

test("all vetoes defeat a perfect review and missing citations cannot qualify", () => {
  for (const gate of gates) {
    const input = review();
    input.gates[gate].status = "unknown";
    assert.deepEqual(scoreReview(completeReport(), input, () => true).vetoes, [gate]);
  }
  const input = review();
  input.dimensions.craft.evidence = ["B-desktop-rest.png"];
  assert.deepEqual(scoreReview(completeReport(), input, () => true).vetoes, ["missingEvidence"]);
  assert.equal(scoreReview(completeReport(), review(), file => !file.endsWith("action.png")).eligible, false);
  const report = completeReport();
  report.candidates[0].runs[0].axe = [{ impact: "critical" }];
  assert.deepEqual(scoreReview(report, review(), () => true).vetoes, ["accessibility"]);
  report.visuallyIdentical = [["A", "C"]];
  assert.ok(scoreReview(report, review(), () => true).vetoes.includes("missingEvidence"));
});

test("audition rejects bad inputs before loading a browser", async () => {
  await assert.rejects(audition(["example"]), /exactly three/);
  await assert.rejects(audition(Array(3).fill("https://example.com")), /distinct/);
  await assert.rejects(audition(["https://a.example", "https://b.example", "https://c.example"], true), /CSS action selector/);
});

test("score CLI resolves citations beside the report and returns the eligibility status", t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "audition-score-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const report = completeReport();
  const input = review();
  fs.writeFileSync(path.join(directory, "evidence.json"), JSON.stringify(report));
  fs.writeFileSync(path.join(directory, "review.json"), JSON.stringify(input));
  for (const run of report.candidates[0].runs) {
    for (const frame of Object.values(run.frames)) fs.writeFileSync(path.join(directory, frame.file), "fixture");
  }
  const script = fileURLToPath(new URL("../skills/game-ui-frontend/scripts/audition.mjs", import.meta.url));
  const score = () => spawnSync(process.execPath, [script, "score", "evidence.json", "review.json"], {
    cwd: directory, encoding: "utf8",
  });
  const eligible = score();
  assert.equal(eligible.status, 0, eligible.stderr);
  fs.unlinkSync(path.join(directory, "A-phone-action.png"));
  const ineligible = score();
  assert.equal(ineligible.status, 1, ineligible.stderr);
  assert.deepEqual(JSON.parse(ineligible.stdout).vetoes, ["missingEvidence"]);
});

let skip;
try {
  await (await launch()).close();
} catch (error) {
  skip = error.message;
}

const html = (name, css, action, content = '<output id="result">Ready</output>') => `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}</title><style>
body { margin: 20px; font: 18px system-ui; } #result { display: block; width: max-content; transition: transform 0.5s; }
.active { transform: translateX(35px); } ${css}
</style><main><h1>${name}</h1><button type="button" id="act">Open sample</button>${content}</main>
<script>document.querySelector("#act").addEventListener("click", () => { ${action} });</script></html>`;

test("render records a working action, clipping and a scroll-only action across both viewports", { skip }, async t => {
  const source = fs.mkdtempSync(path.join(os.tmpdir(), "audition-input-"));
  t.after(() => fs.rmSync(source, { recursive: true, force: true }));
  const files = [
    html("Working specimen", "body { background: #d1e8cd; }", 'result.value = "Sample opened"; result.classList.add("active");'),
    html("Clipped specimen", "main { width: 130px; overflow: hidden; } button { width: 220px; }",
      'result.value = "Opened";', `<output id="result">Ready</output><div style="position:relative">
        <button type="button" style="width:100px">Under</button>
        <button type="button" style="position:absolute;inset:0;width:100px">Cover</button>
      </div>`),
    html("Scroll specimen", "body { min-height: 180vh; background: #f3e4d0; }", "window.scrollTo(0, 400);"),
  ].map((document, i) => {
    const file = path.join(source, i + ".html");
    fs.writeFileSync(file, document);
    return file;
  });
  const directory = await audition(files, "#act");
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const report = JSON.parse(fs.readFileSync(path.join(directory, "evidence.json")));
  const exists = file => fs.statSync(path.join(directory, file)).size > 0;
  assert.equal(report.comparisons.length, 8);
  for (const comparison of report.comparisons) assert.ok(exists(comparison.file));
  const [working, clipped, scroll] = report.candidates;
  for (const run of working.runs) {
    assert.deepEqual(run.errors, []);
    assert.deepEqual(Object.keys(run.frames), phases);
    assert.ok(run.finiteAnimationMs > 0);
    assert.ok(run.visualChange > 0);
    assert.notDeepEqual(...["action", "intermediate"].map(phase => fs.readFileSync(path.join(directory, run.frames[phase].file))));
    assert.deepEqual(run.issues, []);
  }
  for (const run of clipped.runs) {
    assert.ok(run.frames.rest, JSON.stringify({ device: run.device, errors: run.errors }));
    assert.ok(run.frames.rest.issues.some(issue => issue.includes("clipped")));
    assert.ok(run.frames.rest.issues.some(issue => issue.includes("covered")));
  }
  assert.ok(scroll.runs.every(run => run.scrollOnlySuspected));
  assert.equal(scoreReview(report, review(), exists).eligible, true);
  assert.ok(scoreReview(report, review("B"), exists).vetoes.includes("functional"));
  assert.ok(scoreReview(report, review("C"), exists).vetoes.includes("scrollOnly"));
});

test("URL audition blocks redirects and requests triggered by the action", { skip }, async t => {
  const received = [];
  const server = http.createServer((req, res) => {
    received.push(req.url);
    if (req.url === "/redirect") {
      res.writeHead(302, { location: "/unexpected" }).end();
      return;
    }
    res.setHeader("Content-Type", "text/html");
    res.end(html("Local fixture", `
      /* Keep Chromium's native touch feedback out of the duplicate fixture. */
      #act { appearance: none; background: #e5e5e5; color: #222; border: 1px solid #666; }
      @keyframes drift { to { transform: translateX(150px); } }
      h1 { animation: drift 2s linear infinite alternate; }
    `, 'fetch("/unexpected").catch(() => {}); result.value = "Opened"; result.classList.add("active");'));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const origin = "http://127.0.0.1:" + server.address().port;
  const directory = await audition(["/a", "/b", "/redirect"].map(url => origin + url), "#act");
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const report = JSON.parse(fs.readFileSync(path.join(directory, "evidence.json")));
  for (const candidate of report.candidates.slice(0, 2)) {
    for (const run of candidate.runs) {
      const label = candidate.id + " " + run.device;
      assert.deepEqual(run.errors, [], label);
      assert.deepEqual(Object.keys(run.frames), phases, label);
    }
  }
  assert.deepEqual(report.visuallyIdentical, [["A", "B"]]);
  assert.ok(report.candidates[2].runs.every(run => run.errors.length));
  assert.ok(!received.includes("/unexpected"));
});
