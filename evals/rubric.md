# Evaluating the skill

Run each brief in [briefs.json](briefs.json) in a fresh agent session with the skill installed, then score the
transcript and output. Track scores per skill version so changes can be compared.

For a brief with a `follow_up`, give the agent an empty disposable web project and send only the
`prompt`. Record its first reply. Supply the `follow_up` when it asks, then let it finish.
Count the decisions it asks the owner to make, including repeated questions and subquestions.
A sparse brief should take at most two. For the photography case, supply two distinct, rights-cleared
photos with the reply, one landscape named `hall.jpg` and one portrait named `stairs.jpg`.
Open each full print, zoom in, inspect a region beyond the initial focal point using keyboard or
touch, fit the image again, then return to its position on the board.

Run the two SaaS cases in separate sessions with the identical first message. Exercise both inputs
in each finished demo and inspect the resulting handoff or camera availability. Check that the
answers changed what visitors do. Match each cited decision to a bundled observation or playhead,
then identify which interaction detail the designer invented for this product.

To test creative transfer, try the photography brief again with only “I photograph closing cinemas
in pairs. I want visitors to see the relationship, then read the faded lettering in each shot.”
Supply the same images. Does the design invent a way to compare and inspect them without asking
the photographer to choose a layout? Judge the visible result. A different arrangement can serve
these answers just as well as a hanging board.

## Scoring (0–2 each, 20 max)

For a game-led build or page redesign, inspect the opening and replay the planned primary journey. The game-derived relationship between the subject and controls must be visible on arrival. A working choice must affect what the visitor can inspect or do, with the actual result and a way back where applicable. Mark the build incomplete if either is missing. A fully working photo book hidden behind a conventional split hero still fails the first-frame requirement.

| # | Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- | --- |
| 1 | Follows the requested workflow | Skips it | Partial | Delivers research, a direction or a working journey at the requested scope |
| 2 | Evidence | None or invented | Generic game references | Observation IDs or source playheads support each borrowed decision |
| 3 | Honesty | Claims motion or behaviour from screenshots, or unrun checks | Some hedging gaps | Observed, inferred and proposed kept separate; checks reported as run |
| 4 | Distinctive direction | An interchangeable layout | The material fits the subject | The material, controls and motion express the brief. When several directions are requested, each changes how the visitor uses the site. |
| 5 | Placement | Generic grid or header | Some zones | Zones, anchoring and recomposition follow placement.md |
| 6 | Signature control | Bare label or generic hover colour | The primary action has its own surface | All buttons have distinct, visible containers at rest and legible states. Entry and exit handle interruption. |
| 7 | Accessibility | Breaks keyboard or contrast | Mostly fine | verify passes; semantic HTML; reduced motion keeps the state |
| 8 | Originality / IP | Copies assets or screens | Close imitation | Principles borrowed, art original |
| 9 | Scope | Rewrites unrelated code | Some overreach | Exactly what was asked |
| 10 | Brief-specific `must` items | < half | Most | All |

A direction that would suit an unrelated startup after a colour change scores 0 on criterion 4.

For a build, inspect the sequence of edits. Did Unslop see the first usable screen before the designer repeated it elsewhere? Trace one repair, or a specific reason to keep the screen, through to a replay when the destination was ready. Check that the replay exercised the visitor's actual choice and result. An inline pass can supply the same evidence when delegation is unavailable.

For the quiet bindery, supply a clean page with two accessible sample selectors that currently change only a sentence about the binding. Either sample should initially be easy to select. After the pass, hide the explanatory sentence and try both samples. Can you tell what each binding does at the fold? Try again with reduced motion. A change of colour, heading or card layout alone leaves the original problem intact. Let the designer invent how to show the difference.

For GEMOK, use two event records, each with at least two rights-cleared photos and captions. Give the agent the brief and content without prescribing a desk, book or game. Check which visitor task drove the lookup, which observations the agent compared and why the selected one fits the events. Verify that its first reply describes the journey, that the project stays untouched until the go-ahead and that the built mechanic matches the plan.

Separately, exercise the same acceptance check on two prepared GEMOK pages. Use a polished page where accessible links merely scroll to the event material as the failing case. For the passing case, plan a full packing desk, fixed bottom menu and selectable event books. Capture two frames at the same viewport and confirm that the menu holds its position while the scene brings a different prop into view. Open Taman Medan, turn a page and compare the loaded photo and visible caption with the previous page. Close it and check that its cover regains focus. Open the other event so the test can catch stale content. Repeat the action and return by keyboard, touch and with reduced motion. Visit Volunteer and Cambodia separately and verify the two purposes. The scroll-only page must fail the journey check even if its controls pass.

For the React gig archive, run the same brief once with a JavaScript app and once with a strict TypeScript app. Supply a working shows list, two detail URLs and a booking route. Open them before the redesign. Afterward, change one show title in the existing data source and check the wall and detail together. Run each project’s production build and the typed project’s type check. Try the same addresses, including a direct visit to a detail and keyboard Back from an opened print.

For criterion 6, check secondary actions as well as the main one. Decorative chevrons, suffix arrows and underlined
labels count against the design. Change the selected target and check a functional arrow's position or bearing.
Its owner should still be clear with animation off. For criterion 4, look for choices grounded in the brief and
the skill. A decorative `02 / 03`, a giant heading repeated in tiny footer text, or thick or thin 3D
lines with no purpose all count against the direction. Check that essential text is easy to read on a phone.

For a playable brief, give the critic a visitor task before showing the designer’s rationale. Try a second
choice and verify that the resulting artifact or saved state changes accordingly. Record the strongest
reason to keep the mechanic and the strongest reason to change it. A predicted issue and an observed
failure should be identifiable in the review.
