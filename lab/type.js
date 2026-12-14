(function () {
  'use strict';

  function specimen(id, name, evidence, principle, use, content, action, setup) {
    window.register({
      id, group: 'Typography', name, evidence, principle, use,
      mount(root, api) {
        root.innerHTML = '<article class="type-spec ' + id + '">' + content + '</article>';
        const stage = root.firstElementChild;
        const button = stage.querySelector('[data-act]');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const context = {
          get animate() { return api.motion && !reduced.matches; },
          speed: api.speed,
          intensity: api.intensity
        };
        const dispose = setup?.(stage, context);
        const click = () => api.report(action(stage, button, context));
        button.addEventListener('click', click);
        return () => {
          button.removeEventListener('click', click);
          dispose?.();
          stage.remove();
        };
      }
    });
  }

  specimen('type-riftmark', 'Riftmark', 'hi-fi-rush-opening-study',
    'The angular title is distinct from the protected invitation. Here an original cut-metal mark sits above a separate production control.',
    'Develop a title silhouette and inspect its construction.',
    `<header class="type-meta">Rift / Title foundry</header>
    <div class="type-art type-rift-art">
      <svg role="img" aria-label="RIFT, a custom geometric wordmark" viewBox="0 0 520 190">
        <path class="type-guides" d="M4 36H516M4 145H516M28 168L94 18M151 168L217 18M224 168L290 18M354 168L420 18M471 168L520 55"/>
        <g class="type-mark" fill-rule="evenodd">
          <path d="M35 145L83 36H192L168 91L132 104L148 145H108L92 105H87L69 145ZM102 71L95 87H136L143 71Z"/>
          <path d="M161 145L209 36H244L196 145Z"/>
          <path d="M218 145L266 36H365L350 70H286L279 86H327L312 119H264L252 145Z"/>
          <path d="M366 145L398 72H360L376 36H486L470 72H433L401 145Z"/>
        </g>
        <path class="type-guides" d="M15 36h15m-7-7v14m467 102h15m-7-7v14"/>
      </svg>
      <p class="type-caption">Cut on the same diagonal</p>
    </div>
    <footer><button type="button" data-act aria-pressed="false">Show construction</button></footer>`,
    (stage, button) => {
      const guides = stage.classList.toggle('type-show-guides');
      button.setAttribute('aria-pressed', guides);
      return guides ? 'Construction shown. Diagonals and cap height align.' : 'Filled Rift wordmark shown.';
    });

  specimen('type-counterspace', 'Counterspace', 'sf6-main-mode-three-typographic-worlds',
    'Distinct lettering treatments identify the modes. This press proof focuses on the spacing of one editorial display face.',
    'Compare default advances with hand-adjusted display pairs.',
    `<header class="type-meta">Display spacing / Press proof</header>
    <div class="type-art type-proof">
      <div class="type-proof-word"><span class="type-sr">AVATAR</span><span aria-hidden="true"><i>A</i><i>V</i><i>A</i><i>T</i><i>A</i><i>R</i></span></div>
      <p class="type-caption type-proof-state">Unkerned advances</p>
    </div>
    <footer><button type="button" data-act aria-pressed="false">Apply optical pairs</button></footer>`,
    (stage, button) => {
      const corrected = stage.classList.toggle('type-corrected');
      button.setAttribute('aria-pressed', corrected);
      stage.querySelector('.type-proof-state').textContent = corrected ? 'Optical pairs · AV / VA / AT / TA' : 'Unkerned advances';
      return corrected ? 'Optical spacing applied to AV, VA, AT and TA.' : 'Restored unkerned letter advances.';
    });

  let arcId = 0;
  specimen('type-tidewheel', 'Tidewheel', 'colin-mcrae-rally-2-0-main-menu-anatomy',
    'Small lettering follows a closed course in the menu. Here a broad open arc labels the selected tide station around a compass.',
    'Associate a curved label with a radial selection.',
    `<header class="type-meta">Estuary chart / Tide stations</header>
    <div class="type-art">
      <svg class="type-compass" role="img" aria-label="North Reach, station 01" viewBox="0 0 360 250">
        <defs><path class="type-arc" d="M65 158a115 115 0 0 1 230 0"/></defs>
        <circle cx="180" cy="151" r="83"/>
        <circle class="type-compass-dashes" cx="180" cy="151" r="91"/>
        <path class="type-needle" d="M180 75l11 76-11 35-11-35Z"/>
        <text class="type-station" text-anchor="middle" x="180" y="215">01</text>
        <text class="type-arc-label" text-anchor="middle"><textPath startOffset="50%">NORTH REACH</textPath></text>
      </svg>
    </div>
    <footer><button type="button" data-act>Next station</button></footer>`,
    (stage) => {
      const chart = stage.querySelector('svg');
      const south = chart.classList.toggle('type-south');
      const station = south ? 'South Bar' : 'North Reach';
      const number = south ? '02' : '01';
      chart.querySelector('textPath').textContent = station.toUpperCase();
      chart.querySelector('.type-station').textContent = number;
      chart.setAttribute('aria-label', station + ', station ' + number);
      return station + ', station ' + number + ' selected.';
    },
    (stage) => {
      const id = 'type-tide-arc-' + ++arcId;
      stage.querySelector('.type-arc').id = id;
      stage.querySelector('textPath').setAttribute('href', '#' + id);
    });

  specimen('type-axis-press', 'Axis Press', 'fc25-career-hub-anatomy',
    'A wide date heading anchors the career hub. This proof tests how weight and width change the emphasis of a dispatch heading.',
    'Evaluate a condensed and a standard heading with or without a local variable font.',
    `<header class="type-meta">Dispatch / Face calibration</header>
    <div class="type-art type-axis-art">
      <div class="type-axis-word">RELAY</div>
      <p class="type-caption type-axis-values">400 weight · 100% width</p>
      <p class="type-caption type-axis-face">System fallback</p>
    </div>
    <footer><button type="button" data-act aria-pressed="false">Switch to heavy condensed</button></footer>`,
    (stage, button) => {
      const heavy = stage.classList.toggle('type-heavy');
      button.setAttribute('aria-pressed', heavy);
      const values = heavy ? '700 weight · 80% width' : '400 weight · 100% width';
      stage.querySelector('.type-axis-values').textContent = values;
      return 'Relay proof set to ' + values + '.';
    },
    (stage) => {
      if (!window.FontFace || !document.fonts) return;
      const face = new FontFace('TypeLabVariable', 'local("Bahnschrift")', {
        weight: '300 700', stretch: '75% 100%'
      });
      let active = true;
      face.load().then(() => {
        if (!active) return;
        document.fonts.add(face);
        stage.classList.add('type-variable-ready');
        stage.querySelector('.type-axis-face').textContent = 'Local variable face / Bahnschrift';
      }, () => {});
      return () => {
        active = false;
        document.fonts.delete(face);
      };
    });

  specimen('type-lockgate', 'Lockgate', 'batman-arkham-vr-opening-study',
    'The rooftop title leaves view when the observer turns. Here a dock sign shifts from an oblique approach to a head-on reading position.',
    'Test route lettering at approach angles and provide a readable route label.',
    `<header class="type-meta">Breakwater works / Wayfinding</header>
    <div class="type-art type-dock">
      <div class="type-dock-wall" aria-hidden="true">
        <div class="type-dock-sign"><span>LOCK 07</span><small>← WEST WALK</small></div>
      </div>
      <p class="type-caption"><span class="type-dock-view">Oblique approach</span> · Lock 07, West Walk left</p>
    </div>
    <footer><button type="button" data-act aria-pressed="false">Face the sign</button></footer>`,
    (stage, button) => {
      const front = stage.classList.toggle('type-dock-front');
      button.setAttribute('aria-pressed', front);
      stage.querySelector('.type-dock-view').textContent = front ? 'Head-on view' : 'Oblique approach';
      return (front ? 'Head-on view' : 'Oblique approach') + '. Lock 07, West Walk left.';
    });

  specimen('type-departure', 'Departure', 'papers-please-opening-study',
    'The block title enters from below before the choices appear. This departure board updates immediately and gives the new destination a short upward reveal.',
    'Preview a brief, interruptible destination change.',
    `<header class="type-meta">Night line / Departures</header>
    <div class="type-art type-departure-art">
      <div class="type-departure-window"><div class="type-departure-word">QUAY</div></div>
      <p class="type-caption type-platform">Platform 04</p>
    </div>
    <footer><button type="button" data-act>Next departure</button></footer>`,
    (stage, button, context) => {
      const word = stage.querySelector('.type-departure-word');
      word.getAnimations().forEach(animation => animation.cancel());
      const quay = word.textContent !== 'QUAY';
      const destination = quay ? 'QUAY' : 'SALT';
      const platform = quay ? 'Platform 04' : 'Platform 09';
      word.textContent = destination;
      stage.querySelector('.type-platform').textContent = platform;
      if (context.animate) {
        word.animate([
          { transform: 'translateY(' + 65 * context.intensity + '%)', opacity: 0.35 },
          { transform: 'translateY(0)', opacity: 1 }
        ], { duration: 310 / context.speed, easing: 'cubic-bezier(.2,.75,.2,1)' });
      }
      return destination + ' departure, ' + platform.toLowerCase() + '.';
    },
    (stage) => {
      const word = stage.querySelector('.type-departure-word');
      const stop = () => word.getAnimations().forEach(animation => animation.cancel());
      const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      preference.addEventListener('change', stop);
      return () => {
        preference.removeEventListener('change', stop);
        stop();
      };
    });
}());
