# How constrained games fit within their hardware budgets

The original PlayStation and the *GTA III*-era games looked complete on very little hardware. Every asset had a memory cost, a loading cost and a drawing cost, and the teams designed around all three. A browser scene runs under similar constraints: download size, GPU memory, draw calls and the main thread. This study records what the sources document and what each technique becomes on a website. The [model and scene workflow](../workflows/model.md) turns it into build steps.

Each page below was opened with Playwright on 26 November 2026, and its visible text was captured and read in full. The script ran each URL through the skill's source-policy check first. Claims marked **observed** come from those pages. The **Web translation** paragraphs are original proposals, not claims about the games. For how *GTA III* streams its city, the [city-streaming study](streaming-a-city.md) is the main reference. This page adds the data formats and runtime rules behind it.

## PlayStation: designing for missing hardware

**Observed.** The console's GPU stores only colour and knows nothing about depth. psx-spx says it "supports only X,Y coordinates, and it's totally unaware of Z coordinates". Games therefore sorted polygons into a depth ordering table in main RAM and sent that list to the GPU. Texture coordinates are interpolated linearly in screen space with no perspective correction, so large textured polygons warp. The documented workaround is to subdivide only the polygons that cover a large area of the screen, measured after projection. Dithered textures such as sand, water and grass, and untextured polygons, need no subdivision. Rectangles ("sprites") draw much faster than polygons but cannot rotate or scale. [psx-spx GPU reference](https://psx-spx.consoledev.net/graphicsprocessingunitgpu/)

**Observed.** The machine has 2 MiB of main RAM and 1 MiB of VRAM. The developer divides that VRAM, a 1024 × 512 area of 16-bit pixels, between framebuffers, palettes (CLUTs) and textures. Textures can be 4-bit or 8-bit palette indices, or direct colour. The geometry coprocessor (GTE) works in fixed point and provides perspective, normal-clipping (back-face) and depth-averaging commands, each with a published cycle cost. [PlayStation technical specifications](https://en.wikipedia.org/wiki/PlayStation_technical_specifications) · [psx-spx GTE reference](https://psx-spx.consoledev.net/geometrytransformationenginegte/)

**Observed: *DOOM*'s PlayStation port.** Fabien Sanglard's analysis documents how the port fit:
- **Per-level packing.** With a CD seek time near 300 ms, the port stores every asset a level needs in five per-level files. The first map loads about 914 KiB instead of the 4 MiB archive. After the 428 KiB executable, the runtime had roughly 1 MiB of DRAM free.
- **Cuts at the design level.** Designer Harry Teasley confirmed the Arch-vile was cut because it cost as much memory as two or three other monsters. Several maps lost monster types for the same reason.
- **Same-size textures.** Walls and floors share one size, which keeps VRAM allocation simple and prevents fragmentation. Sprites come in varied sizes, fragment VRAM and can trigger a "Texture Cache Overflow".
- **Precomputed effects.** The damage flash uses precomputed palettes. The title fire is a 32-texel texture drawn 64 pixels wide with nearest sampling.
- **Strips against warping.** To avoid affine warping on large walls, John Carmack's team drew walls and floors as one-pixel-wide strips, as the PC renderer did.

[The Polygons of DOOM: PSX](https://fabiensanglard.net/doom_psx/)

**Web translation.**
- **A memory ceiling.** Give the scene a budget the way the port budgeted DRAM. Decide which objects belong in the visitor's current room and leave the rest unloaded. If a showcase only fits by dropping a model, drop it, and let the design make up for its absence, as the map designers did.
- **Shared texture sizes.** Use one or two texture sizes per scene and pack small images into an atlas. This keeps allocation predictable and lets objects share a material and a draw call.
- **Distortion only where it shows.** Subdivide or add detail only where the screen shows distortion. A large flat floor seen at a steep angle needs it. A small, distant or noisy surface doesn't.
- **Precomputed states.** A damage flash, a night palette or a selected glow can be a lookup or a second texture. It doesn't have to be a lighting calculation every frame.
- **The look as a style.** A deliberately low-resolution, nearest-filtered, dithered look is a valid style. It suits a retro project. It is not the optimisation itself.

## *GTA III*-era map data: describe the world as placements

**Observed.** RenderWare-era *GTA* games separate **what an object is** from **where it goes**:
- **Item definitions.** IDE files define each model once: its texture dictionary, draw distances and render flags. One flag keeps an object from fading, one draws it last, one uses additive blending (night windows), one ignores lighting, one disables depth writes and one marks roads for wet reflections. A time-object section adds the in-game hours when an object may be drawn.
- **Placements.** Item placement (IPL) files place instances by position, rotation quaternion, model ID, interior and **LOD index**, which links a detailed building to its low-detail stand-in. They also declare culling and occlusion zones. San Andreas adds a binary placement format stored as streaming files.
- **Streaming distance.** The renderer decides whether a model should stream from its largest LOD distance plus a margin, which is 30 units for non-fading models and 50 for others.

[Item definition](https://gtamods.com/wiki/Item_Definition) · [Item placement](https://gtamods.com/wiki/Item_Placement)

**Observed.** Assets live in `.img` archives aligned to 2048-byte CD sectors, so even a 123-byte file occupies 2 KiB. Collision uses a separate, simpler model with the same name as the visual model. It is built from spheres, boxes, lines and a reduced mesh, with face groups to speed up tests on large models. Later versions give each collision face a light value, so characters darken in shade without real-time shadows, and add a dedicated shadow mesh. [IMG archive](https://gtamods.com/wiki/IMG_archive) · [Collision file](https://gtamods.com/wiki/Collision_File)

**Observed.** `timecyc.dat` stores the environment as a table keyed by hour and weather. It covers ambient and direct light, sky top and bottom colours (sky bottom also sets the fog colour), sun sprite sizes, shadow intensity, the far clipping plane and the fog start. The game interpolates between rows. [Time cycle](https://gtamods.com/wiki/Timecyc.dat)

**Web translation.**
- **Definitions and placements.** Describe a scene as a few model definitions plus a placement list. Fifty identical lamps become one geometry, one material and fifty transforms in an instanced mesh. Each definition records its draw distance and LOD.
- **Collision on its own.** Keep collision separate from the mesh people see. A product on a plinth collides as a box. A street collides as a few boxes and a ground plane. Never run physics against the decorated visual mesh.
- **A lighting table.** Put lighting, sky and fog in a small table keyed by state, such as morning, evening or a selected chapter. Interpolate between rows when the state changes. Fog doubles as a far-distance limit: if objects beyond the fog never draw, the camera's far plane can sit at the fog distance.
- **Load-boundary flags.** Flag objects the way the IDE does. A logo plate ignores lighting. A glass case draws last. A neon sign adds light. This keeps special cases out of per-frame code.

## Browser runtime: the same costs, different hardware

**Observed.** MDN's WebGL guidance sets out the browser's costs:
- **Budget GPU memory conservatively.** The browser cannot report the device's capacity.
- **Free resources eagerly.** Delete objects and lose contexts as soon as they're finished with.
- **Compress textures.** Use GPU-compressed formats, which Basis Universal makes portable.
- **Batch draw calls.** Use texture atlases so batches don't break on texture changes.
- **Move work to the vertex shader**, including some lighting where the result is acceptable.
- **Render to a smaller buffer.** Draw at a lower resolution and scale the result up.
- **Assume low limits.** Effectively all systems support 4096-pixel textures and 8 texture units, and some offer no more.

[WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)

**Observed: three.js.**
- **`LOD`** switches child objects by camera distance. Its `hysteresis` setting prevents flicker at a boundary.
- **`InstancedMesh`** draws many copies of one geometry and material in one call.
- **`BatchedMesh`** draws different geometries that share a material in one multi-draw call.
- **Merging geometry.** The manual's globe example drew about 19,000 boxes at under 20 fps on the author's machine. Merged into one geometry with vertex colours, it ran at 60 fps.
- **Disposal and on-demand rendering.** three.js cannot free GPU resources automatically; the app calls `dispose()`. The manual estimates 4 to 6 MB for a single texture. A scene that only changes on input can render only when something changes.

[LOD](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/objects/LOD.js) · [InstancedMesh](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/objects/InstancedMesh.js) · [BatchedMesh](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/objects/BatchedMesh.js) · [Optimizing lots of objects](https://raw.githubusercontent.com/mrdoob/three.js/dev/manual/pages/optimize-lots-of-objects.html) · [Cleanup](https://raw.githubusercontent.com/mrdoob/three.js/dev/manual/pages/cleanup.html) · [Rendering on demand](https://raw.githubusercontent.com/mrdoob/three.js/dev/manual/pages/rendering-on-demand.html)

**Observed: the asset toolchain.**
- **glTF Transform** inspects a model for geometry, texture and draw-call problems. It welds, deduplicates, prunes, joins, instances, quantises, simplifies, generates tangents and UVs, and compresses with Draco, Meshopt, KTX2/Basis, WebP or AVIF.
- **meshoptimizer** documents a pipeline of indexing, vertex-cache, overdraw and vertex-fetch optimisation, then quantisation and simplification. It warns that overdraw ordering gives no benefit on tile-based mobile GPUs.
- **KTX 2.0 and Basis Universal** produce one compact texture file that transcodes to each GPU's native compressed format.

[glTF Transform CLI](https://gltf-transform.dev/cli) · [meshoptimizer](https://github.com/zeux/meshoptimizer) · [KTX-Software](https://github.com/KhronosGroup/KTX-Software)

## Art pipeline: the model people see

**Observed.**
- **LOD numbering.** In Polycount's convention, LOD0 is the original model and each higher number is simpler. Swaps are usually triggered by distance, though speed and performance pressure also work.
- **UV-led LODs.** A contributor who supervised thousands of AAA assets advises building and unwrapping the low LOD first, then following its layout for the high one. LOD quality "is determined almost entirely by the UV layout".
- **Normal maps.** They bake detail from a high-poly model onto a low-poly one. Tangent-space normal maps need a UV split at every hard edge.
- **PBR.** Physically based materials rest on a microfacet model, energy conservation and a physically based BRDF. Real-time engines use the metallic workflow.
- **Mipmaps.** Each successive texture level is half the size of the previous one, so distant surfaces sample a small level instead of shimmering. Nearest filtering gives the blocky look and linear filtering the smooth one.

[Polycount: LOD](http://wiki.polycount.com/wiki/LOD) · [Polycount: Normal map](http://wiki.polycount.com/wiki/Normal_map) · [LearnOpenGL: PBR theory](https://learnopengl.com/PBR/Theory) · [LearnOpenGL: Textures](https://learnopengl.com/Getting-started/Textures)

## Simulation: physics that behaves the same on every screen

**Observed.**
- **The loop.** Game Programming Patterns describes a game loop that processes input without blocking, updates state and renders. In a browser the event loop runs the show, through `requestAnimationFrame`.
- **Fixed timestep.** Glenn Fiedler's *Fix Your Timestep!* explains why physics should advance in fixed steps. The renderer produces elapsed time and the simulation consumes it in fixed increments, carrying the remainder in an accumulator. Rendering interpolates between the previous and current states by `alpha = accumulator / dt`. Clamping a long frame (his example uses 0.25 s) prevents the "spiral of death", where the simulation falls further behind each frame.
- **Rapier.** The library runs physics in WebAssembly with primitive colliders (ball, cuboid, capsule), triangle meshes and heightfields. Each has density, friction and restitution. A **sensor** collider generates no contact forces, only enter and exit events.
- **Supporting patterns.** Object pools reuse objects that are created and destroyed often. Spatial partitions turn "what is near this?" from a scan of every object into a lookup. Dirty flags defer expensive derived work until it is needed.

[Game loop](https://gameprogrammingpatterns.com/game-loop.html) · [Fix Your Timestep!](https://gafferongames.com/post/fix_your_timestep/) · [Rapier JS](https://rapier.rs/docs/user_guides/javascript/getting_started_js) · [Rapier colliders](https://rapier.rs/docs/user_guides/javascript/colliders) · [Object pool](https://gameprogrammingpatterns.com/object-pool.html) · [Spatial partition](https://gameprogrammingpatterns.com/spatial-partition.html) · [Dirty flag](https://gameprogrammingpatterns.com/dirty-flag.html)

**Web translation.**
- **Triggers.** A sensor is the browser's trip-wire, like *DOOM*'s line triggers or a *GTA* zone. A dropped kit item entering the box's sensor ticks the checklist. Walking up to a plinth opens its brief.
- **Shared steps.** Physics stepped at a fixed rate gives the same result on a 60 Hz phone and a 144 Hz monitor, so a toss or a stack plays the same for every visitor.
- **Sleep.** Pause the step whenever nothing is awake, as on-demand rendering does.

## What not to borrow

- **Hardware workarounds with no browser equivalent.** Affine warping, ordering tables and sector alignment fixed hardware limits that WebGL doesn't have. Borrow the decision behind them: measure, budget, precompute, share. Reproduce the visual artefact only as a deliberate style.
- **Copied data or assets.** Never ship a game's models, textures or map data. Every number here describes how a format works, not content to reuse.
- **Wiki figures beyond their scope.** Community wiki values (gtamods, Polycount) are reverse-engineered or practitioner knowledge. Cite them as such and don't present them as publisher specifications.
