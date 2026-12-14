# Build a website from a game interaction

Start with the [short brief in the skill](../../SKILL.md#when-someone-says-build-my-website-with-this). Ask for the missing decisions in one exchange. Use the answers to design the first complete journey. If the user requested a new opening for an existing site, wire it to the real routes and keep the rest of the site within the requested scope.

## Choose what the visitor gets to do

Use [one real example of the work](../art-direction.md#design-from-one-real-example) before picking a game. For a collection, establish how its owner groups the pieces and what deserves a closer look. For a tool, follow an input through the work it performs to an output someone can inspect. [Search the bundled studies by decision](../art-direction.md#choose-a-reference-for-a-reason), whether it happens at browsing, preparation, work in progress or a result. When the user names a game, resolve its edition in the bundle. If it’s absent, identify the studied analogue and what it shares with the requested experience.

| What the brief needs | What happened in the game | What that could become |
| --- | --- | --- |
| Let someone linger in a place | In the original *Life is Strange* PC menu, the handwritten choice under the pointer grows while the bay keeps its framing. [Coastal menu study](../research/life-is-strange-title.md) | A field recordist's coastline can stay in view while a labelled tape button responds to focus. Choosing the tape opens its actual recording and transcript. |
| Let someone audition alternatives | *Persona 5 Royal* keeps four commands in place as the selected plate and the plaza composition change. [Royal selection sequence](../research/persona-title-menus.md) | An independent cinema can keep film titles fixed on ticket-shaped buttons while the projector changes stills. Choosing a ticket opens that film’s screening times. |
| Let someone explore and retrace their steps | In *Gran Turismo* on PSP an illuminated shelf leads to the collection and an individual car. Back restores the shelf grid. [Handheld shelf study](../research/gran-turismo-menus.md) | A ceramics archive can give each glaze a shelf. Carry the chosen glaze into the pot details, then return to that shelf with focus intact. |
| Give a choice consequences | *Warframe* leaves neighbouring nodes visible when a mission brief opens and exposes relevant preparation in Navigation. [Mission selection study](../research/warframe-navigation.md) | Selecting a workshop on a studio plan shows its actual times and requirements. Carry the session the visitor picks into the existing reservation flow. |

These are examples of reasoning from a source. Find another bundled moment when it fits the brief better. Use a second study when it answers a different design question, such as how the destination opens. A game screenshot can support a composition while leaving its hover timing open.

Use the [controls by edition](../research/catalog.md#by-game) or [handheld footage](../research/handheld-control-footage.md) for the decision and the [control study](../research/target-and-menu-controls.md) for construction.

## Develop and audition the direction

Follow [creative direction](../creative-direction.md#compare-concepts-with-game-evidence) before drawing sections. Compare three visitor mechanics, search each main component individually and check its alternatives against the governing art bible. After concept review, render and audition three disposable directions and their main controls with the [audition workflow](audition.md). Keep the drafts outside the user's project. For a component-only brief, work within that control's actual placement and states. Use the inline fallback when rendering is unavailable. If the user asks for a plan first, present it before editing the project.

## Specify the visitor journey

Before settling the layout of a game-led opening or page, use one named item from the brief to describe the whole journey. Record the edition and observation ID or documented playhead. Name the choice the game made and the behaviour you’ll adapt. Keep the owner’s requirements, the observed source and the original design decisions clear.

- **Arrival.** Make the game-derived arrangement of the subject and controls the first usable view. Name what occupies the frame, where the controls sit relative to it and what the first action operates. In a chapter selector, the event photographs and their frames can be the choices themselves. The selected chapter belongs to the same scene.
- **Idle.** Say what stays readable and anchored and what moves, if anything. If the brief calls for an idle animation, name which element moves and what stops it.
- **Intent.** Give an input and its visible effect. If a new selection changes the scene, name what reframes or updates and what stays fixed. State what a first tap does without a hover preview.
- **Activation.** Say what opens or changes for that exact item. Name one interaction with the real content or result, and what visibly changes when it succeeds.
- **Return.** Say how the visitor gets back and which selection, view and focus they recover. Call out any different behaviour on a phone or with reduced motion.

Set the [whole frame and motion score](../creative-direction.md#commit-to-the-whole-frame) before section layout. Use the [concept veto](../creative-direction.md#the-orchestrator-owns-the-final-cut) before building and the first-working-journey veto before scaling it out. Give the builder and reviewers the same acceptance criteria. If a later correction changes the plan, update the affected step and its check. A plan can live in the conversation or handoff. Show it and wait before editing when the user asks for plan first.

Check both composition and action. If the first frame is a standard headline and CTA column beside an illustration or generic preview panel, rebuild the frame around the chosen game relationship. An interactive feature behind that layout cannot substitute for a game-led opening. Name what a visitor would lose if the interaction were replaced by section links. If a focus effect and a jump down the page let them make the same decisions and learn the same things, take the strongest verb in the brief and design the opening around it. Ordinary routes and fragments can carry a real selection or open its result.

## Let the start screen do useful work

Build one named item through to its working result and return before extending the layout. Give it a recognisable action on a visibly shaped button or link. At the first complete usable journey, give an independent [design critic](../../agents/game-design-critic.md) the brief, task, acceptance criteria and route before sharing the rationale. Send its recorded failures and the editable files to [Unslop](../../agents/unslop.md). Correct or remove the weakest element, then replay before extending the build. Review again when the destination or a shared control changes.

Keep early rendering cheap. A still scene and native controls can prove how a choice opens real content while the final artwork is in progress. If the plan calls for 3D or idle motion, keep that requirement and let the scene load behind a usable first frame. When no suitable model exists, or a scene needs physics or a performance budget, follow the [model and scene workflow](model.md). The fallback carries the same item, action, result and return. Keep forms, reading and navigation direct wherever they already serve the visitor.

## Deliver the working site

Use the project’s stack, content and existing routes. In an empty project with no requested stack, a standalone HTML file with local styles and script can be enough. Use original or supplied artwork. Where content is genuinely missing, make sample material easy to replace and identify it in the handoff. A booking or purchase confirmation requires a real service result.

Give a mouse and a keyboard the same preview. Let a phone visitor reach the destination with a tap. Keep each hit area still when its face animates. Back after browsing should restore the choice. A shared link opens the destination immediately and preserves browser history back to the referring page. Include a visible route to the entrance. Reduced motion keeps the same content and actions available. Use the [verification workflow](verify.md) where browser tools are available.

Where a visitor deliberately marks a detail, keep it independent of ordinary session progress. Save a passage at 2:12, listen on to 3:04, then open its shared address in the same browser. It should land at 2:12 even though Resume belongs at 3:04. For a large scene, [the city-streaming study](../research/streaming-a-city.md) shows how to prioritise that destination while keeping the rest of the space usable.

[Verify the visitor journey](verify.md#verify-the-visitor-journey) against the recorded acceptance criteria before handing over a game-led page. Repair a missing or mismatched consequence and replay it. Apply the final-cut vetoes. Report the path, the game moment that shaped it, the observed brand outcome and any open checks. Keep evidence, intake questions and critique in the conversation, outside the visitor-facing interface.

## JavaScript and TypeScript

Read the feature before choosing a file extension. Trace one record from its export or loader, through the view, to the callback that opens or saves it. Check the nearest package scripts, neighbouring source files and applicable `tsconfig` or `jsconfig`. In a mixed workspace, use the conventions of the package and feature being changed. An explicit language request applies to the requested work.

For JavaScript, match the host’s module format, JSX conventions and any JSDoc types. For TypeScript, use `.tsx` for JSX and `.ts` for ordinary modules. Reuse the app’s exported props, record and callback types. For example, if `onPick` accepts a show ID, pass the record’s actual ID and let the existing handler open the show. Handle a missing route record through the app’s existing empty or error state. Keep its compiler settings and run the package’s type check as well as its build when those are separate. [React with TypeScript](https://react.dev/learn/typescript) · [Type checking JavaScript](https://www.typescriptlang.org/docs/handbook/intro-to-js-ts.html)

In a plain JavaScript or TypeScript site, mount the interaction through the current DOM entry point. In chat, supply the requested source language and explain how to run it. For TypeScript, include the compile or dev command that makes the source usable in a browser. For a fresh React brief with no language preference or project evidence, JSX is a suitable default.

## Build it in React

In an existing app, follow a link from the current navigation to the page the user wants to change. Find the component that renders it, where its data comes from and how the app styles it. Build the playable scene there in the project's JSX or TSX. Reuse its layout, providers, links, data loading and actions. For a component-only request, keep its props, callbacks and place in the page. In a new React project, use the requested toolchain or a minimal React setup that runs and builds the scene.

Suppose the app already opens a gig at `/shows/:slug`. Let the contact sheet read those same show records. Hover or keyboard focus can bring a print forward. Activating its link opens the existing show and leaves browsing history intact. Drive the opened show from the routed slug so a refresh or shared link opens the right one. Restore focus to its print when the visitor returns to the wall. A project without a router can keep its existing navigation convention.

Keep transient gestures such as zoom and drag in the interactive component. Attach an imperative canvas to a ref and clean up any listeners or animation frames the scene starts when it unmounts. In a server-rendered app, render the same initial scene on server and client. With Next.js App Router, keep data loading in its existing layer and put the interactive controls behind the nearest suitable client boundary. [React effects](https://react.dev/reference/react/useEffect) · [Next.js server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components)

Run the app’s own production build and relevant checks. Give Unslop the served route and the control to try. On a hoverable chooser, park the pointer over one item, open another by keyboard and use browser Back. Its print, focus and preview should agree even if React remounts the chooser under the pointer. Refresh the detail URL and make the trip again on a phone. In a chat without file access, return complete labelled component and style files plus the import and usage for the route. If the project layout is unknown, state the mounting assumption so the owner can use the result.
