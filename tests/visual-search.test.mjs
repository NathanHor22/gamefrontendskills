import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { chromium } from "playwright";

const run = promisify(execFile);
const script = fileURLToPath(new URL("../skills/game-ui-frontend/scripts/visual-search.mjs", import.meta.url));
const skill = path.dirname(path.dirname(script));

async function temp(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "visual-search-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  return root;
}

async function rank(t, scriptPath, cwd, ...args) {
  const { stdout } = await run(process.execPath, [scriptPath, ...args], { cwd });
  const result = JSON.parse(stdout);
  t.after(() => fs.rm(path.dirname(result.inspection), { recursive: true, force: true }));
  return result;
}

test("ranks synthetic layouts, palettes, and frame order through a linked skill", async t => {
  const root = await temp(t);
  const linked = path.join(root, "linked skill");
  await fs.symlink(skill, linked, process.platform === "win32" ? "junction" : "dir");
  const linkedScript = path.join(linked, "scripts", "visual-search.mjs");
  const refs = path.join(root, "refs");
  await fs.mkdir(refs);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 192, height: 192 } });
    for (const [file, x, color, scale] of [
      ["actual.png", 20, "#f87733", 1],
      ["refs/scaled.png", 20, "#f87733", 2],
      ["refs/layout.png", 112, "#f87733", 1],
      ["refs/colour.png", 20, "#238afd", 1],
      ["middle.png", 64, "#f87733", 1],
    ]) {
      await page.setViewportSize({ width: 192 * scale, height: 192 * scale });
      await page.setContent(`<body style="margin:0;background:#161616">
        <div style="position:absolute;left:${x * scale}px;top:${30 * scale}px;width:${60 * scale}px;height:${110 * scale}px;background:${color}"></div>`);
      await page.screenshot({ path: path.join(root, file) });
    }
  } finally {
    await browser.close();
  }

  const appearance = await rank(t, linkedScript, root, "actual.png", "refs");
  assert.equal(appearance.rankings[0].label, "scaled.png");
  assert.ok(appearance.rankings[0].score > .97);
  const layout = appearance.rankings.find(item => item.label === "layout.png");
  const colour = appearance.rankings.find(item => item.label === "colour.png");
  assert.ok(layout.differences.composition > colour.differences.composition);
  assert.ok(layout.differences.silhouette > colour.differences.silhouette);
  assert.ok(colour.differences.palette > layout.differences.palette + .1);

  const ordered = ["actual.png", "middle.png", "refs/layout.png", "actual.png"];
  const reversed = [...ordered].reverse();
  await fs.writeFile(path.join(root, "candidate.json"), JSON.stringify({ frames: ordered }));
  await fs.writeFile(path.join(root, "references.json"), JSON.stringify({ references: [
    { label: "Reversed", frames: reversed },
    { label: "<Exact>", observationId: "lab-select", frames: ordered },
  ] }));
  const animated = await rank(t, linkedScript, root, "candidate.json", "references.json");
  assert.equal(animated.rankings[0].observationId, "lab-select");
  assert.equal(animated.rankings[0].score, 1);
  assert.ok(animated.rankings[1].differences.motion > 0);
  assert.equal(animated.rankings[1].differences.composition, 0);
  const html = await fs.readFile(animated.inspection, "utf8");
  assert.match(html, /&lt;Exact&gt; · lab-select/);
  assert.match(html, /data:image\/png;base64,/);

  const mixed = await rank(t, linkedScript, root, "candidate.json", "references.json", "actual.png");
  assert.match(mixed.note, /first-frame/);
  assert.ok(mixed.rankings.every(item => item.differences.motion === undefined));
});

test("rejects missing and remote inputs and invalid strips", async t => {
  const root = await temp(t);
  await assert.rejects(run(process.execPath, [script], { cwd: root }), /Usage:/);
  await assert.rejects(run(process.execPath, [script, "missing.png", "refs"], { cwd: root }), /missing\.png/);
  await assert.rejects(run(process.execPath, [script, "https://example.com/a.png", "refs"], { cwd: root }),
    /local file path/);
  await fs.writeFile(path.join(root, "candidate.json"), JSON.stringify({ frames: ["only.png"] }));
  await assert.rejects(run(process.execPath, [script, "candidate.json", "refs"], { cwd: root }), /two ordered frames/);
});
