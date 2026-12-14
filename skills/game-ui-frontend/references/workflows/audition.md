# Audition three directions

Prepare three disposable prototypes from the same brief. Give them the same visitor task and comparable content. Vary the composition, material and shape vocabulary, and the motion or interaction behavior. A palette swap does not count as a direction. Mark one equivalent, reversible action in each prototype with `data-audition-action` on a native `<button type="button">`. Have it change a visible choice, preview, or result. Preload anything it needs.

Use the browser setup in [SKILL.md](../../SKILL.md) to install Playwright and Chromium. Install axe-core alongside Playwright to include automated accessibility observations.

```text
node "<absolute-skill-path>/scripts/audition.mjs" render "<candidate-A.html>" "<candidate-B.html>" "<candidate-C.html>"
node "<absolute-skill-path>/scripts/audition.mjs" render "http://localhost:3000/a" "http://localhost:3000/b" "http://localhost:3000/c" --action "#try-sample"
node "<absolute-skill-path>/scripts/audition.mjs" score "<temp-directory>/evidence.json" "<review.json>"
```

`render` takes exactly three existing HTML files or HTTP(S) URLs. It prints the new system temp directory. A single optional CSS selector overrides `[data-audition-action]` for all three candidates. It must match one native non-submitting button per page. Use trusted, disposable prototypes and avoid accounts, live data, or real transactions. Each run has a fresh browser context. Local files can load assets in the candidate file's directory tree. URLs can load same-origin GET and HEAD resources under the configured source policy. Redirects, navigation to other documents, WebSockets, and requests started during activation are blocked. Bundle assets locally and preload them before the action.

## Evidence for the critique

The directory contains `evidence.json`, individual PNGs, and side-by-side strips for desktop (1440 × 900) and touch phone (390 × 844). Each strip compares A, B, and C at the same phase.

| Phase | Capture |
| --- | --- |
| Rest | The loaded screen after finite entrance motion settles |
| Action | Immediately after click or tap, with finite motion paused when detected |
| Intermediate | The midpoint of the detected finite motion, or the next capture when no finite animation was detected |
| Settled | The resulting scene after motion resumes and settles |

Review each strip at full size, then use the individual captures where details are too small. The report records action bounds, scroll offsets, horizontal overflow, control centers covered by another element, clipping by hidden or clipped ancestors, JavaScript errors, load timing, resource count, finite animation duration, visible rest-to-settled change, and axe results when available. Action and intermediate frames are samples. Short transitions, canvas animation, and changes between samples may require manual inspection. The geometry checks are basic and can flag intentional clipping or miss overlap away from control centers. A scroll change without a visible-text or semantic control state change is flagged as suspected scroll-only. Exact visual duplicates across both device sizes at rest and settled are flagged. The reviewer must still identify palette swaps and substantively similar variants.

Give an independent reviewer the brief, the visitor task, and the evidence under the A/B/C IDs. Omit author identities, design rationales, preferences, and your own ratings until the critique is recorded. Error text or rendered content can contain identifying details. Check the packet before sharing. Ask the reviewer to compare the directions before scoring each one, and to cite the frame, strip, or report observation behind each judgment. Verify keyboard operation, focus, accessible names, contrast, reduced motion, and essential functionality manually where the capture does not establish them. For performance, pair timing with a specific observation about responsiveness or rendering cost.

## Score a review

Make one JSON file per candidate. Use the following shape. Example reasons are placeholders to replace with observations from the current audition.

```json
{
  "candidate": "A",
  "reviewer": "Reviewer ID",
  "dimensions": {
    "originality": { "rating": 5, "reason": "Describe the distinct idea and what makes it original.", "evidence": ["desktop-rest-strip.png"] },
    "brand": { "rating": 5, "reason": "Tie a visible design decision to the brief.", "evidence": ["A-desktop-rest.png"] },
    "composition": { "rating": 5, "reason": "Describe the hierarchy and its phone recomposition.", "evidence": ["A-desktop-rest.png", "A-phone-rest.png"] },
    "craft": { "rating": 5, "reason": "Identify a detail in the type, art, material, or styling.", "evidence": ["A-desktop-rest.png"] },
    "motion": { "rating": 5, "reason": "Explain how the motion communicates a state change.", "evidence": ["A-desktop-intermediate.png", "A-desktop-settled.png"] },
    "interaction": { "rating": 5, "reason": "Name the action and the consequence it produced.", "evidence": ["A-phone-action.png", "A-phone-settled.png"] },
    "environment": { "rating": 5, "reason": "Explain how the setting supports the visitor's task.", "evidence": ["A-desktop-rest.png"] },
    "accessibility": { "rating": 5, "reason": "Record the checks run and concrete results.", "evidence": ["evidence.json"] },
    "performance": { "rating": 5, "reason": "Cite measured behavior and a responsiveness observation.", "evidence": ["evidence.json"] }
  },
  "gates": {
    "functional": { "status": "pass", "reason": "Record the expected outcome on both devices.", "evidence": ["A-phone-settled.png", "A-desktop-settled.png"] },
    "accessibility": { "status": "pass", "reason": "Record manual and automated accessibility findings.", "evidence": ["evidence.json"] },
    "scrollOnly": { "status": "pass", "reason": "Identify the meaningful state change beyond scrolling.", "evidence": ["A-phone-rest.png", "A-phone-settled.png"] },
    "missingEvidence": { "status": "pass", "reason": "Confirm full capture coverage and substantive differences among all three directions.", "evidence": ["evidence.json", "desktop-rest-strip.png"] }
  }
}
```

Use integer ratings from 0 to 5. Use 0 for absent, 1 for materially deficient, 2 for major gaps, 3 for adequate, 4 for strong with a specific shortcoming, and 5 for exceptional with evidence. Points equal the rating divided by five times the weight. Originality, brand, composition, craft and motion each carry 15 points. Interaction carries 10 points. Environment, accessibility and performance each carry 5 points.

Eligibility requires at least 92 points and all four gates passing. Use `fail` when the evidence shows a blocker and `unknown` when it cannot resolve the gate. The scorer also vetoes recorded errors, rest or settled geometry failures, serious or critical axe violations, suspected scroll-only actions, duplicate renders, and missing capture or citation files. It verifies references against the selected candidate or a comparison that includes it. The reviewer supplies the judgments and is accountable for the reasoning. The scorer requires only Node.js and checks structure, citations, and arithmetic.

`score` prints JSON and exits 0 for eligible, 1 for a scored review that is ineligible, or 2 for invalid input or a CLI error. `render` exits 0 when it writes a report, including when individual candidates fail. Inspect the recorded errors and missing frames before handing the evidence to a reviewer.
