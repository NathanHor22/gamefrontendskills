# Offline screenshot comparison

Use visual search to rank permitted local reference captures against an actual screenshot. Run it with Node 20 or later and an existing Playwright Chromium installation. It resolves Playwright beside the skill first, then in the current project. If setup is needed, follow the browser setup in [SKILL.md](../SKILL.md) before running offline.

From your project directory, call the script through the absolute skill path. This works for a linked install or a skill loaded into a temporary directory. Quote paths that contain spaces.

```sh
node "<absolute skill directory>/scripts/visual-search.mjs" "./actual.png" "./references" "./additional.webp" "./study.json"
```

Reference folders contribute their immediate image files. Supported extensions are PNG, JPEG, WebP, BMP, and AVIF. Direct paths are relative to the working directory. Manifest image paths are relative to the manifest. Each reference can carry a display label and a library observation ID. IDs appear in the results and report as supplied.

```json
{
  "references": [
    { "image": "stills/menu.png", "label": "Menu at rest", "observationId": "menu-rest" },
    { "frames": ["select/00.png", "select/01.png", "select/02.png"], "label": "Selection transition" }
  ]
}
```

To compare motion, use a candidate manifest and give every reference a frame sequence. Supply individual image files in chronological order. Use the same capture cadence and gesture or state boundaries for both sides. A stitched contact sheet passed as an image is measured as a single still.

```json
{
  "frames": ["actual/00.png", "actual/01.png", "actual/02.png"],
  "label": "Candidate selection transition"
}
```

The CLI prints JSON with scores, per-feature distances, the largest measured differences, and a path to a temporary HTML report. Open the report to inspect the actual screenshot beside each ranked reference, with scrollable chronological strips for sequenced captures. The HTML embeds the captures and can be opened offline. It also contains the actual image data, so share it only where sharing the captures is permitted. The CLI accepts local paths and makes no web requests.

## Rank lab screenshots

1. Capture the candidate from the running lab at the viewport and state you want to judge.
2. Pass the candidate PNG first and the matching lab reference PNGs, a folder containing them, or a manifest next. Keep mobile, desktop, resting, and active states in separate runs. Prefer equivalent crops and aspect ratios.
3. Run the same reference set against each candidate if you are comparing lab directions. Inspect the side-by-side report for the top matches and check whether the measured similarities describe the design decision you are testing. Cite a supplied observation ID only after inspecting the image it labels.

## What the scores measure

Scores run from 0 to 1, with higher scores indicating closer measured appearance. Feature distances run from 0 to 1, with higher values indicating larger differences. The report displays the values on a 100-point scale. The appearance score uses the first frame from each capture and combines composition (30%), typography proxy (15%), silhouette proxy (20%), palette (20%), and depth cues (15%). A motion run blends that result (70%) with the distance between ordered frame-change profiles (30%). Mixed still and motion inputs use the same first-frame score for every reference.

- Composition measures local contrast and edge density on a normalized viewport grid. Uniform resizing has limited impact. Crops, aspect ratio changes, and responsive reflow can change the score.
- Typography measures repeating short strokes. Icons, texture, and patterns can register as strokes. It cannot read text, identify fonts, or verify legibility.
- Silhouette measures strong directional edges at a coarser scale. It cannot segment subjects or identify shapes semantically.
- Palette compares coarse color distributions across the image. Transparency is composited over neutral gray for measurement.
- Depth cues compare the spatial distribution of smooth shading and fine edges. They cannot establish depth, geometry, or layer order.
- Motion compares RGB changes across a grid in chronological order, aligning intervals by relative sequence progress. It cannot infer frame timing, easing, direction of travel, or behavior between sampled frames. Cadence, small movements, camera cuts, and lighting changes can affect results.

The ranking describes pixel relationships. Use the inspection report to judge fidelity to an intended composition, interaction, or art direction.
