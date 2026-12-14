(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const sin = Math.sin;
  const cos = Math.cos;
  const observations = {
    rim: ['alien-isolation-opening-study', 'The planetary rim brightens beyond a stable action area.'],
    route: ['colin-mcrae-rally-2-0-opening-study', 'A point travels around a dotted route above the menu strip.'],
    flecks: ['clair-obscur-expedition-33-opening-study', 'Pale and red flecks shift around a stationary gold title.'],
    water: ['crash-twinsanity-opening-study', 'Foreground water moves below a fixed horizon and prompt.'],
    cloud: ['crash-bandicoot-n-sane-trilogy-opening-study', 'Clouds cross the start view behind its title choices.'],
    cloth: ['crash-of-the-titans-opening-study', 'An amber fabric-like field remains after the title and prompt clear.'],
    metal: ['crash-bandicoot-2-cortex-strikes-back-opening-study', 'A metal structure occupies the starfield behind the title assembly.'],
    strokes: ['capcom-vs-snk-2-opening-study', 'Gold strokes move behind the logo before the diagonal selection grid appears.'],
    sparks: ['final-fantasy-xvi-opening-study', 'Sparks move behind the emblem and commands.'],
    streets: ['forza-horizon-5-opening-study', 'The start controls hold position through wet streets, dust and night scenes.'],
    ring: ['crash-bandicoot-warped-opening-study', 'A clock grows into the centre of the starfield and becomes the title device.'],
    split: ['crash-purple-riptos-rampage-opening-study', 'White streaks shift against a split field while the title holds.'],
    console: ['batman-arkham-shadow-opening-study', 'The console fills its Begin New Game button cyan under the pointer ray.'],
    map: ['alien-isolation-map-anatomy', 'Cyan room outlines and sparse markers sit on a fine grid.'],
    depth: ['batman-arkham-vr-opening-study', 'The rooftop skyline remains briefly after the title clears.'],
    flag: ['crash-team-racing-1999-opening-study', 'A chequered flag fills the frame behind the assembled title.']
  };

  function random(seed) {
    return function () {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function polygon(c, points, fill, stroke, width = 1) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }

  function disk(c, x, y, radius, fill) {
    c.beginPath();
    c.arc(x, y, radius, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }

  function sky(c, w, h, ...colors) {
    const g = c.createLinearGradient(0, 0, 0, h);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }

  function glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    disk(c, x, y, r, g);
  }

  function register(id, group, name, source, adaptation, use, mount) {
    const [evidence, observed] = observations[source];
    window.register({
      id, group, name, evidence,
      principle: 'Observed: ' + observed + ' Adaptation: ' + adaptation,
      use, mount
    });
  }

  function background(id, name, source, adaptation, use, draw) {
    register(id, 'Backgrounds', name, source, adaptation, use, (root, api) => {
      const canvas = document.createElement('canvas');
      canvas.className = 'sw-background';
      canvas.setAttribute('aria-hidden', 'true');
      root.append(canvas);
      const ctx = canvas.getContext('2d');
      if (!ctx) return () => canvas.remove();

      const layer = document.createElement('div');
      layer.className = 'sw-preview';
      const title = document.createElement('strong');
      title.textContent = name;
      title.hidden = true;
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.dataset.act = id;
      toggle.textContent = 'Preview title';
      toggle.setAttribute('aria-expanded', 'false');
      function compose() {
        title.hidden = !title.hidden;
        toggle.setAttribute('aria-expanded', String(!title.hidden));
        toggle.textContent = title.hidden ? 'Preview title' : 'Hide title';
        api.report(title.hidden ? 'Background alone' : name + ' with a shaded title area');
      }
      toggle.addEventListener('click', compose);
      layer.append(title, toggle);
      root.append(layer);

      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      let frame = 0;
      let time = 2;
      let last = 0;

      function paint(now) {
        frame = 0;
        const moving = api.motion && !media.matches;
        if (moving && last) time += Math.min(50, now - last) * 0.001 * api.speed;
        last = moving ? now : 0;
        const w = Math.max(1, canvas.clientWidth);
        const h = Math.max(1, canvas.clientHeight);
        const scale = Math.min(window.devicePixelRatio || 1, 1.5, 1000 / Math.max(w, h));
        const pw = Math.max(1, Math.round(w * scale));
        const ph = Math.max(1, Math.round(h * scale));
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
        ctx.save();
        draw(ctx, w, h, time, api.intensity, random(431));
        ctx.restore();
        if (moving) frame = requestAnimationFrame(paint);
      }

      function refresh() {
        if (frame) cancelAnimationFrame(frame);
        last = 0;
        paint(performance.now());
      }

      const size = new ResizeObserver(refresh);
      size.observe(root);
      media.addEventListener('change', refresh);
      refresh();
      return () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        media.removeEventListener('change', refresh);
        toggle.removeEventListener('click', compose);
        layer.remove();
        canvas.remove();
        canvas.width = canvas.height = 1;
      };
    });
  }

  background('basalt-eclipse', 'Basalt Eclipse', 'rim',
    'A grazing light exposes fractures on an original eclipsing body.', 'Observatory entrance',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#070c18', '#101d31', '#200f24');
      for (let i = 0; i < 139; i++) {
        disk(c, rnd() * w, rnd() * h, rnd() * 1.35, 'rgba(199,219,255,' + rnd() * .6 + ')');
      }
      const x = w * .64, y = h * .51, r = Math.min(w, h) * .34;
      const lx = x + r * .79, ly = y - r * .63 + sin(t * .32) * 16 * a;
      glow(c, lx, ly, r * 1.43, '#ce467e');
      glow(c, lx, ly, r * .43, '#fff0c2');
      disk(c, x, y, r + 2, '#a45685');
      const stone = c.createLinearGradient(x - r, y + r, x + r, y - r);
      stone.addColorStop(0, '#070913');
      stone.addColorStop(.7, '#111224');
      stone.addColorStop(1, '#73435f');
      disk(c, x, y, r, stone);
      c.clip();
      for (let i = 0; i < 64; i++) {
        const px = x + (rnd() - .5) * 2 * r, py = y + (rnd() - .5) * 2 * r;
        polygon(c, [[px, py], [px + rnd() * 32, py - 11], [px + rnd() * 62, py - 16]], null, '#dc9faa28');
      }
    });

  // The fallback stays behind the GPU canvas and is visible on context loss.
  function lens(specimen) {
    const canvas = document.createElement('canvas');
    canvas.className = 'sw-lens-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    const shaders = [];
    let program = null;
    let buffer = null;
    let mode = 0;

    function release() {
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      shaders.splice(0).forEach(shader => gl.deleteShader(shader));
      program = buffer = null;
    }

    function compile(type, source) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Shader allocation failed');
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader compilation failed');
      return shader;
    }

    function init() {
      try {
        const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }');
        const fragment = compile(gl.FRAGMENT_SHADER, `
          precision mediump float;
          uniform vec2 size;
          uniform float strength;
          vec3 grid(vec2 p) {
            vec2 cell = abs(fract(p * 8.) - .5);
            float stripes = smoothstep(.43, .49, max(cell.x, cell.y));
            float band = smoothstep(-.035, .035, p.y + .31 * p.x);
            return mix(vec3(.045,.15,.19), vec3(.31,.55,.57), band)
              + stripes * vec3(.29,.34,.25);
          }
          void main() {
            vec2 p = (gl_FragCoord.xy - .5 * size) / min(size.x,size.y);
            vec2 q = p / vec2(.43,.37);
            float r = length(q);
            if (r > 1.) {
              gl_FragColor = vec4(grid(p),1.);
              return;
            }
            vec2 shift = q * (1. - r * r) * (.24 + .08 * strength);
            vec2 g = p - shift * strength;
            float fringe = .015 + .075 * strength;
            vec3 rgb = vec3(grid(g + shift * fringe).r,grid(g).g,grid(g - shift * fringe).b);
            float rim = pow(r,9.);
            float spec = exp(-54. * length(q - vec2(-.42,.55)));
            gl_FragColor = vec4(rgb + rim * vec3(.38,.56,.41) + spec * .8,1.);
          }`);
        program = gl.createProgram();
        buffer = gl.createBuffer();
        if (!program || !buffer) throw new Error('Lens allocation failed');
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Program link failed');
        shaders.splice(0).forEach(shader => gl.deleteShader(shader));
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const location = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
        canvas.hidden = false;
      } catch {
        release();
        canvas.hidden = true;
      }
    }

    function draw() {
      if (!program || gl.isContextLost()) return;
      const w = Math.max(1, Math.round(specimen.clientWidth));
      const h = Math.max(1, Math.round(specimen.clientHeight));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(gl.getUniformLocation(program, 'size'), w, h);
      gl.uniform1f(gl.getUniformLocation(program, 'strength'), mode ? 1.65 : .46);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function lost(event) {
      event.preventDefault();
      shaders.length = 0;
      program = buffer = null;
      canvas.hidden = true;
    }

    function restored() {
      init();
      draw();
    }

    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    specimen.append(canvas);
    init();
    const size = new ResizeObserver(draw);
    size.observe(specimen);

    return {
      update(value) {
        mode = value;
        draw();
      },
      dispose() {
        size.disconnect();
        canvas.removeEventListener('webglcontextlost', lost);
        canvas.removeEventListener('webglcontextrestored', restored);
        release();
        const extension = gl.getExtension('WEBGL_lose_context');
        if (extension) extension.loseContext();
        canvas.remove();
      }
    };
  }

  function polygonDeck(specimen) {
    const canvas = document.createElement('canvas');
    canvas.className = 'sw-ps-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const c = canvas.getContext('2d');
    if (!c) return null;
    specimen.append(canvas);
    const vertices = [[-1, -.38, -1], [1, -.38, -1], [1, -.38, 1], [-1, -.38, 1],
      [-.66, .4, -.62], [.66, .4, -.62], [.66, .4, .62], [-.66, .4, .62], [0, .86, 0]];
    const faces = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
      [4, 5, 8], [5, 6, 8], [6, 7, 8], [7, 4, 8]];
    const colors = ['#704454', '#914252', '#b35e55', '#563c58', '#e49b75', '#b77065', '#ffd297', '#a46570'];
    let wide = false;

    function draw() {
      const w = Math.max(88, Math.round(112 * specimen.clientWidth / Math.max(1, specimen.clientHeight)));
      const h = 112;
      canvas.width = w;
      canvas.height = h;
      sky(c, w, h, '#241e3e', '#695b89', '#31243f');
      const r = Math.min(w, h);
      const angle = wide ? .95 : .31;
      const snap = wide ? 4 : 1;
      const points = vertices.map(([x, y, z]) => {
        const q = x * cos(angle) - z * sin(angle);
        const depth = z * cos(angle) + x * sin(angle);
        const scale = r * .31 / (1 + depth * .2);
        return [Math.round((w / 2 + q * scale) / snap) * snap,
          Math.round((h * .54 - (y - depth * .25) * scale) / snap) * snap, depth];
      });
      for (let y = 0; y < h; y += 3) {
        for (let x = y % 2; x < w; x += 3) {
          c.fillStyle = y > h * .6 ? '#c5978c46' : '#dac5de25';
          c.fillRect(x, y, 1, 1);
        }
      }
      const order = faces.map((indices, i) => ({
        indices, i, depth: indices.reduce((sum, j) => sum + points[j][2], 0) / indices.length
      })).sort((a, b) => b.depth - a.depth);
      order.forEach(({ indices, i }) => polygon(c, indices.map(j => points[j]), colors[i], '#382d47', .6));
    }

    const size = new ResizeObserver(draw);
    size.observe(specimen);
    return {
      update(value) {
        wide = Boolean(value);
        draw();
      },
      dispose() {
        size.disconnect();
        canvas.width = canvas.height = 1;
        canvas.remove();
      }
    };
  }

  function material(id, name, source, adaptation, use, action, states, enhance) {
    register(id, 'Materials', name, source, adaptation, use, (root, api) => {
      const panel = document.createElement('div');
      panel.className = 'sw-material sw-' + id;
      panel.dataset.motion = String(api.motion);
      panel.style.setProperty('--sw-intensity', api.intensity);
      panel.style.setProperty('--sw-duration', 240 / api.speed + 'ms');

      const specimen = document.createElement('div');
      specimen.className = 'sw-specimen';
      specimen.setAttribute('aria-hidden', 'true');
      const object = document.createElement('div');
      object.className = 'sw-object';
      specimen.append(object);

      const controls = document.createElement('div');
      controls.className = 'sw-controls';
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.act = id;
      button.textContent = action;
      const caption = document.createElement('span');
      controls.append(button, caption);
      panel.append(specimen, controls);
      root.append(panel);
      const renderer = enhance ? enhance(specimen) : null;
      let state = 0;

      function update() {
        panel.dataset.state = String(state);
        button.setAttribute('aria-pressed', String(Boolean(state)));
        caption.textContent = states[state];
        if (renderer) renderer.update(state);
      }

      function activate() {
        state = 1 - state;
        update();
        api.report(states[state]);
      }

      update();
      button.addEventListener('click', activate);
      return () => {
        button.removeEventListener('click', activate);
        if (renderer) renderer.dispose();
        panel.remove();
      };
    });
  }

  material('refractive-lens', 'Refractive Lens', 'map',
    'A glass sample bends the reference grid and splits its edges by channel.', 'Optical instrument control',
    'Strong curvature', ['Shallow lens', 'Strong lens'], lens);
  material('ps1-polygon-deck', 'PS1 Polygon Deck', 'flag',
    'A faceted prop turns while screen-space vertex quantization changes.', 'Retro asset viewer',
    'Coarse vertex snap', ['Fine snap · 1 px', 'Coarse snap · 4 px'], polygonDeck);
  material('cel-hard-light', 'Cel Hard Light', 'split',
    'Hard graphic shadow shapes trade sides under a switched key light.', 'Illustrated character loadout',
    'Light from right', ['Key light from left', 'Key light from right']);
  material('halftone-proof', 'Halftone Proof', 'route',
    'A visible dot lattice changes screen ruling on a two-ink print.', 'Editorial print preview',
    'Coarse screen', ['Fine screen', 'Coarse screen']);
  material('folded-stock', 'Folded Stock', 'depth',
    'A scored corner opens to expose the sheet’s reverse side.', 'Packaging configurator',
    'Open fold', ['Corner folded', 'Reverse side exposed']);
  material('privacy-glass', 'Privacy Glass', 'console',
    'A switch diffuses the hard-edged calibration stripes beneath a pane.', 'Privacy setting preview',
    'Frost pane', ['Clear pane', 'Frosted pane']);
  material('tension-weave', 'Tension Weave', 'cloth',
    'Applied tension realigns the thread angles and flattens gathered fabric.', 'Textile sample viewer',
    'Apply tension', ['Relaxed weave', 'Tensioned weave']);
  material('brushed-alloy', 'Brushed Alloy', 'metal',
    'Rotating the specimen turns the grain and directional highlight together.', 'Metal finish picker',
    'Turn grain', ['Horizontal grain', 'Vertical grain']);
  material('holographic-seal', 'Holographic Seal', 'ring',
    'Tilting a faceted diffraction seal reorders its bands and reflection.', 'Certificate inspector',
    'Tilt seal', ['Face-on reflection', 'Grazing reflection']);
  material('wet-enamel', 'Wet Enamel', 'water',
    'Coating a tile builds a continuous edge highlight and deepens pooling.', 'Ceramic glaze comparison',
    'Add clear coat', ['Unglazed tile', 'Glazed tile']);
  material('carbon-layup', 'Carbon Layup', 'flag',
    'A face ply turns to expose the difference between two fiber orientations.', 'Composite specification',
    'Bias face ply', ['Straight ply · 0°', 'Bias ply · 45°']);
  material('chalk-rubbing', 'Chalk Rubbing', 'flecks',
    'A transfer deposits powder on the raised face of a relief.', 'Museum print activity',
    'Transfer chalk', ['Bare relief', 'Chalk transferred']);
  material('phosphor-raster', 'Phosphor Raster', 'map',
    'Changing drive current increases the spread around the same raster glyph.', 'Diegetic terminal',
    'Boost drive', ['Low phosphor drive', 'High phosphor drive']);
  material('sandcast-relief', 'Sandcast Relief', 'strokes',
    'A raking light reverses edge shadows across the raised cast channels.', 'Foundry process viewer',
    'Reverse raking light', ['Rake from upper left', 'Rake from lower right']);
  material('wax-transmission', 'Wax Transmission', 'rim',
    'A backlight reveals warm transmission through thin edges of a wax sample.', 'Lighting material selector',
    'Backlight wax', ['Front-lit wax', 'Backlit wax']);

  background('estuary-silver', 'Silver Estuary', 'water',
    'Layered tidal lines narrow into a misty horizon beneath a breakwater.', 'Coastal field guide',
    (c, w, h, t, a) => {
      sky(c, w, h, '#142936', '#b5c4bb', '#15363b', '#061b26');
      const horizon = h * .44;
      for (let i = 0; i < 64; i++) {
        const d = (i / 64) ** 1.75;
        const points = [];
        for (let k = 0; k <= 40; k++) {
          const x = k * w / 40;
          points.push([x, horizon + d * h * .61 + sin(x * .03 + t * 1.1 + i) * d * 9 * a]);
        }
        polygon(c, points, null, i % 4 ? '#8dbbaf52' : '#ebebc4a0', .7 + d);
      }
      polygon(c, [[0, horizon], [w * .28, horizon - 13], [w * .44, horizon + 2], [0, horizon + 28]], '#233c40');
      glow(c, w * .71, horizon - 10, h * .25, '#f4ead374');
    });

  background('ink-weather', 'Ink Weather', 'cloud',
    'Three drifting washes overlap like ink suspended in wet paper.', 'Illustration portfolio',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#e5d9bb', '#f5e9ce', '#b9c2b4');
      c.globalCompositeOperation = 'multiply';
      for (let i = 0; i < 34; i++) {
        const x = rnd() * w * 1.4 - w * .2, y = rnd() * h;
        const r = 35 + rnd() * Math.min(w, h) * .35;
        glow(c, x + sin(t * .24 + i) * 25 * a, y + cos(t * .18 + i) * 12, r,
          ['#274f6c97', '#67894176', '#b1664e87'][i % 3]);
      }
      for (let i = 0; i < 500; i++) c.fillRect(rnd() * w, rnd() * h, 1, 1);
    });

  background('copper-loom', 'Copper Loom', 'cloth',
    'Orthogonal threads advance through a traveling raised weave.', 'Textile collection',
    (c, w, h, t, a) => {
      sky(c, w, h, '#210e12', '#69302a', '#1d1220');
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 9) {
          const warp = (Math.floor(x / 9) + Math.floor(y / 4)) % 2;
          const light = sin(x * .033 + y * .024 - t * 1.5) * a;
          c.fillStyle = 'hsla(' + (warp ? 29 : 352) + ',67%,' + (31 + light * 12 + warp * 13) + '%,.8)';
          c.fillRect(x, y, warp ? 3 : 8, warp ? 4 : 1.6);
        }
      }
    });

  background('kiln-updraft', 'Kiln Updraft', 'sparks',
    'Embers rise in staggered wakes from an off-center furnace mouth.', 'Ceramics collection',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#130f17', '#29131b', '#5c201f');
      glow(c, w * .66, h, h * .69, '#ec6638');
      for (let i = 0; i < 110; i++) {
        const phase = (rnd() + t * (.08 + rnd() * .1)) % 1;
        const x = w * .66 + (rnd() - .5) * w * (.2 + phase * .95) + sin(phase * 8 + i) * 15 * a;
        const y = h * (1.05 - phase);
        c.globalAlpha = (1 - phase) * .8;
        polygon(c, [[x - 5, y + 15], [x, y], [x + 2, y + 2]], i % 4 ? '#ff8246' : '#fff4ba');
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 8; i++) {
        const x = w * .62 + (rnd() - .5) * w;
        polygon(c, [[x - 74, h], [x - 25, h - 21], [x + 13, h - 29], [x + 61, h]], '#23141b');
      }
    });

  background('orographic-atlas', 'Orographic Atlas', 'map',
    'Nested contour lines hold still while a survey band passes over them.', 'Terrain browser',
    (c, w, h, t, a) => {
      sky(c, w, h, '#102a25', '#142f2c', '#0b1a20');
      const sweep = (t * 38) % (h + 100) - 50;
      for (let x = 0; x < w; x += 24) polygon(c, [[x, 0], [x, h]], null, '#b7d3bf22');
      for (let y = 0; y < h; y += 24) polygon(c, [[0, y], [w, y]], null, '#b7d3bf22');
      for (let i = 2; i < 38; i++) {
        const points = [];
        for (let k = 0; k <= 120; k++) {
          const angle = k * TAU / 120;
          const r = i * 8 * (1 + .18 * sin(angle * 3 + i * .12) + .11 * cos(angle * 7));
          points.push([w * .58 + cos(angle) * r * 1.35, h * .5 + sin(angle) * r]);
        }
        polygon(c, points, null, i % 5 ? '#71a78e86' : '#c6e8ae', i % 5 ? .8 : 1.6);
      }
      const beam = c.createLinearGradient(0, sweep - 36, 0, sweep + 2);
      beam.addColorStop(0, 'transparent');
      beam.addColorStop(1, 'rgba(191,255,195,' + .21 * a + ')');
      c.fillStyle = beam;
      c.fillRect(0, sweep - 36, w, 38);
    });

  background('night-switchyard', 'Night Switchyard', 'streets',
    'Long reflections pick up passing signals beneath a stationary city silhouette.', 'Transit project opening',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#110e29', '#36234e', '#100b23', '#090c21');
      const floor = h * .57;
      for (let x = -10; x < w;) {
        const bw = 13 + rnd() * 34, bh = 20 + rnd() * h * .28;
        c.fillStyle = '#130f27';
        c.fillRect(x, floor - bh, bw, bh);
        const lit = sin(t * .62 + x) > .4;
        c.fillStyle = lit ? '#ff917c' : '#5a548b';
        for (let y = floor - bh + 10; y < floor - 5; y += 11) c.fillRect(x + 5, y, bw * .23, 1.5);
        polygon(c, [[x + bw / 2, floor], [x + bw, h], [x, h]], lit ? '#f8617450' : '#7566de33');
        x += bw + 4;
      }
      for (let i = 1; i < 25; i++) {
        const y = floor + (i / 25) ** 2 * h * .43;
        const x = ((t * 80 * a + i * 113) % (w + 90)) - 90;
        polygon(c, [[x, y], [x + 70, y]], null, '#fbb2af8d', 1);
      }
    });

  background('orrery-shadow', 'Shadow Orrery', 'ring',
    'Offset orbital planes carry small bodies past a calibrated ring.', 'Astronomy collection',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#101321', '#272238', '#121823');
      const x = w * .51, y = h * .5, r = Math.min(w, h) * .43;
      for (let i = 0; i < 90; i++) disk(c, rnd() * w, rnd() * h, rnd(), '#deccaa89');
      disk(c, x, y, r * .23, '#d68256');
      glow(c, x - r * .08, y - r * .04, r * .28, '#ffe3ac');
      for (let i = 1; i < 6; i++) {
        const rr = r * (.24 + i * .15);
        c.beginPath();
        c.ellipse(x, y, rr, rr * .51, -.41, 0, TAU);
        c.strokeStyle = '#dbbc8c8c';
        c.stroke();
        const p = t * a * .56 / i + i * 2;
        disk(c, x + rr * (cos(p) * .917 + sin(p) * .203),
          y + rr * (-cos(p) * .399 + sin(p) * .468), 2 + i, i % 2 ? '#f6d9a8' : '#9db5bf');
      }
    });

  background('screenprint-bloom', 'Screenprint Bloom', 'flecks',
    'Misregistered ink dots form breathing botanical silhouettes.', 'Print edition opener',
    (c, w, h, t, a) => {
      sky(c, w, h, '#f2dbaf', '#e9ac83', '#d6715e');
      const step = w < 450 ? 7 : 9;
      c.globalCompositeOperation = 'multiply';
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const px = (x - w * .56) / h, py = (y - h * .48) / h;
          const angle = Math.atan2(py, px);
          const d = Math.hypot(px, py);
          const petal = .24 + .12 * cos(angle * 5 + sin(t * .45) * a) + .07 * sin(d * 32);
          const dot = Math.min(4.1, Math.max(.33, (petal - d) * 27));
          disk(c, x, y, dot, '#752535');
          if (dot > 1) disk(c, x + 2, y - 1, dot * .72, '#3752979c');
        }
      }
    });

  background('tidal-ice-plates', 'Tidal Ice Plates', 'split',
    'Slowly separating polygon plates expose narrow ribbons of water.', 'Glacier exhibit',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#082738', '#176478', '#0e344d');
      const step = Math.min(w, h) / 4;
      for (let row = -1; row < h / step + 1; row++) {
        for (let col = -1; col < w / step + 1; col++) {
          const x = col * step + (row % 2) * step * .5 + sin(t * .29 + row) * 9 * a;
          const y = row * step + cos(t * .31 + col) * 7 * a;
          const fill = ['#b0d5d2', '#76abbc', '#ddede0', '#6798ad'][Math.floor(rnd() * 4)];
          polygon(c, [[x + 3, y + 8], [x + step - 10, y - 3], [x + step - 3, y + step * .62],
            [x + step * .72, y + step - 4], [x + 4, y + step - 8]], fill, '#cfefdf');
          polygon(c, [[x + 9, y + step * .74], [x + step * .51, y + 12], [x + step * .42, y + step * .67]], '#edf9e967');
        }
      }
    });

  background('paper-canopy', 'Paper Canopy', 'depth',
    'Cut silhouettes overlap in depth and sway on separate pivots.', 'Botanical exhibition',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#e2bc84', '#ac7754', '#4d5350');
      glow(c, w * .57, h * .28, h * .47, '#ffe0a4');
      for (let i = 0; i < 29; i++) {
        const x = rnd() * w, y = h * (1.04 - rnd() * .21);
        const len = h * (.17 + rnd() * .59), lean = (rnd() - .5) * 150;
        const color = ['#476564', '#354a49', '#203b3b', '#172f35'][Math.floor(i / 8)];
        const tip = x + lean + sin(t * .55 + i) * 19 * a;
        polygon(c, [[x - 2, y], [tip, y - len], [x + 4, y]], color);
        for (let j = 1; j < 8; j++) {
          const p = j / 8, at = x + (tip - x) * p, yy = y - len * p;
          const dx = (j % 2 ? -1 : 1) * (1 - p) * 47;
          polygon(c, [[at, yy + 7], [at + dx * .8, yy - 21], [at + dx, yy - 38], [at + dx * .31, yy - 19]], color);
        }
      }
    });

  background('velodrome-traces', 'Velodrome Traces', 'route',
    'Timing packets circulate along nested banked lanes.', 'Race telemetry landing',
    (c, w, h, t, a) => {
      sky(c, w, h, '#1e1b16', '#373528', '#161d20');
      c.save();
      c.translate(w / 2, h / 2);
      c.rotate(-.23);
      const size = Math.min(w, h);
      for (let i = 0; i < 9; i++) {
        const rx = size * (.23 + i * .038), ry = size * (.105 + i * .027);
        c.beginPath();
        c.ellipse(0, 0, rx, ry, 0, 0, TAU);
        c.strokeStyle = i % 3 ? '#908470' : '#e4dcb9';
        c.lineWidth = 1;
        c.stroke();
        const p = t * (.55 + i * .09) + i * .62;
        c.beginPath();
        c.ellipse(0, 0, rx, ry, 0, p, p + .31 * a);
        c.strokeStyle = i % 2 ? '#ffaf55' : '#b4f5ad';
        c.lineWidth = 4;
        c.stroke();
      }
      c.restore();
    });

  background('porcelain-kintsugi', 'Porcelain Faults', 'strokes',
    'Light moves through the gold seams of an invented broken tile.', 'Restoration studio',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#d8e1d7', '#8ea9ae', '#25465c');
      const cols = 6, rows = 5;
      const points = Array.from({ length: rows + 1 }, (_, y) =>
        Array.from({ length: cols + 1 }, (_, x) => [
          (x + (rnd() - .5) * .72) * w / (cols - 1) - w * .1,
          (y + (rnd() - .5) * .72) * h / (rows - 1) - h * .12
        ]));
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const p = points[y][x], q = points[y][x + 1], r = points[y + 1][x + 1], s = points[y + 1][x];
          const shade = 48 + rnd() * 37;
          const gold = 'hsl(39 66% ' + (52 + sin(t + x * .8 + y) * 17 * a) + '%)';
          polygon(c, [p, q, r], 'hsl(190 23% ' + shade + '%)', gold, 1.8);
          polygon(c, [p, r, s], 'hsl(201 22% ' + (shade - 10) + '%)', gold, 1.8);
        }
      }
    });

  background('magnetic-filings', 'Magnetic Filings', 'metal',
    'Individual filings rotate around a moving pair of magnetic poles.', 'Science museum introduction',
    (c, w, h, t, a) => {
      sky(c, w, h, '#171820', '#323540', '#11151c');
      const px = w * .5 + sin(t * .45) * w * .13 * a;
      for (let y = 5; y < h; y += 9) {
        for (let x = 5; x < w; x += 9) {
          const dx = x - px, dy = y - h * .45;
          const angle = Math.atan2(dy, dx) * 2 + .47;
          const len = 2 + 3 * (1 + sin(Math.hypot(dx, dy) * .065 - t));
          polygon(c, [[x - cos(angle) * len, y - sin(angle) * len], [x + cos(angle) * len, y + sin(angle) * len]],
            null, len > 6 ? '#f6ceab' : '#9699af95', 1);
        }
      }
    });

  background('silt-dunes', 'Silt Dunes', 'depth',
    'Parallax dune ridges expose different slip faces as the light drifts.', 'Desert travel feature',
    (c, w, h, t, a) => {
      sky(c, w, h, '#514760', '#d78c73', '#f7cb8c');
      disk(c, w * .73, h * .32, Math.min(w, h) * .105, '#ffdf9e');
      for (let i = 0; i < 8; i++) {
        const points = [];
        for (let k = 0; k <= 80; k++) {
          const x = w * k / 80;
          const f = x / w * 7 + i * .83 + t * .039 * (i + 1) * a;
          points.push([x, h * (.41 + i * .073) + h * (.04 + i * .006) * (sin(f) + .39 * cos(f * 2))]);
        }
        polygon(c, [...points, [w, h], [0, h]], 'hsl(' + (32 - i * 2) + ' 58% ' + (69 - i * 5) + '%)');
        polygon(c, points, null, '#ffe1a675');
      }
    });

  background('deep-sonar', 'Deep Sonar', 'console',
    'A rotating acoustic sweep reveals fixed returns in its wake.', 'Marine instrumentation',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#051a25', '#072b30', '#07131d');
      const x = w * .53, y = h * .51, r = Math.min(w, h) * .46, angle = t * .64;
      for (let i = 1; i <= 7; i++) {
        c.beginPath();
        c.arc(x, y, r * i / 7, 0, TAU);
        c.strokeStyle = '#6abba66b';
        c.stroke();
      }
      for (let i = 0; i < 38; i++) {
        const p = rnd() * TAU, d = Math.sqrt(rnd()) * r;
        const age = ((angle - p) % TAU + TAU) % TAU;
        c.globalAlpha = Math.min(1, a * Math.exp(-age * 1.22));
        glow(c, x + d * cos(p), y + d * sin(p), 9, '#73ffc6');
        disk(c, x + d * cos(p), y + d * sin(p), 1.4, '#cfffea');
      }
      c.globalAlpha = 1;
      for (let i = 19; i >= 0; i--) {
        const p = angle - i * .031;
        polygon(c, [[x, y], [x + r * cos(p), y + r * sin(p)], [x + r * cos(p - .033), y + r * sin(p - .033)]],
          'rgba(99,250,190,' + (.27 * (1 - i / 20)) + ')');
      }
    });

  background('switchback-parallax', 'Switchback Parallax', 'flag',
    'A receding tile surface banks through an original low-poly pass.', 'Arcade racing entrance',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#3e2d68', '#cc7b90', '#f1bc99');
      const line = h * .43;
      for (let i = 0; i < 14; i++) {
        const x = rnd() * w;
        polygon(c, [[x - w * .24, line], [x, line - (rnd() * .24 + .04) * h], [x + w * .21, line]],
          i % 2 ? '#655081' : '#835b83');
      }
      c.fillStyle = '#463352';
      c.fillRect(0, line, w, h - line);
      const phase = t * 4 % 1, flip = Math.floor(t * 4);
      function point(z, offset) {
        const scale = 1 / (1 + z * .29);
        return [w * .5 + sin(z * .18 + t * .55) * w * .12 * a + offset * w * scale, line + h * .72 * scale];
      }
      for (let z = 29; z >= 0; z--) {
        for (let j = -2; j < 2; j++) {
          const near = z + 1 - phase, far = near + 1;
          polygon(c, [point(near, j * .23), point(near, (j + 1) * .23), point(far, (j + 1) * .23), point(far, j * .23)],
            (z + j + flip) % 2 ? '#b35d79' : '#f1b99f', '#5d365f', .6);
        }
      }
    });

  background('ribbon-aurora', 'Ribbon Aurora', 'strokes',
    'Translucent curtains fold sideways above a quiet horizon.', 'Night landscape opening',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#060e26', '#182954', '#163842', '#08151e');
      for (let i = 0; i < 70; i++) disk(c, rnd() * w, rnd() * h * .76, rnd() * 1.2, '#b5d0e2ab');
      c.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const points = [];
        for (let k = 0; k <= 65; k++) {
          const x = w * k / 65;
          points.push([x, h * (.27 + i * .075) + sin(x / w * 7 + t * .57 + i) * h * .1 * a + cos(x / w * 17 + i) * 12]);
        }
        const g = c.createLinearGradient(0, h * .12, 0, h * .59);
        g.addColorStop(0, 'transparent');
        g.addColorStop(.65, i % 2 ? '#a877ff71' : '#36fba772');
        g.addColorStop(1, '#86f9db23');
        polygon(c, [...points.map(([x, y]) => [x, y - h * .16]), ...points.slice().reverse()], g);
        polygon(c, points, null, '#80eac590');
      }
      c.globalCompositeOperation = 'source-over';
      polygon(c, [[0, h], [0, h * .86], [w * .2, h * .73], [w * .36, h * .85],
        [w * .67, h * .8], [w, h * .9], [w, h]], '#081522');
    });

  background('pneumatic-score', 'Pneumatic Score', 'map',
    'Pressure pulses follow routed pipes between original relay housings.', 'Factory systems overview',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#171d1d', '#303936', '#161e1e');
      for (let i = 0; i < 13; i++) {
        const y = (i + 1) * h / 15, bend = w * (.17 + rnd() * .62), lift = 10 + rnd() * 25;
        const p = [[0, y], [bend, y], [bend, y - lift], [w, y - lift]];
        polygon(c, p, null, '#111718', 8);
        polygon(c, p, null, i % 3 ? '#747c63' : '#c19151', 2);
        const d = (t * (36 + 16 * a) + i * 79) % (w + lift);
        const x = d < bend ? d : d < bend + lift ? bend : d - lift;
        const py = y - Math.min(lift, Math.max(0, d - bend));
        disk(c, bend, y, 5, '#b59d64');
        glow(c, x, py, 15, '#d8ff95');
        disk(c, x, py, 2, '#eeffcb');
      }
    });

  background('lunar-lithography', 'Lunar Lithography', 'flecks',
    'A moving exposure reveals engraved craters inside a fixed print silhouette.', 'Edition archive masthead',
    (c, w, h, t, a, rnd) => {
      sky(c, w, h, '#ede2ca', '#bcab98');
      const x = w * .53, y = h * .49, r = Math.min(w, h) * .37;
      disk(c, x, y, r, '#252a34');
      c.clip();
      const light = x + sin(t * .43) * r * .57 * a;
      for (let i = 0; i < 27; i++) {
        const dx = x + (rnd() - .5) * r * 2, dy = y + (rnd() - .5) * r * 2;
        const rr = 3 + rnd() * r * .25;
        disk(c, dx, dy, rr, i % 2 ? '#4b515d' : '#171c27');
        c.beginPath();
        c.arc(dx, dy, rr, .2, Math.PI * 1.08);
        c.strokeStyle = Math.abs(dx - light) < r * .47 ? '#e0cba6' : '#757178';
        c.stroke();
      }
      for (let gy = -r; gy < r; gy += 4) {
        for (let gx = -r; gx < r; gx += 4) {
          disk(c, x + gx, y + gy, .35 + rnd() * Math.max(.08, 1.2 - Math.abs(x + gx - light) / r), '#e4caa971');
        }
      }
    });
}());
