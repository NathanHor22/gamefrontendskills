# Motion engineering

Open [the playroom](https://github.com/NathanHor22/gamefrontendskills/tree/main/lab) and choose **Transitions** or **Cameras**. Each specimen links an observation from the bundled game library to an original implementation. An observation from a still establishes spatial relationships. Treat timing, simulation parameters, and drawn assets in the specimens as implementation choices.

## Start with state and an anchor

1. Name the two useful states. A button that cycles between them should say what it operates, and its result should appear beside it. In the playroom, the button commits and reports the destination immediately. The drawing can spend time getting there.
2. Establish a visible anchor. Put a pivot at the actual hinge or rivet, a track under a moving object, or a landmark near a camera target. Position controls outside the moving surface to retain focus and a stable touch target.
3. Decide what information survives the handoff. Keep the matching landmark in **Postcard register**, the rail in **Buoy inertia**, or both views in **Foundry split view**. Use a deliberate cut for **Aqueduct cut**, where interpolating through the structure would add a misleading journey.
4. Settle exactly on the endpoint. Test the end state visually and semantically at both viewport sizes. A spectator should understand either endpoint from a still.

## Choose the motion model

| Model | Implementation | Playroom specimen |
| --- | --- | --- |
| Reversible timeline | Store linear progress. Evaluate easing when drawing. Changing direction preserves the current pose and retraces the same geometry. Velocity can change sign immediately. | Switchback, Survey scanline |
| Spring | Integrate acceleration from displacement and damping. Retain velocity when the goal changes. Higher stiffness pulls harder and higher damping removes oscillation faster. | Letterpress, Pendulum token |
| Inertia with bounds | Advance velocity in small time steps. Clamp at contact and reflect velocity by the restitution coefficient. Small restitution makes repeated impacts die out. | Buoy inertia, Gasket seat |
| Anticipation | Add a short excursion away from the destination before the main movement. Make it physically plausible with a detent or preload. | Matchbox latch |
| Material deformation | Subdivide a surface and displace the samples from a common rest shape. Pin the hinge or suspension edge and attenuate displacement near the constraint. | Archive curl, Wool curtain |
| Procedural mask | Evaluate a stable threshold field and light the advancing edge within a narrow band. Cells keep their identity across frames. | Ferrofluid mask |
| Overlapping phases | Give each part a local interval within the master progress and keep both endpoints valid. | Enamel tiles, Blueprint unfold |
| Shape interpolation | Sample corresponding points along each profile, blend the samples, then derive dependent highlights and rims. | Potter’s wheel |

For a spring, acceleration in progress units is `k * (target - position) - c * velocity`. The playroom caps elapsed time at 40 ms and divides the scaled interval into substeps no longer than 1/240 second. The position threshold alone may coincide with a fast crossing, so use both position and velocity to detect rest. Clamp the rendered input wherever overshoot would create invalid geometry. Apply collision response to the simulation state when contact changes the subsequent motion.

For a path, derive heading from the tangent, and sample by arc length when the subject must maintain constant speed through bends. **Switchback** eases its curve parameter and uses a forward finite difference for heading. Designers can keep acceleration and corner speed independent by precomputing a table of cumulative segment lengths and interpolating between neighbouring entries.

For page bending and cloth, choose subdivisions to match the display size. **Archive curl** maps 32 strips around a bound edge. **Wool curtain** reconstructs a folded silhouette from 24 bands with top-edge constraints. For interactive cloth that collides with geometry, use a constraint solver and solve pin and collision constraints each substep. The scripted curtain here has deterministic, reversible poses and no simulation cost while idle.

## Frame a scene

Store the camera eye, aim, lens, and optional roll separately. Build the camera basis from the normalized eye-to-aim direction and a world-up vector. Give top-down rigs a small offset or supply an explicit up direction when they approach vertical. The playroom projects around a fixed 480 × 320 drawing area and clips geometry at the near plane before dividing by depth. Its Canvas 2D renderer draws ground receivers first and sorts other faces by mean depth. Use a depth buffer when your geometry intersects or mean-depth sorting fails.

| Framing decision | Implementation detail |
| --- | --- |
| Orbit and pan | Orbit changes eye position around a fixed target. Pan holds the eye and changes aim. Compare **Kiln orbit** and **Observatory pan**. |
| Parallel track and crane | Translate sideways with a moving subject or raise the eye to expose the top of the scene. Compare **Ferry sidecar** and **Viaduct crane**. |
| Dolly and dolly zoom | Dolly at a fixed focal length to reveal perspective. For a centered fixed-depth subject, set focal length proportional to distance to preserve projected size. |
| Dead zone and look-ahead | Define a margin before tracking begins, or aim farther along the route so upcoming objects enter the shot early. |
| Collision limit | Constrain the requested boom before projecting. **Cave boom stop** analytically limits a straight arm at a known wall. For arbitrary geometry, sweep a sphere along the camera arm and damp the outward recovery separately. |
| Orthographic plan and multiplane | A plan projects with depth-independent scale. For a flat illustrated scene, assign different translation rates to authored depth layers. |
| Bank and focus | Keep roll independent of yaw and settle it at the destination. Budget blur by depth band and stop writing filter state when no pixels need updating. |
| Cut and split | Cut when an intermediate view conveys no spatial information. Split when both viewpoints need to remain available. Keep action placement stable across both. |

## Interrupt, reduce, and tear down

- Route keyboard, pointer, and touch through the same native button. Update its pressed state and report the requested destination in the click handler. Avoid delayed timers that can publish a stale result.
- On rapid reversal, keep one scheduled frame. Continue from current progress or the current position and velocity. Test reversals before midpoint, during overshoot, and immediately before rest.
- For reduced motion, draw the destination directly and report the same state. Treat every endpoint as a usable composition. Reduced motion starts no animation loop.
- Fit the drawing to its allocated area and keep pixel density bounded. Clean up the animation frame, resize observer, click handler, and mounted markup. A new report callback belongs to the new mount only.
- Profile the expensive specimen on the target hardware. Start with a bounded pixel ratio, small geometry, and a single canvas. A grid threshold mask costs one sample per cell each moving frame. Cache field values or transfer the mask to a texture when scaling beyond the lab.
- Verify at desktop and narrow sizes. Tab to the action, trigger it with Space and Enter, reverse during movement, remount during a frame, and repeat with motion disabled. Capture the two endpoints and one moving frame where the mechanic is clearest.
