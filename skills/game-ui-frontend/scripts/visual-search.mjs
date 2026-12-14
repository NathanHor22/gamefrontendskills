#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadPlaywright } from "./lib/browser.mjs";

const types = new Map([
  [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"],
  [".webp", "image/webp"], [".bmp", "image/bmp"], [".avif", "image/avif"],
]);
const weights = { composition: .3, typography: .15, silhouette: .2, palette: .2, depthCues: .15 };
const descriptions = {
  composition: "distribution of contrast and detail across the viewport",
  typography: "density of short repeating strokes",
  silhouette: "placement and orientation of larger edges",
  palette: "coarse color distribution",
  depthCues: "placement of smooth shading and fine detail",
  motion: "location and order of visible changes between frames",
};
const usage = "Usage: node visual-search.mjs <candidate-image|manifest> <reference-image|folder|manifest> [...]";

function localPath(input, base = process.cwd()) {
  if (typeof input !== "string" || !input.trim()) {
    throw new Error("Expected a local file path");
  }
  const isDrivePath = process.platform === "win32" && /^[a-z]:[\\/](?![\\/])/i.test(input);
  if (/^[\\/]{2}/.test(input) || (!isDrivePath && /^[a-z][\w+.-]*:/i.test(input))) {
    throw new Error(`Expected a local file path: ${input}`);
  }
  return path.resolve(base, input);
}

function imagePath(input, base) {
  const file = localPath(input, base);
  if (!types.has(path.extname(file).toLowerCase())) throw new Error(`Unsupported image type: ${file}`);
  return file;
}

async function readEntries(file, candidate = false) {
  const stat = await fs.stat(file);
  if (stat.isDirectory() && !candidate) {
    const files = await fs.readdir(file, { withFileTypes: true });
    return files.filter(item => item.isFile() && types.has(path.extname(item.name).toLowerCase()))
      .map(item => ({ frames: [path.join(file, item.name)] }));
  }
  if (!stat.isFile()) throw new Error(`Expected a file: ${file}`);
  if (path.extname(file).toLowerCase() !== ".json") return [{ frames: [imagePath(file)] }];
  try {
    const manifest = JSON.parse((await fs.readFile(file, "utf8")).replace(/^\uFEFF/, ""));
    const entries = candidate ? [manifest] : manifest.references;
    if (!Array.isArray(entries) || !entries.length) throw new Error("Expected a nonempty references array");
    return entries.map(entry => {
      const { image, frames, label, observationId } = entry;
      if ((image === undefined) === (frames === undefined)) throw new Error("Expected either image or frames");
      if (frames !== undefined && (!Array.isArray(frames) || frames.length < 2)) {
        throw new Error("A motion strip requires at least two ordered frames");
      }
      if ([label, observationId].some(value => value !== undefined && typeof value !== "string")) {
        throw new Error("Label and observation ID must be strings");
      }
      return { label, observationId, frames: (frames ?? [image]).map(input => imagePath(input, path.dirname(file))) };
    });
  } catch (error) {
    throw new Error(`Invalid manifest ${file}: ${error.message}`);
  }
}

async function describeFrame(page, source) {
  return page.evaluate(async source => {
    const image = new Image();
    image.src = source;
    await image.decode();
    function pixels(size) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const context = canvas.getContext("2d");
      context.fillStyle = "#808080";
      context.fillRect(0, 0, size, size);
      context.drawImage(image, 0, 0, size, size);
      return context.getImageData(0, 0, size, size).data;
    }
    const grid = 8;
    const size = 96;
    const cell = size / grid;
    const rgba = pixels(size);
    const luminance = data => Array.from({ length: data.length / 4 }, (_, i) =>
      (.2126 * data[4 * i] + .7152 * data[4 * i + 1] + .0722 * data[4 * i + 2]) / 255);
    const light = luminance(rgba);
    const coarseSize = 32;
    const coarse = luminance(pixels(coarseSize));
    const palette = Array(64).fill(0);
    for (let i = 0; i < rgba.length; i += 4) {
      const bin = channel => Math.min(3, Math.floor((channel + 32) / 80));
      palette[16 * bin(rgba[i]) + 4 * bin(rgba[i + 1]) + bin(rgba[i + 2])] += 1 / light.length;
    }
    const composition = [], typography = [], silhouette = [], depthCues = [];
    const average = values => values.reduce((sum, n) => sum + n, 0) / values.length;
    for (let row = 0; row < grid; row++) {
      for (let col = 0; col < grid; col++) {
        const levels = [], edges = [], strokes = [], shading = [], horizontal = [], vertical = [];
        for (let y = row * cell; y < (row + 1) * cell; y++) {
          for (let x = col * cell; x < (col + 1) * cell; x++) {
            const index = y * size + x;
            const l = light[index];
            const dx = light[y * size + Math.min(x + 1, size - 1)] - l;
            const dy = light[Math.min(y + 1, size - 1) * size + x] - l;
            const left = light[y * size + Math.max(0, x - 1)] - l;
            const up = light[Math.max(0, y - 1) * size + x] - l;
            const edge = Math.max(Math.abs(dx), Math.abs(dy));
            levels.push(l);
            edges.push(Math.min(1, edge * 4));
            strokes.push(Math.max(0, Math.min(dx, left), Math.min(-dx, -left),
              Math.min(dy, up), Math.min(-dy, -up)));
            shading.push(edge <= .12 ? edge : 0);
          }
        }
        const block = coarseSize / grid;
        for (let y = row * block; y < (row + 1) * block; y++) {
          for (let x = col * block; x < (col + 1) * block; x++) {
            const l = coarse[y * coarseSize + x];
            horizontal.push(Math.abs(coarse[Math.min(y + 1, coarseSize - 1) * coarseSize + x] - l));
            vertical.push(Math.abs(coarse[y * coarseSize + Math.min(x + 1, coarseSize - 1)] - l));
          }
        }
        const mean = average(levels);
        composition.push(Math.min(1, average(levels.map(l => Math.abs(l - mean))) * 4),
          average(edges));
        typography.push(Math.min(1, average(strokes) * 12));
        silhouette.push(Math.min(1, average(horizontal) * 5), Math.min(1, average(vertical) * 5));
        depthCues.push(Math.min(1, average(shading) * 16), average(edges));
      }
    }
    return { composition, typography, silhouette, palette, depthCues,
      width: image.naturalWidth, height: image.naturalHeight, motionPixels: Array.from(pixels(32)) };
  }, source);
}

async function loadCapture(page, entry) {
  const frames = [];
  for (const file of entry.frames) {
    const source = `data:${types.get(path.extname(file).toLowerCase())};base64,${(await fs.readFile(file)).toString("base64")}`;
    try {
      frames.push({ file, source, ...await describeFrame(page, source) });
    } catch {
      throw new Error(`Could not decode image: ${file}`);
    }
  }
  return { label: entry.label ?? path.basename(entry.frames[0]), observationId: entry.observationId, frames };
}

function motion(frames) {
  return frames.slice(1).map((frame, i) => {
    const before = frames[i].motionPixels;
    const after = frame.motionPixels;
    const cells = Array(64).fill(0);
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const offset = 4 * (y * 32 + x);
        for (let c = 0; c < 3; c++) {
          cells[8 * Math.floor(y / 4) + Math.floor(x / 4)] += Math.abs(after[offset + c] - before[offset + c]) / (255 * 48);
        }
      }
    }
    return cells;
  });
}

function distance(a, b) {
  return a.reduce((sum, value, i) => sum + Math.abs(value - b[i]), 0) / a.length;
}

function motionDistance(a, b) {
  let difference = 0;
  let i = 0, j = 0, start = 0;
  while (i < a.length && j < b.length) {
    const aEnd = (i + 1) / a.length;
    const bEnd = (j + 1) / b.length;
    const end = Math.min(aEnd, bEnd);
    difference += (end - start) * distance(a[i], b[j]);
    if (aEnd === end) i++;
    if (bEnd === end) j++;
    start = end;
  }
  return difference;
}

function compare(candidate, reference, compareMotion) {
  const a = candidate.frames[0], b = reference.frames[0];
  const differences = Object.fromEntries(Object.keys(weights).map(key => [key, distance(a[key], b[key])]));
  differences.palette *= a.palette.length / 2;
  const spatial = Object.entries(weights).reduce((sum, [key, weight]) => sum + weight * differences[key], 0);
  if (compareMotion) differences.motion = motionDistance(motion(candidate.frames), motion(reference.frames));
  const score = 1 - (compareMotion ? .7 * spatial + .3 * differences.motion : spatial);
  const explanation = Object.entries(differences)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, value]) => `${descriptions[key]} (${(value * 100).toFixed(1)})`);
  return { score, differences, explanation };
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function captureHtml(capture) {
  return `<div><h3>${escape(capture.label)}${capture.observationId ? ` · ${escape(capture.observationId)}` : ""}</h3>
    <div class="strip">${capture.frames.map((frame, i) => `<figure>
      <img src="${frame.source}" alt="${escape(capture.label)} frame ${i + 1}" loading="lazy">
      <figcaption>${i + 1} · ${frame.width} × ${frame.height}</figcaption></figure>`).join("")}</div></div>`;
}

function inspectionHtml(candidate, rankings, note) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>Screenshot comparison</title><style>
body{font:16px system-ui;margin:2rem;color:#eee;background:#191919}
section{border-top:1px solid #777;padding:1rem 0}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.strip{display:flex;overflow:auto;gap:.75rem}figure{margin:0;flex:0 0 min(100%,360px)}img{width:100%;height:auto}
</style><h1>Screenshot comparison</h1><p>${escape(note)}</p>
${rankings.map(({ reference, score, explanation }, i) => `<section><h2>${i + 1}. ${escape(reference.label)} · ${(score * 100).toFixed(1)} / 100</h2>
<p>Largest measured differences: ${escape(explanation.join(", "))}</p>
<div class="pair">${captureHtml(candidate)}${captureHtml(reference)}</div></section>`).join("")}</html>`;
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { help: { type: "boolean", short: "h" } }, allowPositionals: true,
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (positionals.length < 2) throw new Error(usage);
  const [candidateInput, ...referenceInputs] = positionals;
  const [candidateEntry] = await readEntries(localPath(candidateInput), true);
  const references = (await Promise.all(referenceInputs.map(input => readEntries(localPath(input))))).flat();
  if (!references.length) throw new Error("No reference images found");
  await Promise.all([candidateEntry, ...references].flatMap(entry => entry.frames.map(async file => {
    if (!(await fs.stat(file)).isFile()) throw new Error(`Expected an image file: ${file}`);
  })));

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ args: ["--disable-background-networking"] });
  try {
    const context = await browser.newContext({ offline: true, serviceWorkers: "block" });
    await context.route("**/*", route => route.abort());
    const page = await context.newPage();
    const candidate = await loadCapture(page, candidateEntry);
    const compareMotion = candidate.frames.length > 1 && references.every(entry => entry.frames.length > 1);
    const note = compareMotion
      ? "Ranking includes ordered frame changes and first-frame appearance."
      : "Ranking uses first-frame appearance. Motion comparison requires a strip for every capture in the run.";
    const rankings = [];
    for (const entry of references) {
      const reference = await loadCapture(page, entry);
      rankings.push({ reference, ...compare(candidate, reference, compareMotion) });
    }
    rankings.sort((a, b) => b.score - a.score);
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "game-ui-visual-search-"));
    const inspection = path.join(directory, "comparison.html");
    await fs.writeFile(inspection, inspectionHtml(candidate, rankings, note));
    console.log(JSON.stringify({
      candidate: candidate.frames.map(frame => frame.file), inspection, note,
      rankings: rankings.map(({ reference, score, differences, explanation }) => ({
        label: reference.label, observationId: reference.observationId,
        frames: reference.frames.map(frame => frame.file), score, differences, explanation,
      })),
    }, null, 2));
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && await fs.realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`visual-search error: ${error.message}`);
    process.exitCode = 1;
  });
}
