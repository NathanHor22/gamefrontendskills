#!/usr/bin/env node
import path from "node:path";
import { realpathSync, existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { loadRecords, normalize, paths } from "./library.mjs";

const indexUrl = new URL("../references/playroom.json", import.meta.url);
const playroom = existsSync(indexUrl) ? JSON.parse(readFileSync(indexUrl, "utf8")) : {};

const DIRECTIONS = ["technical", "ceremonial", "kinetic", "intimate", "print", "archival"];
const SPACES = ["rail", "wide", "overlay", "spatial", "column", "compact", "grid", "corner", "split"];
const DEVICES = ["touch", "keyboard", "pointer"];
const CATEGORIES = ["button", "selection", "menu", "scene", "camera", "gesture", "transition",
  "motion", "typography", "material", "narrative", "performance"];
const STOP = new Set("a an and are as at be build by for from has i in is it make my of on or our page site that the this to use want we what where which will with website game ui".split(" "));
const GENERAL = new Set("action actions button buttons choose click configure control controls expressive find highlight indicator indicators inspect inspection menu open pick playful preview primary review select selection show start view".split(" "));
const words = (value) => new Set(normalize(value).split(" ").filter((word) => word && !STOP.has(word)));
const specific = (terms) => terms.filter((word) => !GENERAL.has(word));
const overlap = (query, value) => {
  const index = words(value);
  return [...query].filter((word) => index.has(word));
};
const rank = (a, b) => b.score - a.score || a.id.localeCompare(b.id, "en");

export function loadCatalog(dataDir = paths().data) {
  const read = (name) => loadRecords(path.join(dataDir, name + ".json"));
  return indexCatalog(read("components"), read("games"), read("patterns"));
}

export function indexCatalog(components, games, patterns) {
  const observations = new Map();
  for (const game of games) {
    const sources = new Map(game.sources.map((source) => [source.id, source]));
    for (const observation of game.observations) {
      if (observations.has(observation.id)) throw new Error("Duplicate observation ID " + observation.id);
      const source = sources.get(observation.source_id);
      if (!source) throw new Error("Missing source for " + observation.id);
      observations.set(observation.id, {
        ...observation, game: game.title, gameId: game.id, source,
        searchText: [
          game.id, game.title, game.aliases, game.family_queries, game.genres, game.visual_tags,
          observation.id, observation.screen, observation.screen_label, observation.category,
          observation.observed, observation.inferred, observation.website_translation, source.title,
        ].flat().filter(Boolean).join(" "),
      });
    }
  }

  const ids = new Set();
  for (const component of components) {
    const { id, title, category, direction, space, tags, evidence, build, avoid, renderTest } = component;
    if (!id || ids.has(id)) throw new Error("Missing or duplicate component ID " + id);
    ids.add(id);
    if (!CATEGORIES.includes(category) || !DIRECTIONS.includes(direction) ||
      !Array.isArray(space) || space.length === 0 || space.some((value) => !SPACES.includes(value))) {
      throw new Error("Invalid component classification for " + id);
    }
    if (![title, build, avoid, renderTest].every((value) => typeof value === "string" && value.trim()) ||
      !Array.isArray(tags) || tags.length === 0 || tags.some((tag) => typeof tag !== "string" || !tag.trim())) {
      throw new Error("Incomplete construction guidance for " + id);
    }
    if (!Array.isArray(evidence) || evidence.length === 0) throw new Error("Missing observation for " + id);
    for (const observationId of evidence) {
      if (!observations.has(observationId)) throw new Error(id + " references unknown observation " + observationId);
    }
  }
  return { components, observations, patterns, counts: {
    games: games.length, observations: observations.size, patterns: patterns.length, components: components.length,
  } };
}

function observationResult(entry) {
  const { id, game, gameId, observed, inferred, evidence_level, confidence, confidence_note, source,
    website_translation, screen, screen_label } = entry;
  return {
      id, game, gameId, screen: screen_label ?? screen, observed, inferred, website_translation,
      studies: playroom[id] ?? [],
    evidence_level, confidence, confidence_note, source,
  };
}

function readConstraints(value = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Constraints must be a JSON object");
  const enums = { category: CATEGORIES, direction: DIRECTIONS, space: SPACES, device: DEVICES,
    motion: ["reduced", "optional"], budget: ["lightweight", "standard"] };
  for (const [key, item] of Object.entries(value)) {
    if (Object.hasOwn(enums, key) && enums[key].includes(item)) continue;
    if (key === "exclude" && Array.isArray(item) && item.every((id) => typeof id === "string" && id.trim())) continue;
    throw new Error("Invalid constraint " + key + ". See --help.");
  }
  return value;
}

function incompatibility(component, constraints) {
  const { direction, category, space, exclude, budget } = constraints;
  if (exclude?.includes(component.id)) return "Excluded by ID";
  if (category && component.category !== category) return "Requires category " + category;
  if (direction && component.direction !== direction) return "Uses " + component.direction + " direction";
  if (space && !component.space.includes(space)) return "Requires space other than " + space;
  if (budget === "lightweight" && ["camera", "motion"].includes(component.category)) {
    return "This construction centers on a moving view or layered motion";
  }
}

function deviceGuidance(component, constraints) {
  const guidance = [];
  if (constraints.device === "touch") {
    guidance.push("Use a stable tap target. Put previews behind a separate labeled control when preview and activation differ.");
    if (component.space.includes("spatial")) guidance.push("Expose the chart or viewpoint actions in a labeled list on compact screens.");
  }
  if (constraints.device === "keyboard") guidance.push("Keep focus visible and independent of selection. Verify a full keyboard path through commit, cancel and return.");
  if (constraints.device === "pointer") guidance.push("Use hover for reversible emphasis. Keep click and keyboard activation equivalent.");
  if (constraints.motion === "reduced") guidance.push("Render the final states directly. Keep progress, selection and outcomes visible without movement.");
  if (constraints.budget === "lightweight") guidance.push("Verify the critical controls work before optional scene art or display fonts load.");
  return guidance;
}

export function searchCatalog(catalog, { brief = "", task = "", mood = "", constraints, limit = 4 } = {}) {
  if (![brief, task, mood].every((value) => typeof value === "string")) throw new Error("Brief, task and mood must be strings");
  if (!Number.isInteger(limit) || limit < 1 || limit > 30) throw new Error("Limit must be an integer from 1 to 30");
  constraints = readConstraints(constraints);
  const briefWords = words(brief);
  const taskWords = words(task);
  const moodWords = words(mood);
  const operation = new Set([...taskWords, ...briefWords]);
  const query = new Set([...operation, ...moodWords]);
  const taskPhrase = " " + normalize(task) + " ";
  const briefPhrase = " " + normalize(brief) + " ";

  const patterns = catalog.patterns.map((entry) => {
    const subject = overlap(operation, [entry.title, entry.tags, entry.fits].flat().join(" "));
    const terms = overlap(query, [entry.proposal, entry.implementation,
      JSON.stringify(entry.motion_spec ?? {})].join(" "));
    const intent = specific(subject);
    return { ...entry, terms: [...new Set([...subject, ...terms])], score: intent.length ? intent.length * 3 + terms.length : 0 };
  }).filter(({ score }) => score > 0).sort(rank).slice(0, limit);

  const relevant = [];
  const excluded = [];
  for (const component of catalog.components) {
    const tags = component.tags.map(normalize);
    const phrases = tags.filter((tag) => tag.includes(" "));
    const taskPhrases = phrases.filter((tag) => taskPhrase.includes(" " + tag + " "));
    const briefPhrases = phrases.filter((tag) => briefPhrase.includes(" " + tag + " "));
    const application = [component.title, component.category, ...tags.filter((tag) => !tag.includes(" ")),
      ...taskPhrases, ...briefPhrases].join(" ");
    const taskMatches = overlap(taskWords, application);
    const briefMatches = overlap(briefWords, application);
    const categoryMatch = constraints.category === component.category;
    const taskIntent = specific(taskMatches).length;
    const briefIntent = specific(briefMatches).length;
    if (specific([...taskWords]).length && !taskIntent && !taskPhrases.length) continue;
    const hasIntent = taskIntent || briefIntent || taskPhrases.length || briefPhrases.length;
    if (!hasIntent && (operation.size || !categoryMatch)) continue;
    const mismatch = incompatibility(component, constraints);
    const moodMatches = overlap(moodWords, [component.direction, component.title, component.tags].flat().join(" "));
    const deviceFit = constraints.device === "touch" && component.space.includes("compact") ? 2 : 0;
    const score = taskIntent * 8 + briefIntent * 5 + taskPhrases.length * 10 + briefPhrases.length * 7 +
      taskMatches.length + briefMatches.length + moodMatches.length * 2 + deviceFit;
    if (mismatch) {
      excluded.push({ id: component.id, title: component.title, evidence: component.evidence, reason: mismatch, score });
      continue;
    }
    relevant.push({
      ...component, score, match: { task: taskMatches, brief: briefMatches, mood: moodMatches,
        phrases: [...new Set([...taskPhrases, ...briefPhrases])],
        requiredCategory: categoryMatch, space: constraints.space ?? null, deviceFit: deviceFit > 0 },
      adaptations: deviceGuidance(component, constraints),
      sources: component.evidence.map((id) => observationResult(catalog.observations.get(id))),
    });
  }
  relevant.sort(rank);
  const recommendation = relevant[0] ?? null;
  const strongIntent = ({ match }) => match.phrases.length > 0 ||
    new Set(specific([...match.task, ...match.brief])).size > 1;
  const hasStrongRecommendation = recommendation && strongIntent(recommendation);
  const candidates = hasStrongRecommendation ? relevant.filter(strongIntent) : relevant;
  const surfaced = candidates.slice(0, limit);
  const matchedPhrases = new Set(surfaced.flatMap(({ match }) => match.phrases));
  const evidenceOrder = new Map();
  for (const candidate of surfaced) {
    for (const id of candidate.evidence) {
      if (!evidenceOrder.has(id)) evidenceOrder.set(id, evidenceOrder.size);
    }
  }
  const observations = [...catalog.observations.values()].map((entry) => {
    const terms = overlap(query, entry.searchText);
    const intent = specific(overlap(operation, entry.searchText));
    const contextText = [entry.observed, entry.website_translation].flat().join(" ");
    const subjectText = [entry.id, entry.screen_label, entry.screen].join(" ");
    const context = specific(overlap(operation, contextText));
    const subject = specific(overlap(operation, subjectText));
    const sourceText = matchedPhrases.size ? " " + normalize(subjectText + " " + contextText) + " " : "";
    const closeMatch = new Set([...context, ...subject]).size > 1 ||
      [...matchedPhrases].some((phrase) => sourceText.includes(" " + phrase + " "));
    const score = terms.length + context.length * 2 + subject.length * 3;
    const eligible = intent.length && (!hasStrongRecommendation || closeMatch);
    return { ...observationResult(entry), terms, score: eligible ? score : 0 };
  }).filter(({ id, score }) => score > 0 || evidenceOrder.has(id))
    .sort((a, b) => (evidenceOrder.get(a.id) ?? Infinity) - (evidenceOrder.get(b.id) ?? Infinity) || rank(a, b))
    .slice(0, limit);
  return {
    counts: catalog.counts, constraints, recommendation,
    alternatives: surfaced.slice(1).map((candidate) => ({
      ...candidate, sameDirection: candidate.direction === recommendation.direction,
    })),
    excluded: excluded.sort(rank).slice(0, limit), observations, patterns,
  };
}

const HELP = `Usage:
  node <skill>/scripts/components.mjs search --brief "..." [--task "..."] [--mood "..."]
    [--constraints '{"category":"selection","direction":"technical","space":"compact","device":"touch"}']
    [--limit 4] [--json]
  node <skill>/scripts/components.mjs validate

Constraints are optional exact values:
  category: ${CATEGORIES.join(", ")}
  direction: ${DIRECTIONS.join(", ")}
  space: ${SPACES.join(", ")}
  device: ${DEVICES.join(", ")}
  motion: reduced, optional
  budget: lightweight, standard
  exclude: array of component IDs
`;

function formatMatch({ match }) {
  const parts = Object.entries({ task: match.task, brief: match.brief, mood: match.mood })
    .filter(([, terms]) => terms.length).map(([label, terms]) => label + " (" + terms.join(", ") + ")");
  if (match.phrases.length) parts.push("intent (" + match.phrases.join(", ") + ")");
  if (match.requiredCategory) parts.push("requested category");
  if (match.space) parts.push("fits " + match.space + " placement");
  if (match.deviceFit) parts.push("compact touch layout");
  return parts.join(", ");
}

function formatResult(result) {
  const { recommendation, alternatives, excluded, observations, patterns, counts } = result;
  const lines = [`Searched ${counts.observations} observations across ${counts.games} games, ${counts.patterns} proposals and ${counts.components} constructions.`];
  if (!recommendation) lines.push("No compatible construction matched the brief or task. Check the related observations for a closer source before proposing a design.");
  for (const item of [recommendation, ...alternatives].filter(Boolean)) {
    const role = item === recommendation ? "Recommendation" : item.sameDirection ? "Alternative" : "Alternate direction";
    lines.push("", `## ${role} · ${item.title} [${item.id}]`, `Direction · ${item.direction}`,
      `Match · ${formatMatch(item)}`, `Build · ${item.build}`, `Avoid · ${item.avoid}`,
      `Rendered test · ${item.renderTest}`, ...item.adaptations,
      ...item.sources.flatMap((entry) => [
        `Evidence · ${entry.game}, ${entry.id}, ${entry.evidence_level} (${entry.source.url})`,
        ...[entry.observed].flat().filter(Boolean),
        ...[entry.confidence_note, entry.inferred].flat().filter(Boolean),
        ...(entry.studies?.length ? ["Playroom examples (original) · " + entry.studies.join(", ")] : []),
      ]));
  }
  if (excluded.length) lines.push("", "## Incompatible constructions", ...excluded.map((entry) => `- ${entry.title} · ${entry.reason}`));
  if (observations.length) lines.push("", "## Related game observations", ...observations.map((entry) =>
    `- ${entry.game}, ${entry.id}, ${entry.evidence_level} · ${[entry.observed].flat().join(" ")} (${entry.source.url})`));
  if (patterns.length) lines.push("", "## Original implementation proposals", ...patterns.map((entry) =>
    `- ${entry.title} [${entry.id}] · ${entry.implementation ?? entry.proposal}`));
  return lines.join("\n");
}

function main(args) {
  const [command, ...flags] = args;
  if (!command || command === "--help" || (command === "search" && flags.length === 1 && flags[0] === "--help")) return HELP;
  if (command === "validate" && flags.length === 0) return JSON.stringify(loadCatalog().counts);
  if (command !== "search") throw new Error("Expected search or validate. See --help.");

  const options = {};
  let json = false;
  for (let index = 0; index < flags.length; index += 1) {
    const flag = flags[index];
    if (flag === "--json") {
      json = true;
      continue;
    }
    if (!["--brief", "--task", "--mood", "--constraints", "--limit"].includes(flag)) throw new Error("Unknown flag " + flag);
    const value = flags[++index];
    if (!value || value.startsWith("--")) throw new Error("Missing value for " + flag);
    const key = flag.slice(2);
    if (key === "constraints") options[key] = JSON.parse(value);
    else if (key === "limit") options[key] = Number(value);
    else options[key] = value;
  }
  const result = searchCatalog(loadCatalog(), options);
  return json ? JSON.stringify(result, null, 2) : formatResult(result);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (error) {
    console.error("components: " + error.message);
    process.exitCode = 1;
  }
}
