import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { paths } from "../skills/game-ui-frontend/scripts/library.mjs";
import { indexCatalog, loadCatalog, searchCatalog } from "../skills/game-ui-frontend/scripts/components.mjs";

const catalog = loadCatalog();

test("CLI entry points run through a shared skill directory link", t => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "guf-linked-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const linked = path.join(temp, "skill");
  symlinkSync(path.resolve("skills/game-ui-frontend"), linked, "junction");
  const run = (script, ...args) => spawnSync(process.execPath,
    [path.join(linked, "scripts", script), ...args], { cwd: temp, encoding: "utf8" });
  const result = run("components.mjs", "validate");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).components, catalog.components.length);
  assert.match(run("audition.mjs").stderr, /Usage: audition/);
});

test("the catalogue covers distinct constructions and resolves inspected evidence", () => {
  assert.ok(catalog.components.length >= 24);
  const controls = catalog.components.filter(({ category }) => ["button", "selection"].includes(category));
  assert.ok(controls.length >= 8);
  assert.equal(new Set(controls.flatMap(({ evidence }) => evidence)).size, controls.length);
  const categories = new Set(catalog.components.map(({ category }) => category));
  for (const category of ["menu", "scene", "camera", "gesture", "transition", "motion", "typography",
    "material", "narrative", "performance"]) assert.ok(categories.has(category), category);
  for (const component of catalog.components) {
    for (const id of component.evidence) {
      const observation = catalog.observations.get(id);
      assert.ok(observation.source.visually_inspected, id);
      assert.match(observation.source.url, /^https?:\/\//);
      assert.ok(observation.observed);
    }
  }
});

test("invalid catalogue references fail validation", () => {
  const invalid = { ...catalog.components[0], evidence: ["unbundled-observation"] };
  assert.throws(() => indexCatalog([invalid], [], []), /references unknown observation unbundled-observation/);
});

test("task terms ground the recommendation and structured constraints narrow it", () => {
  const result = searchCatalog(catalog, {
    brief: "Choose a mission and configure equipment",
    task: "deployment loadout",
    mood: "technical",
    constraints: { direction: "technical", category: "menu", space: "split", device: "touch", motion: "reduced" },
  });
  const item = result.recommendation;
  assert.equal(item.id, "inline-loadout");
  assert.deepEqual(item.match.task, ["deployment", "loadout"]);
  assert.ok(item.match.brief.includes("equipment"));
  assert.deepEqual(item.match.mood, ["technical"]);
  assert.equal(item.sources[0].id, "wf-navigation-inline-loadout");
  assert.ok(item.adaptations.some((line) => line.includes("stable tap target")));
  assert.ok(item.adaptations.some((line) => line.includes("without movement")));
  assert.ok(result.excluded.some((entry) => entry.id === "interlocking-launch"));
});

test("incompatible direction, exclusion, space and budget yield no recommendation", () => {
  for (const constraints of [
    { direction: "archival" }, { exclude: ["inline-loadout"] }, { space: "rail" },
  ]) {
    const result = searchCatalog(catalog, { task: "loadout", constraints });
    assert.equal(result.recommendation, null);
    const excluded = result.excluded.find((entry) => entry.id === "inline-loadout");
    assert.deepEqual(excluded.evidence, ["wf-navigation-inline-loadout"]);
    assert.ok(result.observations.length > 0);
  }
  const result = searchCatalog(catalog, { task: "camera", constraints: { budget: "lightweight", category: "camera" } });
  assert.equal(result.recommendation, null);
  assert.match(result.excluded[0].reason, /moving view/);
});

test("generic and unrelated briefs yield no default even with a compatible category", () => {
  for (const query of [
    {}, { brief: "Build my website" }, { mood: "technical" },
    { task: "xylophone", constraints: { category: "button" } },
  ]) assert.equal(searchCatalog(catalog, query).recommendation, null);
  assert.throws(() => searchCatalog(catalog, { constraints: { devcie: "touch" } }), /Invalid constraint devcie/);
});

test("concrete visitor tasks surface their construction and its bundled evidence", () => {
  const cases = [
    ["inspect photograph", "print-detail-reframe", "p3r-social-link-list-to-detail", "direction-guide"],
    ["find a charity event and RSVP", "benefit-event-poster", "forza-horizon-4-playlist-anatomy"],
    ["run an AI agent on our SaaS dashboard", "agent-run-receipt", "warframe-login-to-tribute"],
    ["inspect vehicle damage", "vehicle-part-attention", "gurumin-a-monstrous-adventure-psp-gamebox-controls", "direction-guide"],
    ["choose a track for the playlist", "song-rail-preview", "taiko-dnf-song-anatomy", "stamp-rail"],
    ["place a restaurant order", "order-ledger-review", "papers-please-night-anatomy"],
    ["expressive game selection", "illustrated-game-picker", "taiko-dnf-mode-anatomy"],
    ["spring button", "spring-launch-accent", "locoroco-psp-opening-study"],
    ["sound direction", "sound-bearing-sector", "peace-walker-surround-sector"],
  ];
  for (const [task, id, evidence, unrelated] of cases) {
    const result = searchCatalog(catalog, { task, mood: "playful" });
    assert.equal(result.recommendation?.id, id, task);
    assert.equal(result.recommendation.sources[0].id, evidence, task);
    assert.equal(result.observations[0].id, evidence, task);
    assert.ok(!result.alternatives.some((entry) => entry.id === unrelated), task);
  }
});

test("brief context resolves a generic action and constraints preserve the matched intent", () => {
  const result = searchCatalog(catalog, { brief: "A photography exhibition with print details", task: "inspect" });
  assert.equal(result.recommendation?.id, "print-detail-reframe");
  assert.ok(!result.alternatives.some((entry) => entry.id === "direction-guide"));
  const constrained = searchCatalog(catalog, { task: "inspect photograph", constraints: { direction: "technical" } });
  assert.equal(constrained.recommendation, null);
  assert.deepEqual(constrained.excluded.map(({ id }) => id), ["print-detail-reframe"]);
  const unrelated = searchCatalog(catalog, { task: "inspect xylophone", mood: "playful" });
  assert.equal(unrelated.recommendation, null);
  assert.deepEqual(unrelated.observations, []);
  assert.deepEqual(unrelated.patterns, []);
});

test("observations outside the curated set and original proposals are independently discoverable", () => {
  const raw = searchCatalog(catalog, { brief: "tenchu shadow assassins" });
  assert.ok(raw.observations.some((entry) => entry.id === "tenchu-shadow-assassins-psp-gamebox-controls"));
  const proposal = searchCatalog(catalog, { brief: "detached ink comet" });
  assert.equal(proposal.patterns[0].id, "detached-ink-comet");
  assert.ok(proposal.patterns[0].proposal.includes("Original design proposal"));
  assert.ok(!proposal.observations.some((entry) => entry.id === "detached-ink-comet"));
});

test("the CLI resolves a portable bundle independently of cwd and emits JSON", (t) => {
  const temp = mkdtempSync(path.join(os.tmpdir(), "component-cli-"));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  for (const directory of ["data", "scripts", "project"]) mkdirSync(path.join(temp, directory));
  for (const file of ["data/components.json", "data/games.json", "data/patterns.json",
    "scripts/library.mjs", "scripts/components.mjs"]) {
    copyFileSync(path.join(paths().skill, file), path.join(temp, file));
  }
  const script = path.join(temp, "scripts/components.mjs");
  const run = (...args) => spawnSync(process.execPath, [script, ...args], {
    cwd: path.join(temp, "project"), encoding: "utf8",
  });
  const validated = run("validate");
  assert.equal(validated.status, 0, validated.stderr);
  assert.deepEqual(JSON.parse(validated.stdout), catalog.counts);
  const searched = run("search", "--task", "roster team", "--constraints", '{"category":"selection"}', "--json");
  assert.equal(searched.status, 0, searched.stderr);
  assert.equal(JSON.parse(searched.stdout).recommendation.id, "diamond-team-bank");
  const invalid = run("search", "--constraints", '{"space":"invalid"}');
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Invalid constraint space/);
});
