# Verification: what each check means and how to fix it

`verify.mjs` runs a real Chromium (Playwright) against a URL or local file and writes `report.json`,
`summary.md` and screenshots per control. Exit code 1 means at least one `fail`.

```
node scripts/verify.mjs <url|file> --selector "<css>" [--selector "<css>"] [--max 3]
     [--context "<css>"]       # include a shared marker/preview container in screenshots and stale checks
     [--click-first "<css>"]   # open a menu or dialog before every check
     [--viewport 390x844]      # primary viewport (default 1440x900)
     [--long-label]            # triple the label text and check clipping
     [--no-axe] [--out dir]
```

Pick selectors that match the **interactive element** (the `<a>`/`<button>`, or the wrapper containing a
native input), one or two instances per component type. Always **look at the strips**: `states-strip.png`
(rest, hover, interrupted, pressed, focus, reduced-motion hover, mobile), `enter-strip.png` and `exit-strip.png`.

For a React project, point the scripts at the route served by the app. Include the hash when the router uses addresses such as `/#/shows`. If opening the contact sheet mounts its controls, pass the opener with `--click-first` and select a print with `--selector`. Then open a print yourself to check its destination and the return trip.

## Verify the visitor journey

Replay the [planned journey](build.md#specify-the-visitor-journey) from the actual entry point. `verify.mjs` measures control states and releases away from links. Use the browser separately to activate the control and inspect what it delivers.

1. Inspect the first rendered frame on desktop and phone before interacting. Identify the game-derived relationship between the work and the controls in that frame. Check that it survives without branding or motion and fills the role of the opening. A conventional pitch beside a preview panel fails this composition check even if the preview updates. Check placement against the viewport or scene landmark. Compare idle and intent in the same rendered region and identify what framed, moved or appeared. A screenshot difference from a changed button colour, focus ring or page scroll cannot prove that an object came into view.
2. Activate a named choice and carry out the planned action in its destination. Check the actual photo, caption, audio, data, or artifact against that choice. Try a second choice when available. For an event book, capture the first page, turn it, then verify that the loaded image and caption both changed within the same book. In a connected product verify the result with the service response.
3. Interrupt activation before it settles. Change the choice, back out, or retry where supported. Check that old content and motion clear, the current choice owns the result, and the control stays usable.
4. Return and inspect the selection, framing and focus. Try the core trip by keyboard, on a touch viewport and with reduced motion. If optional artwork loads separately, run the trip with that artwork unavailable. Check that arriving visitors can operate the first useful control without waiting for it.

Open the destination directly and check its exit and browser history. For a component-only change, replay the affected entry, action and return in its host page.

For a 3D scene, also run the [model and scene checks](model.md#12-verify-the-model-and-the-scene): silhouette against the reference, part anchors, draw calls and memory, LOD switching, frame time, physics consistency, leaks and the fallback.

Record the input and observed result for each promised change. Mark an unrun check as unverified. A missing game-derived opening composition or a trip reduced to restyled section links needs repair and replay before the build is complete.

## Review the rendered design

Use the [studio benchmark](studio-benchmark.md) for comparative pilots. On the working build, trace a supplied brand detail through a rendered decision to the actual visitor result. Record the weakest element and its correction or removal with before and after evidence. Apply the [rendered final-cut gate](../creative-direction.md#the-orchestrator-owns-the-final-cut) using the recorded frame and motion score. Compare idle, focus, commit, reveal and return at desktop and phone widths. Press during a preview, switch targets mid-transition, and close before the reveal settles. Check pivot, anchors, occlusion and focus against the planned shots. Verify optional sound muted, the reduced-motion result, and direct entry from an independent address. After a correction replay the failing input and its neighbours, then complete the entire journey.

- Start with the full desktop and phone screens. Trace the main layout and the first action back to the visitor's goal and the selected game study. If swapping in any other client’s name would leave the same hero, cards and call to action, redesign that screen around what this visitor came to do.
- Inspect headings, card corners and navigation for standalone slashes, `/ 02`, `03 / SERVICES`, padded counters and repeated tiny labels. Include marks drawn by CSS or SVG that a text search misses. Remove each one whose loss would leave the visitor equally informed. Check that actual prices, quantities, named steps and error messages remain readable.
- Read the page at phone width. Remove oversized background words and duplicated titles. Move useful text from tiny or low-contrast section footers to the choice it explains, at body size and contrast. Verify the real heading still fits with a long name.
- Look for thick or thin 3D lines, stacked bevels, wireframes or connector trails. Identify what each helps the visitor locate, compare or operate. Remove ornamental linework and preserve the boundaries of controls, real route connections and visible focus rings.
- Inspect every primary and secondary action at rest, on focus, on hover and when selected. Enclose the whole label from the start and remove decorative suffix arrows, chevrons and underlines. For a shared cursor or direction marker, select two different objects, including one on the other side if the view is spatial. Does the marker travel to the right owner or turn to the correct bearing? Move keyboard focus elsewhere, then reach the destination. Check which cues should persist and which should clear. Repeat with motion reduced.

## Checks

| Check | Fails when | Usual cause → fix |
| --- | --- | --- |
| `hover-visible` (warn) | Hover changes < 0.2% of the art box | No intent state, or the item is already current → add an intent state (current items may legitimately not change) |
| `decoration-pointer` | Pointer > 12px outside the control still hits it | Exterior art without `pointer-events: none`, or oversized pseudo-elements → add `pointer-events: none` |
| `motion-captured` (info) | No CSS/WAAPI animation found | Instant change, or JS-driven animation (GSAP, rAF) that the script can't pause → fine, but check by eye |
| `entry-duration` (warn) | Entry > 700ms | Too slow for hover → shorten or move the drama to a one-time moment |
| `interruption` | After rapid in/out/in, the pose differs > 1% from a clean hover, or animations are still running | Queued animations, JS that doesn't redirect from the current state, state flags that get stuck → use CSS transitions, or cancel and animate from computed values |
| `hover-flicker` | `:hover` toggles ≥ 2 times with the pointer still near an edge | The hit area moves on hover: translating/scaling the link itself, or changing its own `clip-path` → move a child span; put shapes on pseudo-elements |
| `press-visible` (warn) | Pressed looks like hover | No `:active` state → add compression, fill or a darker plate |
| `keyboard-reachable` | Can't be reached with Tab (or arrow keys inside its widget) | `div` with a click handler, `tabindex="-1"`, hidden by CSS → use a real `<button>`/`<a>`, fix roving tabindex |
| `focus-visible` | Focus changes nothing visible, or `:focus-visible` doesn't match | `outline: none` without a replacement, or `clip-path` hiding the outline → restore the focus style; make focus show the intent art |
| `target-size` | Smaller than 24px (fail) or 44px (warn) | Tiny icon buttons → enlarge padding; keep the art small if needed |
| `contrast-rest` / `contrast-hover` | Text below 4.5:1 (3:1 large) against the dominant rendered backdrop | Accent plate too light, text over images → adjust tokens, add a plate. "Busy backdrop" warns: check by eye |
| `long-label` (warn) | Tripled label is clipped | Fixed widths, `overflow: hidden` → let plates grow, allow wrapping |
| `reduced-motion-movement` | Movement animations > 150ms under `prefers-reduced-motion` | Transitions not shortened → shorten via motion tokens in the media query |
| `reduced-motion-state` | Reduced motion removes the hover state entirely | Intent art hidden behind animation only → keep the final pose |
| `mobile-visible` | Control extends past 390px | Fixed widths, projection margins → recompose at small widths |
| `mobile-target` (warn) | < 44px on touch | Enlarge |
| Page `horizontal-overflow-*` | The page scrolls sideways | Exterior art or wide elements without room → reserve space, clip decorative layers in a wrapper |
| Page `axe` | Serious/critical accessibility violations | Follow the axe rule text |
| Page `console-errors` (warn) | Errors in the console | Fix them: they often mean broken behaviour |

## Limits (say so in reports)

- Script-driven animation (requestAnimationFrame, GSAP, canvas, WebGL) can't be paused and frame-stepped.
  Judge it from the strips and by running the page.
- Contrast is measured against the dominant colour behind the text; gradients and images need an eye check.
- Passing verification doesn't mean the design is good, only that it behaves.

## Other tools

- `audit.mjs <url>` flags repeated visual treatments for inspection. Judge them with the [anti-AI design rules](../anti-ai-design.md). One typeface can give clear hierarchy, and equal slots can make a roster easier to scan. Report the actual obstacle and what changed for the visitor.
- `capture.mjs a b c --labels "…"`: side-by-side images of mocks or before/after.
- With Playwright MCP available, use it for exploration (clicking through flows, reading the page). Use these
  scripts for anything you report as verified, because they are repeatable.
