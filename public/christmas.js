(() => {
  'use strict';

  const CONFIG = {
    flakes: { desktop: 70, phone: 35, breakpoint: 640 },
    wind: { strength: 16, frequencyA: 0.09, frequencyB: 0.037 },
    layers: [
      { radius: [0.5, 1.2], speed: [14, 24], alpha: [0.18, 0.36] },
      { radius: [1.5, 2.5], speed: [28, 48], alpha: [0.48, 0.72] },
      { radius: [3, 4], speed: [52, 82], alpha: [0.32, 0.55] }
    ],
    ground: { step: 4, desktopMax: 70, phoneMax: 45, growth: 1.5 },
    ui: {
      step: 3, minHeight: 5, maxHeight: 14, growth: 2.8,
      maxElements: 40, minWidth: 28, minElementHeight: 16, maxWidth: 900,
      selector: 'button, [role="button"], a[class*="btn" i], a[class*="button" i], a[class*="cta" i], [class*="card" i], [class*="package" i], [class*="price" i], [data-xmas-snow]'
    },
    slide: {
      capacity: 0.55, peak: 0.92, duration: 1,
      pause: [5, 11], portion: [0.25, 0.5], retained: [0.2, 0.5],
      clumpsPerSecond: 12, gravity: 648, fadeAfter: 1, fadeDuration: 0.65
    },
    depositChance: 0.55, maxClumps: 120, maxDust: 80,
    scanInterval: 2500, resizeDelay: 150, maxDpr: 2,
    storageKey: 'stk-christmas-snow'
  };

  function boot() {
    if (document.querySelector('[data-stk-snow-canvas]')) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.dataset.stkSnowCanvas = '';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;max-width:none;max-height:none;pointer-events:none;z-index:2147483646;background:transparent;';

    const style = document.createElement('style');
    style.textContent = `
      [data-stk-snow-canvas]::backdrop{background:transparent;pointer-events:none}
      .xmas-toggle[data-stk-snow-toggle]{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483647;width:44px;height:44px;min-height:44px;display:grid;place-items:center;padding:0;border:1px solid #b9cde24d;border-radius:50%;background:#102033e8;color:#eef6ff;font:22px/1 system-ui;box-shadow:0 3px 16px #0003;cursor:pointer;touch-action:manipulation;transition:background .2s}
      .xmas-toggle[data-stk-snow-toggle][aria-pressed="false"]{color:#91a1b5;background:#10151ee8}
      .xmas-toggle[data-stk-snow-toggle]:focus-visible{outline:3px solid #9ecaff;outline-offset:3px}
      .xmas-toggle[data-stk-snow-toggle]:hover{background:#213d58}
      .xmas-toggle[data-stk-snow-toggle][hidden]{display:none}
      @media(prefers-reduced-motion:reduce){.xmas-toggle[data-stk-snow-toggle]{transition:none}}
    `;
    document.head.appendChild(style);
    document.body.appendChild(canvas);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'xmas-toggle';
    button.dataset.stkSnowToggle = '';
    button.dataset.xmasNoSnow = '';
    button.textContent = '❄';
    document.body.appendChild(button);

    const random = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smooth = v => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
    const params = new URLSearchParams(location.search);
    const forced = params.get('xmas');
    const growth = params.get('fast') === '1' ? 6 : 1;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    let active = false, width = 0, height = 0, clock = 0, last = 0, raf = 0;
    let scanTimer = 0, resizeTimer = 0;
    let ground, flakes = [], piles = [], clumps = [], dust = [];
    const savedPiles = new WeakMap();

    function preference() {
      try { return localStorage.getItem(CONFIG.storageKey); } catch { return null; }
    }
    function seasonal() {
      const now = new Date();
      return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
    }
    function initialState() {
      if (forced === '0') return false;
      if (forced === '1') return true;
      return seasonal() && preference() !== 'off';
    }
    function wave(x, phase) {
      return 0.5 + (Math.sin(x * 0.013 + phase) +
        0.55 * Math.sin(x * 0.029 + phase * 1.7) +
        0.3 * Math.sin(x * 0.057 + phase * 0.6)) / 3.7;
    }
    function sample(map, x) {
      const index = clamp(x / map.width, 0, 1) * (map.h.length - 1);
      const i = Math.floor(index), j = Math.min(i + 1, map.h.length - 1);
      return map.h[i] + (map.h[j] - map.h[i]) * (index - i);
    }
    function makeMap(w, step, max, old, radiusLeft = 0, radiusRight = 0, floor = false) {
      const count = Math.ceil(w / step) + 1;
      const map = { width: w, h: new Float32Array(count), cap: new Float32Array(count), phase: old ? old.phase : random(0, 6.28) };
      for (let i = 0; i < count; i++) {
        const x = i * w / (count - 1);
        const taper = smooth(x / Math.max(3, radiusLeft)) * smooth((w - x) / Math.max(3, radiusRight));
        const edge = floor ? 1 : taper;
        map.cap[i] = max * (0.6 + 0.4 * wave(x * 0.6, map.phase)) * edge;
        const start = floor ? 3 + 3 * wave(x, map.phase) : (0.7 + wave(x, map.phase)) * edge;
        map.h[i] = Math.min(map.cap[i], old ? sample(old, x / w * old.width) : start);
      }
      return map;
    }
    function deposit(map, x, amount, spread) {
      const spacing = map.width / (map.h.length - 1);
      const center = x / spacing, sigma = spread / spacing;
      const start = Math.max(0, Math.floor(center - sigma * 3));
      const end = Math.min(map.h.length - 1, Math.ceil(center + sigma * 3));
      for (let i = start; i <= end; i++) {
        const cap = map.cap[i];
        if (cap <= 0) continue;
        const room = Math.max(0, 1 - map.h[i] / cap);
        const gaussian = Math.exp(-0.5 * ((i - center) / sigma) ** 2);
        map.h[i] = Math.min(cap, map.h[i] + amount * growth * gaussian * room * room);
      }
      // Netezire simultană, pentru a evita deplasarea movilelor într-o direcție.
      const copy = map.h.slice(Math.max(0, start - 1), Math.min(map.h.length, end + 2));
      const offset = Math.max(0, start - 1);
      for (let i = start; i <= end; i++) {
        const left = copy[Math.max(0, i - 1 - offset)];
        const right = copy[Math.min(copy.length - 1, i + 1 - offset)];
        map.h[i] = Math.min(map.cap[i], (left + 2 * copy[i - offset] + right) / 4);
      }
    }
    function visible(el, rect, css) {
      if (!el.isConnected || rect.width < CONFIG.ui.minWidth || rect.height < CONFIG.ui.minElementHeight) return false;
      if (rect.width > Math.min(CONFIG.ui.maxWidth, width * 0.96) || rect.bottom < 0 || rect.top > height) return false;
      if (css.visibility !== 'visible' || css.display === 'none' || Number(css.opacity) === 0) return false;
      if (el.checkVisibility && !el.checkVisibility({checkOpacity:true, checkVisibilityCSS:true})) return false;
      return !el.closest('[data-xmas-no-snow], [hidden], [inert]');
    }
    function radius(value, rect) {
      const part = value.split(' ')[0];
      return Math.min(rect.width / 2, rect.height / 2, part.includes('%') ? parseFloat(part) * rect.width / 100 : parseFloat(part) || 0);
    }
    function measure(pile) {
      const rect = pile.el.getBoundingClientRect();
      const css = getComputedStyle(pile.el);
      pile.previous = pile.rect || rect;
      pile.rect = rect;
      pile.visible = visible(pile.el, rect, css);
      if (!pile.visible) return;
      const left = radius(css.borderTopLeftRadius, rect);
      const right = radius(css.borderTopRightRadius, rect);
      const limit = clamp(rect.height * 0.18, CONFIG.ui.minHeight, CONFIG.ui.maxHeight);
      if (!pile.map || Math.abs(pile.map.width - rect.width) > 0.5 || pile.limit !== limit || pile.left !== left || pile.right !== right) {
        pile.map = makeMap(rect.width, CONFIG.ui.step, limit, pile.map, left, right);
        pile.limit = limit; pile.left = left; pile.right = right;
        pile.slide = null;
      }
    }
    function scan() {
      if (!active || document.hidden) return;
      let candidates;
      try { candidates = document.querySelectorAll(CONFIG.ui.selector); } catch { candidates = []; }
      const next = [];
      for (const el of candidates) {
        if (el === button || el === canvas) continue;
        let pile = savedPiles.get(el);
        if (!pile) {
          pile = { el, map:null, rect:null, visible:false, slide:null, cooldown:clock + random(...CONFIG.slide.pause) };
          savedPiles.set(el, pile);
        }
        measure(pile);
        if (pile.visible) next.push(pile);
      }
      // Suprafețele mici au prioritate când două margini se suprapun.
      next.sort((a, b) => a.rect.width - b.rect.width);
      piles = [];
      for (const pile of next) {
        const duplicate = piles.some(other => Math.abs(other.rect.top - pile.rect.top) < 3 &&
          other.rect.left < pile.rect.right && other.rect.right > pile.rect.left);
        if (!duplicate) piles.push(pile);
        if (piles.length === CONFIG.ui.maxElements) break;
      }
      queueFrame();
    }
    function createFlake(initial = false) {
      const roll = Math.random();
      const layer = roll < 0.45 ? 0 : roll < 0.85 ? 1 : 2;
      const settings = CONFIG.layers[layer];
      return { x:random(0, width), y:initial ? random(0, height) : -12,
        radius:random(...settings.radius), speed:random(...settings.speed), alpha:random(...settings.alpha),
        phase:random(0, Math.PI * 2), sway:random(0.5, 1.2), layer };
    }
    function resize() {
      width = Math.max(1, innerWidth); height = Math.max(1, innerHeight);
      const dpr = Math.min(devicePixelRatio || 1, CONFIG.maxDpr);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const phone = width < CONFIG.flakes.breakpoint;
      ground = makeMap(width, CONFIG.ground.step, phone ? CONFIG.ground.phoneMax : CONFIG.ground.desktopMax, ground, 0, 0, true);
      const count = phone ? CONFIG.flakes.phone : CONFIG.flakes.desktop;
      flakes = Array.from({length:count}, (_, i) => {
        const flake = flakes[i] || createFlake(true);
        flake.x = clamp(flake.x, 0, width); flake.y = Math.min(flake.y, height);
        return flake;
      });
      clumps = []; dust = [];
      scan(); queueFrame();
    }
    function shoulder(pile, x) {
      const r = x < pile.left ? pile.left : x > pile.map.width - pile.right ? pile.right : 0;
      if (!r) return 0;
      const dx = x < pile.left ? r - x : x - (pile.map.width - r);
      return r - Math.sqrt(Math.max(0, r * r - dx * dx));
    }
    function surfacePath(map, left, baseline, pile) {
      const spacing = map.width / (map.h.length - 1);
      ctx.moveTo(left, baseline + (pile ? shoulder(pile, 0) : 0) - map.h[0]);
      for (let i = 1; i < map.h.length - 1; i++) {
        const x = left + i * spacing, y = baseline + (pile ? shoulder(pile, i * spacing) : 0) - map.h[i];
        ctx.quadraticCurveTo(x, y, x + spacing / 2, baseline + (pile ? shoulder(pile, (i + .5) * spacing) : 0) - (map.h[i] + map.h[i + 1]) / 2);
      }
      ctx.lineTo(left + map.width, baseline - map.h[map.h.length - 1]);
    }
    function drawMap(map, left, baseline, floor, pile) {
      ctx.beginPath(); surfacePath(map, left, baseline, pile);
      for (let i = map.h.length - 1; i >= 0; i--) { const x = i * map.width / (map.h.length - 1); ctx.lineTo(left + x, baseline + (pile ? shoulder(pile, x) : 1)); } ctx.closePath();
      const gradient = ctx.createLinearGradient(0, baseline - (floor ? CONFIG.ground.desktopMax : 14), 0, baseline);
      gradient.addColorStop(0, floor ? '#f7faff' : '#f6f9ff');
      gradient.addColorStop(1, floor ? '#d9e5f3' : '#e6eef8');
      ctx.fillStyle = gradient; ctx.fill();
      ctx.beginPath(); surfacePath(map, left, baseline, pile);
      ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 0.7; ctx.stroke();
      if (!floor && !pile) {
        ctx.beginPath(); ctx.moveTo(left + 2, baseline); ctx.lineTo(left + map.width - 2, baseline);
        ctx.strokeStyle = '#aec5dc66'; ctx.lineWidth = 0.6; ctx.stroke();
      }
    }
    function isTopmost(pile, x) {
      const rect = pile.rect;
      const hit = document.elementFromPoint(clamp(x, rect.left + 2, rect.right - 2), clamp(rect.top + Math.min(rect.height / 2, 8), 0, height - 1));
      return hit === pile.el || (hit && pile.el.contains(hit));
    }
    function slideReady(pile) {
      let sum = 0, capacity = 0, peak = 0;
      for (let i = 0; i < pile.map.h.length; i++) {
        const cap = pile.map.cap[i];
        sum += pile.map.h[i]; capacity += cap;
        if (cap > 0.5) peak = Math.max(peak, pile.map.h[i] / cap);
      }
      return capacity > 0 && (sum / capacity >= CONFIG.slide.capacity || peak >= CONFIG.slide.peak);
    }
    function beginSlide(pile) {
      pile.slide = { age:0, emitted:0, side:Math.random() < 0.5 ? -1 : 1,
        portion:random(...CONFIG.slide.portion), retained:random(...CONFIG.slide.retained), initial:pile.map.h.slice() };
    }
    function emitClump(pile, slide) {
      if (clumps.length >= CONFIG.maxClumps) return;
      const u = random(0, slide.portion);
      const local = (slide.side < 0 ? u : 1 - u) * pile.map.width;
      clumps.push({ pile, local, side:slide.side, x:pile.rect.left + local,
        y:pile.rect.top + shoulder(pile, local) - sample(pile.map, local), radius:random(1.2, 3.4),
        vx:slide.side * random(40, 90), vy:0, age:0, fallAge:0, falling:false,
        splitAt:Math.random() < 0.3 ? random(0.18, 0.4) : Infinity });
    }
    function updateSlide(pile, dt) {
      if (!pile.slide && clock >= pile.cooldown && slideReady(pile)) beginSlide(pile);
      const slide = pile.slide;
      if (!slide) return;
      slide.age += dt;
      for (let i = 0; i < pile.map.h.length; i++) {
        const u = i / (pile.map.h.length - 1);
        const distance = slide.side < 0 ? u : 1 - u;
        if (distance > slide.portion) continue;
        const delay = distance / slide.portion * 0.3;
        const progress = smooth((slide.age / CONFIG.slide.duration - delay) / 0.7);
        const blend = 1 - smooth((distance / slide.portion - 0.75) / 0.25);
        const target = slide.initial[i] * (1 - (1 - slide.retained) * progress * blend);
        pile.map.h[i] = Math.min(pile.map.h[i], target);
      }
      slide.emitted += dt * CONFIG.slide.clumpsPerSecond;
      while (slide.emitted >= 1) { emitClump(pile, slide); slide.emitted--; }
      if (slide.age >= CONFIG.slide.duration) {
        pile.slide = null; pile.cooldown = clock + random(...CONFIG.slide.pause);
      }
    }
    function powder(x, y) {
      for (let i = 0, count = Math.random() < 0.5 ? 2 : 3; i < count && dust.length < CONFIG.maxDust; i++) {
        dust.push({x, y, vx:random(-14, 14), vy:random(-32, -16), age:0, life:random(0.45, 0.8)});
      }
    }
    function updateClumps(dt, wind) {
      const survivors = [], fragments = [];
      for (const ball of clumps) {
        ball.age += dt;
        if (!ball.falling) {
          ball.local += ball.vx * dt;
          if (ball.pile.visible) {
            ball.x = ball.pile.rect.left + ball.local;
            ball.y = ball.pile.rect.top - sample(ball.pile.map, ball.local) - ball.radius;
          }
          if (!ball.pile.visible || ball.local <= 0 || ball.local >= ball.pile.map.width || ball.age > 1.2) {
            ball.falling = true; ball.pile = null;
          }
        } else {
          ball.fallAge += dt;
          ball.vy += CONFIG.slide.gravity * dt;
          ball.x += (ball.vx + wind * 0.3) * dt; ball.y += ball.vy * dt;
          if (ball.fallAge >= ball.splitAt && ball.radius > 1.6) {
            ball.splitAt = Infinity; ball.radius *= 0.7;
            if (clumps.length + fragments.length < CONFIG.maxClumps) {
              fragments.push({...ball, vx:ball.vx + random(-25, 25), vy:ball.vy * 0.8, radius:ball.radius * 0.8});
            }
          }
        }
        if (ball.x >= 0 && ball.x <= width && ball.y + ball.radius >= height - sample(ground, ball.x)) {
          deposit(ground, ball.x, CONFIG.ground.growth * 0.45, 8);
          powder(ball.x, height - sample(ground, ball.x));
        } else if (ball.fallAge < CONFIG.slide.fadeAfter + CONFIG.slide.fadeDuration && ball.x > -30 && ball.x < width + 30) {
          survivors.push(ball);
        }
      }
      clumps = survivors.concat(fragments).slice(0, CONFIG.maxClumps);
      dust = dust.filter(particle => {
        particle.age += dt; particle.x += particle.vx * dt; particle.y += particle.vy * dt;
        particle.vy += 30 * dt;
        return particle.age < particle.life;
      });
    }
    function updateFlakes(dt, wind) {
      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i], previousX = flake.x, previousY = flake.y;
        flake.x += (wind * (0.45 + flake.layer * 0.3) + Math.sin(clock * flake.sway + flake.phase) * 9) * dt;
        flake.y += flake.speed * dt;
        let landing = null, first = Infinity;
        if (flake.layer > 0) {
          for (const pile of piles) {
            if (!pile.visible || Math.abs(pile.rect.top - pile.previous.top) > 4) continue;
            const local = flake.x - pile.rect.left;
            if (local <= 1 || local >= pile.map.width - 1) continue;
            const surface = pile.rect.top + shoulder(pile, local) - sample(pile.map, local);
            const previousSurface = pile.previous.top + shoulder(pile, local) - sample(pile.map, previousX - pile.previous.left);
            if (previousY + flake.radius < previousSurface && flake.y + flake.radius >= surface && surface < first && isTopmost(pile, flake.x)) {
              landing = pile; first = surface;
            }
          }
        }
        if (landing) {
          if (Math.random() < CONFIG.depositChance) deposit(landing.map, flake.x - landing.rect.left, CONFIG.ui.growth, 7 + flake.radius);
          flakes[i] = createFlake();
        } else if (flake.y + flake.radius >= height - sample(ground, flake.x)) {
          if (Math.random() < CONFIG.depositChance) deposit(ground, flake.x, CONFIG.ground.growth, 12 + flake.radius);
          flakes[i] = createFlake();
        } else if (flake.x < -20) flake.x = width + 10;
        else if (flake.x > width + 20) flake.x = -10;
      }
    }
    function dot(x, y, radius, alpha) {
      ctx.globalAlpha = clamp(alpha, 0, 1); ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      for (const pile of piles) {
        if (pile.visible && isTopmost(pile, pile.rect.left + pile.rect.width / 2)) drawMap(pile.map, pile.rect.left, pile.rect.top, false, pile);
      }
      drawMap(ground, 0, height, true);
      if (reduced) return;
      ctx.fillStyle = '#ffffff';
      for (const flake of flakes) {
        if (flake.layer === 2) {
          const glow = ctx.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.radius * 2.7);
          glow.addColorStop(0, '#ffffff55'); glow.addColorStop(1, '#ffffff00');
          ctx.fillStyle = glow; dot(flake.x, flake.y, flake.radius * 2.7, flake.alpha * 0.5);
          ctx.fillStyle = '#ffffff';
        }
        const haze = ctx.createRadialGradient(flake.x, flake.y, 0, flake.x, flake.y, flake.radius * 1.4); haze.addColorStop(0, '#ffffff'); haze.addColorStop(.35, '#f1f6ffcc'); haze.addColorStop(1, '#ffffff00'); ctx.fillStyle = haze; dot(flake.x, flake.y, flake.radius * 1.4, flake.alpha); ctx.fillStyle = '#ffffff';
      }
      for (const ball of clumps) dot(ball.x, ball.y, ball.radius, 1 - Math.max(0, ball.fallAge - CONFIG.slide.fadeAfter) / CONFIG.slide.fadeDuration);
      for (const particle of dust) dot(particle.x, particle.y, 0.8, (1 - particle.age / particle.life) * 0.65);
      for (let i = 0; i < 6; i++) {
        const x = width * ((i + 0.4) / 6);
        const alpha = Math.max(0, Math.sin(clock * 0.65 + i * 2.7)) ** 12 * 0.65;
        dot(x, height - sample(ground, x) + 1.5, 1, alpha);
      }
      ctx.globalAlpha = 1;
    }
    function frame(now) {
      raf = 0;
      if (!active || document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      // Toate citirile geometriei preced desenarea.
      for (const pile of piles) measure(pile);
      if (!reduced) {
        clock += dt;
        const wind = CONFIG.wind.strength * (0.65 * Math.sin(clock * CONFIG.wind.frequencyA) + 0.35 * Math.sin(clock * CONFIG.wind.frequencyB + 1.9));
        updateFlakes(dt, wind);
        for (const pile of piles) if (pile.visible) updateSlide(pile, dt);
        updateClumps(dt, wind);
      }
      draw();
      if (!reduced) queueFrame();
    }
    function queueFrame() {
      if (active && !document.hidden && !raf) raf = requestAnimationFrame(frame);
    }
    function restack() {
      button.hidden = Boolean(document.querySelector('dialog[open]'));
      // Un singur canvas, inclusiv peste dialogurile din top layer.
      if (active && typeof canvas.showPopover === 'function') {
        try {
          if (canvas.matches(':popover-open')) canvas.hidePopover();
          canvas.setAttribute('popover', 'manual'); canvas.showPopover();
        } catch { canvas.removeAttribute('popover'); }
      }
    }
    function setActive(value, persist = false) {
      active = value;
      button.setAttribute('aria-pressed', String(active));
      const label = active ? 'Oprește ninsoarea' : 'Pornește ninsoarea';
      button.setAttribute('aria-label', label); button.title = label;
      if (persist) { try { localStorage.setItem(CONFIG.storageKey, active ? 'on' : 'off'); } catch {} }
      cancelAnimationFrame(raf); raf = 0; last = 0;
      clearInterval(scanTimer);
      if (active) {
        canvas.style.display = 'block'; resize(); restack();
        scanTimer = setInterval(scan, CONFIG.scanInterval);
        queueFrame();
      } else {
        if (canvas.hasAttribute('popover')) { try { canvas.hidePopover(); } catch {} }
        canvas.style.display = 'none'; clumps = []; dust = [];
      }
    }
    button.addEventListener('click', () => setActive(!active, true));
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (active) resize(); }, CONFIG.resizeDelay);
    });
    addEventListener('scroll', () => { if (reduced) queueFrame(); }, {passive:true, capture:true});
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf); raf = 0; last = 0;
      if (!document.hidden && active) { scan(); queueFrame(); }
    });
    motion.addEventListener('change', event => {
      reduced = event.matches; clumps = []; dust = [];
      cancelAnimationFrame(raf); raf = 0; last = 0; queueFrame();
    });
    addEventListener('storage', event => {
      if (event.key === CONFIG.storageKey && forced !== '1' && forced !== '0') setActive(initialState());
    });
    const dialogs = new MutationObserver(records => {
      if (records.some(record => record.target instanceof HTMLDialogElement)) {
        restack(); scan();
      }
    });
    dialogs.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
    setActive(initialState());
    async function syncTheme() {
      if (document.hidden) return;
      try { const r = await fetch('/api/theme', {cache:'no-store'}); if (!r.ok) return;
        const state = await r.json();
        if (typeof state.christmas === 'boolean' && forced !== '0' && forced !== '1') {
          const next = state.christmas && preference() !== 'off';
          if (next !== active) setActive(next);
        }
      } catch {}
    }
    void syncTheme(); setInterval(syncTheme, 5000);
    addEventListener('stk-theme-change', syncTheme);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
