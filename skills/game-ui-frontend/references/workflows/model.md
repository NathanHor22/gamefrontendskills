# Build 3D models and scenes like a game team

Use this workflow when a planned journey needs a 3D object or space and no suitable model exists, or when an existing scene is too heavy. It follows a game production pipeline: blockout, mesh, UVs, textures, materials, LODs, collision, export, then a runtime budget. The [production study](../research/game-production-pipeline.md) holds the sources and the reasoning behind each step. Design the journey first ([build.md](build.md#specify-the-visitor-journey)). A model serves a choice the visitor makes.

## 0. Decide whether the scene needs a model

| Situation | Route |
| --- | --- |
| The owner supplies a model or CAD file | Clean and optimise it (steps 6–8). Keep their proportions |
| No model, simple manufactured form (device, box, plinth, kit) | Build it in code with three.js geometry. Needs nothing beyond Node |
| No model, organic or detailed form, and Blender is installed | Script it in Blender (`blender -b -P build.py`) to model, unwrap, bake and export a GLB |
| 3D would not help the visitor compare, inspect or operate anything | Use layered 2.5D images or a photo. Don't build a model |

Only build the owner's own subject: their product, place, kit or object, from their photos, specs or measurements. Game footage can teach silhouette, material and lighting decisions. Never rebuild a game's models, textures or levels.

## 1. Blockout: proportions before detail

Measure from the reference. Fix scale with one known dimension: use the measured width of the actual port, or a measured reference in the same plane. Build the shape from primitives and place a camera at each photo's angle. Compare silhouettes side by side before adding any detail. A blockout with the wrong proportions only gets more convincingly wrong as detail is added.

## 2. Mesh: detail where the light and the visitor land

- Keep the mesh low-poly. Bevel the edges a visitor sees up close, because a bevel catches a highlight and reads as a manufactured edge. Shape those edges with chamfers, not subdivisions.
- **Name every part the journey refers to** (`port_usbc`, `slot_microsd`, `lid`, `spine`). Callouts, hit targets, camera framings and physics bodies attach to these names. A label positioned at fixed pixels will drift as the scene recomposes.
- Put the pivot where the part moves: the hinge for a lid, the spine for a book cover. Record each part's anchor, axis and range of motion for the transition plan.
- Remove faces nobody can see, such as the bottom of an object resting on a plinth or the inside of a closed case.

## 3. UVs: layout decides quality and LOD reuse

Unwrap the lowest LOD first and lay the detailed model out on the same scheme, so simpler versions can drop geometry without breaking the texture. Keep texel density even, so a sharp face never sits beside a blurry one. Split UVs along hard edges when using a normal map. Mirror or overlap symmetrical parts if the texture can be identical on both. In three.js code, generate UVs as part of the geometry. For a GLB with missing UVs, unwrap the source mesh in your modeling tool and re-export it.

## 4. Textures: author once, share widely

- **Choose the maps.** Use base colour, plus normal, roughness/metal and ambient occlusion where they show. Drop a map that makes no visible difference at the scene's closest framing.
- **Bake detail into textures.** Turn fine shapes such as vents, screws and stitching from geometry into a normal map, and bake soft contact shadows into ambient occlusion.
- **Choose a few sizes.** Pick one or two texture sizes per scene, such as 1024 and 512, and pack small parts into an atlas. Shared sizes and atlases keep materials and draw calls together, as the *DOOM* port's uniform wall textures did.
- **Draw in code where it works.** Canvas-drawn textures cover simple surfaces: brushed metal, printed labels from the owner's own copy, dithered grain. Any logos or labels must come from the owner's artwork.
- **Enable mipmaps** for anything seen at a distance. Use nearest filtering only as a deliberate low-resolution style.

## 5. Materials and lighting together

- **Choose a material family.** Use `MeshStandardMaterial` or `MeshPhysicalMaterial` with metallic/roughness values for real products. Use a stylised material (toon, matcap, unlit with baked lighting) when the art direction calls for it. Make one material per surface type and reuse it.
- **Choose lighting with the materials.** Decide the environment map, key light and exposure at the same time as the materials, and check them together. A metal that reads under a studio map can go flat under a sky.
- **Keep lighting in a table.** When the journey has states such as chapters, time of day or a selected product, put sky, fog, light colour and intensity in a small table keyed by state. Interpolate between rows on change, as *GTA*'s time cycle does. Flag special cases on the definition: ignore lighting, draw last, additive glow.
- **Skip dynamic shadows where possible.** Use a baked contact shadow or a blob under the object. Dynamic shadows are rarely worth their cost in a website scene.

## 6. LODs and stand-ins

Start with LOD0 at the detail needed for inspection. Add a cheaper level if the reachable views and device measurements justify a switch. Try around 50% of the triangles as an initial candidate and add another level or a stand-in only when it earns its residency and transition cost. Use `gltf-transform simplify` or meshoptimizer, then check the silhouette by eye. Switch with three.js `LOD` and a small `hysteresis` so models don't flicker at a boundary. For a far view, a stand-in can be a flat card or a box with a baked texture. A distant landmark only needs to work from the angles the camera can actually reach. Keep LOD0 for close-ups and for the object being inspected.

## 7. Collision: a separate, simpler body

Never collide against the mesh people see. Describe each object with primitives (box, sphere, capsule) or a convex hull, under the same part names as the mesh. Use a **sensor** for triggers: a drop zone, a plinth's approach area, a page-turn region. Sensors report enter and exit without pushing anything. Rapier (`@dimforge/rapier3d`, WebAssembly) covers rigid bodies and sensors. A scene with only a few collisions can test boxes against each other directly and skip the library.

## 8. Export and compress

```
gltf-transform inspect model.glb                     # triangles, textures, draw calls per mesh
gltf-transform optimize model.glb out.glb --compress meshopt --texture-compress ktx2
gltf-transform validate out.glb
```

Run `inspect` before and after optimising and keep both reports for the handoff. Meshopt or Draco compresses geometry, and KTX2/Basis compresses textures, cutting download size and GPU memory. Use `instance` and `join` when one model repeats or many meshes share a material. Load the decoders the chosen compression needs (`MeshoptDecoder`, `KTX2Loader`).

## 9. Runtime budget

The numbers below are starting defaults for a hero scene on a mid-range phone. They are not measured limits. Measure on the target device and adjust.

| Budget | Starting default | How to stay inside it |
| --- | --- | --- |
| Draw calls per frame | under 100 | `InstancedMesh` for repeats, `BatchedMesh` for different geometries on one material, merged static geometry, atlases |
| Triangles in view | about 100k on a phone | LODs, culling hidden parts, stand-ins at distance |
| Texture memory | under about 64 MB | KTX2; roughly width × height × 4 bytes × 1.33 with mipmaps when uncompressed |
| Download before the first usable frame | the HTML controls, not the model | Render the usable fallback first and stream the GLB behind it |
| Frame time | 16.7 ms at 60 Hz with headroom | Cap the pixel ratio (`renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`), render on demand, shorten the far plane to the fog |

- **Render on demand.** If nothing moves, don't render. Request a frame on input, while a transition is running, or while physics bodies are awake.
- **Free what you leave.** Call `dispose()` on geometries, materials, textures and render targets when a room or route unmounts, including in React effect cleanups.
- **Load by room.** Load what the current room or chapter needs, as the *DOOM* port packed each level. Preload only the next likely destination.
- **Avoid per-frame allocation.** Pool short-lived objects such as particles, decals and temporary vectors. Recompute derived data (bounding boxes, layout, callout positions) only when a dirty flag says it changed.

## 10. Physics and the frame loop

Step simulation at a fixed rate, independent of the display, and interpolate when drawing:

```js
const dt = 1 / 60;
let acc = 0, last = performance.now();
function frame(now) {
  acc += Math.min((now - last) / 1000, 0.25); // clamp long frames: no spiral of death
  last = now;
  while (acc >= dt) { savePrevious(); world.step(); acc -= dt; }
  drawInterpolated(acc / dt);                    // blend previous → current state
  if (anyAwake() || transitionRunning()) requestAnimationFrame(frame);
}
```

A fixed step decouples the simulation from display refresh. Compare outcomes using the same initial state and inputs applied on the same simulation ticks. Stop the loop when every body is asleep and restart it on input. Keep the result of any physics interaction in ordinary state. A packed checklist, a chosen part or an opened page must also be reachable without the simulation, by keyboard and with reduced motion.

## 11. Keep the page usable

- **Text and controls stay in HTML.** The canvas is the scene. Labels, briefs, prices and buttons are DOM elements positioned from the named parts' projected positions. They stay readable, selectable and translatable, and pass the [verification checks](verify.md).
- **A fallback in place.** If WebGL is unavailable or the model fails to load, show a still render or photograph in the same place, with the same controls and results.
- **Reduced motion.** Jump the camera straight to its end framing and skip any simulation that's only decoration.

## 12. Verify the model and the scene

Add these to the [journey verification](verify.md#verify-the-visitor-journey):

1. **Silhouette.** Screenshot the scene from each reference photo's angle and place it beside the photo. Proportions and the major shapes should match.
2. **Anchors.** Select each named part at 1440 and 390 px. Check that its callout or ring lands on that part and follows it as the camera moves.
3. **Budget.** In development, expose `renderer.info` and read `render.calls`, `render.triangles`, `memory.geometries` and `memory.textures` with Playwright at rest and during the busiest moment. Record the numbers against the table above.
4. **LOD.** Move the camera through the switch distances and look for popping or flicker. Confirm the close-up uses LOD0.
5. **Frame time.** Run the busiest interaction with CPU throttling (`Emulation.setCPUThrottlingRate` over CDP) and sample `requestAnimationFrame` intervals. Report the median and worst frame.
6. **Physics.** Repeat the same interaction at two refresh rates or throttle levels and check that it ends in the same state. Check that the scene settles and stops rendering.
7. **Leaks.** Enter and leave a room or route several times. `memory.geometries` and `memory.textures` should return to their earlier values.
8. **Fallback.** Block the GLB request (`page.route`) and disable WebGL. The fallback carries the same item, action, result and return.

Say what you could not measure. Record the browser backend where available. Treat headless and CPU-throttled figures as relative comparisons and confirm performance on the target device.

## Project the asset before choosing an LOD

Use the drawing buffer height `H` in device pixels after the renderer’s pixel-ratio cap. For a perspective camera with effective vertical field of view `fovY`, calculate the focal length in pixels as `f = H / (2 * tan(fovY / 2))`, with the angle in radians. At positive camera-space depth `z`, a small camera-parallel span `s` projects to about `s * f / z` pixels. Substitute a world-space surface deviation `e` for `s` to estimate screen-space error. Use an absolute error in world units from a sampled comparison against LOD0 or a documented simplifier metric converted to world units. With nonuniform scaling, measure on transformed geometry. For a conservative early estimate use the near side of the object bounds for depth. For large, oblique or near-clipped objects, project representative corresponding points and compare rendered silhouettes from reachable views. With an orthographic camera, multiply the span or error by `H / visibleWorldHeight`.

For example, at 900 drawing-buffer pixels and 45 degrees vertical FOV, `f ≈ 1086 px`. A 0.30 m camera-parallel enclosure at 2 m depth spans about 163 px. LOD1 with 2 mm deviation gives about 1.09 px of error. LOD2 with 8 mm deviation gives about 4.35 px. At 6 m the same levels give about 0.36 px and 1.45 px respectively. Use a separate visual gate for important text, apertures, highlights and the silhouette. [PerspectiveCamera documentation](https://threejs.org/docs/pages/PerspectiveCamera.html)

Keep the current level inside a hysteresis band. For example, downgrade when the candidate’s error falls below 0.8 px and refine when the active level’s error exceeds 1.2 px. For LOD1 in the example, the two boundaries are about 2.72 m outbound and 1.81 m inbound at the stated projection. Recalculate after resizing, zoom or a pixel-ratio change. A custom screen-error selector can switch the render mesh while keeping part anchors and colliders on the parent. If the camera and viewport are fixed, calibrated distance thresholds with three.js `LOD` offer a simpler implementation. Pin the inspected item to its review level until inspection closes. [three.js LOD documentation](https://threejs.org/docs/pages/LOD.html)

Budget the busiest view with levels resident, including texture upload and any overlap during a transition. As an example allocation against the defaults above, reserve 30k visible triangles and 20 draw calls for the inspected object, 50k and 45 calls for the stage, and leave the rest for shadows, effects and view changes. Record submitted triangles and calls per rendered frame, including extra passes. Record transferred bytes and estimated GPU texture bytes independently. If the scene misses the budget, lower detail first on distant surfaces projected below their error limit, then compare atlas, shadow and pixel-ratio changes on the device. Record frame-time p50 and p95 over the same interaction and identify shader compilation or upload spikes separately from steady-state cost.

## Review texture, light and contact at the same framing

- Apply a UV checker and inspect the nearest, grazing and far views. For a 256 px-wide panel on screen, an island using a quarter of a 1024 px atlas gives 256 source texels across before foreshortening. Allocate space for the label and bevel first, pad and dilate islands for the smallest sampled mip, and inspect neighbouring islands for bleed after compression. Keep seams away from lettering and bake tangent-space normals against the final triangulation. Give asymmetric print and unique baked shadows their own UV space. Check every LOD for label swim or changed shading.
- Mark base colour and emissive textures as color data and sample normal, occlusion, roughness and metalness as linear data. For packed glTF material data, keep occlusion in red, roughness in green and metalness in blue when sharing an image. An uncompressed 1024² RGBA8 atlas with a full mip chain uses about 5.33 MiB, so three such textures cost about 16 MiB before environment maps and render targets. Check the actual device’s transcode format for compressed texture estimates. [glTF material specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials)
- At fixed exposure, render a neutral reference light and each scene lighting state. Check dark plastics for separable edges, metal for a readable reflection and print for legibility. Inspect contact shadows against the collider footprint and look for halos, crushed cavities and normal-map seams. Toggle expensive passes individually and retain the ones that materially improve the comparison. After optimization, re-import the GLB and check part names, pivots, animations, texture decoding and silhouette. Use explicit transforms if a bundled optimization pass merges or flattens needed nodes. [glTF Transform CLI](https://gltf-transform.dev/cli)

## Verify simulation and render scheduling

- Overlay colliders and named anchors on the render mesh. For a hinged cover, test its full range at slow and rapid inputs and verify the pivot, stops and clearance. For a draggable item, test the thinnest obstacle at the fastest allowed release and enable continuous collision detection for the relevant body if tunneling occurs. Confirm that a drop sensor registers once per accepted placement and clears correctly on removal, reset or route leave. [Rapier rigid bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies/)
- Set the physics engine timestep to the accumulator’s `dt`. On wake or visibility restore reset the wall clock and interpolation history. Cap catch-up work per frame, for example at four fixed steps, and discard excess whole steps while preserving the fractional remainder. Drive controls and physics from the same simulation state. Sample final poses within a stated tolerance and compare discrete outcomes such as accepted drop, rejected drop and settled. Exercise a long stalled frame and a hidden-tab resume.
- Capture matched rest, close-up, LOD-boundary and busiest-transition frames at each target viewport. Log effective drawing-buffer size and active LOD in each capture. Oscillate across one threshold without crossing the opposite threshold and verify there is no repeated switch. Repeat with both thresholds crossed and expect one switch each way. Check that an idle scene requests zero further frames, that one input restarts drawing, and that repeated entry and exit release scene-owned resources while shared assets stay usable.
