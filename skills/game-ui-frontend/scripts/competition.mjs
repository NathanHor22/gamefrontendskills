import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { audition, scoreReview } from "./audition.mjs";

const viewports = { desktop: [1440, 900], phone: [390, 844] };
const dimensions = ["originality", "brand", "composition", "craft", "motion",
  "interaction", "environment", "accessibility", "performance"];
const gates = ["functional", "accessibility", "scrollOnly", "missingEvidence"];
const phases = ["rest", "action", "intermediate", "settled"];
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const json = file => JSON.parse(fs.readFileSync(file, "utf8"));
const write = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
const named = value => typeof value === "string" && value.trim().length > 0;
const hash = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const blindId = value => typeof value === "string" && /^pilot-[a-f0-9]{16}$/.test(value);

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function inside(root, file) {
  const relative = path.relative(root, file);
  return relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

function scratch(prefix) {
  const temp = fs.realpathSync(os.tmpdir());
  const cwd = fs.realpathSync(process.cwd());
  requireThat(!inside(cwd, temp), "The temporary directory must be outside the project.");
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, ".git"))) {
      requireThat(!inside(dir, temp), "The temporary directory must be outside the repository.");
      break;
    }
    if (dir === path.dirname(dir)) break;
  }
  return fs.mkdtempSync(path.join(temp, prefix));
}

function localPath(root, name) {
  requireThat(named(name) && !path.isAbsolute(name) && !/[:\\]/.test(name),
    "Use relative local paths with forward slashes.");
  const file = path.resolve(root, name);
  requireThat(inside(root, file) && path.relative(file, fs.realpathSync(file)) === "",
    "Paths must stay inside their packet and use no symlinks.");
  return file;
}

function filesIn(directory) {
  requireThat(fs.lstatSync(directory).isDirectory(), "Expected a local directory.");
  return fs.readdirSync(directory).sort().flatMap(name => {
    const file = path.join(directory, name);
    const stat = fs.lstatSync(file);
    if (stat.isDirectory()) return filesIn(file);
    requireThat(stat.isFile(), "Packet trees must contain only regular files and directories.");
    return [file];
  });
}

function frozenTask(file) {
  const task = json(file);
  const root = path.dirname(fs.realpathSync(file));
  requireThat(named(task.action), "The task requires an action selector.");
  requireThat(Object.keys(task.viewports ?? {}).length === 2
    && Object.entries(viewports).every(([device, size]) => JSON.stringify(task.viewports[device]) === JSON.stringify(size)),
  "Task viewports must match audition desktop and phone sizes.");
  const brief = localPath(root, task.brief);
  const inputs = localPath(root, task.inputs);
  requireThat(inputs !== root && fs.lstatSync(brief).isFile(), "Supply a brief file and a dedicated inputs directory.");
  const inputHashes = filesIn(inputs).map(file => [
    path.relative(inputs, file).split(path.sep).join("/"), digest(fs.readFileSync(file)),
  ]);
  const taskHash = digest(JSON.stringify({
    version: 1, action: task.action, viewports,
    brief: digest(fs.readFileSync(brief)), inputs: inputHashes,
  }));
  return { taskHash, action: task.action };
}

export function freeze(file) {
  return frozenTask(file).taskHash;
}

function keyIds(key) {
  const pilots = key?.pilots;
  requireThat(key?.version === 1 && Array.isArray(pilots) && pilots.length === 3
    && pilots.every(pilot => blindId(pilot?.id) && named(pilot.label))
    && new Set(pilots.map(pilot => pilot.id)).size === 3
    && new Set(pilots.map(pilot => pilot.label)).size === 3,
  "The private key requires three distinct pilot labels and IDs. Keep it for repeat sessions.");
  return pilots.map(pilot => pilot.id);
}

export function createKey(labels) {
  const pilots = labels.map(label => ({ id: "pilot-" + randomBytes(8).toString("hex"), label }));
  const key = { version: 1, pilots };
  keyIds(key);
  const file = path.join(scratch("competition-private-"), "key.json");
  write(file, key);
  return file;
}

function stagePilot(root, entry, directory) {
  const file = localPath(root, entry);
  const source = path.dirname(file);
  requireThat(source !== root && /\.html?$/i.test(file) && fs.lstatSync(file).isFile(),
    "Each pilot needs an HTML entry in its own dedicated directory.");
  for (const asset of filesIn(source)) {
    const relative = path.relative(source, asset);
    const target = path.join(directory, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(asset, target, fs.constants.COPYFILE_EXCL);
  }
  return path.join(directory, path.basename(file));
}

function captureFile(directory, name) {
  if (typeof name !== "string" || !/^(?:evidence\.json|[\w-]+\.png)$/.test(name)) return null;
  const file = path.join(directory, name);
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  return stat?.isFile() && stat.size > 0 ? file : null;
}

function publishEvidence(raw, directory, ids, taskHash) {
  const report = json(path.join(raw, "evidence.json"));
  requireThat(report.version === 1 && report.candidates.map(candidate => candidate.id).join() === "A,B,C",
    "Unexpected audition report format.");
  const aliases = Object.fromEntries(["A", "B", "C"].map((letter, index) => [letter, ids[index]]));
  const artifacts = {};
  const candidates = report.candidates.map(({ id, runs }) => ({
    id: aliases[id],
    runs: runs.map(run => {
      requireThat(Object.hasOwn(viewports, run.device), "Unexpected audition viewport.");
      const frames = {};
      for (const phase of phases) {
        const source = captureFile(raw, run.frames[phase]?.file);
        if (!source) continue;
        const file = [aliases[id], run.device, phase].join("-") + ".png";
        const bytes = fs.readFileSync(source);
        const [width, height] = viewports[run.device];
        requireThat(bytes.length >= 24 && bytes.readUInt32BE(16) === width && bytes.readUInt32BE(20) === height,
          "Capture dimensions differ from the frozen viewports.");
        fs.writeFileSync(path.join(directory, file), bytes, { flag: "wx" });
        artifacts[file] = digest(bytes);
        frames[phase] = { file, scroll: run.frames[phase].scroll, layoutWidth: run.frames[phase].layoutWidth };
      }
      return {
        device: run.device, frames, load: run.load, visualChange: run.visualChange,
        finiteAnimationMs: run.finiteAnimationMs, scrollOnlySuspected: run.scrollOnlySuspected,
        errors: run.errors.map(() => "Browser or capture error"),
        issues: run.issues.map(() => "Action or geometry issue"),
        axe: run.axe?.map(({ impact }) => ({ impact })) ?? null,
      };
    }),
  }));
  write(path.join(directory, "evidence.json"), {
    version: 1, session: randomUUID(), taskHash, viewports, candidates, artifacts, comparisons: [],
    visuallyIdentical: report.visuallyIdentical.map(pair => pair.map(id => aliases[id])),
  });
}

export async function render(taskFile, expectedHash, keyFile, pilotFile, capture = audition) {
  const { taskHash, action } = frozenTask(taskFile);
  requireThat(hash(expectedHash) && expectedHash === taskHash, "Frozen task or inputs hash mismatch.");
  const key = json(keyFile);
  const ids = keyIds(key);
  const entries = json(pilotFile);
  requireThat(Array.isArray(entries) && entries.length === 3 && entries.every(named),
    "Supply exactly three local HTML entries in private key order.");
  const root = path.dirname(fs.realpathSync(pilotFile));
  const sources = entries.map(entry => path.dirname(localPath(root, entry)));
  requireThat(sources.every((source, i) => sources.every((other, j) => i === j || !inside(source, other))),
    "Pilot directories must be distinct and disjoint.");
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const staging = scratch("competition-staging-");
  let raw;
  let directory;
  try {
    const pilots = order.map(i => stagePilot(root, entries[i], path.join(staging, ids[i])));
    raw = await capture(pilots, action);
    requireThat(freeze(taskFile) === taskHash, "Frozen task or inputs changed during capture.");
    directory = scratch("competition-blind-");
    publishEvidence(raw, directory, order.map(i => ids[i]), taskHash);
    return directory;
  } catch {
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
    throw new Error("Competition capture failed. Check local pilot packets, frozen inputs and audition setup.");
  } finally {
    if (raw) fs.rmSync(raw, { recursive: true, force: true });
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function verdict(directory, reviewFile) {
  const report = json(path.join(directory, "evidence.json"));
  const packet = json(reviewFile);
  requireThat(report.version === 1 && named(report.session) && hash(report.taskHash)
    && Object.keys(report.viewports ?? {}).length === 2
    && Object.entries(viewports).every(([device, size]) => JSON.stringify(report.viewports[device]) === JSON.stringify(size))
    && Array.isArray(report.candidates) && report.candidates.length === 3
    && report.candidates.every(candidate => blindId(candidate.id))
    && new Set(report.candidates.map(candidate => candidate.id)).size === 3,
  "Invalid competition evidence.");
  requireThat(packet.session === report.session && Array.isArray(packet.reviews), "Reviews must match the capture session.");
  const ids = new Set(report.candidates.map(candidate => candidate.id));
  requireThat(Array.isArray(packet.reviewers) && packet.reviewers.length > 0
    && packet.reviewers.every(name => named(name) && name.trim() === name)
    && new Set(packet.reviewers).size === packet.reviewers.length,
  "Declare the expected reviewer roster with distinct reviewer names.");
  const byReviewer = new Map(packet.reviewers.map(name => [name, new Map()]));
  const evidenceCache = new Map();
  function hasEvidence(name) {
    if (!evidenceCache.has(name)) {
      const file = captureFile(directory, name);
      evidenceCache.set(name, Boolean(file && (name === "evidence.json"
        || digest(fs.readFileSync(file)) === report.artifacts?.[name])));
    }
    return evidenceCache.get(name);
  }
  for (const review of packet.reviews) {
    requireThat(ids.has(review?.candidate) && named(review.reviewer), "Review needs a blind ID and reviewer.");
    const reviewer = review.reviewer.trim();
    requireThat(byReviewer.has(reviewer), "Review author is absent from the roster.");
    const scored = byReviewer.get(reviewer);
    requireThat(!scored.has(review.candidate), "Duplicate reviewer/candidate judgment.");
    const incomplete = [[dimensions, review.dimensions, "rating"], [gates, review.gates, "status"]]
      .some(([keys, entries, field]) => keys.some(key => {
        const entry = entries?.[key];
        return entry?.[field] == null || !named(entry.reason) || !entry.evidence?.length;
      }));
    const result = incomplete
      ? { candidate: review.candidate, score: null, points: {}, vetoes: ["missingEvidence"], eligible: false }
      : scoreReview(report, review, hasEvidence);
    const runs = report.candidates.find(candidate => candidate.id === review.candidate).runs;
    if (runs.length !== 2 || Object.keys(viewports).some(device => {
      const run = runs.find(entry => entry.device === device);
      return !Array.isArray(run?.axe);
    })) {
      result.vetoes = [...new Set([...result.vetoes, "missingEvidence"])];
      result.eligible = false;
    }
    scored.set(review.candidate, result);
  }
  const reviewers = [...byReviewer.keys()].sort();
  const candidates = report.candidates.map(({ id }) => {
    const judgments = reviewers.flatMap(reviewer => {
      const result = byReviewer.get(reviewer).get(id);
      return result ? [{ reviewer, ...result }] : [];
    });
    const vetoes = new Set(judgments.flatMap(result => result.vetoes));
    if (!judgments.length || judgments.length !== reviewers.length) vetoes.add("missingEvidence");
    const score = mean(judgments.flatMap(result => result.score === null ? [] : [result.score]));
    const eligible = score !== null && !vetoes.size && judgments.every(result => result.eligible);
    return { id, score, eligible, vetoes: [...vetoes], judgments };
  });
  const eligible = candidates.filter(candidate => candidate.eligible).sort((a, b) => b.score - a.score);
  const leaders = eligible.filter(candidate => candidate.score === eligible[0].score).map(candidate => candidate.id);
  return { session: report.session, taskHash: report.taskHash, viewports, candidates, leaders };
}

function direction(delta) {
  return delta > 0 ? "improvement" : delta < 0 ? "regression" : "unchanged";
}

export function compare(baseline, current) {
  requireThat(baseline.taskHash === current.taskHash && baseline.session !== current.session
    && JSON.stringify(baseline.viewports) === JSON.stringify(current.viewports),
  "Pair distinct sessions with the same frozen task, inputs and viewports.");
  const match = new Map(baseline.candidates.map(candidate => [candidate.id, candidate]));
  requireThat(match.size === current.candidates.length && current.candidates.every(candidate => match.has(candidate.id)),
    "Pair the same anonymous pilots using the original private key.");
  return current.candidates.map(candidate => {
    const before = match.get(candidate.id);
    const previous = new Map(before.judgments.map(review => [review.reviewer, review]));
    const matched = candidate.judgments.filter(review => previous.has(review.reviewer));
    const pairs = matched.map(after => {
      const prior = previous.get(after.reviewer);
      const complete = ![prior, after].some(review => review.vetoes.includes("missingEvidence"));
      return {
        reviewer: after.reviewer,
        delta: complete ? after.score - prior.score : null,
        points: complete ? Object.fromEntries(Object.keys(after.points).map(key => [key, after.points[key] - prior.points[key]])) : null,
        newVetoes: after.vetoes.filter(gate => !prior.vetoes.includes(gate)),
        clearedVetoes: prior.vetoes.filter(gate => !after.vetoes.includes(gate)),
      };
    });
    const delta = mean(pairs.flatMap(pair => pair.delta === null ? [] : [pair.delta]));
    return {
      id: candidate.id, pairs, delta, direction: delta === null ? "unresolved" : direction(delta),
      complete: pairs.length > 0 && pairs.length === previous.size && pairs.length === candidate.judgments.length
        && pairs.every(pair => pair.delta !== null)
        && ![before, candidate].some(entry => entry.vetoes.includes("missingEvidence")),
      baselineEligible: before.eligible, currentEligible: candidate.eligible,
    };
  });
}

async function main([mode, ...args]) {
  let result;
  if (mode === "freeze" && args.length === 1) result = freeze(...args);
  else if (mode === "init" && args.length === 3) result = createKey(args);
  else if (mode === "render" && args.length === 4) result = await render(...args);
  else if (mode === "score" && args.length === 2) result = verdict(...args);
  else if (mode === "compare" && args.length === 4) {
    result = {
      scope: "Descriptive paired judgments for these sessions and this brief.",
      comparisons: compare(verdict(...args.slice(0, 2)), verdict(...args.slice(2))),
    };
  } else {
    throw new Error("Usage: competition.mjs freeze <task.json> | init <label1> <label2> <label3> | render <task.json> <hash> <key.json> <pilots.json> | score <blind-dir> <reviews.json> | compare <baseline-dir> <baseline-reviews> <current-dir> <current-reviews>");
  }
  console.log(typeof result === "string" ? result : JSON.stringify(result, null, 2));
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 2;
  });
}
