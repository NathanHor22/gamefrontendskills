// Browser checks against the reference templates and a deliberately generic fixture site.
// Skipped when Playwright or Chromium is unavailable (run `npx playwright install chromium`).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import { findPackage, outDir } from "../skills/game-ui-frontend/scripts/lib/browser.mjs";

const T = path.resolve("skills/game-ui-frontend/templates");
let skip = false;
if (!findPackage("playwright")) skip = "playwright not installed";
else {
  try {
    const { chromium } = await import("playwright");
    await (await chromium.launch()).close();
  } catch {
    skip = "chromium not installed";
  }
}
const out = () => fs.mkdtempSync(path.join(os.tmpdir(), "guf-browser-"));
const normalizeFileDrive = url => url.replace(/^file:\/\/\/([a-z]):\//i, (_, drive) => `file:///${drive.toUpperCase()}:/`);

test("proof table moves ink between fixed controls, registers the print, and restores the bed", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 700 }, reducedMotion: "reduce" });
    await page.goto(pathToFileURL(path.join(T, "proof-table.html")).href);
    const midnight = page.getByRole("button", { name: "Midnight" });
    const vermilion = page.getByRole("button", { name: "Vermilion" });
    const register = page.getByRole("button", { name: "Register & pull" });
    const save = page.getByRole("button", { name: "Download SVG" });
    const sun = page.locator("#sun");
    const roller = page.locator(".roller");
    const style = (locator, property) => locator.evaluate((element, key) => getComputedStyle(element)[key], property);
    const initialOffset = await style(sun, "transform");
    const initialBounds = await vermilion.boundingBox();
    assert.ok(initialBounds.y + initialBounds.height <= 684, "the controls leave a bottom margin");
    const initialRoller = await roller.boundingBox();
    assert.equal((await midnight.boundingBox()).x, initialRoller.x);
    await vermilion.press("Space");
    assert.equal(await vermilion.getAttribute("aria-pressed"), "false");
    assert.equal(await style(sun, "opacity"), "0");
    assert.equal(await register.isDisabled(), true);
    assert.ok(Math.abs((await roller.boundingBox()).x - initialBounds.x) < 1);
    assert.deepEqual(await vermilion.boundingBox(), initialBounds);
    await midnight.click();
    assert.equal(await style(page.locator("#night"), "opacity"), "0");
    assert.equal((await roller.boundingBox()).x, initialRoller.x);
    await midnight.click();
    await vermilion.click();
    await register.press("Enter");
    assert.equal(new URL(page.url()).hash, "#impression");
    assert.notEqual(await style(sun, "transform"), initialOffset);
    assert.equal(await style(sun, "transform"), "matrix(1, 0, 0, 1, 0, 0)");
    assert.equal(await save.evaluate(button => button === document.activeElement), true);
    const marks = await page.locator(".registration path").evaluateAll(paths =>
      paths.map(path => path.getAttribute("d")));
    assert.equal(marks.length, 2);
    const downloaded = page.waitForEvent("download");
    await save.click();
    const file = await downloaded;
    assert.equal(file.suggestedFilename(), "signal-point-relief.svg");
    const svg = fs.readFileSync(await file.path(), "utf8");
    assert.match(svg, /width="2000" height="1300"/);
    assert.match(svg, /id="sun"/);
    assert.match(svg, /id="night"/);
    for (const mark of marks) assert.ok(mark && !svg.includes(mark), "the export omits the registration mark");
    await page.goBack();
    await register.waitFor();
    assert.equal(await style(sun, "transform"), initialOffset);
    assert.equal(await register.evaluate(button => button === document.activeElement), true);
    assert.equal(await vermilion.getAttribute("aria-pressed"), "true");
    assert.ok(Math.abs((await roller.boundingBox()).x - initialBounds.x) < 1);
    await page.goForward();
    await save.waitFor();
    assert.equal(await save.isEnabled(), true);
  } finally {
    await browser.close();
  }
});

for (const [width, height] of [[375, 500], [390, 581], [700, 600], [700, 800]]) {
  test(`proof table keeps the full sheet visible at ${width}x${height}`, { skip }, async () => {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
      await page.goto(pathToFileURL(path.join(T, "proof-table.html")).href);
      const sheet = await page.locator(".sheet").boundingBox();
      const tray = await page.locator(".press").boundingBox();
      assert.ok(sheet.width > 0 && sheet.y >= 0 && sheet.y + sheet.height < tray.y,
        "the tray leaves the complete print visible");
      assert.ok(tray.y + tray.height <= height, "the controls fit without scrolling");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    } finally {
      await browser.close();
    }
  });
}

test("proof table reserves room for the print and scrolls to controls on a landscape phone", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true, isMobile: true });
    await page.goto(pathToFileURL(path.join(T, "proof-table.html")).href);
    const sheet = await page.locator(".sheet").boundingBox();
    const tray = await page.locator(".press").boundingBox();
    assert.ok(sheet.width >= 160, "the print remains large enough to inspect");
    assert.ok(sheet.y + sheet.height < tray.y, "the tray follows the complete print");
    const vermilion = page.getByRole("button", { name: "Vermilion" });
    await vermilion.tap();
    assert.ok(await page.evaluate(() => window.scrollY > 0), "the document scrolls to the controls");
    assert.equal(await vermilion.getAttribute("aria-pressed"), "false");
  } finally {
    await browser.close();
  }
});

test("proof table supports touch, interrupted presses, and direct links on a short phone", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 500 }, hasTouch: true, isMobile: true });
    const url = pathToFileURL(path.join(T, "proof-table.html")).href;
    await page.goto(url + "#impression");
    const save = page.getByRole("button", { name: "Download SVG" });
    const back = page.getByRole("link", { name: "Back to the bed" });
    const press = page.getByRole("button", { name: "Register & pull" });
    const vermilion = page.getByRole("button", { name: "Vermilion" });
    assert.equal(await save.isEnabled(), true);
    await back.tap();
    await press.waitFor();
    assert.equal(new URL(page.url()).hash, "#workbench");
    const bounds = await press.boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 500);
    assert.equal(await page.locator("main:target").count(), 1);
    await vermilion.tap();
    assert.equal(await press.isDisabled(), true);
    await vermilion.tap();
    await press.tap();
    await back.tap();
    await press.waitFor();
    assert.equal(await page.locator("body").getAttribute("data-clamped"), null);
    await press.tap();
    assert.equal(await save.isEnabled(), true);
    assert.equal(new URL(page.url()).hash, "#impression");
  } finally {
    await browser.close();
  }
});

test("browser runs get distinct system temporary directories and honor explicit output", () => {
  const project = out();
  const cwd = process.cwd();
  try {
    process.chdir(project);
    const first = outDir("audit");
    const second = outDir("audit");
    assert.equal(path.dirname(first), path.resolve(os.tmpdir()));
    assert.notEqual(first, second);
    assert.deepEqual(fs.readdirSync(project), []);
    assert.equal(outDir("capture", "proofs"), path.join(project, "proofs"));
    assert.deepEqual(fs.readdirSync(project), ["proofs"]);
    for (const dir of [first, second]) fs.rmdirSync(dir);
  } finally {
    process.chdir(cwd);
    fs.rmSync(project, { recursive: true, force: true });
  }
});

test("print room transfers the chosen inks and exports the visible proof", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, reducedMotion: "reduce" });
    await page.goto(pathToFileURL(path.join(T, "print-room.html")).href);
    await page.getByRole("radio", { name: "Heron" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("radio", { name: "Vermilion" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: "Set the screen" }).click();
    // Physical position of the handle on the near-overhead press view (600 × 400 design surface).
    const room = await page.locator("#room").boundingBox();
    const scale = Math.max(room.width / 600, room.height / 400);
    const y = room.y + room.height / 2 - 44 * scale;
    const start = room.x + room.width / 2 - 110 * scale;
    await page.mouse.move(start, y);
    await page.mouse.down();
    await page.mouse.move(start + 82 * scale, y + 11 * scale, { steps: 5 });
    const partial = Number(await page.getByRole("slider", { name: "Squeegee position" }).inputValue());
    assert.ok(partial > 35 && partial < 65, "dragging transfers colour under the physical handle");
    await page.mouse.move(start + 180 * scale, y + 25 * scale, { steps: 5 });
    await page.mouse.up();
    const save = page.getByRole("link", { name: "Save print as PNG" });
    const downloadPromise = page.waitForEvent("download");
    await save.click();
    const download = await downloadPromise;
    assert.equal(download.suggestedFilename(), "shoal-prussian.png");
    const bytes = fs.readFileSync(await download.path());
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [720, 960]);
    const firstProof = await page.locator("#proof").getAttribute("src");
    assert.equal(firstProof, "data:image/png;base64," + bytes.toString("base64"));

    await page.getByRole("button", { name: "Back to the press" }).click();
    assert.equal(await page.getByRole("radio", { name: "Shoal" }).isChecked(), true);
    await page.getByRole("radio", { name: "Prussian" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: "Set the screen" }).click();
    await page.getByRole("slider", { name: "Squeegee position" }).press("End");
    await save.waitFor();
    assert.notEqual(await save.getAttribute("href"), firstProof, "the new ink produces new pixels");
  } finally {
    await browser.close();
  }
});

test("setting the screen on a short phone brings the press into reach", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 500 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    await page.goto(pathToFileURL(path.join(T, "print-room.html")).href);
    await page.getByRole("button", { name: "Set the screen" }).tap();
    const press = await page.locator("#room").boundingBox();
    assert.ok(press.y >= 0 && press.y + press.height <= 500, `press occupies y=${press.y} to ${press.y + press.height}`);
    assert.equal(await page.getByRole("heading", { name: "Pull the ink" }).evaluate(el => el === document.activeElement), true);
  } finally {
    await browser.close();
  }
});

test("secondary actions are recognisable before hover and settings use labelled buttons", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    for (const [file, selector] of [
      ["buttons.html", ".band:not([aria-current])"],
      ["navigation.html", ".menu__link:not([aria-current])"],
      ["print-room.html", "#change"],
    ]) {
      await page.goto(pathToFileURL(path.join(T, file)).href);
      if (file === "print-room.html") await page.getByRole("button", { name: "Set the screen" }).click();
      await page.mouse.move(0, 0);
      const action = page.locator(selector).first();
      await action.waitFor();
      const surface = await action.evaluate(el => {
        const style = getComputedStyle(el);
        return style.backgroundColor !== "rgba(0, 0, 0, 0)" ||
          [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth]
            .every(width => parseFloat(width) > 0);
      });
      assert.ok(surface, `${file} should enclose its secondary action at rest`);
      await action.hover();
      assert.doesNotMatch(await action.evaluate(el => getComputedStyle(el).textDecorationLine), /underline/, file);
    }
    await page.goto(pathToFileURL(path.join(T, "overlay.html")).href);
    const options = page.getByRole("group", { name: "Motion" }).getByRole("button");
    assert.deepEqual(await options.allTextContents(), ["Previous", "Next"]);
  } finally {
    await browser.close();
  }
});

const failing = (report) => [...report.page, ...report.controls.flatMap((c) => (c.checks ?? []).map((x) => ({ ...x, control: `${c.selector}[${c.index}]` })))]
  .filter((x) => x.status === "fail");

test("the phone selector changes the artwork and gives the selection one readable title", { skip }, async () => {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 740 }, reducedMotion: "reduce" });
    await page.goto(pathToFileURL(path.join(T, "selector.html")).href);
    const artwork = page.locator(".stage path");
    const firstShape = await artwork.getAttribute("d");
    await page.getByRole("radio", { name: "Atlas" }).press("ArrowRight");
    assert.notEqual(await artwork.getAttribute("d"), firstShape);
    assert.equal(await page.getByRole("heading", { name: "Relay", exact: true }).isVisible(), true);
    assert.doesNotMatch(await page.locator(".stage").innerText(), /relay/i, "the art should not repeat the project name");
    const bodySize = await page.locator("#detail-summary").evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    assert.ok(bodySize >= 16, `project detail is ${bodySize}px on a phone`);
  } finally {
    await browser.close();
  }
});

// Every template must pass its own verification: the reference code is held to the same bar as user code.
const cases = [
  ["buttons.html", { selectors: [".breakout", ".band:not([aria-current])", ".keycap-action", ".hold"], max: 1, longLabel: true }],
  ["navigation.html", { selectors: [".menu__link", ".tabs__tab"], max: 2, context: ".menu" }],
  ["navigation.html", { selectors: [".menu__link"], max: 1, viewport: { width: 390, height: 844 }, clickFirst: [".menu-toggle"] }],
  ["selector.html", { selectors: [".cell"], max: 2, context: ".select" }],
  ["overlay.html", { selectors: ["#open-pause", ".switch", ".stepper button"], max: 1, context: ".settings__row" }],
  ["overlay.html", { selectors: [".pause__item"], max: 2, clickFirst: ["#open-pause"], context: ".pause__menu" }],
];

for (const [file, opts] of cases) {
  test(`template ${file} passes verify (${opts.selectors.join(", ")}${opts.viewport ? " @390" : ""})`, { skip, timeout: 300000 }, async () => {
    const { verify } = await import("../skills/game-ui-frontend/scripts/verify.mjs");
    const { report } = await verify(path.join(T, file), { ...opts, out: out() });
    assert.deepEqual(failing(report), []);
  });
}

test("verify discovers controls mounted after opening a menu and reacquires them after dismissal", { skip, timeout: 90000 }, async () => {
  const dir = out();
  const page = path.join(dir, "menu.html");
  fs.writeFileSync(page, `<!doctype html><meta name="viewport" content="width=device-width"><style>
    body{margin:50px} button{padding:16px} button:focus-visible{outline:4px solid navy}
  </style><main></main><script>
    const main = document.querySelector("main");
    setTimeout(() => {
      const opener = document.createElement("button");
      opener.id = "menu";
      opener.textContent = "Menu";
      main.append(opener);
      opener.onclick = () => {
        const existing = main.querySelector("nav");
        if (existing) { existing.remove(); return; }
        setTimeout(() => {
          const menu = document.createElement("nav");
          menu.innerHTML = '<button id="album">Album</button><button id="details">Details</button>';
          main.append(menu);
        }, 200);
      };
    }, 200);
    document.addEventListener("mouseup", event => {
      if (!main.contains(event.target)) main.querySelector("nav")?.remove();
    });
  </script>`);
  const { verify } = await import("../skills/game-ui-frontend/scripts/verify.mjs");
  const url = pathToFileURL(page).href + "#/albums";
  const { report } = await verify(url, { selectors: ["#album", "#details", "#missing"], clickFirst: ["#menu"], axe: false, out: dir });
  const [album, details, missing] = report.controls;
  assert.equal(album.name, "Album");
  assert.equal(details.name, "Details");
  for (const id of ["keyboard-reachable", "mobile-visible", "reduced-motion-movement"]) {
    assert.equal(album.checks.find(check => check.id === id)?.status, "pass", id);
  }
  assert.equal(missing.checks[0].id, "found");
  assert.equal(missing.status, "fail");
});

test("verify catches hover flicker and decoration stealing the pointer", { skip, timeout: 300000 }, async () => {
  const dir = out();
  const page = path.join(dir, "bad.html");
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
    body{font:16px sans-serif;padding:80px}
    .shift{display:inline-block;padding:12px 20px;background:#036;color:#fff;transition:translate .15s}
    .shift:hover{translate:12px 0}
    .greedy{position:relative;display:inline-block;margin-left:120px;padding:12px 20px;background:#036;color:#fff}
    .greedy::after{content:"";position:absolute;inset:-40px}
  </style><a class="shift" href="#a">Shifting link</a><a class="greedy" href="#b">Greedy art</a>`);
  const { verify } = await import("../skills/game-ui-frontend/scripts/verify.mjs");
  const { report } = await verify(page, { selectors: [".shift", ".greedy"], max: 1, axe: false, out: dir });
  const fails = failing(report).map((f) => `${f.control}:${f.id}`);
  assert.ok(fails.includes(".shift[0]:hover-flicker"), fails.join(", "));
  assert.ok(fails.includes(".greedy[0]:decoration-pointer"), fails.join(", "));
});

test("audit detects generic-UI signals on the fixture site and few on a template", { skip, timeout: 300000 }, async () => {
  const { audit } = await import("../skills/game-ui-frontend/scripts/audit.mjs");
  const generic = await audit(path.resolve("tests/fixtures/generic-site/index.html"), { pages: 2, viewports: [390, 1440], axe: false, out: out() });
  const ids = generic.report.signals.map((s) => s.id);
  for (const id of ["single-typeface", "uniform-rounded-rectangles", "transition-all", "uniform-card-grid", "no-reduced-motion", "hover-colour-only"]) {
    assert.ok(ids.includes(id), `expected ${id} in ${ids.join(", ")}`);
  }
  assert.equal(generic.report.pages.length, 2, "followed the same-origin link");
  const authored = await audit(path.join(T, "buttons.html"), { pages: 1, viewports: [1440], axe: false, out: out() });
  assert.deepEqual(authored.report.signals.map((s) => s.id), []);
});

test("audit inventories distinct hash routes and skips duplicate sections and action links", { skip }, async (t) => {
  const { audit } = await import("../skills/game-ui-frontend/scripts/audit.mjs");
  const dir = out();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const app = path.join(dir, "index.html");
  fs.writeFileSync(app, `<!doctype html><h1></h1>
    <script>document.querySelector("h1").textContent = location.hash || "Index";</script>
    <nav hidden>
      <a href="#/work?tag=new#art">Work</a><a href="#/work?tag=new#notes">Notes</a>
      <a href="#/work?tag=old">Archive</a><a href="#!/intro#top">Intro</a><a href="#top">Top</a>
      <a href="about.html#credits">Credits</a><a href="about.html#team">Team</a>
      <a href="#/logout?from=work">Sign out</a><a href="#!/poster.pdf?download=1">Poster</a>
      <a href="https://example.invalid/#/other">External</a>
    </nav>`);
  fs.writeFileSync(path.join(dir, "about.html"), "<!doctype html><h1>About</h1>");
  const url = pathToFileURL(app).href;
  const { report } = await audit(url + "#!/intro#opening", { pages: 10, viewports: [800], axe: false, out: dir });
  assert.deepEqual(report.pages.map(p => [normalizeFileDrive(p.url), p.desktop.headings[0].text]), [
    [url + "#!/intro", "#!/intro"],
    [url + "#/work?tag=new", "#/work?tag=new"],
    [url + "#/work?tag=old", "#/work?tag=old"],
    [new URL("about.html", url).href, "About"],
  ].map(([url, heading]) => [normalizeFileDrive(url), heading]));
});

test("browser scripts refuse sites marked no_automated_access", { skip }, async () => {
  const { verify } = await import("../skills/game-ui-frontend/scripts/verify.mjs");
  await assert.rejects(verify("https://gameuidatabase.com/index.php", { selectors: ["a"], out: out() }), /no_automated_access/);
});
