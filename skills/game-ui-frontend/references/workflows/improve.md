# Workflow A: improve an existing website's UI

Use when the user says "improve my site / this page / our UI with game design principles". Run the scripts
in `scripts/` with the skill's absolute path. Each browser command prints its output path in the system
temporary directory. Use `--out <directory>` when the user wants to keep the reports somewhere else.

## 1. Intake (ask only what you cannot find)

Read the repo for framework, styling system, tokens, fonts, server command and existing design decisions.
Use the table to spot gaps. For creative intake, use the [two questions in the skill](../../SKILL.md#when-someone-says-build-my-website-with-this). Ask for the URL or scope only if the target itself is unclear.

| Need | Why |
| --- | --- |
| URL to inspect (local dev server preferred) | The audit and verification run against it |
| What the site is for, who uses it, the one thing visitors should do | Decides the focal subject and primary action |
| References: games, a vibe, or "you choose" | Starting points for research |
| Constraints: brand colours/fonts, things that must not change, deadlines | Keeps the direction applicable |
| Scope: one component, one page, or the whole site | Sizes the work |

If the user named a game, run `node scripts/library.mjs resolve --bundled "<name>"`. If an edition is ambiguous, use the brief to pick the closest studied edition and name it.

Start the dev server if needed (follow the project's own scripts). Browser tools open only the URL the user
gave you and its same-origin links. They never submit forms, log in or buy anything.

## 2. Audit

```
node scripts/audit.mjs <url> --pages 6
```

Read `summary.md`, then **look at the screenshots** (desktop and 390px) yourself. The automated signals
(single typeface, uniform rounded rectangles, `transition: all`, colour-only hovers, uniform card grids, no
reduced-motion support, accessibility violations) are a starting list, not the diagnosis.

## 3. Diagnose with the screen map

Map the visitor's first decision and its destination to a [game screen](../layout/screen-map.md). In a page-wide redesign, an opening pitch and three feature cards can give way to a single working surface. On a gig photographer's site, let someone pick a show from the contact sheets, open a photograph and return to it. Preserve the existing work, booking route and any facts needed to choose. For a component request, apply the diagnosis within that component.

## 4. Gather evidence

For a page redesign, [search by what the visitor needs to do](../art-direction.md#choose-a-reference-for-a-reason) across the bundle first. Narrow to the relevant screen types as the direction takes shape. For a component, start with the screen type it serves.

```
node scripts/library.mjs search --bundled --screen character_select
node scripts/library.mjs search --bundled "detached marker preview" --screen character_select
node scripts/library.mjs show --bundled <observation-id>
```

Use the bundled observation that explains the visitor's decision. Add another when it answers a different question. If coverage is thin, name the closest studied analogue and identify your own design choices.

## 5. Develop and audition the directions

Use [creative direction](../creative-direction.md#compare-concepts-with-game-evidence) to compare three distinct game-led concepts before proposing a layout. Route each main component through the [component catalogue](../components.md) and check its alternatives against the existing brand's dominant art bible. For a component request, keep the real placement and contract and compare three constructions for the affected control.

Run the concept gate, then [render three disposable directions](audition.md) with equivalent primary actions. Review the desktop and phone strips at rest, activation, intermediate motion and the result. Keep drafts outside the project, and use the [inline fallback](../creative-direction.md#the-orchestrator-owns-the-final-cut) when rendering is unavailable. If the user asks to choose, show the compared evidence and wait for their choice. If they ask for a plan first, present it and wait before editing.

[Specify the affected journey](build.md#specify-the-visitor-journey) and build its first complete action. Give the brief, task, route and acceptance criteria to an independent [critic](../../agents/game-design-critic.md) before revealing the rationale. Pass its findings to Unslop and replay the corrected journey. A small component can share that pass with its first functional review.

## 6. Implement in their stack

- Invoke the [Unslop agent](../../agents/unslop.md) on the first changed surface while the redesign is underway. Give it the scoped files and the original visitor task. Integrate its repairs, then have it replay the affected journey when the destination or shared component is ready. For a single component these checks can share one pass once the interaction works.
- Follow the repo's conventions: framework components, CSS approach, token files, naming, tests.
- Match the feature’s [JavaScript or TypeScript conventions](build.md#javascript-and-typescript). For React, follow [Build it in React](build.md#build-it-in-react) on the existing route or component and verify it through the app’s own server.
- Add the direction's tokens (colour roles, type scale, angle, seam, motion timings) to the project's token
  system first, then convert components one at a time in priority order.
- Use the templates as reference implementations, not paste-ins. Translate them into the project's components.
- Keep behaviour: routes, forms, analytics hooks and accessibility attributes stay working.
- Don't break unrelated pages; scope new styles.

## 7. Verify each changed component

```
node scripts/verify.mjs <url> --selector "<css for the control>" [--context "<css for its container>"] [--long-label]
```

Fix every `fail`, consider every `warn`, and **look at the strips** (`states-strip.png`, `enter-strip.png`,
`exit-strip.png`) to judge the art itself; the script checks behaviour, not taste. Repeat until clean or
until 3 rounds, then report what remains. See [verify.md](verify.md).

For a game-led opening or page, [verify the visitor journey and rendered cut](verify.md#verify-the-visitor-journey). Apply the [first-build and rendered gates](../creative-direction.md#the-orchestrator-owns-the-final-cut), replay corrections and record any open veto within the review limit.

## 8. Report

Give the user:

- What changed, per section, and which evidence informed it.
- Before/after: `node scripts/capture.mjs <before-url> <after-url> --labels "before,after"` (keep a
  before-capture from step 2, or use a git stash/branch to serve the old version).
- Verification summary: pass/warn/fail counts and anything left open, honestly.
- Next steps they might want: the next priority sections, and research gaps.

## Don't

- Don't redesign everything when asked about one component.
- Don't paste game assets, logos or fonts; draw original art.
- Don't claim a hover/motion behaviour of a game that the evidence doesn't show.
- Don't skip verification because "it's just CSS".
