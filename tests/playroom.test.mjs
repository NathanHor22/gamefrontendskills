import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { buildSources } from "../lab/build-sources.mjs";
import { chromium } from "playwright";

const lab = new URL("../lab/", import.meta.url);
const games = JSON.parse(fs.readFileSync(new URL("../skills/game-ui-frontend/data/games.json", import.meta.url)));
const evidence = new Set(games.flatMap(game => game.observations.map(item => item.id)));
const groups = { Buttons: 50, Indicators: 30, Transitions: 25, Backgrounds: 20,
  Cameras: 15, Materials: 15, Worlds: 10, Typography: 6 };

test("every playable study has a unique address, purpose, construction and game source", () => {
  const ids = new Set();
  const counts = {};
  const register = study => {
    assert.match(study.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(study.id), study.id);
    ids.add(study.id);
    assert.ok(evidence.has(study.evidence), study.id + " cites " + study.evidence);
    for (const key of ["name", "principle", "use"]) assert.ok(study[key]?.trim(), study.id + " " + key);
    assert.equal(typeof study.mount, "function");
    counts[study.group] = (counts[study.group] ?? 0) + 1;
  };
  for (const name of ["controls", "motion", "surfaces", "worlds", "type"]) {
    const file = name + ".js";
    vm.runInNewContext(fs.readFileSync(new URL(file, lab), "utf8"), { window: { register }, register }, { filename: file });
  }
  assert.deepEqual(counts, groups);
  const studies = {};
  assert.equal(fs.readFileSync(new URL("sources.js", lab), "utf8").replaceAll("\r\n", "\n"),
    buildSources(studies), "Regenerate with node lab/build-sources.mjs");
  assert.deepEqual(JSON.parse(fs.readFileSync(new URL("../skills/game-ui-frontend/references/playroom.json", lab))), studies);
});

test("the offline stage mounts, responds and releases each study at both sizes",
  { skip: !fs.existsSync(chromium.executablePath()) }, async t => {
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const defects = [];
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce", hasTouch: width < 500 });
      page.on("pageerror", error => defects.push(error.message));
      page.on("request", request => {
        if (/^https?:/.test(request.url())) defects.push(request.url());
      });
      await page.goto(new URL("index.html", lab).href);
      assert.equal(await page.evaluate(() => window.studies.length), Object.values(groups).reduce((a, b) => a + b));
      const scene = page.locator(".world-art");
      assert.equal(await page.locator("#pr-picker").inputValue(), "alpine-line");
      if (width < 500) {
        const box = await scene.boundingBox();
        assert.ok(Math.abs(box.width / box.height - 800 / 470) < 0.02);
        const control = await page.locator("#stage [data-act]").first().boundingBox();
        assert.ok(control.y + control.height <= height, "Opening control below the fold");
      }
      const problems = await page.evaluate(async () => {
        const issues = [];
        for (const study of window.studies) {
          try {
            history.replaceState(null, "", "#" + study.id);
            window.showStudy(study.id);
            await new Promise(requestAnimationFrame);
            const root = document.querySelector("#stage");
            const report = document.querySelector("#pr-report");
            if (!document.querySelector("#pr-observation").textContent) throw Error("missing observation");
            const targets = [...root.querySelectorAll("[data-act]")];
            targets[0]?.scrollIntoView({ block: "center" });
            const hit = targets.find(button => {
              const b = button.getBoundingClientRect();
              return !button.disabled && b.width && b.height &&
                button.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
            });
            if (!hit) throw Error("no reachable action");
            hit.click();
            if (report.hidden || !report.textContent) throw Error("missing action feedback");
          } catch (error) {
            issues.push(study.id + " " + error.message);
          }
        }
        window.showStudy("alpine-line");
        return issues;
      });
      defects.push(...problems.map(item => width + " " + item));
      const first = page.locator("#stage [data-act]").first();
      if (width < 500) await first.tap();
      else await first.press("Enter");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.close();
    }
    assert.deepEqual(defects, []);
  });
