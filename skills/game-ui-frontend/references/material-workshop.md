# Material workshop

The workshop ships 20 animated Canvas 2D backgrounds and 15 interactive materials. Each specimen uses original procedural artwork and a library observation from [games.json](../data/games.json). The registration's `principle` separates the recorded observation from the treatment invented for the workshop. Use screenshots as evidence for visible composition and material relationships. Use recorded footage to support claims about motion.

## Integrate a specimen

Load `lab/surfaces.css` and the classic `lab/surfaces.js` script after defining `window.register`. Mount a registration into an empty, positioned stage with explicit dimensions and clipped overflow. Call the returned cleanup before replacing the stage or remounting with updated host settings.

- `motion` controls background animation and material transitions. The OS reduced-motion preference also freezes scene motion and removes specimen transitions. Frozen backgrounds render a composed frame, and material controls still apply their state immediately.
- `speed` controls the background clock and CSS transition duration. `intensity` adjusts motion amplitude or other effect strength where the specimen has a sensible intensity parameter.
- Every material has a native two-state button. Space, Enter and click activate the same handler. The selected state appears on the specimen, in the visible caption and in the immediate `report` message. Keep the focus outline and control footprint if transferring a material to a product.
- Canvas backgrounds observe stage size, cap device pixel ratio at 1.5, and cap the longest backing-store side at 1,000 pixels. Close the active animation frame and disconnect observers during teardown. The lens also releases its program, buffer and context. A library page can render static previews and mount only the specimen under inspection.

## Pick a background by composition

| Background | What changes | Low-cost treatment |
| --- | --- | --- |
| Basalt Eclipse | Grazing light moves along a fractured planetary rim | Flatten the planet and stars into one image and translate a small halo |
| Silver Estuary | Thin water lines stretch toward the viewer under the breakwater | Repeat three rows of wave bands in a short clipped strip |
| Ink Weather | Overlapping translucent washes drift at different speeds | Flatten the washes into two textures and move them with transforms |
| Copper Loom | Light moves through alternating raised threads | Tile one weave cell and move a single directional highlight |
| Kiln Updraft | Embers accelerate upward through the furnace glow | Use a baked floor glow and a dozen moving ember sprites |
| Orographic Atlas | A survey band crosses concentric contours | Rasterize the map and move a gradient overlay |
| Night Switchyard | Building signals and elongated reflections pulse in place | Bake the skyline and animate a few windows with opacity |
| Shadow Orrery | Bodies travel around an inclined family of rings | Draw the rings once and update two bodies |
| Screenprint Bloom | Ink dots grow and contract across a petal field | Swap two static screen passes or transform a single clipped bitmap |
| Tidal Ice Plates | Angular plates shift apart over deep water | Keep one background plate and move two foreground cutouts |
| Paper Canopy | Individually anchored leaves bend against a warm sky | Group the leaves into three silhouettes and pivot each group |
| Velodrome Traces | Timing packets circulate at different rates around a banked track | Draw the track once and translate a single timing marker |
| Porcelain Faults | Gold catches along irregular tile fractures | Bake the cracks and sweep one narrow highlight |
| Magnetic Filings | Short strokes reorient around a moving field | Store two field poses as textures and crossfade |
| Silt Dunes | Ridge shapes shift at separate depths | Translate three oversized ridge silhouettes |
| Deep Sonar | Fixed returns brighten in the wake of an acoustic sweep | Rotate a conic-gradient wedge over a static target field |
| Switchback Parallax | Tiled lanes advance into a bending low-poly pass | Keep the horizon static and loop a short strip of road tiles |
| Ribbon Aurora | Translucent curtains sway above a dark ridge | Transform two prerendered ribbons over a fixed sky |
| Pneumatic Score | Pressure pulses travel through right-angle conduits | Bake pipes and move a few pulse sprites along precomputed positions |
| Lunar Lithography | A moving exposure picks out engraved crater rims | Bake the engraved disc and slide a clipped light mask |

When placing text over a scene, reserve a stable patch or use an opaque text surface. Check the quietest and brightest frames. At portrait widths keep the focal object inside the crop and check where the foreground motion crosses the controls.

## Choose the cheapest material that preserves the signal

| Study | Engineering treatment | Mobile alternative |
| --- | --- | --- |
| Refractive Lens | A single WebGL fragment pass remaps grid coordinates inside an elliptical mask. Separate channel offsets produce dispersion. | Use the built-in CSS approximation with a rim and radial bands. |
| PS1 Polygon Deck | Project a tiny mesh to a 112-pixel-high raster, quantize screen coordinates, sort faces by depth and upscale with nearest-neighbor sampling. | Bake both angles as low-resolution images and retain the state switch. |
| Cel Hard Light | Clip flat color bands to a silhouette and swap the key-light direction. | Use two static silhouette fills. |
| Halftone Proof | Vary the size of a repeated two-ink dot grid over a clipped design. | Use a tiny raster tile for each ruling. |
| Folded Stock | Clip a corner and expose its reverse with a different texture. | Change the corner shape instantly and keep the reverse a solid tone. |
| Privacy Glass | Use backdrop blur within a bounded pane and increase opacity for frost. | Keep the opaque frost fill and omit live blur. |
| Tension Weave | Layer repeat gradients with a drawn crease profile, then flatten and stretch the sample. | Use one tiled weave and a short scale transition. |
| Brushed Alloy | Rotate a brushed grain and directional highlight as one object. | Rotate a prerendered disc. |
| Holographic Seal | Combine angular reflection bands and a changing tilt. | Use two static bands clipped to the seal shape. |
| Wet Enamel | Combine a tighter specular streak with dark pooling and a light rim. | Swap between two baked gradient fills. |
| Carbon Layup | Rotate a repeating ply pattern behind the edge frame. | Swap between two pre-rotated tiles. |
| Chalk Rubbing | Add coarse particulate tone inside a relief silhouette. | Use a single monochrome stipple mask. |
| Phosphor Raster | Keep the glyph shape fixed and change the scanline brightness and halo. | Change the two raster colors and remove the drop shadow. |
| Sandcast Relief | Reverse the bright and dark edges on a grit-backed casting. | Swap lit and shadowed outlines over a baked texture. |
| Wax Transmission | Brighten the thinnest region at the edge under rear light. | Swap two radial gradients with different rim colors. |

The lens draws on state changes and resize. It uses one fullscreen triangle, no textures and no offscreen passes. It keeps a CSS specimen below the GL surface, hides the canvas if setup fails or the context is lost, and rebuilds GPU resources after restoration. Preserve that fallback if the shader changes. The low-poly study emulates coarse projected vertices, dithering and pixelated presentation. It models neither the original console's texture interpolation nor its complete rendering pipeline.

## Check the handoff

1. Compare 800 × 470 and 330 × 400 stages for clipping, contrast and control wrapping. Step through both states by Tab, Space and Enter, then repeat on touch.
2. Freeze motion before mounting. Check that composition is still legible, controls still work and each activation reports the visible state.
3. Disable WebGL or force context loss in a development browser. Verify that the fallback shows the selected state, then check restoration and remount.
4. Profile the most expensive scene on the target phone. Cache geometry or a static layer first, then lower raster resolution and update frequency. Keep expensive live blur confined to the small specimen area.
5. Mount and unmount repeatedly. Check for extra animation callbacks, canvas nodes, listeners and GPU contexts. When integrating a gallery, repeat the check while switching away from the active specimen.
