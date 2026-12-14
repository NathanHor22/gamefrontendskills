(function () {
  'use strict';

  const pi = Math.PI;
  const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
  const mix = (a, b, p) => a + (b - a) * p;
  const smooth = p => (p = clamp(p), p * p * (3 - 2 * p));
  const bell = p => Math.sin(pi * clamp(p));
  const steps = (count, draw) => {
    for (let index = 0; index < count; index++) draw(index);
  };

  function paint(ctx) {
    return {
      rect(color, x, y, w, h) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
      },
      poly(color, ...points) {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      },
      line(color, width, ...points) {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      },
      arc(color, width, x, y, r, start = 0, end = 2 * pi) {
        ctx.beginPath();
        ctx.arc(x, y, r, start, end);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      },
      disc(color, x, y, r, ry = r) {
        ctx.beginPath();
        ctx.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, 2 * pi);
        ctx.fillStyle = color;
        ctx.fill();
      }
    };
  }

  // The assembled scene has its own coordinate system. The camera never moves the controls.
  function mount(root, api, demo) {
    const frame = document.createElement('div');
    frame.className = 'motion-lab';
    frame.style.setProperty('--motion-ground', demo.ground);
    frame.innerHTML = '<canvas aria-hidden="true"></canvas><div class="motion-controls"><button type="button" data-act aria-pressed="false"></button><p class="motion-state"></p></div>';
    root.append(frame);
    const canvas = frame.querySelector('canvas');
    const button = frame.querySelector('button');
    const status = frame.querySelector('p');
    const ctx = canvas.getContext('2d');
    const art = ctx && paint(ctx);
    let target = 0;
    let position = 0;
    let velocity = 0;
    let previous = null;
    let request = 0;
    let width = 0;
    let height = 0;
    const [action, off, on] = demo.labels;
    button.textContent = action;
    status.textContent = off;

    function render() {
      if (!ctx || !width || !height) return;
      const scale = Math.min(width / 480, height / 320);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(scale, 0, 0, scale, (width - 480 * scale) / 2, (height - 320 * scale) / 2);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 480, 320);
      ctx.clip();
      demo.draw(ctx, art, position, api.intensity);
      ctx.restore();
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.round(rect.width * density);
      height = Math.round(rect.height * density);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      render();
    }

    function tick(now) {
      request = 0;
      const dt = previous === null ? 0 : Math.min((now - previous) / 1000, 0.04) * api.speed;
      previous = now;
      const physics = demo.physics;
      if (physics) {
        const [stiffness, damping, limit, restitution] = physics;
        const count = Math.max(1, Math.ceil(dt * 240));
        const step = dt / count;
        steps(count, () => {
          velocity += ((target - position) * stiffness - velocity * damping) * step;
          position += velocity * step;
          if (limit && (position > 1 + limit || position < -limit)) {
            position = clamp(position, -limit, 1 + limit);
            velocity *= -restitution;
          }
        });
        if (Math.abs(target - position) < 0.001 && Math.abs(velocity) < 0.008) {
          position = target;
          velocity = 0;
        }
      } else {
        const distance = target - position;
        const step = dt / demo.seconds;
        position += Math.sign(distance) * Math.min(Math.abs(distance), step);
      }
      render();
      if (position !== target || velocity) request = requestAnimationFrame(tick);
      else previous = null;
    }

    function activate() {
      target = 1 - target;
      button.setAttribute('aria-pressed', String(Boolean(target)));
      status.textContent = target ? on : off;
      api.report(status.textContent);
      if (api.motion && ctx) {
        if (!request) request = requestAnimationFrame(tick);
      } else {
        if (request) cancelAnimationFrame(request);
        request = 0;
        previous = null;
        position = target;
        velocity = 0;
        render();
      }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    button.addEventListener('click', activate);
    resize();
    return () => {
      if (request) cancelAnimationFrame(request);
      observer.disconnect();
      button.removeEventListener('click', activate);
      frame.remove();
    };
  }

  const evidence = {
    board: ['sifu-board-anatomy', 'Printed fragments occupy a shared evidence board'],
    cards: ['life-is-strange-before-the-storm-opening-study', 'A visible frame passes between episode cards'],
    shelf: ['gran-turismo-psp-opening-study', 'The individual object view returns to its shelf'],
    plaza: ['persona-5-royal-opening-study', 'A fixed command row controls reframing of the plaza'],
    nodes: ['wf-desdemona-node-brief', 'The mission brief leaves neighbouring nodes visible'],
    map: ['alien-isolation-map-anatomy', 'Circuit-like outlines and objective rings share a map'],
    skills: ['clair-obscur-expedition-33-skills-anatomy', 'Connected diamonds distinguish selectable nodes'],
    cuts: ['arkham-origins-ambient-cuts-and-menu-return', 'The selection band stays in place across a shot change'],
    roof: ['batman-arkham-vr-opening-study', 'Turning away from the rooftop title removes it from view'],
    route: ['sega-rally-revo-psp-gamebox-controls', 'The course trace is distinct from the speed instrument'],
    mist: ['silent-hill-origins-psp-gamebox-controls', 'The camera follows a figure through a misty street'],
    court: ['virtua-tennis-world-tour-psp-gamebox-controls', 'The full court stays visible as four players move'],
    ledge: ['tomb-raider-legend-psp-gamebox-controls', 'Several views show the same carved corner'],
    cutIn: ['tenchu-shadow-assassins-psp-gamebox-controls', 'The wide context view cuts to a closer view'],
    rail: ['soulcalibur-broken-destiny-psp-gamebox-controls', 'Player rails stay stable when the fighters exchange sides'],
    roster: ['cvs2-diamond-roster-team-slots', 'The large preview and diamond roster occupy separate zones']
  };

  function register(group, id, name, source, adaptation, use, ground, labels, timing, draw) {
    const [evidenceId, observation] = evidence[source];
    const demo = { ground, labels, draw, seconds: timing, physics: Array.isArray(timing) ? timing : null };
    window.register({
      id, group, name, evidence: evidenceId,
      principle: 'Observed: ' + observation + '. Adapted: ' + adaptation + '.',
      use,
      mount(root, api) { return mount(root, api, demo); }
    });
  }

  const transition = (...args) => register('Transitions', ...args);
  const camera = (...args) => register('Cameras', ...args);

  transition('letterpress-drop', 'Letterpress', 'board', 'A sprung plate prints a permanent impression', 'Confirm an operation with a tangible receipt', '#302420',
    ['Cycle the press', 'Block uninked', 'Impression pulled'], [130, 13, 0.11, 0.36], (ctx, a, p) => {
      a.rect('#483128', 40, 48, 400, 223);
      steps(12, i => a.line('#56382b', 1, [40, 55 + i * 18], [440, 59 + i * 18]));
      a.rect('#c0aa83', 158, 161, 165, 97);
      a.rect('#e6d7ae', 166, 154, 150, 95);
      if (p > 0.79) {
        a.disc('#983e32', 241, 201, 28);
        a.poly('#edddba', [225, 209], [242, 177], [259, 209], [242, 201]);
      }
      a.rect('#766557', 228, 42, 24, 125);
      const y = 60 + p * 66;
      a.poly('#a67b4c', [145, y], [326, y], [342, y + 15], [160, y + 15]);
      a.rect('#764a32', 160, y + 15, 182, 24);
      a.rect('#431d1a', 180, y + 39, 143, 8);
    });

  transition('archive-curl', 'Archive curl', 'board', 'A bound field note bends strip by strip over its spine', 'Turn between adjacent document plates', '#2b3330',
    ['Turn the folio', 'Canopy plate', 'Root plate'], 0.88, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.rect('#815647', 50, 72, 380, 184);
      function page(x, w, back, shade) {
        a.rect(back ? '#d3bc90' : '#e8dcaf', x, 79, w, 168);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, 80, w, 165);
        ctx.clip();
        a.line(back ? '#744d3a' : '#465a40', 3, [330, 223], [326, 172], [347, 116]);
        steps(6, i => {
          const y = 124 + i * 15;
          if (back) a.line('#845747', 1.5, [326, y], [310 - i * 4, y + 12], [285 - i * 3, y + 24]);
          else a.disc('#668861', 336 + (i % 2 ? 17 : -17), y, 17, 5);
        });
        a.rect('rgba(48,28,19,' + shade + ')', x, 79, w, 168);
        ctx.restore();
      }
      a.rect('#c3b389', 58, 79, 182, 168);
      page(240, 182, true, 0);
      steps(32, i => {
        const u = i / 32;
        const edge = t => 240 + t * 182 * Math.cos(pi * p + bell(p) * t * intensity * 0.48);
        const x = edge(u), next = edge((i + 1) / 32);
        page(Math.min(x, next), Math.abs(x - next) + 0.65, next < x, bell(p) * u * 0.43);
      });
      a.line('#78694d', 2, [240, 79], [240, 247]);
    });

  transition('buoy-inertia', 'Buoy inertia', 'route', 'A weighted float coasts against the berth stops', 'Show mass and travel limits in a bounded control', '#183438',
    ['Shift the mooring', 'West berth', 'East berth'], [38, 5, 0.10, 0.38], (ctx, a, p, intensity) => {
      a.rect('#205052', 0, 119, 480, 160);
      steps(13, i => a.line('#4f7771', 1, [i * 49 % 145, 132 + i * 10], [378 + i * 13 % 89, 138 + i * 10]));
      steps(2, i => {
        const x = 64 + i * 352;
        a.rect('#8c6e4b', x - 6, 94, 12, 139);
        a.rect('#cead75', x - 9, 93, 18, 12);
      });
      const x = mix(104, 376, p);
      a.line('#ddbd83', 2, [64, 149], [x, 169 + intensity * bell(p) * 25], [416, 149]);
      a.disc('#112e32', x + 8, 215, 31, 6);
      a.poly('#e4a55f', [x - 27, 184], [x - 15, 152], [x + 13, 152], [x + 28, 183], [x + 14, 209], [x - 15, 209]);
      a.rect('#d95d42', x - 22, 175, 44, 10);
      a.disc('#ffdf9c', x, 149, 7);
    });

  transition('tram-switchback', 'Switchback', 'route', 'A tram follows the route tangent through a cut', 'Transfer a token along a visible route', '#273c39',
    ['Switch tram station', 'Lower station', 'Upper station'], 1.15, (ctx, a, raw) => {
      const route = t => [70 + 340 * t, 218 - t * 128 + 38 * Math.sin(t * pi * 2)];
      steps(9, i => a.line('#456257', 2, [0, 159 + i * 18], [147, 179 + i * 17], [377, 27 + i * 17], [480, 48 + i * 18]));
      const points = Array.from({length: 49}, (_, i) => route(i / 48));
      a.line('#132827', 17, ...points);
      a.line('#b4b496', 1.5, ...points);
      steps(22, i => {
        const [x, y] = route(i / 21);
        a.line('#aa9370', 2, [x - 3, y - 5], [x + 3, y + 5]);
      });
      const p = smooth(raw);
      const [x, y] = route(p);
      const [xx, yy] = route(p + 0.002);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(yy - y, xx - x));
      a.rect('#df9157', -22, -24, 44, 23);
      a.rect('#edc292', -25, -27, 50, 5);
      steps(3, i => a.rect('#2c4142', -16 + 12 * i, -19, 8, 9));
      ctx.restore();
    });

  transition('spillway-hinge', 'Spillway hinge', 'ledge', 'A counterweighted gate rotates from its top axle', 'Preview a gate state before confirming a lock', '#343734',
    ['Cycle spillway', 'Gate sealed', 'Gate raised'], 0.82, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.rect('#455b54', 100, 70, 280, 210);
      steps(9, i => a.line('#639282', 2, [112, 178 + i * 10], [357, 179 + i * 10]));
      a.rect('#a18a6f', 82, 52, 43, 237);
      a.rect('#a18a6f', 355, 52, 43, 237);
      const angle = p * pi * 0.64 + bell(p) * intensity * 0.13;
      const dx = Math.sin(angle) * 47, dy = Math.cos(angle) * 135;
      a.poly('#923f2d', [125, 90], [355, 90], [355 + dx, 90 + dy], [125 + dx, 90 + dy]);
      steps(8, i => a.line('#d38555', 2, [137 + 28 * i, 93], [137 + 28 * i + dx, 90 + dy]));
      a.line('#ffd18b', 7, [105, 90], [376, 90]);
    });

  transition('lantern-iris', 'Lantern iris', 'map', 'A moving aperture exposes a specimen inside a fixed instrument', 'Concentrate attention on a single inspection region', '#231f28',
    ['Toggle inspection lamp', 'Lamp shuttered', 'Quartz illuminated'], 0.82, (ctx, a, raw) => {
      const p = smooth(raw);
      a.disc('#45363d', 240, 160, 128);
      a.arc('#b99a6a', 2, 240, 160, 122);
      ctx.save();
      ctx.beginPath();
      ctx.arc(240, 160, 107 * p, 0, 2 * pi);
      ctx.clip();
      a.disc('#f4c981', 240, 160, 109);
      a.poly('#745b8a', [184, 213], [200, 128], [246, 86], [267, 144], [300, 126], [308, 211], [266, 232]);
      a.poly('#d2b7cb', [200, 128], [246, 86], [231, 171], [184, 213]);
      a.poly('#a488ac', [231, 171], [267, 144], [300, 126], [266, 232]);
      ctx.restore();
      steps(7, i => {
        ctx.save();
        ctx.translate(240, 160);
        ctx.rotate(i * 2 * pi / 7 + p * 0.5);
        a.line('#83665d', 1.5, [p * 107, 0], [94, 57]);
        ctx.restore();
      });
    });

  transition('wool-curtain', 'Wool curtain', 'cuts', 'A pinned curtain compresses into weighted folds', 'Reveal a complete view behind a material boundary', '#392433',
    ['Draw the curtain', 'Curtain drawn', 'Stage exposed'], 1, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.rect('#583d4e', 56, 50, 369, 224);
      a.disc('#f2bc75', 245, 120, 38);
      a.poly('#202b3c', [56, 236], [132, 148], [184, 221], [277, 135], [425, 261], [425, 273], [56, 273]);
      function point(i, v) {
        const u = i / 24;
        return [56 + u * mix(369, 62, p) + v * bell(p) * Math.sin(u * 23 - v * 4) * 17 * intensity,
          53 + v * 218 + v * v * p * Math.sin(u * 28) * 11];
      }
      steps(24, i => {
        const points = Array.from({length: 9}, (_, j) => point(i, j / 8));
        for (let j = 8; j >= 0; j--) points.push(point(i + 1, j / 8));
        a.poly(['#702a45', '#8f3d54', '#a24c5f', '#542239'][i % 4], ...points);
      });
      a.line('#c79a65', 5, [43, 48], [438, 48]);
    });

  transition('matchbox-latch', 'Matchbox latch', 'shelf', 'A drawer first loads its detent, then clears it', 'Signal that a compact compartment has unlatched', '#403229',
    ['Toggle match drawer', 'Drawer latched', 'Matches exposed'], 0.7, (ctx, a, raw, intensity) => {
      const p = smooth((raw - 0.15) / 0.85) - Math.sin(pi * clamp(raw / 0.15)) * 0.09 * intensity;
      const x = 132 + 135 * p;
      a.rect('#af7345', x, 112, 173, 107);
      a.rect('#724426', x + 7, 119, 156, 89);
      steps(8, i => {
        a.line('#d8b471', 3, [x + 18, 130 + i * 10], [x + 147, 135 + i * 9]);
        a.disc('#b74736', x + 146, 135 + i * 9, 5);
      });
      a.rect('#e4b77b', 83, 93, 180, 135);
      a.rect('#bc6a46', 91, 102, 160, 115);
      a.arc('#f5d990', 1.6, 170, 158, 42);
      a.poly('#efc77c', [170, 122], [193, 174], [171, 166], [149, 174]);
    });

  transition('ferrofluid-mask', 'Ferrofluid mask', 'map', 'A threshold over a scalar field makes disconnected islands merge', 'Reveal an underlying technical layer', '#1d282b',
    ['Toggle magnetic field', 'Flux hidden', 'Flux mapped'], 0.94, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.rect('#283438', 55, 50, 370, 220);
      steps(46, row => steps(74, column => {
        const x = (column - 36.5) / 36.5, y = (row - 22.5) / 22.5;
        const sample = clamp(0.21 + (x * x + y * y) * 0.33 +
          Math.sin(x * 13 + y * 4) * Math.cos(y * 12) * 0.12 * intensity, 0.04, 0.97);
        if (p >= sample) {
          a.rect(p - sample < 0.085 && p < 1 ? '#f2bd77' : (row + column) % 5 ? '#417c74' : '#6fa997',
            55 + 5 * column, 50 + 4.78 * row, 5, 4.8);
        }
      }));
      a.arc('#d5b883', 2, 189, 159, 24);
      a.arc('#d5b883', 2, 291, 159, 24);
    });

  transition('pendulum-token', 'Pendulum token', 'skills', 'Gravity-like swing carries a seal between two anchors', 'Move an active marker while preserving its attachment', '#202f31',
    ['Swing the brass seal', 'Anchor west', 'Anchor east'], [84, 8], (ctx, a, p, intensity) => {
      a.rect('#46534c', 73, 61, 334, 189);
      a.arc('#81907a', 1.5, 240, 78, 162, 0.83, 2.31);
      const angle = (p - 0.5) * mix(1.22, 1.64, intensity / 1.5);
      const x = 240 + Math.sin(angle) * 162, y = 78 + Math.cos(angle) * 162;
      a.disc('#d0ac66', 240, 78, 14);
      a.line('#d0ac66', 3, [240, 78], [x, y]);
      a.poly('#e8be71', [x, y - 24], [x + 19, y], [x, y + 24], [x - 19, y]);
      a.arc('#795634', 2, x, y, 7);
    });

  transition('enamel-tiles', 'Enamel tiles', 'roster', 'A diagonal cascade flips individually hinged tiles', 'Exchange a mosaic for its reverse side', '#343a40',
    ['Flip the mosaic', 'Heron face', 'Reed face'], 0.92, (ctx, a, raw) => {
      a.rect('#a88560', 99, 63, 282, 194);
      steps(24, i => {
        const col = i % 6, row = Math.floor(i / 6);
        const p = smooth((raw - (col + row) * 0.035) / 0.72);
        const cos = Math.cos(pi * p);
        const x = 125 + col * 46, y = 69 + row * 46;
        const w = 42 * Math.abs(cos);
        const cell = cos >= 0
          ? (col === row || (row === 2 && col > 1) ? '#efe2ce' : '#527685')
          : (col % 2 === 0 && row > 0 ? '#c0ad6a' : '#3d624e');
        a.poly(cell, [x - w/2, y], [x + w/2, y + bell(p) * 7], [x + w/2, y + 41], [x - w/2, y + 41 - bell(p) * 7]);
      });
    });

  transition('survey-scanline', 'Survey scanline', 'map', 'A sweep replaces only the terrain already surveyed', 'Show the boundary between pending and acquired regions', '#272e36',
    ['Toggle survey pass', 'Elevation pass', 'Water-table pass'], 1.05, (ctx, a, raw) => {
      const x = mix(38, 442, smooth(raw));
      a.rect('#333c40', 38, 60, 404, 201);
      function trace(color, sign) {
        steps(12, i => a.line(color, 1.4,
          ...Array.from({length: 31}, (_, j) => [38 + j * 13.5, 87 + i * 12 + Math.sin(j * 0.31 + i * 0.18) * sign * 17])));
      }
      trace('#c4a670', 1);
      ctx.save();
      ctx.beginPath();
      ctx.rect(38, 61, x - 38, 198);
      ctx.clip();
      a.rect('#243b48', 38, 60, 404, 201);
      trace('#84b5bc', -1);
      ctx.restore();
      if (raw > 0 && raw < 1) {
        a.rect('#83d2cf38', x - 12, 61, 12, 198);
        a.line('#c6fff1', 2, [x, 61], [x, 259]);
      }
    });

  transition('opera-wings', 'Opera wings', 'cuts', 'Opposing flats slide on separate tracks across a fixed proscenium', 'Switch stage flats while retaining a reference frame', '#3b2826',
    ['Change the scenery', 'Orchard backdrop', 'Foundry backdrop'], 0.85, (ctx, a, raw) => {
      const p = smooth(raw);
      a.rect('#7d4834', 50, 65, 380, 187);
      steps(4, i => {
        a.rect('#292b31', 93 + i * 80, 114 - i * 9, 20, 138);
        a.poly('#dc8551', [84 + i * 80, 252], [84 + i * 80, 201], [100 + i * 80, 181], [118 + i * 80, 201], [118 + i * 80, 252]);
      });
      steps(2, i => {
        const x = 50 + i * 190 + (i ? 1 : -1) * p * 195;
        a.rect('#719076', x, 65, 190, 187);
        steps(3, j => {
          a.rect('#67463b', x + 27 + j * 61, 142 + 9 * j, 8, 110);
          a.disc('#3d5d44', x + 30 + j * 61, 129 + j * 10, 30, 39);
        });
      });
      a.rect('#422626', 0, 55, 50, 207);
      a.rect('#422626', 430, 55, 50, 207);
      a.rect('#c69564', 46, 247, 388, 8);
    });

  transition('swatch-fan', 'Swatch fan', 'cards', 'Independent swatches rotate around a visible common rivet', 'Expose options without losing their shared origin', '#413543',
    ['Toggle the dye fan', 'Swatches stacked', 'Swatches spread'], 0.72, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      const colors = ['#678774', '#a1a66a', '#dfab73', '#ce7973', '#82688b', '#516681'];
      steps(colors.length, i => {
        ctx.save();
        ctx.translate(240, 244);
        ctx.rotate((i - 2.5) * p * mix(0.27, 0.45, intensity / 1.5));
        a.rect('#e2cfaa', -26, -174, 52, 182);
        a.rect(colors[i], -21, -167, 42, 147);
        steps(5, j => a.line('#f9edca66', 1.5, [-16, -150 + j * 25], [16, -150 + j * 25]));
        ctx.restore();
      });
      a.disc('#ad854f', 240, 241, 8);
      a.disc('#543e30', 240, 241, 2);
    });

  transition('weavers-zip', 'Weaver’s zip', 'board', 'Teeth mesh in order with a slider at the join', 'Close two related panels with a traceable seam', '#283d46',
    ['Toggle the seam', 'Seam open', 'Seam joined'], 0.94, (ctx, a, raw) => {
      const p = smooth(raw);
      const cursor = mix(53, 266, p);
      steps(27, i => {
        const y = 53 + i * 8;
        const gap = smooth((y - cursor) / 53) * 54;
        a.rect('#406c78', 60, y, 176 - gap, 8.4);
        a.rect('#82a098', 244 + gap, y, 176 - gap, 8.4);
        a.rect('#d2ae75', 235 - gap, y + 1, 7, 4);
        a.rect('#bc935e', 239 + gap, y + 4, 7, 4);
      });
      a.poly('#e0c393', [226, cursor - 9], [254, cursor - 9], [249, cursor + 14], [230, cursor + 14]);
      a.arc('#4a4b43', 2, 240, cursor, 4);
    });

  transition('cyanotype-drain', 'Cyanotype drain', 'map', 'A sloshing waterline separates two pigment states', 'Reveal a layer whose progress has a clear boundary', '#152c44',
    ['Cycle the rinse', 'Plate immersed', 'Print rinsed'], 1.15, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.rect('#d6d0aa', 104, 52, 272, 218);
      function fern(color) {
        a.line(color, 4, [158, 234], [210, 177], [282, 103], [311, 76]);
        steps(9, i => {
          const x = 179 + i * 14, y = 209 - i * 14;
          a.line(color, 1.6, [x - 19 - (8 - i) * 3, y - 24], [x, y], [x + 34, y + 7]);
        });
      }
      fern('#335784');
      ctx.save();
      const edge = Array.from({length: 29}, (_, i) => [104 + i * 9.72,
        mix(52, 270, p) + 12 * bell(p) * intensity * Math.sin(i * 0.35 + p * 7)]);
      ctx.beginPath();
      edge.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.lineTo(376, 270);
      ctx.lineTo(104, 270);
      ctx.closePath();
      ctx.clip();
      a.rect('#244369', 104, 52, 272, 218);
      fern('#d0d6bd');
      ctx.restore();
      if (raw > 0 && raw < 1) a.line('#8fb5be', 2, ...edge);
    });

  transition('reed-shutters', 'Reed shutters', 'rail', 'Fixed slat pivots reveal a light source through staggered gaps', 'Expose a view in segmented shutter motion', '#383834',
    ['Tilt the blinds', 'Window shaded', 'Window open'], 0.8, (ctx, a, raw) => {
      a.rect('#bd8456', 70, 65, 340, 190);
      a.disc('#ffdc9f', 315, 124, 36);
      a.poly('#754b4c', [70, 213], [158, 149], [217, 207], [306, 170], [410, 229], [410, 255], [70, 255]);
      steps(11, i => {
        const p = smooth((raw - 0.024 * i) / 0.76);
        const y = 69 + i * 17.3, h = mix(17.4, 2.5, p);
        a.rect('#523b32', 70, y - h/2, 340, h);
        a.line('#af8f63', 1, [70, y - h/2], [410, y - h/2]);
      });
      a.line('#604b39', 5, [70, 255], [70, 63], [410, 63], [410, 255], [70, 255]);
    });

  transition('blueprint-unfold', 'Blueprint unfold', 'nodes', 'A map grows from one panel by opening alternating folds', 'Expand an overview from a compact preview', '#26364a',
    ['Toggle blueprint folds', 'Plot folded', 'Floor plan unfolded'], 0.95, (ctx, a, raw) => {
      function panel(x, y, w, h, index) {
        a.rect(index % 2 ? '#466783' : '#355471', x, y, w, h);
        if (w < 5 || h < 5) return;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w / 103, h / 86);
        a.line('#adcbd0', 1.6, [9, 65], [9, 19], [43, 19], [43, 34], [88, 34], [88, 67], [9, 67]);
        a.arc('#93bbbe', 1.2, 69, 51, 9);
        ctx.restore();
      }
      const width = 103 * smooth(raw / 0.66), height = 86 * smooth((raw - 0.35) / 0.65);
      panel(189, 117, 103, 86, 0);
      panel(189 - width, 117, width, 86, 1);
      panel(292, 117, width, 86, 1);
      panel(189 - width, 203, width, height, 0);
      panel(189, 203, 103, height, 1);
      panel(292, 203, width, height, 0);
    });

  transition('potters-wheel', 'Potter’s wheel', 'ledge', 'A section profile morphs around a fixed throwing axis', 'Preview two shapes of the same editable object', '#573c31',
    ['Toggle vessel profile', 'Shallow bowl', 'Tall jar'], 0.86, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.disc('#8e7360', 240, 244, 114, 18);
      const points = Array.from({length: 24}, (_, i) => {
        const u = i / 23;
        const r = mix(36 + 69 * Math.pow(u, 0.7), 33 + 52 * Math.sin(u * pi * 0.91) ** 2, p)
          + bell(p) * 11 * Math.sin(u * pi) * intensity;
        return [r, 238 - u * mix(65, 152, p)];
      });
      a.poly('#ba7958', ...points.map(([r,y]) => [240+r,y]), ...points.slice().reverse().map(([r,y]) => [240-r,y]));
      points.filter((_, i) => i % 4 === 0).forEach(([r,y]) => a.arc('#d7956c', 1, 240, y, r * 0.25, 0, pi));
      const [r, y] = points[23];
      a.disc('#ebaa7b', 240, y, r, 12);
      a.disc('#683a2b', 240, y + 0.5, r * 0.86, 7);
    });

  transition('postcard-register', 'Postcard register', 'cards', 'A shared landmark stays registered through a size and crop change', 'Move from a collection thumbnail to a readable detail', '#3c444b',
    ['Toggle postcard detail', 'Print tray', 'Lighthouse print'], 0.75, (ctx, a, raw) => {
      const p = smooth(raw);
      steps(3, i => {
        ctx.save();
        ctx.globalAlpha = 1 - p;
        a.rect('#cfc4a8', 49 + 129 * i, 113, 116, 88);
        a.rect(i === 0 ? '#b19170' : '#77907b', 55 + 129 * i, 119, 104, 74);
        ctx.restore();
      });
      const x = mix(307, 92, p), y = mix(113, 62, p), scale = mix(1, 2.55, p);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      a.rect('#e9dec0', 0, 0, 116, 88);
      a.rect('#9da9ac', 6, 6, 104, 73);
      a.poly('#456566', [6, 49], [50, 48], [83, 57], [110, 52], [110, 79], [6, 79]);
      a.poly('#e9d3ad', [67, 61], [70, 28], [78, 28], [82, 61]);
      a.rect('#692e2e', 68, 25, 12, 7);
      a.poly('#984c40', [67, 25], [74, 18], [81, 25]);
      ctx.restore();
    });

  transition('salt-crystallize', 'Salt crystallize', 'skills', 'A seeded front grows outward along the sample lattice', 'Animate a result propagating across connected points', '#303753',
    ['Toggle crystallization', 'Brine only', 'Crystal lattice'], 1.02, (ctx, a, raw) => {
      const p = smooth(raw);
      a.disc('#4c5270', 240, 164, 122);
      a.arc('#c1a7bb', 3, 240, 164, 125);
      steps(6, branch => {
        ctx.save();
        ctx.translate(240, 164);
        ctx.rotate(branch * pi / 3);
        a.line('#f0d5db', 3, [0, 0], [0, -106 * p]);
        steps(4, i => {
          const start = 23 + i * 19;
          const end = smooth((106 * p - start) / 22) * 19;
          if (end) a.line('#c9b7e1', 2, [-end, -start - end], [0, -start], [end, -start - end]);
        });
        ctx.restore();
      });
      a.disc('#e6cad7', 240, 164, 4);
    });

  transition('flip-clock-cam', 'Flip clock cam', 'rail', 'Two half faces exchange at the hinge midpoint', 'Change a discrete reading with a legible handoff', '#312d32',
    ['Toggle tide reading', 'Low tide reading', 'High tide reading'], 0.66, (ctx, a, raw) => {
      const p = smooth(raw);
      a.rect('#775b51', 119, 85, 242, 151);
      function face(high, half, size) {
        ctx.save();
        ctx.translate(240, 160);
        ctx.scale(1, size);
        ctx.beginPath();
        ctx.rect(-105, half === 0 ? -66 : 0, 210, 66);
        ctx.clip();
        a.rect('#222b30', -105, -66, 210, 132);
        a.rect('#77a7a5', -86, high ? -36 : 27, 172, high ? 91 : 28);
        a.disc('#edc282', 42, -38, 11);
        ctx.restore();
      }
      face(true, 0, 1);
      face(false, 1, 1);
      if (p <= 0.5) face(false, 0, Math.cos(p * pi));
      else face(true, 1, -Math.cos(p * pi));
      a.line('#b38b67', 2, [130, 160], [350, 160]);
    });

  transition('silk-knot-release', 'Silk knot', 'nodes', 'A crossing loosens into two tensioned cords', 'Express a reversible disconnect between two endpoints', '#37413a',
    ['Toggle cord linkage', 'Cords linked', 'Cords released'], 0.9, (ctx, a, raw, intensity) => {
      const p = smooth(raw), drift = bell(p) * intensity * 16;
      steps(2, i => {
        const sign = i ? -1 : 1;
        const points = Array.from({length: 41}, (_, j) => {
          const u = j / 40;
          return [78 + u * 324, 160 + sign * (mix(58 * Math.cos(2 * pi * u), 65, p) + Math.sin(u * pi) * drift)];
        });
        a.line('#26312a', 12, ...points);
        a.line(i ? '#d7b881' : '#bd7464', 7, ...points);
        a.line('#f9ddb87a', 1, ...points.map(([x,y]) => [x,y-2]));
        a.disc('#e3cda0', ...points[0], 10);
        a.disc('#e3cda0', ...points[40], 10);
      });
    });

  transition('gasket-seat', 'Gasket seat', 'shelf', 'An elastic seal squashes against a hard mounting lip', 'Show an assembly reaching its physical stop', '#283c3e',
    ['Cycle the seal', 'Gasket lifted', 'Gasket seated'], [115, 11, 0.13, 0.3], (ctx, a, p, intensity) => {
      a.disc('#688280', 240, 213, 137, 54);
      a.disc('#263231', 240, 203, 107, 34);
      a.disc('#526963', 240, 205, 81, 23);
      const compression = Math.max(0, p - 0.88) * intensity;
      const y = mix(94, 194, clamp(p, -0.1, 0.92));
      a.disc('#bd6b4d', 240, y, 103 + compression * 65, 39 - compression * 38);
      a.disc('#283c3e', 240, y - 3, 83 + compression * 42, 27 - compression * 24);
      if (p > 0.72) a.disc('#526963', 240, y + 8, 67, 15);
      steps(4, i => a.disc('#c0b08c', 135 + i * 69, 232 + (i % 3 ? 8 : 0), 5));
    });

  transition('quilt-interleave', 'Quilt interleave', 'roster', 'Warp and weft exchange through alternating crossings', 'Compare two spatial arrangements with a stable patch boundary', '#42313a',
    ['Toggle the weave', 'Warp on top', 'Weft on top'], 0.84, (ctx, a, raw) => {
      a.rect('#b18278', 97, 65, 286, 191);
      steps(54, i => {
        const col = i % 9, row = Math.floor(i / 9);
        const p = smooth((raw - (col + row) * 0.016) / 0.79);
        const x = 102 + col * 31, y = 68 + row * 31;
        const warp = '#d1a365', weft = '#6b929a';
        a.rect('#593e49', x, y, 31, 31);
        a.rect(weft, x, y + 5, 31, 21);
        a.rect(warp, x + 5, y, 21, 31);
        const width = ((row + col) % 2 ? 1 - p : p) * 31;
        a.rect(weft, x, y + 5, width, 21);
        a.line('#ebc9a360', 1, [x + 7, y + 2], [x + 7, y + 30]);
      });
    });

  const minus = (a, b) => a.map((value, i) => value - b[i]);
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const cross = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a];
  const unit = v => v.map(value => value / Math.hypot(...v));

  function face(list, color, ...points) {
    list.push({color, points});
  }

  function floor(list, color, x, z, w, d, y = 0) {
    face(list, color, [x,y,z], [x+w,y,z], [x+w,y,z+d], [x,y,z+d]);
    list[list.length - 1].ground = true;
  }

  function box(list, colors, x, y, z, w, h, d) {
    const [top, front, side] = colors;
    const X = x+w, Y = y+h, Z = z+d;
    face(list, top, [x,Y,z], [X,Y,z], [X,Y,Z], [x,Y,Z]);
    face(list, front, [x,y,z], [X,y,z], [X,Y,z], [x,Y,z]);
    face(list, front, [X,y,Z], [x,y,Z], [x,Y,Z], [X,Y,Z]);
    face(list, side, [x,y,Z], [x,y,z], [x,Y,z], [x,Y,Z]);
    face(list, side, [X,y,z], [X,y,Z], [X,Y,Z], [X,Y,z]);
  }

  function octahedron(list, colors, x, y, z, w, h) {
    const ring = [[x+w,y,z], [x,y,z+w], [x-w,y,z], [x,y,z-w]];
    steps(4, i => {
      face(list, colors[i % 3], [x,y+h,z], ring[i], ring[(i+1)%4]);
      face(list, colors[(i+1) % 3], [x,y-h,z], ring[(i+1)%4], ring[i]);
    });
  }

  function project(ctx, a, faces, eye, target, options = {}) {
    const {lens = 310, orthographic = 0, roll = 0, focus, viewport = [0,0,480,320]} = options;
    const forward = unit(minus(target, eye));
    const right = unit(cross(forward, [0,1,0]));
    const up = cross(right, forward);
    const [vx, vy, vw, vh] = viewport;
    const near = 0.16;
    const cos = Math.cos(roll), sin = Math.sin(roll);
    const projected = faces.map(({color, points, ground = false}) => {
      const vertices = points.map(point => {
        const relative = minus(point, eye);
        return [dot(relative, right), dot(relative, up), dot(relative, forward)];
      });
      const clipped = [];
      vertices.forEach((point, i) => {
        const past = vertices[(i + vertices.length - 1) % vertices.length];
        if ((point[2] >= near) !== (past[2] >= near)) {
          const t = (near - past[2]) / (point[2] - past[2]);
          clipped.push([mix(past[0], point[0], t), mix(past[1], point[1], t), near]);
        }
        if (point[2] >= near) clipped.push(point);
      });
      if (clipped.length < 3) return null;
      return {
        color, ground,
        depth: clipped.reduce((sum, point) => sum + point[2], 0) / clipped.length,
        points: clipped.map(([x,y,z]) => {
          const scale = mix(lens / z, 38, orthographic);
          return [vx + vw/2 + (x*cos - y*sin) * scale, vy + vh/2 - (y*cos + x*sin) * scale];
        })
      };
    }).filter(Boolean).sort((a, b) => {
      if (a.ground && b.ground) return 0;
      return Number(b.ground) - Number(a.ground) || b.depth - a.depth;
    });
    ctx.save();
    ctx.beginPath();
    ctx.rect(...viewport);
    ctx.clip();
    let blur = 0;
    projected.forEach(({color, depth, points}) => {
      const amount = focus === undefined ? 0 : Math.floor(Math.min(5, Math.abs(depth - focus) * 1.3));
      if (amount !== blur) {
        blur = amount;
        ctx.filter = blur ? 'blur(' + blur + 'px)' : 'none';
      }
      a.poly(color, ...points);
    });
    ctx.restore();
  }

  const stone = ['#c7b190', '#aa886b', '#7c6357'];
  const copper = ['#e4a46b', '#ad6447', '#79413b'];
  const blue = ['#a3c3c2', '#5e909b', '#426374'];
  const wood = ['#ae8359', '#886044', '#684836'];

  camera('kiln-orbit', 'Kiln orbit', 'ledge', 'The eye arcs around a fixed kiln while the chimney stays framed', 'Inspect the back of a three-dimensional object', '#3e4a50',
    ['Orbit the kiln', 'Loading side', 'Chimney side'], 1.18, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      const scene = [];
      floor(scene, '#777d73', -8, -8, 16, 16);
      box(scene, stone, -1.9, 0, -1.2, 3.8, 1.8, 2.4);
      box(scene, copper, -1.65, 1.8, -1.05, 3.3, 0.35, 2.1);
      box(scene, stone, 0.78, 2.15, -0.4, 0.64, 1.8, 0.76);
      box(scene, ['#422e2b','#3b2c29','#4d3730'], -0.65, 0.13, 1.21, 1.3, 0.9, 0.035);
      steps(4, i => box(scene, copper, -3.4 + i * 0.45, 0, 1.8, 0.34, 0.28 + (i%2)*0.24, 0.32));
      const angle = mix(0.45, 2.3, p) + p * (intensity-1) * 0.35;
      project(ctx, a, scene, [Math.sin(angle)*8, 4.1, Math.cos(angle)*8], [0,1.6,0]);
    });

  camera('ferry-sidecar', 'Ferry sidecar', 'mist', 'A parallel camera follows the ferry while pilings pass at different depths', 'Follow a subject without rotating the horizon', '#324e58',
    ['Cross the channel', 'Ferry at south pier', 'Ferry at north pier'], 1.25, (ctx, a, raw) => {
      const p = smooth(raw);
      const scene = [];
      const x = mix(-3.9, 3.9, p);
      floor(scene, '#4c737b', -19, -8, 38, 21);
      steps(16, i => floor(scene, '#73a4a3', (i * 7 % 17) - 8, -4 + i * 0.77, 1.5 + i%3, 0.035, 0.01));
      steps(8, i => box(scene, wood, -8 + 2.2*i, 0, i%2 ? 2.4 : -3.4, 0.28, 1, 0.28));
      box(scene, copper, x-1.55, 0.04, -0.53, 3.1, 0.35, 1.06);
      box(scene, blue, x-0.85, 0.39, -0.48, 1.55, 0.65, 0.96);
      box(scene, stone, x+0.2, 1.04, -0.28, 0.24, 0.5, 0.23);
      project(ctx, a, scene, [x+0.7,3.05,7.8], [x,0.64,0]);
    });

  camera('observatory-pan', 'Observatory pan', 'roof', 'A tripod pans from one dome to another around its own nodal point', 'Inspect adjacent subjects from a fixed station', '#26364d',
    ['Pan the observatory', 'Western dome framed', 'Eastern dome framed'], 1.05, (ctx, a, raw, intensity) => {
      const scene = [];
      floor(scene, '#504c58', -13, -8, 25, 17);
      steps(2, i => {
        const x = -4.5 + 9*i;
        box(scene, stone, x-1.5, 0,-1.2,3,1.2,2.4);
        steps(8, j => {
          const u = j*pi/4, v = (j+1)*pi/4;
          face(scene, j%2 ? '#66849e' : '#8da5ae', [x,3,0], [x+Math.cos(u)*1.51,1.2,Math.sin(u)*1.15], [x+Math.cos(v)*1.51,1.2,Math.sin(v)*1.15]);
        });
      });
      box(scene, copper, -0.16, 0, 2.6, 0.32, 2.8, 0.32);
      project(ctx, a, scene, [0,2.7,7.5], [mix(-4.5,4.5,smooth(raw)),1.4 + bell(raw)*0.2*intensity,0], {lens: 405});
    });

  camera('viaduct-crane', 'Viaduct crane', 'ledge', 'A vertical rise exposes the bridge deck previously occluded by the bank', 'Reveal topology at a higher observation point', '#506a72',
    ['Raise or lower the crane', 'Riverbank view', 'Deck view'], 1.18, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#557f89', -12, -9, 24, 20);
      steps(6, i => box(scene, stone, -6 + i*2.28, 0,-0.6,0.64,2.1,1.2));
      box(scene, wood, -7,2.1,-0.75,14,0.38,1.5);
      steps(12, i => box(scene, copper, -6.7+i*1.18,2.48,0.61,0.14,0.38,0.12));
      box(scene, blue, -1.1,2.48,-0.46,2.4,0.26,0.9);
      box(scene, blue, -0.32,2.74,-0.42,1.27,0.45,0.82);
      project(ctx, a, scene, [4,mix(0.74,9.5,smooth(raw)),10], [0,1.5,0]);
    });

  camera('greenhouse-dolly', 'Greenhouse dolly', 'plaza', 'The camera travels forward between repeated portals at fixed focal length', 'Move into a navigable space using environmental scale cues', '#384c42',
    ['Travel the greenhouse aisle', 'Entrance view', 'Irrigation bench view'], 1.25, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#817052', -5,-10,10,21);
      floor(scene, '#b39a6f', -1,-10,2,21,0.01);
      steps(5, i => {
        const z = -6 + i*3;
        box(scene, blue, -2.52,0,z,0.15,2.9,0.15);
        box(scene, blue, 2.37,0,z,0.15,2.9,0.15);
        box(scene, blue, -2.52,2.9,z,5.04,0.15,0.15);
        steps(2, j => {
          const x = j ? 1.21 : -2.24;
          box(scene, wood, x,0,z-0.75,1.03,0.62,1.28);
          steps(3, k => octahedron(scene, ['#abc279','#729555','#456e4f'], x+0.47,0.9+k%2*0.11,z-0.47+k*0.28,0.29,0.43));
        });
      });
      box(scene, copper, -0.57,0,-7.5,1.14,1.23,0.9);
      project(ctx, a, scene, [0,1.53,mix(9.6,-0.2,smooth(raw))], [0,1.35,-7.8], {lens: 270});
    });

  camera('saltworks-dolly-zoom', 'Saltworks dolly zoom', 'plaza', 'Travel and focal length compensate to hold the central stack size', 'Change depth compression while holding a subject scale', '#6c574e',
    ['Change depth compression', 'Wide perspective', 'Compressed perspective'], 1.1, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#aa8c78', -25,-25,50,40);
      steps(7, i => {
        const x = (i%2 ? 1 : -1) * (2.5 + i*0.62), z = -2-i*1.65;
        box(scene, i%2 ? blue : stone, x,0,z,1.25,1.5+i%3*0.8,1.4);
      });
      box(scene, copper, -0.58,0,-0.12,1.16,2.75,0.24);
      box(scene, stone, -0.8,2.75,-0.28,1.6,0.29,0.56);
      const z = mix(5,13,smooth(raw));
      project(ctx, a, scene, [0,1.46,z], [0,1.46,0], {lens: 49*z});
    });

  camera('glider-bank', 'Glider bank', 'route', 'Horizon roll follows the turn before settling at the new bearing', 'Communicate a directional bank during a route preview', '#586d80',
    ['Bank into the ridge', 'Glider on west bearing', 'Glider on east bearing'], 1.15, (ctx, a, raw, intensity) => {
      const scene = [];
      floor(scene, '#838e80', -22,-28,44,36);
      steps(11, i => {
        const x = -17 + i*3.6, z = -13 - i%3*3;
        face(scene, '#a6a8a0', [x-4,0,z+2], [x,3+i%4,z-3], [x+4,0,z+2]);
        face(scene, '#606f75', [x,3+i%4,z-3], [x+4,0,z+2], [x+3,0,z-6]);
      });
      const p = smooth(raw);
      project(ctx, a, scene, [mix(-2,2,p),3.8,7], [mix(-4,4,p),1.8,-13],
        {roll: bell(raw)*0.42*intensity});
      a.poly('#d5a579', [140,239], [233,224], [240,211], [247,224], [340,239], [245,234], [240,249], [235,234]);
    });

  camera('glasshouse-rack-focus', 'Rack focus', 'cutIn', 'Depth of field moves between two fixed glass objects', 'Shift attention without changing viewpoint', '#303d50',
    ['Switch focus plane', 'Near perfume bottle sharp', 'Far vessel sharp'], 0.84, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#73675f', -9,-9,18,17);
      box(scene, wood, -3.2,0,-2.4,6.4,0.7,4.8);
      box(scene, copper, 0.6,0.7,-1.55,1.25,1.45,0.9);
      box(scene, copper, 0.94,2.15,-1.29,0.56,0.52,0.38);
      box(scene, blue, -1.38,0.7,1.18,0.96,1.08,0.56);
      box(scene, stone, -1.17,1.78,1.31,0.51,0.29,0.3);
      project(ctx, a, scene, [0,2.9,6.25], [0,1.28,0], {focus: mix(5.02,7.7,smooth(raw)), lens: 350});
    });

  camera('snowcat-dead-zone', 'Snowcat dead zone', 'mist', 'A moving subject can traverse a screen margin before the camera follows', 'Keep a tracked view stable during small movement', '#4c6275',
    ['Send the snowcat across', 'Snowcat at west flag', 'Snowcat at east flag'], 1.3, (ctx, a, raw) => {
      const scene = [];
      const x = mix(-3.6,5.4,smooth(raw));
      const eyeX = Math.max(0,x-1.55);
      floor(scene, '#adb9bd', -16,-10,32,17);
      steps(12, i => floor(scene,'#8fa2aa',-10+i*1.7,-3+i%4,1,0.12,0.01));
      steps(2, i => {
        const flag = i ? 5.8 : -4;
        box(scene, wood, flag,0,-0.8,0.08,1.8,0.08);
        face(scene,'#bb625b',[flag,1.75,-0.74],[flag+0.62,1.57,-0.74],[flag,1.38,-0.74]);
      });
      box(scene, ['#5f696c','#394344','#272f34'], x-0.78,0.05,0.04,1.56,0.27,0.82);
      box(scene, copper, x-0.58,0.32,0.1,1.16,0.53,0.68);
      box(scene, blue, x+0.07,0.85,0.19,0.47,0.3,0.51);
      project(ctx, a, scene, [eyeX,3,8.8], [eyeX,0.7,0], {lens: 300});
    });

  camera('cave-boom-stop', 'Cave boom stop', 'ledge', 'The retreating camera arm compresses at the arch and raises its view', 'Maintain subject visibility under a camera clearance limit', '#363843',
    ['Test boom clearance', 'Boom short', 'Boom at clearance limit'], [74, 13], (ctx, a, raw, intensity) => {
      const scene = [];
      floor(scene, '#807465', -9,-7,18,18);
      steps(2, i => box(scene, stone, (i ? 2.12 : -3.22),0,3.55,1.1,3.1,0.8));
      box(scene, stone, -3.22,3.1,3.55,6.44,0.94,0.8);
      floor(scene,'#b69977',-1.18,-1.35,2.36,2.7,0.02);
      octahedron(scene, ['#eac58a','#bc7959','#925c62'], 0,1.28,0,0.76,1.08);
      const desired = 2.4 + raw * mix(2.1,3.0,intensity / 1.5);
      const safe = Math.min(desired,3.24);
      project(ctx, a, scene, [0,1.55 + Math.max(0,desired-safe)*0.47,safe], [0,1.28,0], {lens: 200});
      a.line('#d0ac7a', 2, [40,282], [138,282]);
      a.rect('#cc785b', 37 + clamp((desired-2.4)/2.9)*97, 277, 6, 10);
      a.rect('#dec6a3', 37 + (safe-2.4)/2.9*97, 279, 6, 6);
    });

  camera('aqueduct-cut', 'Aqueduct cut', 'cutIn', 'A single editorial cut exchanges overview for a detail angle', 'Reveal an inspection view without simulating travel', '#495f61',
    ['Cut between aqueduct views', 'Aqueduct overview', 'Sluice detail'], 0.3, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#879889', -16,-11,32,22);
      floor(scene, '#668e9a', -1.4,-10,2.8,20,0.02);
      steps(7,i => {
        box(scene, stone, -1.7,0,-8+i*2.4,0.28,0.62,1.8);
        box(scene, stone, 1.42,0,-8+i*2.4,0.28,0.62,1.8);
      });
      box(scene, copper,-1.08,0,-0.24,2.16,1.43,0.25);
      box(scene, wood,-0.12,1.43,-0.4,0.24,0.45,0.56);
      if (raw < 0.5) project(ctx, a, scene, [8,7,10], [0,0.45,0]);
      else project(ctx, a, scene, [2.35,2.1,3.6], [0,0.85,0], {lens: 395});
    });

  camera('foundry-split-view', 'Foundry split view', 'court', 'Independent views open across a dividing line while retaining a common workpiece', 'Compare two work areas simultaneously', '#4b4346',
    ['Toggle second inspection view', 'Single bench view', 'Bench and furnace views'], 0.85, (ctx, a, raw) => {
      const scene = [];
      floor(scene, '#81746b', -10,-9,20,17);
      box(scene, wood, -3.6,0,-0.55,2.4,0.8,1.1);
      box(scene, stone, 1.2,0,-1.0,2.1,2.6,2.0);
      box(scene, copper, 1.63,0.23,1.01,1.25,1.13,0.06);
      octahedron(scene, ['#fec087','#e58b58','#bb5746'], -2.3,1.34,0,0.49,0.54);
      const split = 480 - 240*smooth(raw);
      project(ctx, a, scene, [-4.8,3.2,6.6], [-1.9,0.9,0], {viewport:[0,0,split,320]});
      if (split < 480) {
        a.rect('#53494a',split,0,480-split,320);
        project(ctx, a, scene, [4.7,3,5.1], [2.1,1.23,0], {viewport:[split,0,480-split,320]});
        a.line('#debb97',2,[split,0],[split,320]);
      }
    });

  camera('orchard-plan-view', 'Orchard plan view', 'map', 'A high observation angle flattens perspective into a measured plan', 'Switch between a spatial impression and a layout view', '#52665f',
    ['Toggle orchard plan', 'Perspective survey', 'Orthographic survey'], 1.22, (ctx, a, raw) => {
      const p = smooth(raw);
      const scene = [];
      floor(scene, '#847e63', -5,-3.8,10,7.6);
      steps(5, col => steps(3, row => {
        const x = -3.85+col*1.92, z = -2.25+row*2.25;
        box(scene, wood, x-0.09,0,z-0.1,0.18,0.72,0.2);
        octahedron(scene, ['#a9b478','#7c9865','#577d60'], x,1.02,z,0.5,0.67);
      }));
      project(ctx, a, scene, [mix(5.8,0,p),mix(4.3,11,p),mix(7.1,0.035,p)], [0,0.45,0],
        {lens: 295, orthographic: p * 0.94});
    });

  camera('reef-multiplane', 'Reef multiplane', 'plaza', 'Near coral and distant terrain move at independent depth rates', 'Suggest depth in a low-cost illustrated scene', '#254854',
    ['Glide across the reef', 'Coral shelf', 'Anemone shelf'], 1.14, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      a.disc('#47717b', 306 - p*22, 83, 101, 64);
      steps(3, layer => {
        const offset = p * (24 + layer*53) * mix(0.65,1.1,intensity/1.5);
        const y = 170 + layer*38;
        const points = Array.from({length: 17}, (_, i) => [-90+i*55-offset,y+Math.sin(i*1.45+layer)*24]);
        a.poly(['#3f686d','#335c62','#263e50'][layer], ...points, [680,320], [-90,320]);
        if (layer !== 2) return;
        steps(8, i => {
          const x = 22 + i*91-offset, top = 199 - i%3*18;
          a.line(i%2 ? '#c38374' : '#c4a386', 5, [x,283], [x-7,top+30], [x+5,top]);
          a.line('#ddaa8e', 2, [x-2,top+44], [x+22,top+22], [x+23,top+7]);
          a.disc('#e0b18b', x+5, top, 5, 9);
        });
      });
    });

  camera('courier-look-ahead', 'Courier look-ahead', 'route', 'The view aims down the route tangent ahead of a turning courier', 'Expose upcoming path geometry before the subject reaches it', '#514b52',
    ['Send the courier around the bend', 'Courier at lower gate', 'Courier at upper gate'], 1.32, (ctx, a, raw, intensity) => {
      const p = smooth(raw);
      const scene = [];
      const route = t => [Math.sin((t-0.1)*pi*0.8)*4, 0, 4.5-10*t];
      floor(scene, '#898475', -11,-11,22,20);
      steps(26, i => {
        const [x, , z] = route(i/24), [xx, , zz] = route((i+1)/24);
        face(scene,'#c8ae81',[x-0.64,0.025,z],[x+0.64,0.025,z],[xx+0.64,0.025,zz],[xx-0.64,0.025,zz]);
        scene[scene.length - 1].ground = true;
        if (i%3 === 0) box(scene, wood, x-1.1,0,z,0.22,0.72,0.22);
      });
      steps(5, i => box(scene, i%2 ? blue : stone, -4+i*2.05,0,-7.5,1.27,1+i%3*0.64,1.25));
      const [x, , z] = route(p);
      const [lookX, , lookZ] = route(p+0.10+intensity*0.1);
      box(scene, copper, x-0.26,0.06,z-0.28,0.52,0.63,0.56);
      box(scene, blue, x-0.13,0.69,z-0.15,0.26,0.22,0.3);
      project(ctx, a, scene, [x*0.72-1.6,3.8,z+4.6], [lookX,0.38,lookZ], {lens: 295});
    });
}());
