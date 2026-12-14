(() => {
  "use strict";

  const memory = new Map();
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
  const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const rect = (x, y, w, h, fill, extra = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;

  function alpine() {
    const pine = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
      <path fill="#191936" d="M0-66 7-43 4-44 13-27 7-28 21-9 4-13 3 0H-3L-4-13-19-8-9-26-14-24-5-44-8-42Z"/>
      <path fill="#77617f" opacity=".75" d="m0-63 4 17-6-2-6 14 8-4-8 17 11-4-5 10-11 3 9-16-6 3 9-18Z"/>
    </g>`;
    const chalet = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
      <path fill="#231a32" d="M-49 8 5 2 50 15v52l-99 4Z"/>
      <path fill="#a85d63" d="M-44 13 2 9v55l-46 5Z"/>
      <path fill="#332240" d="M2 9 45 19v43L2 64Z"/>
      <path fill="#30203a" d="M-63 14-27-19l52-5 40 42-22 4L5-4l-48 24Z"/>
      <path fill="#ffd3a4" d="M-64 12-29-22l55-5 37 40-8 1-32-33-50 5-31 29Z"/>
      ${repeat(3, i => rect(-38 + i * 13, 30, 10, 17, "#ffc171", 'class="world-window"'))}
      ${rect(13, 30, 19, 27, "#ff9d69", 'class="world-window"')}
      <path d="M-33 30v17m13-17v17m13-17v17m29-17v27m-9-13h19" stroke="#764155" stroke-width="1.5"/>
      <path d="M-52 69 57 62l4 4-113 9Z" fill="#dfa4a2"/>
    </g>`;
    return `
      <defs>
        <linearGradient id="wl-sky" x2="0" y2="1">
          <stop stop-color="#302545"/><stop offset=".46" stop-color="#bb6d81"/>
          <stop offset=".8" stop-color="#ffb185"/><stop offset="1" stop-color="#fad0a0"/>
        </linearGradient>
        <pattern id="wl-ink" width="8" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 1h2m3 4h1M2 6h1" stroke="#241732" opacity=".28" stroke-width=".7"/>
        </pattern>
        <linearGradient id="wl-lake" x2="0" y2="1">
          <stop stop-color="#a56981"/><stop offset="1" stop-color="#292343"/>
        </linearGradient>
      </defs>
      ${rect(0, 0, 800, 470, "url(#wl-sky)")}
      ${circle(483, 115, 65, "#feba90")}
      ${circle(483, 115, 54, "#ffd3a4")}
      ${repeat(27, i => circle((i * 163 + 16) % 800, (i * 31 + 8) % 120, i % 4 ? .8 : 1.5, "#f4c4ae"))}
      ${path("M0 147 134 145 239 155 336 150 471 156 555 144 800 153v5l-204 5-154-1-146 10-175-10L0 165Z", "#ffba9c")}
      ${path("M0 205 93 171 154 184 278 96 310 124 346 124 414 181 520 137 583 171 692 79 733 119 800 142V470H0Z", "#d38d91")}
      ${path("m196 154 82-58 32 28h36l35 30-51-15-25 12-28-32-36 30Zm429-19 67-56 41 40 40 14-51-5-30-25-20 25Z", "#ffbf9d")}
      ${path("M0 238 95 167l35-18 23 28 29 5 80 63 106-19 63-59 25 7 51 44 84-7 105-60 43-6 61 37v288H0Z", "#855c7b")}
      ${path("m0 238 95-71 35-18 23 28 29 5 35 28-53-18-26 6-11-24-35 34-22-1Zm359-8 72-63 25 7 51 44-44-22-17 5-15-17-39 37Zm236-21 101-58 43-6 51 31-53-16-47 13-27 25Z", "#edab9d")}
      ${path("M0 265 98 216 147 219 180 240 245 233 339 276 408 270 481 239 555 250 634 217 733 164 800 163V470H0Z", "#544064")}
      ${path("M0 265 98 216l49 3 33 21 65-7 94 43-97-23-74 12-36-30-29-1Zm555-15 79-33 99-53 67-1-68 19-31 34-38 13-39 2Z", "#b08294")}
      ${path("M0 316 157 285 286 331 380 309 463 311 605 263 800 295V470H0Z", "url(#wl-lake)")}
      ${repeat(32, i => {
        const x = 95 + (i * 113) % 625;
        const y = 303 + i * 3.4;
        return path(`M${x} ${y}h${16 + (i * 19) % 125}`, "none", 'stroke="#f4ae9f" opacity=".29"');
      })}
      ${path("M0 288 85 269 147 286 222 357 146 385 202 470H0ZM800 168 740 157 683 175 643 207 576 217l32 37-30 38 118 21-39 42 143 75Z", "#302642")}
      ${path("M0 291 84 271l64 18 55 53-74-38-53-15L0 306Zm800-120-57-12-58 20-37 34-70 6 89 4 42-30 43-14Z", "#ca9299")}
      ${repeat(53, i => {
        const x = i < 29 ? (i * 23) % 213 : 630 + (i * 29) % 190;
        return pine(x, i < 29 ? 323 + (i * 37) % 174 : 219 + (i * 23) % 113, .36 + (i * 17 % 65) / 78);
      })}
      ${rect(0, 0, 800, 470, "url(#wl-ink)")}
      <path d="M386 224h24m-19 0 2 75m12-75 14 69m-27-14 20-18-20-15m2 33 24 14" fill="none" stroke="#332441" stroke-width="3"/>
      <path id="wl-cable" d="M130 274Q264 288 398 224Q560 200 670 158" fill="none" stroke="#211b34" stroke-width="2.7"/>
      <path d="M130 277Q264 291 398 227Q560 203 670 161" fill="none" stroke="#f4bc9d" opacity=".6"/>
      ${chalet(88, 257, 1.12)}${chalet(700, 149, .85)}
      <g data-world-cabin>
        <path d="M0 0v11l-6 5" fill="none" stroke="#211b34" stroke-width="3"/>
        <path d="M-15 15h28l6 8-3 16-6 4h-21l-7-6-2-14Z" fill="#b95165" stroke="#251d37" stroke-width="2"/>
        <path d="M-13 20h24l4 5-2 9h-28l-2-9Z" fill="#ffcb91"/>
        <path d="M-6 20v15m11-15v15" stroke="#553648" stroke-width="2"/>
        <path d="M-10 39H9" stroke="#ff9f83" stroke-width="2"/>
      </g>`;
  }
  const strokes = (d, color, width = 2) => path(d, "none",
    `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`);

  const scenes = {
    tide: () => rect(0, 0, 800, 470, "#295566")
      + path("M0 40 181 89 262 197 215 268 283 470H0ZM800 0H603l37 132-82 103 78 80-51 155h215Z", "#a9a17e")
      + strokes("M0 53 177 101 247 196 199 268 267 470M800 10H617l37 125-79 100 78 80-51 155", "#e8d6a0", 5)
      + repeat(55, i => {
        const x = (i * 157) % 800;
        const y = 88 + (i * 43) % 330;
        return strokes(`M${x} ${y}q12 -5 24 0t24 0`, "#d5d8ae55");
      })
      + path("M330 167 389 142 448 158 460 181 414 205 345 196Z", "#e7c78e")
      + path("M519 243 571 219 610 232 609 267 548 281Z", "#e7c78e"),
    glass: () => rect(0, 0, 800, 470, "#142c30")
      + repeat(8, i => {
        const x = i * 150 - 180;
        return path(`M${x} 470V210Q${x} 75 ${x + 100} 42Q${x + 200} 75 ${x + 200} 210V470Z`,
          i % 2 ? "#3c6758" : "#2a514a", 'stroke="#8ba881" stroke-width="3"');
      })
      + path("M0 356 400 216 800 356V470H0Z", "#4b5144")
      + repeat(25, i => {
        const x = (i * 207) % 800;
        const y = 124 + (i * 53) % 238;
        return path(`M${x} ${y}q-30-34-51-23 9 32 51 23q22-44 49-38-3 35-49 38Z`,
          ["#8ba26c", "#668a68", "#cd9d74"][i % 3]);
      }),
    archive: () => rect(0, 0, 800, 470, "#ad875d")
      + repeat(14, i => {
        const x = (i * 179) % 800;
        const y = 95 + (i * 93) % 320;
        return `<g transform="translate(${x} ${y}) rotate(${i * 19 % 41 - 20})">
          ${rect(-34, -22, 102, 119, "#503828", 'opacity=".3"')}
          ${rect(-37, -26, 102, 116, i % 3 ? "#e4cca0" : "#f0deba")}
          ${circle(14, -18, 3, "#a54d47")}
          ${repeat(5, n => strokes(`M-24 ${25 + n * 9}h${36 + (i * 7 + n * 9) % 38}`, "#946d50"))}
        </g>`;
      }),
    metro: () => rect(0, 0, 800, 470, "#17283b")
      + repeat(32, i => {
        const x = (i * 143) % 800;
        const y = (i * 61) % 370;
        return `<g transform="translate(${x} ${y}) skewY(-12)">
          ${rect(0, 0, 75, 58, i % 2 ? "#233e52" : "#294352")}
          ${rect(8, 7, 50, 9, "#d48562", 'opacity=".55"')}
          ${rect(8, 23, 23, 25, "#385768")}
        </g>`;
      })
      + strokes("M-5 325 243 289 440 231 565 207 805 96M-5 335 245 299 445 241 570 217 805 106", "#7bc3ba", 3),
    marsh: () => rect(0, 0, 800, 470, "#263d4d")
      + circle(610, 99, 58, "#e4dbb1")
      + path("M0 167 150 127 276 158 438 118 552 151 662 131 800 165V470H0Z", "#3c5f61")
      + path("M0 253Q144 187 284 245T564 235 800 219V470H0Z", "#617e76")
      + repeat(53, i => {
        const x = (i * 157) % 800;
        const y = 187 + (i * 47) % 250;
        return i % 3 ? strokes(`M${x} ${y}l-3-18m3 18 6-23m-6 23 14-12`, "#c7c49a88")
          : strokes(`M${x} ${y}h42`, "#d7d2a677");
      }),
    kiln: () => rect(0, 0, 800, 470, "#612e36")
      + circle(540, 112, 56, "#f1aa77")
      + path("M0 195 108 143 184 157 263 117 355 164 470 151 602 185 800 121V470H0Z", "#b56250")
      + path("M0 315H130V240h133v35h127v-69h103v63h110v-77h197v278H0Z", "#743b3b")
      + repeat(35, i => rect((i * 119) % 800, 205 + (i * 39) % 260, 30, 5, "#dc8864", 'opacity=".36"')),
    orbit: () => rect(0, 0, 800, 470, "#14182c")
      + repeat(59, i => circle((i * 191 + 11) % 800, (i * 109 + 3) % 470, i % 5 ? 1 : 2, "#bcc9ef"))
      + circle(438, 242, 105, "#3d4d7d") + circle(424, 232, 96, "#51668f")
      + path("M336 202q89-33 181 11l4 16q-87-34-189-13Zm-4 49q61 7 112-4l79 6-5 18q-112-13-170 12Z", "#8b88a3")
      + '<ellipse cx="438" cy="242" rx="270" ry="78" fill="none" stroke="#92a5cf" transform="rotate(-18 438 242)"/>',
    bazaar: () => rect(0, 0, 800, 470, "#3d2942")
      + path("M0 277 800 180V470H0Z", "#76505d")
      + repeat(11, i => {
        const x = i * 83 - 34;
        const y = 135 + (i * 73) % 98;
        return `<g transform="translate(${x} ${y})">
          ${rect(0, 3, 70, 93, "#684452")}
          ${path("M-8 25 4-4h60l14 29Z", i % 2 ? "#d99c69" : "#a75d76")}
          ${repeat(4, n => path(`M${n * 16 + 5} -4h7l5 29h-9Z`, "#f5ca90", 'opacity=".5"'))}
          ${rect(8, 30, 52, 25, "#e7a875")}
        </g>`;
      })
      + strokes("M0 100Q380 197 800 70", "#d79d71")
      + repeat(20, i => circle(i * 42, 105 + Math.sin(i / 20 * Math.PI) * 43 - i * 1.9, 4, "#ffd09a")),
    reef: () => rect(0, 0, 800, 470, "#153753")
      + path("M0 0H800V72Q660 92 477 42T0 90Z", "#50849b")
      + path("M40 0h36l216 470H161ZM570 0h60l-80 470H411Z", "#87c4c52a")
      + path("M0 382Q116 319 235 382T474 362 800 348V470H0Z", "#2b5366")
      + repeat(37, i => {
        const x = (i * 151) % 800;
        const y = 282 + (i * 37) % 188;
        return strokes(`M${x} ${y}q-3-20 8-35m-8 35q-18-14-17-30m17 30q15-9 26-10`,
          ["#ce858d", "#879aaf", "#d7ad9a"][i % 3], 4);
      })
  };

  const landmarkArt = {
    tide: '<path d="M-24 13Q0 22 26 11L17 25H-15Z" fill="#de785f"/><path d="M-2 13v-47l23 43Z" fill="#f6e8ba"/><path d="M-5 10v-32l-14 32Z" fill="#c1d6bd"/>',
    glass: '<path d="M-23 1h46l-6 25h-33Z" fill="#de9b7e"/><path d="M0 8Q-33-6-26-22Q-8-24 0 0Q5-28 25-30Q35-13 0 8Z" fill="#c3d58a"/>',
    archive: '<path d="M-25-11h20l6 6h22v31h-48Z" fill="#80523e"/><path d="M-21-4h38v26h-38Z" fill="#f2dab0"/><path d="M-25 4h51l-6 22h-45Z" fill="#bf8c57"/><circle cx="2" cy="16" r="6" fill="#9c4e43"/>',
    metro: '<path d="M-27 25V-7Q-27-23 0-23T27-7v32Z" fill="#396476" stroke="#7bc3ba" stroke-width="2"/><path d="M-18-7h36v13h-36Z" fill="#9bd9ce"/><path d="M-17 26l-6 9m40-9 6 9" stroke="#be9b80" stroke-width="3"/>',
    marsh: '<path d="M-23 23h46l-4-13h-38Z" fill="#7a6249"/><path d="M-8 10v-21l8-12 8 12v21Z" fill="#f1d79e"/><path d="M0-39v9m-16 3 5 6m27-6-5 6" stroke="#f2db9e" stroke-width="3"/>',
    kiln: '<path d="M-24 26V0Q-24-19-4-19h8q20 0 20 19v26Z" fill="#d38a65"/><path d="M-11 26V8q0-17 11-17T11 8v18Z" fill="#572936"/><path d="M-4 24q-7-7 4-17 11 10 4 17Z" fill="#ffd298"/>',
    orbit: '<path d="M-36-12h22v22h-22Zm50 0h22v22H14Z" fill="#9caee2"/><path d="M-15 0h30M0-10v-17" stroke="#d7dafa" stroke-width="4"/><circle r="12" fill="#ddba9f"/><path d="M-30-12v22m7-22v22m46-22v22m7-22v22" stroke="#536fa4"/>',
    bazaar: '<path d="M-21 4h42v22h-42Z" fill="#96636b"/><path d="M-27 5-17-15h34L27 5Z" fill="#ffd390"/><path d="m-7-15-5 20h8l2-20Zm10 0 2 20h8l-6-20Z" fill="#b65e72"/>',
    reef: '<path d="M-23 25Q-36-1-24-12q13-4 18 18Q-11-29 4-32q17 4 9 35 12-19 23-14 10 14-18 36Z" fill="#cb8caa"/><circle cx="4" cy="-15" r="4" fill="#f6ccab"/>'
  };
  const stop = (name, x, y, action, result, needs, hint) =>
    ({ name, x, y, action, result, needs, hint });

  const worlds = [
    {
      id: "alpine-line", name: "Alpine Line", art: "alpine", accent: "#ffc485",
      evidence: "sf6-stage-route-scene-and-index",
      principle: "A destination image and a compact stage route share the frame. Here the route itself crosses the illustrated valley and carries the player.",
      use: "Carry a fresh wind reading to the summit before the last descent.",
      finish: "The valley dispatcher filed your wind reading. The last descent is cleared.",
      edges: [[0, 1], [1, 2]],
      stops: [
        stop("Valley station", 130, 274),
        stop("Wind tower", 398, 224, "Read wind vane", "The vane reads west at twelve knots. Take this reading to the summit."),
        stop("Summit station", 670, 158, "Radio dispatch", "Summit dispatch clears the cable. Bring the confirmation down to the valley.", 1,
          "The summit needs a reading from the wind tower.")
      ]
    },
    {
      id: "tide-pocket", name: "Tide Pocket", art: "tide", accent: "#f4dc9e",
      evidence: "ff16-situation-map-anatomy",
      principle: "The atlas places event rings on routes. Here shallows, anchored boats and a raised causeway mark where a tidal survey changes course.",
      use: "Sound the channel and bring a safe crossing chart back to the quay.",
      finish: "The quay posted your safe crossing chart. The evening boats can follow the marked channel.",
      edges: [[0, 1], [1, 2], [1, 3], [2, 3]],
      stops: [
        stop("Quay", 157, 269),
        stop("Sand spit", 390, 172, "Sound the channel", "The pole hits sand at two feet. The crossing needs a marker."),
        stop("Marker skiff", 565, 244, "Set a buoy", "The buoy now marks the shallow bank. Head back with the chart.", 1, "Sound the channel at the sand spit first."),
        stop("Causeway", 640, 319, "Inspect stonework", "A granite ridge forms a dry shortcut from the skiff to the sand spit.")
      ]
    },
    {
      id: "seed-vault", name: "Seed Vault", art: "glass", accent: "#d9ed9b",
      evidence: "wf-desdemona-node-brief",
      principle: "A node brief keeps nearby destinations visible. Here a blocked seed bed states its missing prerequisite while the cistern stays on the route.",
      use: "Restore irrigation and file a propagation record at the greenhouse bench.",
      finish: "Your bench ledger records a watered silverbean bed. Its leaves stay open on your next visit.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Bench", 149, 279),
        stop("Cistern", 313, 189, "Open cistern valve", "Water is running to the silverbeans."),
        stop("Fern house", 452, 281, "Unfold a seed tag", "The nursery tag identifies the old cultivar as Silverbean 6."),
        stop("Silverbean bed", 646, 172, "Check the crop", "The silverbean leaves have reopened. Log the recovery at the bench.", 1, "The leaves are dry. Open the cistern valve first.")
      ],
      required: [1, 3]
    },
    {
      id: "folded-archive", name: "Folded Archive", art: "archive", accent: "#f8d49a",
      evidence: "sifu-board-anatomy",
      principle: "Clippings sit over pale silhouettes of missing artifacts. Here separate paper stations turn a catalog gap into a field trip between related records.",
      use: "Match a rubbing to the bridge survey and repair the archive index.",
      finish: "The folio now links its bridge photograph to survey sheet 19.",
      edges: [[0, 1], [0, 2], [1, 2], [2, 3]],
      stops: [
        stop("Index desk", 136, 252),
        stop("Rubbing tray", 345, 179, "Lift the rubbing", "The charcoal reveals engraving number 19."),
        stop("Bridge survey", 533, 236, "Match survey sheet", "Sheet 19 matches the bridge abutment. Return to index the folio.", 1, "The bridge survey needs the number hidden in the rubbing."),
        stop("Sleeve rack", 674, 156, "Open a spare sleeve", "A contact print shows how high the river ran before the bridge was built.")
      ]
    },
    {
      id: "night-transfer", name: "Night Transfer", art: "metro", accent: "#9ae1cc",
      evidence: "alien-isolation-map-anatomy",
      principle: "Fine room outlines and objective glyphs share the overlay. Here the station blocks and colored tracks make a closed connection and its bypass legible.",
      use: "Survey the maintenance bypass and reopen the night transfer.",
      finish: "The booth timetable now shows the night transfer via the maintenance tunnel.",
      edges: [[0, 1], [0, 2], [2, 3], [3, 1]],
      stops: [
        stop("Ticket booth", 141, 306),
        stop("East platform", 660, 170, "Test the signal", "Platform signal is green. Return to the booth to publish the transfer.", 3, "Red signal. Follow the maintenance bypass and reset the relay."),
        stop("Underpass", 333, 262, "Read chalk arrow", "The chalk arrow points toward the relay chamber."),
        stop("Relay chamber", 495, 202, "Reset relay", "The bypass relay has power. Test the east platform signal.")
      ],
      required: [1, 3]
    },
    {
      id: "reed-watch", name: "Reed Watch", art: "marsh", accent: "#e8dfaa",
      evidence: "sh2r-footprints",
      principle: "The loading scene accumulates prints. Here stations retain traces of performed survey work so the return reads as actual progress.",
      use: "Record a roost without entering it and report back to the bird hide.",
      finish: "The hide log records the northern roost. The patrol can leave that bank undisturbed.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Bird hide", 128, 276),
        stop("Mud bank", 328, 223, "Inspect prints", "Three tracks turn north. Use the listening post to confirm the roost."),
        stop("Blind channel", 483, 294, "Check the reeds", "A fallen reed screen hides a shortcut to the listening post."),
        stop("Listening post", 664, 177, "Record calls", "The calls confirm the northern roost. Carry the location to the hide.", 1, "Check the mud bank first to identify which calls to record.")
      ],
      required: [1, 3]
    },
    {
      id: "kiln-yard", name: "Kiln Yard", art: "kiln", accent: "#ffd0a1",
      evidence: "p3r-map-select-list",
      principle: "A selected name reads clearly over a warm map. Here each destination keeps its name in the controls and its position in the yard.",
      use: "Test-fire a tile and return its glaze sample to the potter.",
      finish: "The potter added your iron-red glaze sample to the yard recipe book.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Potter's table", 139, 281),
        stop("Clay racks", 311, 213, "Select a bisque tile", "You have a dry test tile coated with iron wash."),
        stop("Wood stack", 510, 280, "Check the stack", "The split birch is dry enough for an even firing."),
        stop("Test kiln", 653, 171, "Fire the sample", "The iron wash fired red. Bring the cooled tile to the potter.", 1, "Prepare a test tile at the clay racks first.")
      ],
      required: [1, 3]
    },
    {
      id: "orbital-post", name: "Orbital Post", art: "orbit", accent: "#c8d7ff",
      evidence: "dbfz-course-ribbon",
      principle: "A leading token and trail distinguish a course from its detail panel. Here the active hop brightens between stations and the receiver tells you what arrived.",
      use: "Align the relay and return an acknowledged telemetry packet to the berth.",
      finish: "The berth logged an acknowledged telemetry packet and opened the next transmission window.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Berth", 137, 277),
        stop("Gyro buoy", 311, 155, "Align the antenna", "The antenna is aligned with the downlink."),
        stop("Shadow orbit", 512, 292, "Inspect old beacon", "An obsolete beacon still carries its launch date."),
        stop("Downlink", 667, 140, "Ping the receiver", "Ground control acknowledged the packet. Return the receipt to the berth.", 1, "Align the antenna at the gyro buoy first.")
      ],
      required: [1, 3]
    },
    {
      id: "lantern-market", name: "Lantern Market", art: "bazaar", accent: "#ffd294",
      evidence: "mlbb-old-lobby-island",
      principle: "The mode is staged as a place above its label. Here illustrated stalls give each part of a repair a physical address.",
      use: "Repair the market's entrance lantern before the evening opening.",
      finish: "The entrance lantern is burning again. Its repaired shade welcomes evening visitors.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Market gate", 144, 272),
        stop("Paper stall", 301, 165, "Cut a paper shade", "The paper seller has cut a gold shade to fit the gate lantern."),
        stop("Wick stall", 480, 277, "Trim a cotton wick", "The wick seller trimmed the last clean cotton wick."),
        stop("Repair stall", 657, 172, "Assemble lantern", "The lantern is assembled. Carry it back to light the gate.", [1, 2], "Bring a paper shade and a trimmed wick from the two stalls.")
      ],
      required: [1, 2, 3]
    },
    {
      id: "reef-station", name: "Reef Station", art: "reef", accent: "#f0bdd2",
      evidence: "msmr-map-legend",
      principle: "The legend pairs icon rows with a distinct selection frame. Here consistent labeled stations and survey marks distinguish a dive location from its recorded result.",
      use: "Compare reef temperature with the control station and surface with the reading.",
      finish: "The dive log records a two-degree rise. The next survey can repeat your route.",
      edges: [[0, 1], [0, 2], [1, 3], [2, 3]],
      stops: [
        stop("Dive bell", 134, 181),
        stop("Control frame", 301, 273, "Log control reading", "The shaded control reads eighteen degrees."),
        stop("Kelp notch", 484, 158, "Check the notch", "Juvenile fish shelter behind the notch. Follow it to join the outer route."),
        stop("Coral shelf", 657, 260, "Compare temperature", "The shelf reads twenty degrees. Surface at the bell to record the difference.", 1, "Take a baseline reading at the control frame first.")
      ],
      required: [1, 3]
    }
  ];

  function drawRoute({ stops, edges, art }) {
    const links = art === "alpine" ? "" : edges.map(([from, to]) => {
      const a = stops[from];
      const b = stops[to];
      return `<path class="world-link" data-link="${from}-${to}" d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${Math.max(a.y, b.y) + 12} ${b.x} ${b.y}"/>`;
    }).join("");
    return links + stops.map(({ x, y }, index) => `
      <g class="world-landmark" data-stop="${index}" transform="translate(${x} ${y})">
        ${art === "alpine" ? "" : landmarkArt[art]}
        <circle class="world-pin" cy="-43" r="11"/>
        <path class="world-tick" d="m-5-43 4 4 6-8"/>
      </g>`).join("");
  }

  function mount(world, root, api) {
    const { stops, edges } = world;
    const start = stops[0];
    const required = world.required || [1, 2];
    const log = memory.get(world.id) || { records: new Set(), filed: false };
    memory.set(world.id, log);
    let current = 0;
    let lastLeg = "";
    let message = log.filed ? world.finish : world.use;
    let frame = 0;
    let distance = 0;

    const scene = document.createElement("section");
    scene.className = `world-scene world-scene--${world.art}`;
    scene.setAttribute("aria-label", world.name);
    scene.style.setProperty("--world-accent", world.accent);
    scene.style.setProperty("--world-intensity", Math.min(1, api.intensity));
    scene.innerHTML = `
      <svg class="world-art" viewBox="0 0 800 470" preserveAspectRatio="none" aria-hidden="true">
        ${world.art === "alpine" ? alpine() : scenes[world.art]()}
        ${drawRoute(world)}
      </svg>
      <div class="world-panel">
        <div class="world-location"><strong></strong><span></span></div>
        <p class="world-message" role="status"></p>
        <div class="world-controls" role="group" aria-label="Local actions and routes"></div>
      </div>`;
    root.append(scene);

    const location = scene.querySelector(".world-location strong");
    const tally = scene.querySelector(".world-location span");
    const status = scene.querySelector(".world-message");
    const controls = scene.querySelector(".world-controls");
    const markers = Array.from(scene.querySelectorAll("[data-stop]"));
    const links = Array.from(scene.querySelectorAll("[data-link]"));
    const cable = scene.querySelector("#wl-cable");
    const cabin = scene.querySelector("[data-world-cabin]");
    const cableLength = cable ? cable.getTotalLength() : 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const waypoints = cable ? [0, nearestDistance(stops[1]), cableLength] : [];

    function nearestDistance(stop) {
      let closest = 0;
      let error = Infinity;
      for (let d = 0; d <= cableLength; d += 1) {
        const point = cable.getPointAtLength(d);
        const delta = (point.x - stop.x) ** 2 + (point.y - stop.y) ** 2;
        if (delta < error) {
          closest = d;
          error = delta;
        }
      }
      return closest;
    }

    function placeCabin(at) {
      distance = at;
      const point = cable.getPointAtLength(at);
      cabin.setAttribute("transform", `translate(${point.x} ${point.y})`);
    }

    function moveCabin() {
      if (!cabin) return;
      cancelAnimationFrame(frame);
      const target = waypoints[current];
      if (!api.motion || reducedMotion.matches) {
        placeCabin(target);
        return;
      }
      const origin = distance;
      const duration = Math.max(180, Math.abs(target - origin) * 4) / api.speed;
      const startTime = performance.now();
      function tick(now) {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        placeCabin(origin + (target - origin) * eased);
        if (progress < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }

    function neighbors() {
      return edges.filter(edge => edge.includes(current))
        .map(([a, b]) => a === current ? b : a);
    }

    function control(label, action, className) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.act = action;
      button.className = className;
      button.textContent = label;
      controls.append(button);
    }

    function render(preferredAction) {
      const stop = stops[current];
      const count = required.filter(index => log.records.has(index)).length;
      const adjacent = neighbors();
      scene.classList.toggle("world-filed", log.filed);
      location.textContent = stop.name;
      tally.textContent = log.filed ? "Logged" : `${count}/${required.length} records`;
      status.textContent = message;
      controls.replaceChildren();
      if (current === 0 && count === required.length && !log.filed) {
        control("File the record", "file", "world-task");
      } else if (stop.action && !log.records.has(current)) {
        control(stop.action, "inspect", "world-task");
      }
      adjacent.forEach(index => {
        const verb = cabin ? "Ride to" : "Go to";
        control(`${verb} ${stops[index].name}`, `go-${index}`, "world-travel");
      });
      markers.forEach((marker, index) => {
        marker.classList.toggle("is-here", index === current);
        marker.classList.toggle("is-known", log.records.has(index) || (index === 0 && log.filed));
        marker.classList.toggle("is-next", adjacent.includes(index));
      });
      links.forEach(link => link.classList.toggle("is-traveled", link.dataset.link === lastLeg));
      if (preferredAction) {
        const focusTarget = Array.from(controls.children).find(button => button.dataset.act === preferredAction)
          || controls.firstElementChild;
        focusTarget.focus({ preventScroll: true });
      }
    }

    function onClick(event) {
      const button = event.target.closest("button[data-act]");
      if (!button || !controls.contains(button)) return;
      const action = button.dataset.act;
      const stop = stops[current];
      const hadFocus = document.activeElement === button;
      if (action === "file") {
        log.filed = true;
        message = world.finish;
      } else if (action === "inspect") {
        const dependencies = [].concat(stop.needs || []);
        if (dependencies.every(index => log.records.has(index))) {
          log.records.add(current);
          message = stop.result;
        } else {
          message = stop.hint;
        }
      } else {
        const next = Number(action.slice(3));
        if (!neighbors().includes(next)) return;
        lastLeg = [current, next].sort((a, b) => a - b).join("-");
        current = next;
        const destination = stops[current];
        if (current === 0) {
          message = log.filed ? world.finish : required.every(index => log.records.has(index))
            ? `Back at ${start.name}. File the record to close the route.`
            : `Back at ${start.name}. ${world.use}`;
        } else {
          message = log.records.has(current) ? destination.result
            : `${cabin ? "Cabin route set for" : "Arrived at"} ${destination.name}. ${destination.action} here.`;
        }
        moveCabin();
      }
      render(hadFocus ? action : null);
      api.report(`${stops[current].name} - ${message}`);
    }

    if (cabin) placeCabin(0);
    scene.addEventListener("click", onClick);
    render();
    return () => {
      cancelAnimationFrame(frame);
      scene.removeEventListener("click", onClick);
      scene.remove();
    };
  }

  worlds.forEach(world => window.register({
    id: world.id,
    group: "Worlds",
    name: world.name,
    evidence: world.evidence,
    principle: world.principle,
    use: world.use,
    mount(root, api) {
      return mount(world, root, api);
    }
  }));
})();
