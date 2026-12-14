(function () {
  'use strict';

  const observations = {
    shelf: ['gran-turismo-psp-opening-study', 'The selected shelf lights up; here,'],
    plate: ['persona-5-royal-opening-study', 'The command row holds position while selection reframes the scene; here,'],
    frame: ['life-is-strange-before-the-storm-opening-study', 'A pointer and white frame travel between episode cards; here,'],
    paper: ['sifu-board-anatomy', 'Printed fragments and a small circular cursor share the evidence board; here,'],
    map: ['wf-origin-system-destinations', 'Named destinations sit near distinct silhouettes; here,'],
    brief: ['wf-desdemona-node-brief', 'A diamond marks the node beneath its activity readout; here,'],
    kit: ['wf-navigation-inline-loadout', 'A check identifies the current equipment configuration; here,']
  };

  // Each construction pairs a command with a result the player can cycle in place.
  // name | command | task | result values | source | adaptation | glyph (32 x 32)
  const buttons = [
    ['Facet', 'Cut crystal', 'Choose a crystal cut', 'Brilliant/Step/Trillion', 'brief', 'a split face makes the cutting tool a faceted solid', 'M3 13 9 5h14l6 8-13 15Z M3 13h26M9 5l7 23 7-23'],
    ['Chamfer', 'Fit armor', 'Set the armor profile', 'Scout/Bulwark/Raider', 'kit', 'a diagonally clipped plate houses the equipment command', 'M6 7 16 3l10 4v11l-10 10L6 18Z M11 13l5 5 5-5'],
    ['Keystone', 'Raise gate', 'Control the gate opening', 'Half span/Full span/Sealed', 'plate', 'a tapered stone key holds the gate command', 'M5 26V14a11 11 0 0 1 22 0v12M11 26V15a5 5 0 0 1 10 0v11M14 4h4'],
    ['Split Flange', 'Lock coupling', 'Choose a pipe coupling lock', 'Hand tight/Pressure lock/Released', 'kit', 'two opposed flanges enclose the lock', 'M4 9h8v14H4m24-14h-8v14h8M12 13h8m-8 6h8'],
    ['Folded Wing', 'Trim wings', 'Set glider trim', 'Climb/Glide/Descent', 'map', 'creased wings silhouette the trim control', 'M16 25 2 8l14 5 14-5-14 17Zm0-12v12'],
    ['Honeycomb', 'Switch hive', 'Choose a hive section', 'Brood/Stores/Queen cell', 'map', 'nested cells give the hive command its own outline', 'M16 3 27 9v14l-11 6-11-6V9Zm0 6 6 4v6l-6 4-6-4v-6Z'],
    ['Serrated Rail', 'Rack tool', 'Select a workshop tool', 'File/Scraper/Chisel', 'kit', 'rail teeth and a tool silhouette identify the rack', 'M5 24 22 7l5 5-17 17ZM15 14l3 3m0-6 3 3m0-6 3 3'],
    ['Switchback', 'Shift track', 'Set the railway junction', 'Main line/Siding/Depot', 'map', 'the face takes the shape of a switching track', 'M4 25h9q5 0 5-5V8m-5 17 13-13m-12 0 4-4 4 4m0 0h4v4'],
    ['Cutout', 'Vent chamber', 'Set the chamber vent', 'Intake/Exhaust/Closed', 'brief', 'paired apertures frame the chamber control', 'M4 8h24M8 15h16M12 22h8M15 27h2'],
    ['Arch', 'Open passage', 'Choose a route through the arch', 'Vault/Courtyard/Cistern', 'map', 'arch-shaped framing identifies a command that opens a route', 'M6 28V14a10 10 0 0 1 20 0v14ZM12 28V15a4 4 0 0 1 8 0v13'],

    ['Book Cloth', 'Set chapter', 'Choose a chapter to read', 'The Crossing/The Orchard/The Return', 'frame', 'a sewn cloth spine carries the chapter command', 'M5 5h8l3 3 3-3h8v21h-8l-3 2-3-2H5Zm11 3v20'],
    ['Broadside', 'Print notice', 'Select a notice edition', 'Morning/Evening/Extra', 'paper', 'a letterpress frame encloses the entire command', 'M7 4h18v24H7Zm4 6h10m-10 5h10m-10 5h6'],
    ['Stencil', 'Mark bay', 'Assign a hangar bay', 'Bay A/Bay B/Bay C', 'shelf', 'a divided stencil face marks a spatial assignment', 'M5 26 13 5h6l8 21M9 17h5m4 0h5'],
    ['Text Cartridge', 'Store preset', 'Choose the memory slot to write', 'Bank 01/Bank 02/Bank 03', 'kit', 'a terminal-style cartridge gives the slot command a physical home', 'M4 6h24v20H4ZM9 12l5 4-5 4m8 0h6'],
    ['Ribbon Type', 'Bind volume', 'Choose a book binding', 'Linen/Calfskin/Paper board', 'paper', 'folded fabric ends bookend the serif label', 'M4 8h24l-5 8 5 8H4l5-8Z'],
    ['Dispatch', 'File report', 'Route a report to a desk', 'Weather desk/Harbor desk/Night desk', 'paper', 'ruled stock and an edge strip establish document hierarchy', 'M4 8h24v17H4Zm0 1 12 9L28 9'],
    ['Debossed Coin', 'Mint token', 'Choose a denomination to mint', 'Copper/Silver/Gold', 'shelf', 'an inset rim presses the command into a coin-shaped face', 'M16 8v16m-8-8h16m-13-5 10 10m0-10L11 21'],
    ['Signboard', 'Post route', 'Set the posted destination', 'North pier/Old mill/West lock', 'map', 'lettering sits on a suspended destination board', 'M5 11h22v15H5Zm3 0 8-7 8 7m-14 8h12'],
    ['Index Tab', 'Pick section', 'Open a dossier section', 'Survey/Incidents/Contacts', 'paper', 'a projecting file tab carries the section command', 'M4 10h9l3-5h12v22H4Zm5 7h14m-14 5h9'],
    ['Carbon Copy', 'Route invoice', 'Choose an invoice recipient', 'Stores/Repairs/Accounts', 'paper', 'offset sheets expose the duplicate under the command', 'M10 4h16v19H10ZM6 9v19h16m-7-17h6m-6 5h6'],

    ['Keycap', 'Shift gears', 'Choose a transmission gear', 'First/Second/Third', 'kit', 'a sculpted keycap compresses into a fixed well', 'M7 7v18m9-18v18m9-18v18M7 16h18'],
    ['Rocker', 'Route power', 'Switch the energized circuit', 'Auxiliary/Main/Isolated', 'kit', 'a pivoting rocker makes the circuit change visible', 'M18 3 8 18h8l-2 11 10-15h-8Z'],
    ['Pull Handle', 'Draw sluice', 'Set sluice flow', 'Trickle/Current/Stopped', 'plate', 'a recessed handle lifts over the flow control', 'M5 22v-8a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v8M5 22h5m12 0h5'],
    ['Porcelain', 'Set kiln', 'Set the kiln firing stage', 'Bisque/Glaze/Cooldown', 'shelf', 'a glazed tile lights its rim when firing is set', 'M16 3c5 9-3 11 1 15 1-4 6-4 6-9 8 10 5 19-7 19C5 28 4 18 16 3Z'],
    ['Knurled Dial', 'Tune band', 'Choose a radio band', 'Longwave/Shortwave/Marine', 'kit', 'the fluted dial rotates its index mark as the band changes', 'M16 5v22M5 16h22M9 9l14 14m0-14L9 23'],
    ['Toggle Bridge', 'Stage pump', 'Select the operating pump', 'Fore/Aft/Standby', 'kit', 'a mechanical bridge holds the pump selector above its base', 'M4 24h24M8 24v-9h16v9m-13-9V8h10v7m-5-7V4'],
    ['Glass Lens', 'Focus lens', 'Choose the scope focal plane', 'Near/Middle/Far', 'brief', 'a toric lens frames the optical adjustment', 'M16 4C4 4 4 28 16 28s12-24 0-24ZM5 16h22M16 4v24'],
    ['Piano Stop', 'Change register', 'Select an organ register', 'Flute/Reed/Principal', 'kit', 'an ivory stop protrudes from a dark guide', 'M12 6v17m0-17 13-3v16m-13 4c-7-5-12 2-6 5 3 1 6-1 6-5Zm13-4c-7-5-12 2-6 5 3 1 6-1 6-5Z'],
    ['Bakelite', 'Set wiper', 'Choose a wiper mode', 'Intermittent/Continuous/Parked', 'kit', 'molded ribs flank an inset center plate', 'M5 23Q16 6 27 23Zm11 0 6-8m-6 8 2 5'],
    ['Padlock', 'Seal locker', 'Select the locker seal', 'Crew/Quartermaster/Open', 'brief', 'a shackle surrounds the top of the lock command', 'M10 14V8a6 6 0 0 1 12 0v6M6 14h20v14H6Zm10 5v4'],

    ['Deckle', 'Pull proof', 'Choose a print proof', 'Line proof/Color proof/Final proof', 'paper', 'a rough edge turns the command into a hand-cut proof', 'M5 4h22v24H5Zm5 19 5-10 4 6 3-3 3 7'],
    ['Wax Seal', 'Stamp parcel', 'Choose the parcel seal', 'Fragile/Priority/Hold', 'paper', 'a scalloped wax edge surrounds a pressed emblem', 'M16 4l4 8 8 4-8 4-4 8-4-8-8-4 8-4Z'],
    ['Masking Tape', 'Label crate', 'Assign a crate label', 'Tools/Glass/Provisions', 'paper', 'slanted torn ends and translucent grain identify the label stock', 'M4 10h14l10 6-10 6H4Zm6 6h2'],
    ['Ticket Stub', 'Issue pass', 'Choose a station pass', 'Platform/Day return/Staff', 'paper', 'punched notches locate the tear line alongside the command', 'M4 8h24v16H4Zm15 0v3m0 3v4m0 3v3'],
    ['Riso Block', 'Mix ink', 'Choose the ink mix', 'Brick/Prussian/Moss', 'paper', 'misregistered printing gives the ink control two visible impressions', 'M10 4c11 11 11 21 0 21S2 13 10 4Zm12 4c8 9 10 17 0 17'],
    ['Torn Foil', 'Pack ration', 'Choose a ration pack', 'Trail meal/Hot meal/Emergency bar', 'kit', 'reflective folds and crimping identify a foil pack', 'M6 8h20v17H6Zm0 5h20M10 8V4m12 4V4m-9 15h6'],
    ['Sewn Patch', 'Equip patch', 'Choose a uniform insignia', 'Pathfinder/Signal crew/Salvager', 'kit', 'a stitched perimeter identifies a fabric insignia', 'M16 4l4 7 8 2-5 6v8l-7-3-7 3v-8l-5-6 8-2Z'],
    ['Chalk Slate', 'Set tally', 'Change the practice quota', 'Five laps/Ten laps/Fifteen laps', 'paper', 'a ruled slate holds chalk scoring marks', 'M8 9v15m6-15v15m6-15v15m6-15v15M4 22 28 11'],
    ['Folded Note', 'Send reply', 'Choose the reply to dispatch', 'On my way/Wait here/Take cover', 'paper', 'a turned paper corner opens into the selected reply', 'M5 5h15l7 7v15H5Zm15 0v7h7M9 16h14m-14 5h10'],
    ['Linocut', 'Carve plate', 'Choose a block-print pattern', 'Reeds/Waves/Ridges', 'paper', 'incised stripes follow the cut of the print block', 'M4 24 24 4M10 28 28 10M4 17 17 4m0 24 11-11'],

    ['Neon Tube', 'Light marquee', 'Choose a marquee message', 'Open/Next show/Sold out', 'shelf', 'a continuous tube frames and lights the command', 'M4 7h24v18H4Zm6 13 4-8 4 8 4-8'],
    ['Prism Edge', 'Split beam', 'Select the outgoing spectrum', 'Infrared/Visible/Ultraviolet', 'map', 'a spectral edge shows a split beam at the optical control', 'M3 16h7m6-10 8 19H8Zm7 10 6-4m-5 8 5 1'],
    ['Photocell', 'Set exposure', 'Choose a shutter setting', '1/30 second|1/125 second|1/500 second', 'brief', 'an aperture-shaped cell signals the exposure tool', 'M16 4 26 10v12l-10 6-10-6V10Zm0 0 7 15M26 10l-10 12m10 0L9 20m7 8-7-16M6 22l10-12M6 10l16 2'],
    ['Fiber Port', 'Patch signal', 'Choose a fiber destination', 'Uplink/Local loop/Recorder', 'map', 'pinpoint fibers gather around the routed signal', 'M4 10h8c8 0 8 12 16 12M4 16h8c8 0 8-6 16-6M4 22h8c8 0 8-6 16-6'],
    ['Signal Flag', 'Hoist flag', 'Choose a port signal', 'Clear channel/Stop/Request pilot', 'map', 'a pennant silhouette identifies a readable long-range signal', 'M7 28V4h19l-6 7 6 7H7'],
    ['Radar Sweep', 'Sweep sector', 'Set the radar sector', 'North/East/Southwest', 'map', 'a bearing line rotates across a radar face', 'M16 16 25 7M16 4a12 12 0 1 0 12 12M16 9a7 7 0 1 0 7 7'],
    ['E-Ink', 'Queue manifest', 'Choose a manifest to load', 'Inbound/Outbound/Returns', 'paper', 'a reflective display draws the command with stepped pixel edges', 'M5 6h22v20H5Zm5 5h12m-12 5h8m-8 5h12'],
    ['Arc Furnace', 'Strike arc', 'Choose a furnace setting', 'Preheat/Forging/Anneal', 'shelf', 'opposed electrodes flare around the selected setting', 'M4 10h8l3 4m13 8h-8l-3-4m2-10-5 9h5l-5 8'],
    ['Phosphor', 'Sync display', 'Choose a monitor feed', 'Waveform/Vectorscope/Preview', 'shelf', 'scanlines light up behind the display command', 'M4 16h5l4-8 6 16 4-8h5'],
    ['Backlit Shutter', 'Read oscilloscope', 'Choose the scope trace', 'Channel A/Channel B/Sum', 'brief', 'a dark shutter parts to expose the scope illumination', 'M4 24h24M4 7v17m4-5 5-9 5 9 5-9 5 9']
  ];

  // Each marker uses a dedicated silhouette and anchors to the selected target.
  // name | source | adaptation | anchor | movement | SVG drawing (120 x 72)
  const indicators = [
    ['Corner Jaw', 'frame', 'four machined brackets close around the selected tile', 'around', 'clamp', '<path d="M6 23V5h24m60 0h24v18m0 26v18H90m-60 0H6V49"/>'],
    ['Bearing Pin', 'brief', 'a hanging pin points from above at the selected dock', 'top', 'drop', '<path d="M43 10h34l-17 38Z" fill="currentColor"/><circle cx="60" cy="22" r="5" fill="#152024" stroke="none"/>'],
    ['Shelf Lamp', 'shelf', 'a low pool of light travels beneath the current dock', 'bottom', 'slide', '<path d="M12 30 37 10h46l25 20Z" fill="currentColor" opacity=".35"/><path d="M37 10h46M24 36h72"/>'],
    ['Orbit', 'map', 'a tilted ellipse links two satellites to a dock', 'around', 'orbit', '<ellipse cx="60" cy="36" rx="55" ry="23" transform="rotate(-15 60 36)"/><circle cx="109" cy="17" r="4" fill="currentColor"/><circle cx="15" cy="51" r="2" fill="currentColor"/>'],
    ['Ink Swipe', 'paper', 'an uneven ink stroke lands above the chosen label', 'top', 'wipe', '<path d="m9 33 14-10 17 2 9-5 33 1 23-5-9 9 17 1-22 10-45 1-14 4-20-3Z" fill="currentColor"/>'],
    ['Sighting Ring', 'frame', 'a segmented sight acquires the chosen dock', 'around', 'acquire', '<path d="M21 24a45 30 0 0 1 29-16m20 0a45 30 0 0 1 29 16m0 24a45 30 0 0 1-29 16m-20 0a45 30 0 0 1-29-16M60 1v8m0 54v8M8 36h11m82 0h11"/>'],
    ['Left Caret', 'frame', 'a flush pointer aligns with the dock’s left edge', 'left', 'spring', '<path d="M43 11h12l24 25-24 25H43l24-25Z" fill="currentColor"/>'],
    ['Signal Flag', 'map', 'a pennant pivots above the active dock', 'top', 'swing', '<path d="M48 58V8l38 7-38 12Z" fill="currentColor"/><path d="M42 58h12"/>'],
    ['Double Rule', 'plate', 'a paired typesetting rule advances beneath the dock name', 'bottom', 'wipe', '<path d="M9 16h102M22 23h76"/>'],
    ['Check Tab', 'kit', 'a check on a clipped tab moves with the configuration', 'top', 'flip', '<path d="M40 8h40v29L60 51 40 37Z" fill="currentColor"/><path d="m50 26 7 7 13-14" stroke="#152024"/>'],
    ['Perforation', 'paper', 'a dotted cutline surrounds the chosen paper tile', 'around', 'acquire', '<rect x="5" y="6" width="110" height="60" rx="11" stroke-dasharray="1 5" stroke-linecap="round"/>'],
    ['Track Skid', 'map', 'a two-rail sled shifts underneath the dock', 'bottom', 'spring', '<path d="M8 7h104l-16 19H24Zm12 9h80M37 7v19m46-19v19"/>'],
    ['Anchor Weight', 'brief', 'a drop weight hangs from the active dock', 'bottom', 'swing', '<path d="M60 5v21m-13 0h26l8 17-21 15-21-15Z" fill="currentColor"/>'],
    ['Forked Beam', 'shelf', 'two angled rays converge on the chosen tile from above', 'top', 'clamp', '<path d="M10 8 49 43 35 17ZM110 8 71 43l14-26Z" fill="currentColor"/>'],
    ['Wax Notary', 'paper', 'an embossed seal stamps below the active label', 'bottom', 'stamp', '<path d="m60 3 8 4 9-1 4 8 8 4-1 9 4 8-6 6-2 9-9 1-6 6-9-3-9 3-6-6-9-1-2-9-6-6 4-8-1-9 8-4 4-8 9 1Z"/><circle cx="60" cy="30" r="13"/><path d="m54 30 4 4 8-9"/>'],
    ['Needle', 'map', 'a compass needle turns onto the current tile', 'top', 'orbit', '<path d="M60 53 45 17l15 7 15-7Z" fill="currentColor"/><circle cx="60" cy="12" r="4"/>'],
    ['Crescent', 'map', 'a crescent wraps the edge of the active dock', 'right', 'arc', '<path d="M40 4a33 33 0 1 1 0 64A36 36 0 0 0 40 4Z" fill="currentColor"/>'],
    ['Ticket Punch', 'paper', 'a punched stub clips onto the selection edge', 'right', 'stamp', '<path d="M29 13h61v15a8 8 0 0 0 0 16v15H29Z" fill="currentColor"/><path d="M70 17v38" stroke="#152024" stroke-dasharray="2 4"/>'],
    ['Priority Bars', 'kit', 'a stepped bar stack identifies the selected channel', 'left', 'wipe', '<path d="M26 48h50v9H26zm15-16h35v9H41zm15-16h20v9H56z" fill="currentColor"/>'],
    ['Iris', 'frame', 'angled leaves assemble a hexagonal selection iris', 'around', 'orbit', '<path d="m34 5 51 0 31 31-31 31H34L4 36Zm0 0 12 10m39-10-2 12m33 19-14 1M85 67 73 57M34 67l2-12M4 36l14-1"/>'],
    ['Registration Cross', 'paper', 'a printer’s registration mark seats under the active tile', 'bottom', 'acquire', '<circle cx="60" cy="24" r="13"/><circle cx="60" cy="24" r="4"/><path d="M60 2v44M38 24h44"/>'],
    ['Ballast', 'shelf', 'an asymmetric cradle settles below the chosen dock', 'bottom', 'drop', '<path d="M9 8h102l-18 26H19Z" fill="currentColor"/><path d="M32 17h52m-46 7h30" stroke="#152024"/>'],
    ['Radio Waves', 'map', 'concentric aerial bands pass over the dock', 'top', 'arc', '<path d="M10 26Q60-12 110 26M24 35Q60 6 96 35M39 43q21-17 42 0"/><circle cx="60" cy="52" r="3" fill="currentColor"/>'],
    ['Woven Tie', 'paper', 'an interlaced tie folds over a selection’s upper edge', 'top', 'flip', '<path d="m39 8 21 14L81 8v32L60 52 39 40Zm0 15 21 13 21-13M60 22v30"/>'],
    ['Helix', 'map', 'a double strand stretches below the destination', 'bottom', 'spring', '<path d="M4 13q14-15 28 0t28 0 28 0 28 0M4 13q14 15 28 0t28 0 28 0 28 0"/>'],
    ['Sliding Plate', 'plate', 'a solid offset plate travels behind the selected dock', 'around', 'slide', '<path d="M3 16 17 3h100v53l-14 13H3Z" fill="currentColor" opacity=".38"/><path d="M3 55v14h100l14-13"/>'],
    ['Gripper', 'frame', 'two gripping plates confront the tile from opposite sides', 'around', 'clamp', '<path d="M4 5h20v7H12v48h12v7H4Zm112 0H96v7h12v48H96v7h20Z" fill="currentColor"/><path d="M16 23v26m88-26v26" stroke-dasharray="3 4"/>'],
    ['Tide Line', 'shelf', 'a crest sweeps along the base of the active dock', 'bottom', 'arc', '<path d="M3 21Q23 3 43 21 60 35 76 19q21-19 41 0v12H3Z" fill="currentColor" opacity=".6"/><path d="M3 21Q23 3 43 21 60 35 76 19q21-19 41 0"/>'],
    ['Capsule Beacon', 'brief', 'a lit capsule hangs beside the selected dock', 'right', 'drop', '<rect x="47" y="6" width="26" height="60" rx="13"/><path d="M60 18v36" stroke-width="8" stroke-linecap="round"/>'],
    ['Suture', 'paper', 'a thread binds the selected tile along its base', 'bottom', 'wipe', '<path d="m5 12 8 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10 9 10 9-10"/><path d="M5 25h107" stroke-dasharray="1 7"/>']
  ];

  const svg = (viewBox, art, fit = 'xMidYMid meet') =>
    '<svg aria-hidden="true" focusable="false" viewBox="' + viewBox +
    '" preserveAspectRatio="' + fit + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">' + art + '</svg>';

  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function stage(root, api, variant, kind) {
    const ui = element('div', 'clab clab--' + kind + ' clab--' + variant);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      ui.dataset.motion = api.motion && !reduced.matches ? 'on' : 'off';
    };
    ui.style.setProperty('--cl-speed', api.speed || 1);
    ui.style.setProperty('--cl-intensity', api.intensity || 1);
    updateMotion();
    reduced.addEventListener('change', updateMotion);
    root.append(ui);
    return {
      ui,
      remove() {
        reduced.removeEventListener('change', updateMotion);
        ui.remove();
      }
    };
  }

  function setupButton(root, api, design) {
    const [name, command, purpose, values, , , glyph] = design;
    const options = values.split(values.includes('|') ? '|' : '/');
    const { ui, remove } = stage(root, api, slug(name), 'button');
    const button = element('button', 'clab-action');
    button.type = 'button';
    button.dataset.act = '';
    const face = element('span', 'clab-face');
    const emblem = element('span', 'clab-emblem');
    emblem.innerHTML = svg('0 0 32 32', '<path d="' + glyph + '"/>');
    face.append(emblem, element('span', 'clab-label', command));
    button.append(face);

    const result = element('output', 'clab-result');
    const value = element('strong', 'clab-value', 'Ready');
    const gauge = element('span', 'clab-gauge');
    gauge.setAttribute('aria-hidden', 'true');
    for (const option of options) gauge.append(element('i'));
    result.append(value);
    ui.append(element('p', 'clab-purpose', purpose), button, result, gauge);

    let current = -1;
    button.addEventListener('click', () => {
      current = (current + 1) % options.length;
      ui.dataset.applied = String(current + 1);
      Array.from(gauge.children).forEach((pip, index) => {
        pip.classList.toggle('clab-lit', index === current);
      });
      value.textContent = options[current];
      api.report(purpose + ' · ' + options[current]);
    });
    return remove;
  }

  const docks = [
    ['North Pier', 'Fuel and provisions', 'M4 24h24M8 24V10h16v14m-12-9h8m-8 4h8'],
    ['Glass Reef', 'Survey and mapping', 'M4 25 10 8l6 17m-2 0 8-21 6 21M4 25h24'],
    ['West Lock', 'Repairs and shelter', 'M5 26V9h22v17ZM13 26V14h6v12M3 26h26']
  ];

  function setupIndicator(root, api, design) {
    const [name, , , anchor, movement, drawing] = design;
    const { ui, remove } = stage(root, api, slug(name), 'indicator');
    const field = element('div', 'clab-docks');
    field.setAttribute('role', 'group');
    field.setAttribute('aria-label', 'Dock selection');
    const marker = element('div', 'clab-marker');
    const mark = element('span', 'clab-mark');
    marker.dataset.anchor = anchor;
    marker.setAttribute('aria-hidden', 'true');
    mark.innerHTML = svg('0 0 120 72', drawing, anchor === 'around' ? 'none' : 'xMidYMid meet');
    marker.append(mark);
    const readout = element('output', 'clab-result');
    const targets = docks.map(([dock, , art]) => {
      const target = element('button', 'clab-dock');
      target.type = 'button';
      target.dataset.act = '';
      const icon = element('span', 'clab-dock-icon');
      icon.innerHTML = svg('0 0 32 32', '<path d="' + art + '"/>');
      target.append(icon, element('span', '', dock));
      return target;
    });
    field.append(...targets, marker);
    ui.append(element('p', 'clab-purpose', 'Choose a dock'), field, readout);

    const gestures = {
      clamp: ['scale(1.3, .74)', 'scale(.97, 1.03)'],
      drop: ['translateY(-17px)', 'translateY(3px)'],
      slide: ['scaleX(1.18)', 'scaleX(.98)'],
      orbit: ['rotate(-30deg) scale(.86)', 'rotate(7deg) scale(1.04)'],
      wipe: ['scaleX(.12)', 'scaleX(1.06)'],
      acquire: ['scale(1.46)', 'scale(.94)'],
      spring: ['skewX(-19deg) scaleX(.82)', 'skewX(9deg) scaleX(1.07)'],
      swing: ['rotate(-23deg)', 'rotate(12deg)'],
      flip: ['rotateX(75deg)', 'rotateX(-12deg)'],
      stamp: ['scale(1.55) rotate(-8deg)', 'scale(.92)'],
      arc: ['translateY(-12px) rotate(-14deg)', 'translateY(3px) rotate(6deg)']
    };
    let current = 1;
    let gesture;
    function align() {
      const target = targets[current];
      marker.style.setProperty('--cl-x', (target.offsetLeft + target.offsetWidth / 2) + 'px');
      marker.style.setProperty('--cl-y', (target.offsetTop + target.offsetHeight / 2) + 'px');
      marker.style.setProperty('--cl-w', target.offsetWidth + 'px');
      marker.style.setProperty('--cl-h', target.offsetHeight + 'px');
    }

    function select(index, report) {
      const changed = current !== index;
      current = index;
      targets.forEach((target, position) => {
        target.setAttribute('aria-pressed', String(position === index));
      });
      const [dock, services] = docks[index];
      readout.textContent = dock + ' · ' + services;
      align();
      if (report) api.report('Dock set to ' + readout.textContent);
      if (changed && ui.dataset.motion === 'on' && mark.animate) {
        if (gesture) gesture.cancel();
        const [departure, settle] = gestures[movement];
        gesture = mark.animate([
          { transform: departure, opacity: 0.65 },
          { transform: settle, offset: 0.76 },
          { transform: 'none', opacity: 1 }
        ], { duration: 340 / (api.speed || 1), easing: 'ease-out' });
      }
    }

    targets.forEach((target, index) => {
      target.addEventListener('click', () => select(index, true));
      target.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const delta = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? targets.length - 1 :
          (index + delta + targets.length) % targets.length;
        targets[next].focus();
        select(next, true);
      });
    });

    select(current, false);
    marker.classList.add('clab-marker-ready');
    const observer = new ResizeObserver(align);
    observer.observe(field);
    return () => {
      if (gesture) gesture.cancel();
      observer.disconnect();
      remove();
    };
  }

  function register(design, group, sourceIndex, adaptationIndex, mount) {
    const [evidence, observed] = observations[design[sourceIndex]];
    window.register({
      id: 'lab-' + group.toLowerCase() + '-' + slug(design[0]),
      group,
      name: design[0],
      evidence,
      principle: observed + ' ' + design[adaptationIndex] + '.',
      use: group === 'Buttons' ? design[2] : 'Show the active dock as players choose a destination.',
      mount(root, api) {
        return mount(root, api, design);
      }
    });
  }

  buttons.forEach((design) => register(design, 'Buttons', 4, 5, setupButton));
  indicators.forEach((design) => register(design, 'Indicators', 1, 2, setupIndicator));
}());
