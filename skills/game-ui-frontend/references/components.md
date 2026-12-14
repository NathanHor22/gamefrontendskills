# Component librarian

The librarian searches the bundled game observations and original pattern
proposals alongside 38 curated frontend constructions. Each construction names
an existing observation as evidence and provides a web build approach, a reason
to avoid it, and a proposed rendered check.

## Search

Run Node from your project using the absolute path to this skill. The script
locates its data relative to its own file and uses only Node's standard library.

```sh
node "/absolute/path/to/game-ui-frontend/scripts/components.mjs" search --brief "Choose a mission and configure equipment" --task "deployment loadout" --mood "technical" --limit 3
node "/absolute/path/to/game-ui-frontend/scripts/components.mjs" search --task "category filter" --constraints '{"category":"selection","space":"compact","device":"touch","motion":"reduced"}' --json
node "/absolute/path/to/game-ui-frontend/scripts/components.mjs" validate
```

On Windows PowerShell, use the absolute Windows path and pass the JSON with
`--%` after the script path when the shell strips embedded quotes. For example,
the arguments after the script can be written as
`--% search --task "category filter" --constraints "{\"category\":\"selection\",\"space\":\"compact\",\"device\":\"touch\"}" --json`.

Use `--help` for the complete constraint vocabulary. Category, direction and
space are exact requirements. Use `exclude` for constructions ruled out by the
project. Lightweight budget filters the moving-view and layered-motion
constructions. Touch favors compact options and adds direct interaction checks.
Keyboard and pointer add interaction guidance. Reduced motion adds a static
adaptation. These labels describe construction fit; they do not certify
accessibility, frame rate or device support.

Search prioritizes distinctive task terms and matching intent phrases, then uses
the brief and mood to refine the ranking. Name the object of the action, as in
**inspect photograph**, **inspect vehicle damage**, or **choose a track for the
playlist**. Broad action words such as **inspect** can help rank a relevant
construction. Adding the subject makes it eligible. A strong recommendation
narrows alternatives and related observations to closer matches, and the
curated evidence appears first. Related observations and original proposals can
include results outside the structured constraints. Use `--json` for match
reasons, evidence, source metadata, adaptations and exclusion reasons.

## Apply a result

| Job | Starting points |
| --- | --- |
| Distinguish setup from commitment | Interlocking setup and launch plates, rail-breaking primary medallion |
| Communicate a persistent choice | Bracketed active command plate, clipped tiles with an external cursor, synchronized list and map pin |
| Keep the scene during configuration | Inline loadout beside the route, destination brief anchored to its node |
| Direct a view or a change of state | Oblique object settling into reading plane, panel reveal with independent row sweep |
| Tie feedback to the world | Mechanical stamp on a document track, separate temporary target cue and persistent bearing |
| Keep latency and progress legible | Explicit loading state before save options, static additions on a themed loading surface |
| Inspect a photograph or a vehicle | Print detail with a persistent subject, vehicle inspection focus ring and attention flag |
| Register for a benefit or place a food order | Featured benefit event with a separate RSVP, restaurant order review with distinct totals |
| Run an agent or choose a song | Agent run button with a persistent result, song rail with a separate preview button |
| Choose a game or animate its start control | Illustrated game picker with a projecting panel, spring accent beside a fixed launch button |
| Indicate a sound source | Sound direction sector with a text readout |

Confirm that the source supports the mechanism you are using. Keep the game
title, observation ID, evidence level, source URL and any available time or
inspection notes. Build describes a proposed web adaptation. For example, the
Taiko song selector supports the expanded selected entry, and the proposed
preview audio is a separate web interaction. LocoRoco shows bouncing title
figures beside a stable action position. The proposed activation rebound extends
that visual idea. The Peace Walker manual documents a visual sound bearing
readout. The rendered test belongs to the web build and must be
performed there before reporting that the interface passes it. Check the
current and previous state, the actual result of activation, constrained
viewports, and rapid reversal where relevant.

## Chat without Node

Read [components.json](../data/components.json) at the current revision and
search titles and tags for the visitor's task. Eliminate entries that conflict
with the available space or governing direction, then compare Build, Avoid and
Rendered test. Look up exact evidence IDs in [games.json](../data/games.json)
and resolve each observation's source ID in the same game record. Use
[patterns.json](../data/patterns.json) for original implementation proposals
and [the research catalogue](research/catalog.md) for nearby studies. When
relative links are unavailable, resolve them against the raw document URL at
the same revision.
