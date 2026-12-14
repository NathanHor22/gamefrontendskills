import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertAllowed, diffRatio, filmstrip, freezeAnimations, launch, outDir, parseArgs,
  releaseFrozen, runAxe, seekFrozen, settle, toUrl,
} from "./lib/browser.mjs";

const weights = Object.freeze({
  originality: 15, brand: 15, composition: 15, craft: 15, motion: 15,
  interaction: 10, environment: 5, accessibility: 5, performance: 5,
});
const gates = ["functional", "accessibility", "scrollOnly", "missingEvidence"];
const viewports = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};
const phases = ["rest", "action", "intermediate", "settled"];
const captureTimeout = 30000;
const navigationTimeout = 60000;

function targetUrl(input) {
  const url = assertAllowed(toUrl(input));
  if (url.username || url.password) throw new Error("Candidate URLs cannot contain credentials.");
  if (url.protocol === "file:" && !fs.statSync(fileURLToPath(url)).isFile()) {
    throw new Error("A local candidate must be an HTML file.");
  }
  url.hash = "";
  return url;
}

async function scopeContext(context, target, canRequest) {
  const directory = target.protocol === "file:" ? fs.realpathSync(path.dirname(fileURLToPath(target))) : null;
  await context.routeWebSocket("**/*", socket => socket.close());
  await context.route("**/*", async route => {
    const request = route.request();
    try {
      if (!canRequest()) return await route.abort();
      const url = assertAllowed(request.url());
      if (!["GET", "HEAD"].includes(request.method())) return await route.abort();
      if (directory) {
        if (url.protocol !== "file:") return await route.abort();
        const relative = path.relative(directory, fs.realpathSync(fileURLToPath(url)));
        if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
          return await route.abort();
        }
      } else if (url.origin !== target.origin) return await route.abort();
      if (request.isNavigationRequest() && url.href !== target.href) return await route.abort();
      if (directory) return await route.continue();
      // Playwright routing only intercepts the first URL in a redirect chain.
      const response = await route.fetch({ maxRedirects: 0, timeout: navigationTimeout });
      if (response.status() >= 300 && response.status() < 400 && response.headers().location) {
        return await route.abort();
      }
      return await route.fulfill({ response });
    } catch {
      await route.abort().catch(() => {});
    }
  });
}

function inspect({ selector, viewportWidth }) {
  const control = document.querySelector(selector);
  const bounds = el => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x, y, width, height };
  };
  const visible = el => el.getClientRects().length && getComputedStyle(el).visibility === "visible";
  const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [role="tab"]')]
    .filter(visible);
  const issues = [];
  const width = document.documentElement.clientWidth;
  if (width > viewportWidth + 2) issues.push("Layout viewport exceeds the device width.");
  const label = el => el.id ? "#" + el.id : el.tagName.toLowerCase();
  if (document.documentElement.scrollWidth > width + 2) issues.push("Document has horizontal overflow.");
  for (const el of controls) {
    const { x, y, width: w, height: h } = bounds(el);
    if (!w || !h) continue;
    if (x < -2 || x + w > width + 2) issues.push(label(el) + " exceeds horizontal viewport bounds.");
    for (let parent = el.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const box = bounds(parent);
      const clips = overflow => ["hidden", "clip"].includes(overflow);
      if ((clips(style.overflowX) && (x < box.x - 2 || x + w > box.x + box.width + 2))
        || (clips(style.overflowY) && (y < box.y - 2 || y + h > box.y + box.height + 2))) {
        issues.push(label(el) + " is clipped by " + label(parent) + ".");
        break;
      }
    }
    const hit = document.elementFromPoint(x + w / 2, y + h / 2);
    if (hit && !el.contains(hit) && getComputedStyle(el).pointerEvents !== "none") {
      issues.push(label(el) + " is covered at its center by " + label(hit) + ".");
    }
  }
  return {
    scroll: [scrollX, scrollY], layoutWidth: width, control: control ? bounds(control) : null, issues: [...new Set(issues)],
    state: JSON.stringify({
      text: document.body.innerText,
      controls: controls.map(el => ["aria-pressed", "aria-selected", "aria-expanded", "aria-current", "disabled"]
        .map(attr => el.getAttribute(attr))),
    }),
  };
}

async function capture(browser, scratch, directory, id, target, device, selector) {
  const context = await browser.newContext({
    ...viewports[device], serviceWorkers: "block", acceptDownloads: false,
  });
  const result = { device, frames: {}, issues: [], errors: [], axe: null };
  try {
    let loading = true;
    await scopeContext(context, target, () => loading);
    const page = await context.newPage();
    context.on("page", popup => { if (popup !== page) void popup.close().catch(() => {}); });
    page.on("pageerror", error => result.errors.push(error.message));
    page.on("dialog", dialog => void dialog.dismiss().catch(() => {}));
    const navigation = await page.goto(target.href, { waitUntil: "load", timeout: navigationTimeout });
    if (navigation && navigation.status() >= 400) throw new Error("Candidate returned HTTP " + navigation.status());
    await settle(page);
    result.load = await page.evaluate(() => {
      const timing = performance.getEntriesByType("navigation")[0];
      return { loadMs: timing?.loadEventEnd ?? null, resources: performance.getEntriesByType("resource").length };
    });
    const save = async phase => {
      const file = id + "-" + device + "-" + phase + ".png";
      const { state, ...geometry } = await page.evaluate(inspect, {
        selector, viewportWidth: viewports[device].viewport.width,
      });
      await page.screenshot({
        path: path.join(directory, file),
        animations: phase === "rest" || phase === "settled" ? "disabled" : "allow",
        timeout: captureTimeout,
      });
      result.frames[phase] = { file, ...geometry };
      return state;
    };
    const initialState = await save("rest");
    loading = false;
    const control = page.locator(selector);
    if (await control.count() !== 1) throw new Error("The action selector must match exactly one control.");
    const safe = await control.evaluate(el => el.matches('button[type="button"], button:not([type])')
      && (el.type === "button" || !el.form)
      && !el.closest("a[href]"));
    if (!safe) throw new Error("The action must be a local, non-submitting native button.");
    if (device === "phone") await control.tap({ timeout: captureTimeout });
    else await control.click({ timeout: captureTimeout });
    const duration = await freezeAnimations(page);
    result.finiteAnimationMs = duration;
    await save("action");
    if (duration) await seekFrozen(page, duration / 2);
    await save("intermediate");
    if (duration) await releaseFrozen(page);
    await settle(page);
    const finalState = await save("settled");
    const sameScroll = result.frames.rest.scroll.every((value, i) => value === result.frames.settled.scroll[i]);
    result.visualChange = await diffRatio(scratch, ...["rest", "settled"].map(phase => path.join(directory, result.frames[phase].file)));
    result.scrollOnlySuspected = !sameScroll && initialState === finalState;
    if (sameScroll && initialState === finalState && result.visualChange < 0.0001) {
      result.issues.push("Action produced no observable settled change.");
    }
    result.axe = await runAxe(page);
    for (const phase of ["rest", "settled"]) {
      result.issues.push(...result.frames[phase].issues.map(issue => phase + ": " + issue));
    }
  } catch (error) {
    result.errors.push(error.message);
  } finally {
    await context.close();
  }
  return result;
}

export async function audition(inputs, selector = "[data-audition-action]") {
  if (inputs.length !== 3) throw new Error("Pass exactly three candidate paths or URLs.");
  if (typeof selector !== "string" || !selector.trim()) throw new Error("Pass one CSS action selector.");
  const targets = inputs.map(targetUrl);
  if (new Set(targets.map(url => url.href)).size !== 3) throw new Error("Pass three distinct candidate targets.");
  const directory = outDir("audition");
  const browser = await launch();
  const candidates = [];
  const comparisons = [];
  const visuallyIdentical = [];
  try {
    const comparisonContext = await browser.newContext();
    const scratch = await comparisonContext.newPage();
    for (const [i, target] of targets.entries()) {
      const id = ["A", "B", "C"][i];
      const runs = [];
      for (const device of Object.keys(viewports)) runs.push(await capture(browser, scratch, directory, id, target, device, selector));
      candidates.push({ id, runs });
    }
    for (const device of Object.keys(viewports)) {
      for (const phase of phases) {
        const items = candidates.flatMap(({ id, runs }) => {
          const frame = runs.find(run => run.device === device).frames[phase];
          return frame ? [{ label: id, file: path.join(directory, frame.file) }] : [];
        });
        if (!items.length) continue;
        const file = device + "-" + phase + "-strip.png";
        await filmstrip(browser, items, path.join(directory, file), device + " / " + phase, { maxWidth: 480, maxHeight: 420 });
        comparisons.push({ device, phase, file });
      }
    }
    for (const [i, first] of candidates.entries()) {
      for (const second of candidates.slice(i + 1)) {
        const pairs = Object.keys(viewports).flatMap(device => ["rest", "settled"].map(phase =>
          [first, second].map(candidate => candidate.runs.find(run => run.device === device).frames[phase]?.file)));
        if (pairs.some(pair => pair.some(file => !file))) continue;
        let identical = true;
        for (const pair of pairs) {
          const difference = await diffRatio(scratch, ...pair.map(file => path.join(directory, file)));
          if (difference > 0) {
            identical = false;
            break;
          }
        }
        if (identical) visuallyIdentical.push([first.id, second.id]);
      }
    }
  } finally {
    await browser.close();
  }
  const report = { version: 1, candidates, comparisons, visuallyIdentical };
  fs.writeFileSync(path.join(directory, "evidence.json"), JSON.stringify(report, null, 2));
  return directory;
}

export function scoreReview(report, review, hasEvidence) {
  const candidate = report.version === 1 && report.candidates.find(entry => entry.id === review.candidate);
  if (!candidate) throw new Error("Review candidate must match an audition ID.");
  if (typeof review.reviewer !== "string" || !review.reviewer.trim()) throw new Error("Name the independent reviewer.");
  const evidence = new Set(candidate.runs.flatMap(run => Object.values(run.frames).map(frame => frame.file)));
  for (const comparison of report.comparisons) {
    if (candidate.runs.some(run => run.device === comparison.device && run.frames[comparison.phase])) evidence.add(comparison.file);
  }
  evidence.add("evidence.json");
  const checked = new Map();
  const exists = file => {
    if (!checked.has(file)) checked.set(file, hasEvidence(file));
    return checked.get(file);
  };
  const validate = (entry, name) => {
    if (typeof entry?.reason !== "string" || !entry.reason.trim()
      || !Array.isArray(entry.evidence) || !entry.evidence.length) {
      throw new Error(name + " requires a reason and evidence references.");
    }
    return entry.evidence.every(file => evidence.has(file) && exists(file));
  };
  const missingFrames = Object.keys(viewports).some(device => phases.some(phase => {
    const file = candidate.runs.find(run => run.device === device)?.frames[phase]?.file;
    return !file || !exists(file);
  }));
  const vetoes = new Set();
  if (missingFrames || !exists("evidence.json")) vetoes.add("missingEvidence");
  if (report.visuallyIdentical?.some(pair => pair.includes(candidate.id))) vetoes.add("missingEvidence");
  const points = {};
  for (const [key, weight] of Object.entries(weights)) {
    const entry = review.dimensions?.[key];
    if (!validate(entry, key)) vetoes.add("missingEvidence");
    if (!Number.isInteger(entry.rating) || entry.rating < 0 || entry.rating > 5) {
      throw new Error(key + " rating must be an integer from 0 through 5.");
    }
    points[key] = weight * entry.rating / 5;
  }
  for (const gate of gates) {
    const entry = review.gates?.[gate];
    if (!validate(entry, gate)) vetoes.add("missingEvidence");
    if (!["pass", "fail", "unknown"].includes(entry.status)) throw new Error(gate + " requires pass, fail, or unknown.");
    if (entry.status !== "pass") vetoes.add(gate);
  }
  for (const run of candidate.runs) {
    if (run.errors.length || run.issues.length) vetoes.add("functional");
    if (run.scrollOnlySuspected) vetoes.add("scrollOnly");
    if (run.axe?.some(item => ["serious", "critical"].includes(item.impact))) vetoes.add("accessibility");
  }
  const score = Object.values(points).reduce((sum, value) => sum + value, 0);
  return { candidate: candidate.id, score, points, vetoes: [...vetoes], eligible: score >= 92 && !vetoes.size };
}

async function main(argv) {
  const args = parseArgs(argv);
  const [mode, ...files] = args._;
  if (mode === "render" && Object.keys(args).every(key => ["_", "action"].includes(key))) {
    console.log(await audition(files, args.action));
  } else if (mode === "score" && files.length === 2 && Object.keys(args).length === 1) {
    const [report, review] = files.map(file => JSON.parse(fs.readFileSync(file, "utf8")));
    const root = path.dirname(path.resolve(files[0]));
    const result = scoreReview(report, review, file => {
      if (typeof file !== "string" || path.basename(file) !== file || !/^(?:evidence\.json|[\w-]+\.png)$/.test(file)) return false;
      const stat = fs.lstatSync(path.join(root, file), { throwIfNoEntry: false });
      return stat?.isFile() && stat.size > 0;
    });
    console.log(JSON.stringify(result, null, 2));
    if (!result.eligible) process.exitCode = 1;
  } else {
    throw new Error("Usage: audition.mjs render <A> <B> <C> [--action <CSS-selector>] | score <evidence.json> <review.json>");
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 2; });
}
