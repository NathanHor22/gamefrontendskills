# UI design process

Christina Creates Games works from genre conventions and player decisions through paper layouts, visual direction and Unity implementation. Chapter times come from the video description. This analysis draws on the local English transcription through the farewell and sampled footage. The web trials are proposed experiments. [The process of creating your game's UI (without AI)](https://www.youtube.com/watch?v=kDyA_VtrkrU)

## Research and sketch

- **00:00 Getting started.** Give the blank canvas constraints. Name the audience, its task and the evidence that can justify a design choice.
- **01:31 Theory and practice.** Work out the screen's jobs and structure first. The sponsored Unity demonstrations in the second half illustrate ways to implement and polish those choices.
- **02:21 Genre conventions.** Research the genre across art styles. Sketch the role, grouping and location of elements in plain marks. Zelda's hearts become discrete health units in a corner, leaving the motif open and retaining the learned place to look.
- **05:27 Your players.** List every fact the system could show. Give each a decision, a moment of need and a location. Health informs combat and can prompt healing in town. Gold helps order purchases and services in town and can live in inventory while exploring.
- **09:09 Design is an iterative process.** Keep the what, when and where in a table. Show the work to intended players and revise where their decisions reveal a problem.
- **10:14 Paper is awesome.** Sketch the viewport and an inventory boundary. The paper sequence around 11:38–12:18 tries a grid, a list and icons without individual slot frames. Around 12:28 the editor shows Arthur's dense stats. Proximity and common frames establish groups, and extra fields can make a relevant stat harder to find. Annotate the roughs in color and save them for another pass.

## Establish the visual system

- **13:22 Emotions and Styles.** Sketch a rectangle for content, then try diagonals or rounding on its edges. Christina uses triangle, square and circle comparisons to illustrate direction, stability and softness. Choose a shape family and carry it through related surfaces.
- **15:30 Getting started with colors.** Assign a dominant background, secondary surfaces and a sparse accent. Use 60/30/10 as a starting proportion. Around 16:40 the brown inventory palette appears over the world. Reserve semantic hues for their meanings, reuse them across inventory and shop, and pair each with a label, icon or distinct border.
- **17:40 Pointy and rounded corners.** Borrow an edge from the world. The uneven roof around 18:03 offers a precedent for irregular panel edges. The triangle, square and circle comparison also frames the typography discussion around 18:23. Carry shape into lettering, check body text at use size, check font licenses and refine a paper candidate in a design tool.

## Construct and polish

- **19:59 Figuring out the visuals.** Compare the three button routes below. Reuse border weight, cuts, shadows, palette and padding across the chosen family.
- **23:21 Finding Icons.** Pick utility icons for recognition and item or skill icons for the fiction. Audition a representative subset at actual size alongside labels and adjacent controls.
- **24:52 Flourishes.** Pick one or two effects and apply them consistently. Reuse slots and backgrounds as well as whole panels. Around 25:01 the editor shows an off-white sloped dialogue plate and around 25:46 a clipped green item tile. Christina describes a usual animation range of 0.15–0.5 seconds, with shorter motion for frequent actions and longer motion for weightier ones. Check full-viewport framing and ask whether players register the effect or have to wait on it.
- **28:10 Sounds.** Choose cues for frequent actions by material and stakes. Match springy motion with springy sound. Route sounds through a shared audio layer and audition variation across repetitions.
- **29:19 Texts and writing.** Add a reveal controller to the dialogue box, tune pauses for delivery and try optional voice-like cues. Around 30:19 the sloped panel is visible in the shop scene. Christina invites requests for deeper coverage and ends with a farewell after 30:40.

### Three ways to build the same button

Keep the native button, label, activation, hit area and states fixed in the web comparison.

1. **Authored art or shape sprites.** Draw a surface or select a basic shape sprite. Use a nine-sliced border image on a decorative layer so the corners survive resizing. Test seams with short and long labels. This preserves irregular artwork and requires a suitable image for each treatment.
2. **Themed kit.** Choose a pre-styled family, map its variants to actions and check typography, spacing and interaction states across the journey. This gets coordinated controls working quickly, with the kit's visual vocabulary visible in the result.
3. **Parameterized surface.** Christina demonstrates Unity's Flexible Image for adjusting shapes by value. On the web, share fill, border and corner values with CSS custom properties. Clip a decorative layer for a chamfer or use border radii for a rounded form. Keep content and focus indicators outside the clipped layer. Shape changes propagate through the family, while the project supplies the theme.

## Web trials

Use identical content, goals and starting states across variants. Alternate exposure order or report first attempts separately.

| Trial | Evidence to collect |
| --- | --- |
| Decision timing | Compare an always-visible budget with a budget shown near purchase controls and available in inventory elsewhere. Ask participants to plan and complete a purchase, then recover the balance while exploring. Count wrong choices and navigation detours. Check that the displayed balance updates after purchase. |
| Inventory grouping | Give the grid, list and unframed icons the same item data. Ask participants to find a known item, then choose between two by a named stat. Compare time, wrong selections and labels assigned to the wrong item. |
| Surfaces and meaning | Try all three buttons over the same world scene at narrow widths and with long labels. Fail a version if text clips, focus disappears or the hit area shifts. Ask participants to identify rarity with hues removed and record errors by item. |
| Feedback and dialogue | Compare instant feedback with motion on repeated and consequential actions. Repeat with audio muted and reduced motion enabled. Count missed changes, duplicate activations and delays before the next action. Verify that skipping the dialogue reveal exposes the full line and that the result remains legible with audio muted. |

Use [Immersion and context](immersion-and-context.md) to test whether visitors can decide, perceive the outcome and explain its consequence. Use the [Component librarian](../components.md) and [button constructions](../components/buttons.md) to find a starting implementation and rendered check.
