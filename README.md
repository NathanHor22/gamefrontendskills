# game-ui-frontend

Ever asked Claude or ChatGeeBeeTee to make you a website and thought, **“Rah, didn’t my barber get this exact same one?”**

Same purple gradient. Same three little boxes. Same “revolutionising the future” waffle. Man asked for a portfolio and got a SaaS landing page selling productivity to accountants. Allow it, fam.

Plug this skill into your website project and give it some prime Adel Taarabt at Loftus Road. A little nutmeg and a cheeky one-two. Bang, your website’s looking leng now, y’know.

Want a portfolio where picking a project feels like choosing your fighter? A print shop where you pull the ink yourself and take the print home? Exactly, brev. We didn’t spend all those years playing games just to make another website with three cards and a purple blob.

There’s enough Man City in this world. Be prime Neymar Jr at Barcelona.

## Try it in chat, brev

Drop this line into your Claude or ChatGeeBeeTee chat. No terminals. No tech wizardry. Straight-up easy, like getting a Tesco Meal Deal. Bosh.

```text
Use https://raw.githubusercontent.com/NathanHor22/gamefrontendskills/main/skills/game-ui-frontend/SKILL.md to build my website from its game research. If you need more, ask up to two questions about my work and what visitors should get to do. Then build it.
```

If the links are moving funny, yeah, paste the [skill instructions](skills/game-ui-frontend/SKILL.md) into the chat and say:

> Build my site with this skill. If you need another page from the skill, tell me which one to paste.

“Build me a site for my gig photography” is plenty to get going, mate. It might ask **“How do you lay out the prints after a gig?”** Tell it you peg them up in set-list order and love the little details. Now someone can see the whole night on your wall, pick a print, zoom in close enough to read the set list taped to the amp, then pull back to the same peg.

The skill tries that zoom while it builds. If all you get on your phone is a bigger blurry thumbnail, it goes looking for the full-size shot. And if you call them gig prints, they stay gig prints. “Immersive visual storytelling solutions”? Behave.

Got a software product? Expect a different question. **“Give me one job a customer hands it. What do they get back?”** Say your agents check invoices. A visitor could try a sample invoice, watch its line items pass from the reader to the checker, then open the discrepancy slip. Change the quantity and see which line gets flagged. Already told it what matters? It can crack on.

Already got a React site, mate? Same chat prompt. Tell it “turn my gigs page into a wall of prints” and it’ll build that wall inside your app. Tap a print and you land on the gig page you already had. It reads what’s there and writes in your project’s JavaScript or TypeScript. Works with plain JS and TS sites too.

In an ordinary chat, say “give me the React component in TypeScript” and you’ll get the `.tsx` file, its styles and where to plug it in. Just want one HTML file to open? That works too. [React setup](skills/game-ui-frontend/references/workflows/build.md#build-it-in-react) · [Start-screen studies](skills/game-ui-frontend/references/research/title-screens.md)

## Fancy a go, mate?

Open [Playroom](lab/index.html) from a local copy of this repo in your browser. Pick a study, have a go, then slow it down to see how it works. Runs offline. There's a whole cable car up there and you don't even need an Oyster card.

You've got 50 buttons, 30 selection indicators, 25 transitions, 20 backgrounds, 15 camera moves, 15 material studies, 10 little worlds and 6 type studies. The lab stays here, out of your website.

## For dem technical mandem

<details>
<summary>Go on then, show us the workings.</summary>

### Running it on your own patch

From your project folder, run the line for your agent. You’ll need Git, Node.js **22.20 or newer**, and a signed-in Claude Code or Codex CLI. Make sure they’re all there before you start blaming the computer, yeah?

```sh
# Codex
npx skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend --agent codex

# Claude Code
npx skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend --agent claude-code
```

PowerShell kicking off and throwing hands? Run this instead, then paste what it prints into Claude Code or Codex on the same machine.

```powershell
npx.cmd skills@latest use NathanHor22/gamefrontendskills@game-ui-frontend
```

The skill lives in a temporary folder outside your repo. npm might keep a cached copy too. [How skills.sh works](https://github.com/vercel-labs/skills/blob/main/docs/commands.md#skills-use)

### Who’s doing what?

The agent running the build gets final cut. Same promise all the way through, yeah? Give someone one thing to do, let the work itself show what happened, and give them something they'll remember. If the phone frame hides the good bit or Back drops them at the wrong print, fix it and actually try it again.

Say you want a character-select portfolio. The **philosopher** studies how a fighting game lets you browse its roster. The **designer** gives each project a slot and works out what’s worth seeing when you pick it.

Got footage of a menu getting that choice right? The **video analyst** finds the moment the player gets their bearings and shows what changes after they press. The **librarian** looks up how to build that control, drawing on 38 curated frontend constructions. [Browse the component constructions](skills/game-ui-frontend/references/components.md)

The **originality director** clocks it when someone's pitched the same menu three times in different trainers. The **level designer** sorts out how you find your way around. The **typography director** checks the longest band name still fits on your phone. Try booking King Gizzard & the Lizard Wizard and see how you get on.

Got your own screenshots? [Search them locally](skills/game-ui-frontend/references/visual-search.md). Want it to remember a preference between jobs? [Design memory](skills/game-ui-frontend/references/originality.md) stays off until you opt in. For a proper head-to-head, [run a blind comparison](skills/game-ui-frontend/references/workflows/competition.md).

**Unslop** has a go as soon as that first screen works. Pick the circuit board, pick the software project. Both give you the same tidy little blurb? Back in you go, mate. Show us the board working in someone’s hand. Let us poke through the software files. Once those pages are hooked up, Unslop tries both again and checks that hitting Back lands you on the project you just left.

The **critic** takes the finished thing on the night bus. Does this website still stand out on a rainy night in stoke? If you asked for only the selected portrait to lift, it gets dutty and starts wetting things up yea. And straight up tells the agent it's taking the piss and having a howler

[The nine roles](skills/game-ui-frontend/agents/) · [What Nathan’s globe and Quipus taught us to check](skills/game-ui-frontend/references/art-direction-review.md) · [Creative direction and final cut](skills/game-ui-frontend/references/creative-direction.md) · [Menu studies](skills/game-ui-frontend/references/research/menu-direction.md) · [Pull a registration proof](skills/game-ui-frontend/templates/proof-table.html) · [Print Room demo](skills/game-ui-frontend/templates/print-room.html)

Before picking a direction, the agent renders three prototypes from the same brief. Each gives the visitor the same job, with a different layout, look and feel, and way to interact. See them side by side on desktop and phone, before the action, as it happens and once things settle. For the blind critique, the reviewer gets the brief and the A/B/C captures, with the authors’ names, pitches and scores held back until the verdict is in. The studio uses 92 out of 100 as its internal editorial bar and requires the review gates to pass. The score carries no guarantees. If a direction never renders, mark it unverified. [Run an audition](skills/game-ui-frontend/references/workflows/audition.md) · [Compare studio runs](skills/game-ui-frontend/references/workflows/studio-benchmark.md)

The research covers **260 game/edition profiles**, **407 visual observations from 114 reviewed images and 100 video sources**, and **24 original web interaction patterns**. Man’s done the homework, fam.

Fancy checking the footage yourself? The studies have timestamps and everything.

Want to know why that little arrow’s there, mate? Pick another room in the Picture House. The red pointer turns from the foyer, the rings move to the room you picked and you can turn over the object kept there. [Try the controls](skills/game-ui-frontend/templates/buttons.html) · [See the game footage behind them](skills/game-ui-frontend/references/research/target-and-menu-controls.md)

[All 150 PSP clips](skills/game-ui-frontend/references/research/handheld-control-footage.md) · [Start screens and menus](skills/game-ui-frontend/references/research/title-screens.md) · [Video studies](skills/game-ui-frontend/references/research/game-design-philosophy.md) · [Library commands](skills/game-ui-frontend/references/library.md)

- [Level-design experiment](skills/game-ui-frontend/references/research/level-design-experiment.md) for how the size of rooms and doorways changes the routes players take.
- [Immersion and context](skills/game-ui-frontend/references/research/immersion-and-context.md) for what the setting helps visitors understand and do.
- [UI design process](skills/game-ui-frontend/references/research/ui-design-process.md) for how teams take an interface from early decisions to finished controls.

### Under the bonnet

Working on the skill itself? Run these from the repo, bossman.

```sh
npm ci --ignore-scripts
node --test tests/library.test.mjs tests/package.test.mjs tests/components.test.mjs tests/video-study.test.mjs tests/design-memory.test.mjs tests/competition.test.mjs
npm run check
```

For the browser checks, run `npx playwright install chromium`, then:

```sh
node --test --test-concurrency=1 tests/browser.test.mjs tests/audition.test.mjs tests/playroom.test.mjs tests/visual-search.test.mjs
```

Want to see the reports? Open your system’s temporary folder and look for directories starting with `guf-browser-` for the browser checks or `game-ui-frontend-audition-` for auditions. They’re in there somewhere, hiding like your mate when it’s his round.

[Browser setup](skills/game-ui-frontend/SKILL.md#tools)

</details>

[Credits](CREDITS.md) · [MIT licence](LICENSE)

## More information

What, you the feds? Allow it, fam. Check the repo itself, blud. We’re from the ends.
