# Blind design competition

Use this runner for three locally authored pilots of one frozen brief. The facilitator
runs the commands. Independent reviewers receive the brief and the blind evidence.
Run authorship in separate sessions using the same brief, inputs, time limit and
starting conditions. Record differences in tools, settings and elapsed time privately.

## Freeze the brief and inputs

Place the task JSON beside the brief and a dedicated input directory. Use relative
paths with forward slashes. Include the expected visitor outcome and its test assertion
in the brief. Put the shared asset packet, prompt instructions, fixtures and any
registered protocol details in the input directory.

```json
{
  "brief": "brief.md",
  "inputs": "inputs",
  "action": "[data-audition-action]",
  "viewports": { "desktop": [1440, 900], "phone": [390, 844] }
}
```

Run these from the project directory using the absolute path to the skill script.
The examples abbreviate that path to `competition.mjs`.

```sh
node competition.mjs freeze task.json
node competition.mjs init "Model one" "Model two" "Model three"
```

Record the printed SHA-256 before authorship. It covers the brief bytes, regular
input file paths and bytes, action selector and viewport sizes. Use that hash on
every render. A changed task needs a new freeze and its own comparison group.
The second command prints the path to a private JSON key containing three opaque IDs
and their model labels. Reuse that file across sessions. Keep it and the pilot
manifest in facilitator-only storage. On Windows use a private folder or user
profile with appropriate access permissions.

## Capture and distribute

Give each pilot its own directory of local HTML and assets. Use relative asset links
that resolve within the pilot directory and supply a matching native non-submitting
button for the shared selector. Use trusted local pilots in an offline environment.
Follow the skill's audition prerequisites using an existing local Playwright,
Chromium and axe-core installation.

Create a private `pilots.json` with entries in the order recorded in the key.
For a baseline, use the baseline builds in that same order. For a repeat, use the
new builds.

```json
["one/index.html", "two/index.html", "three/index.html"]
```

```sh
node competition.mjs render task.json <frozen-hash> <private-key.json> pilots.json
```

The runner stages copies and sends the three entries to [audition](audition.md) in
a newly shuffled order. Audition restricts local page requests to their staged
directory and closes WebSockets. The competition runner uses local files and
never calls a model API. It writes keys, staged copies and evidence to the OS
temporary directory outside the project. Staging and successful raw capture
directories are cleaned up by the runner. The printed blind directory contains
individual frames and `evidence.json`. Its candidate order is the shuffled
presentation order. Filenames use the stable blind IDs. Browser diagnostics
retain failure indicators and axe impacts. Reviewers can use the individual
frames for side-by-side comparison.

Before distribution, inspect screenshots and the brief for visible author or
condition clues. Capture metadata scrubbing cannot remove identity rendered by
the pilot. Give reviewers the same brief and assertion. Keep model identities,
implementation source, raw notes and knowledge of which session is the baseline
away from reviewers until judging is complete. Stable IDs let reviewers recognize
a pilot across sessions. Rotate review order manually if recruiting several reviewers.

## Score and compare

Create a review packet outside the project. Use the `session` from that bundle's
`evidence.json` and register the expected reviewer roster before collecting scores.
Each reviewer supplies one audition review per blind ID. Keep reviewer aliases
consistent between paired sessions.

```json
{
  "session": "<from evidence.json>",
  "reviewers": ["Reviewer 1", "Reviewer 2"],
  "reviews": []
}
```

Place the review objects described in [Audition three directions](audition.md)
inside `reviews`. Each object names the reviewer and blind candidate ID. Supply
a rating from 0 to 5, a concrete reason and artifact filenames for each dimension.
Supply `pass`, `fail` or `unknown` with a reason and artifact filenames for
each gate. Cite the corresponding desktop or phone frames and evidence report.
Record keyboard, reduced-motion, rapid reversal and task assertion checks during
review. Use `unknown` when the evidence cannot establish a gate.

```sh
node competition.mjs score <blind-dir> <reviews.json>
node competition.mjs compare <baseline-dir> <baseline-reviews.json> <repeat-dir> <repeat-reviews.json>
```

`score` prints per-reviewer weighted points and vetoes, each pilot's mean score,
and the highest eligible IDs, including ties. Eligibility requires every registered
reviewer to clear audition's 92-point threshold and all gates. Missing reviews,
missing rubric data, unverifiable frames and unavailable axe evidence veto
eligibility. Inspect the individual judgments to see disagreements.

`compare` recomputes both verdicts and pairs the same anonymous pilot and reviewer
across distinct sessions with the same frozen task and viewports. A positive mean
delta indicates higher paired scores and a negative delta indicates lower paired
scores. Inspect dimension deltas, new or cleared vetoes and eligibility changes
alongside the total. Pairs missing evidence have no score delta. Incomplete
comparisons identify the available subset without treating absent scores as zero.
Read the model mapping only from the private key after verdicts are recorded.

These results describe the observed pilots, reviewers, brief and conditions.
Independent repeats and withheld briefs are needed to assess transfer. Full
website approval requires the complete build and its verification.
