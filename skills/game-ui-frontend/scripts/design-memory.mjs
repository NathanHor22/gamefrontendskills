import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const METAPHORS = Object.freeze([
  "archive", "atlas", "cabinet", "console", "deck", "desk", "field-guide",
  "gallery", "inventory", "jukebox", "map", "quest-log", "roster", "workbench",
]);
const axes = ["operation", "feedback", "spatialPath"];
const decisions = ["approve", "reject"];
const idPattern = /^[a-z0-9][a-z0-9-]{0,47}$/;

function inside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === "" || (!path.isAbsolute(relative) &&
    relative !== ".." && !relative.startsWith(".." + path.sep));
}

function gitRoot(directory) {
  for (let current = directory; ; current = path.dirname(current)) {
    if (fs.existsSync(path.join(current, ".git"))) return current;
    if (current === path.dirname(current)) return undefined;
  }
}

function ledgerFile(root, owner, profile) {
  if (typeof root !== "string" || !path.isAbsolute(root)) {
    throw new Error("Supply an existing absolute memory root.");
  }
  for (const id of [owner, profile]) {
    if (typeof id !== "string" || !idPattern.test(id)) {
      throw new Error("Supply lowercase owner and profile IDs of up to 48 ASCII letters, digits or hyphens.");
    }
  }

  const directory = fs.realpathSync(root);
  if (!fs.statSync(directory).isDirectory()) throw new Error("Memory root must be a directory.");
  const cwd = fs.realpathSync(process.cwd());
  const script = path.dirname(fs.realpathSync(fileURLToPath(import.meta.url)));
  const projects = [gitRoot(cwd), gitRoot(script), gitRoot(directory), cwd];
  if (projects.some(project => project && project !== path.parse(project).root && inside(project, directory))) {
    throw new Error("Memory root must be outside the project.");
  }
  const hash = createHash("sha256").update(JSON.stringify([owner, profile])).digest("hex");
  return path.join(directory, "game-ui-design-memory-" + hash + ".json");
}

function readLedger(file, owner, profile) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return null;
  if (!stat.isFile() || stat.nlink !== 1) throw new Error("Memory must be a regular, unlinked file.");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!data || data.version !== 1 || data.owner !== owner || data.profile !== profile ||
      !data.metaphors || typeof data.metaphors !== "object" || Array.isArray(data.metaphors)) {
    throw new Error("Memory version or profile does not match.");
  }

  const metaphors = {};
  for (const [tag, counts] of Object.entries(data.metaphors)) {
    if (!METAPHORS.includes(tag) || !counts ||
        decisions.some(decision => !Number.isSafeInteger(counts[decision]) || counts[decision] < 0) ||
        !Number.isSafeInteger(counts.approve + counts.reject)) {
      throw new Error("Invalid memory counts.");
    }
    metaphors[tag] = { approve: counts.approve, reject: counts.reject };
  }
  return { version: 1, owner, profile, metaphors };
}

function writeLedger(file, data) {
  const temporary = file + "." + randomUUID() + ".tmp";
  const descriptor = fs.openSync(temporary, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(descriptor, JSON.stringify(data, null, 2) + "\n");
    } finally {
      fs.closeSync(descriptor);
    }
    fs.renameSync(temporary, file);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}

export function designMemory({ action, root, owner, profile, tag, decision, consent = false }) {
  if (!["opt-in", "inspect", "record", "forget", "purge"].includes(action)) {
    throw new Error("Unknown memory action.");
  }
  if (action === "opt-in" && consent !== true) throw new Error("Explicit consent is required.");
  if (["record", "forget"].includes(action) && !METAPHORS.includes(tag)) {
    throw new Error("Use a supported metaphor tag.");
  }
  if (action === "record" && !decisions.includes(decision)) throw new Error("Use approve or reject.");

  const file = ledgerFile(root, owner, profile);
  if (action === "inspect") return readLedger(file, owner, profile);
  if (action !== "opt-in" && !readLedger(file, owner, profile)) throw new Error("Profile has not opted in.");

  const lock = file + ".lock";
  fs.mkdirSync(lock, { mode: 0o700 });
  try {
    const existing = readLedger(file, owner, profile);
    if (action === "opt-in") {
      if (existing) return existing;
      const data = { version: 1, owner, profile, metaphors: {} };
      writeLedger(file, data);
      return data;
    }
    if (!existing) throw new Error("Profile has not opted in.");
    if (action === "purge") {
      fs.unlinkSync(file);
      return null;
    }
    if (action === "forget") {
      delete existing.metaphors[tag];
    } else {
      const counts = existing.metaphors[tag] ?? { approve: 0, reject: 0 };
      if (counts.approve + counts.reject >= Number.MAX_SAFE_INTEGER) throw new Error("Count limit reached.");
      counts[decision]++;
      existing.metaphors[tag] = counts;
    }
    writeLedger(file, existing);
    return existing;
  } finally {
    fs.rmdirSync(lock);
  }
}

export function challengeProposals(proposals, memory = null) {
  if (!Array.isArray(proposals) || proposals.length !== 3) throw new Error("Supply exactly three proposals.");
  const ids = new Set();
  for (const proposal of proposals) {
    if (!proposal || typeof proposal.id !== "string" || !idPattern.test(proposal.id) || ids.has(proposal.id) ||
        axes.some(axis => typeof proposal[axis] !== "string" || !idPattern.test(proposal[axis])) ||
        !Array.isArray(proposal.metaphors) || proposal.metaphors.some(tag => !METAPHORS.includes(tag)) ||
        !["changes-mechanic", "cosmetic-only", "untested"].includes(proposal.ownerSwap) ||
        !["before-library", "after-library", "unknown"].includes(proposal.structureTiming)) {
      throw new Error("Supply unique proposal IDs, canonical axis keys, metaphor tags, owner swap and structure timing.");
    }
    ids.add(proposal.id);
  }

  const comparisons = [];
  for (const [index, first] of proposals.entries()) {
    for (const second of proposals.slice(index + 1)) {
      const sharedAxes = axes.filter(axis => first[axis] === second[axis]);
      comparisons.push({
        pair: [first.id, second.id],
        sharedAxes,
        sharedMetaphors: [...new Set(first.metaphors)].filter(tag => second.metaphors.includes(tag)),
        verdict: ["distinct", "distinct", "check-overlap", "duplicate"][sharedAxes.length],
      });
    }
  }
  const reviews = proposals.map(proposal => ({
    id: proposal.id,
    ownerSwap: proposal.ownerSwap,
    structureTiming: proposal.structureTiming,
    recurringMetaphors: [...new Set(proposal.metaphors)].flatMap(tag => {
      const { approve = 0, reject = 0 } = memory?.metaphors?.[tag] ?? {};
      const frequency = approve + reject;
      return frequency >= 2 ? [{ tag, approve, reject, frequency }] : [];
    }),
    challenges: [
      ...(proposal.ownerSwap === "changes-mechanic" ? [] : ["Show a rule, input or consequence that changes under an owner swap."]),
      ...(proposal.structureTiming === "before-library" ? [] : ["Rebuild and record the mechanic from the brief before consulting ranked library hits."]),
    ],
  }));
  return {
    comparisons,
    reviews,
    reideate: comparisons.some(pair => pair.verdict !== "distinct") || reviews.some(review => review.challenges.length > 0),
  };
}

function main([action, ...args]) {
  if (action === "challenge" && args.length === 0) {
    return challengeProposals(JSON.parse(fs.readFileSync(0, "utf8")));
  }
  const [root, owner, profile, tag, decision] = args;
  const arity = { "opt-in": 4, inspect: 3, record: 5, forget: 4, purge: 3, challenge: 3 };
  if (!Object.hasOwn(arity, action) || args.length !== arity[action]) {
    throw new Error("Expected action, absolute root, owner and profile, plus --yes for opt-in, a tag for forget, or a tag and decision for record. Challenge takes three proposals as JSON on stdin and accepts optional memory coordinates.");
  }
  if (action === "challenge") {
    const memory = designMemory({ action: "inspect", root, owner, profile });
    if (!memory) throw new Error("Profile has not opted in.");
    return challengeProposals(JSON.parse(fs.readFileSync(0, "utf8")), memory);
  }
  return designMemory({ action, root, owner, profile, tag, decision, consent: tag === "--yes" });
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
