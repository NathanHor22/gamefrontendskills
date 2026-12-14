# Originality review

Record the visitor goal and one workflow constraint supplied by the owner. Freeze three proposals before opening ranked library hits. For each proposal, replay the same task from entry to outcome and record these three axes.

| Axis | What to record |
| --- | --- |
| Operation | The input, its target and the rule that changes state |
| Feedback | The visible response and what the visitor can verify or undo |
| Spatial path | The sequence of surfaces and transitions the visitor uses to reach and leave the outcome |

Assign the same short lowercase key wherever an axis behaves equivalently. Derive the keys from the replay as a group. Two keys for the same behavior defeat the comparison. Keep the rationale and source evidence in the current session. A metaphor tag describes the framing and can recur across different mechanics.

Compare every pair. Three matching axes flag a duplicate. Two matches call for a counterexample that demonstrates why the differing axis matters. A shared metaphor alone earns a closer look at the visitor task. Replay a wrong choice or an interrupted action when the difference depends on recovery. Report the input, visible state and consequence that could reverse your verdict.

Hold the goal fixed and substitute an owner with a different workflow. For example, compare a lending library where a reservation requires a free loan slot with a museum where a request requires conservation clearance. Identify a rule, control or consequence that changes because of the constraint. A cosmetic swap or an untested claim sends the proposal back for revision. Record whether the structure preceded library ranking. When ranking came first or timing is unknown, set the hits aside and independently derive a replacement from the brief.

For overlap, a failed owner swap or premature library influence, make two independent redesigns from the same goal and constraint. Give both passes the challenged behavior and the evidence that would disprove it. Have one draft a new visitor operation and the other start from the desired feedback and redesign the path to it. Keep their drafts private from one another until both are recorded. With a single reviewer, use two separate worksheets and exclude the first draft from the second pass's input. Recompare a fresh set of three and give the chosen direction a testable journey before using the library to find implementation precedents.

## Counterexamples

- Calling a three-step selection flow an atlas in one proposal and a cabinet in another still yields a duplicate if both select an item, show the same preview and follow the same detail-and-return path.
- Two workbenches can differ materially. One lets a visitor adjust an option in place and preview a reversible quote. The other collects an item and a delivery window on separate screens, then validates the combined request on submission. Shared vocabulary or prior workbench approvals do not erase those differences.
- If two proposals share selection and feedback but only one preserves the visitor's comparison state on return, replay opening a detail and going back. A preserved comparison can justify the shared axes.

## Local preference memory

All creative checks work without memory. Use the ledger only after the user explicitly opts in to a named owner and profile. Choose stable lowercase aliases and an existing absolute local directory outside the project. Use a private directory and reuse its exact coordinates for that profile. The script resolves the directory to its real path, checks project boundaries and verifies the stored identity before reading or modifying counts.

Run the commands from the project using Node 20 or later. Replace ROOT, OWNER and PROFILE with the agreed values, quoting the path if needed.

```text
node skills/game-ui-frontend/scripts/design-memory.mjs opt-in ROOT OWNER PROFILE --yes
node skills/game-ui-frontend/scripts/design-memory.mjs record ROOT OWNER PROFILE workbench approve
node skills/game-ui-frontend/scripts/design-memory.mjs record ROOT OWNER PROFILE workbench reject
node skills/game-ui-frontend/scripts/design-memory.mjs inspect ROOT OWNER PROFILE
node skills/game-ui-frontend/scripts/design-memory.mjs forget ROOT OWNER PROFILE workbench
node skills/game-ui-frontend/scripts/design-memory.mjs purge ROOT OWNER PROFILE
```

Record one count per explicit user decision. The ledger stores the owner and profile aliases and allowlisted metaphor tags with approval and rejection counts. Frequency is the sum of those counts. Inspect returns null when the profile has no ledger. Forget removes both counts for a tag. Purge removes the profile and its consent, so a subsequent record requires fresh opt-in. A busy writer causes a lock error. Retry after the other writer finishes. If a writer was terminated, remove its empty lock directory only after checking that no writer is active.

The challenge command accepts a JSON array of three proposals on stdin and prints the comparison. Run `node skills/game-ui-frontend/scripts/design-memory.mjs challenge` and supply an array whose entries follow this shape.

```json
{
  "id": "a",
  "operation": "adjust-in-place",
  "feedback": "reversible-quote",
  "spatialPath": "stay-in-editor",
  "metaphors": ["workbench"],
  "ownerSwap": "changes-mechanic",
  "structureTiming": "before-library"
}
```

Use an empty metaphor list when none of the supported tags fit. Owner swap accepts changes-mechanic, cosmetic-only or untested. Structure timing accepts before-library, after-library or unknown. The command reads proposal data in memory. Add ROOT OWNER PROFILE after challenge to read an opted-in ledger and report metaphor frequencies of two or more. Prior approvals and rejections prompt questions about repetition. They carry no weight in the mechanical verdict.
