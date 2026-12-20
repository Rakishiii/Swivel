/* Swivel
   Rule carried over from Fiamma: discrete changes (which flavour, copy, colour, giant word,
   table turn, fruit) are TIMED tweens fired once on a state change. Only continuous things
   (intro take-apart, parallax, table lean) follow the scroll. */
(() => {
  const root = document.documentElement;
  // ?still previews the reduce-motion layout (a script can't switch the OS setting for testing).
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('still');
  const phone = matchMedia('(max-width: 767px)').matches;
  const items = [...document.querySelectorAll('.flavour')];
  const motion = !reduce && window.gsap && window.ScrollTrigger && items.length;

  const art = (name) => `img/fruit/${name}.webp`;

  const css = (li, prop) => li.style.getPropertyValue(prop).trim();
  const flavourName = (li) => li.querySelector('.flavour__name').textContent;

  // ---------- Cans: one blank photo for every flavour; stripe colour and label are set in code ----------
  const CAN_RATIO = 455 / 1100; // img/can.webp width / height
  const bodyHTML = () =>
    '<div class="can__body"><img class="can__photo" src="img/can.webp" alt="" decoding="async">' +
    '<div class="can__stripe"></div><p class="can__label">swivel</p><div class="can__sheen"></div></div>';
  function makeCan(li) {
    const el = document.createElement('div');
    el.className = 'can';
    el.style.setProperty('--c', css(li, '--bg'));
    el.innerHTML = bodyHTML() + '<div class="can__shade"></div>';
    el.querySelector('.can__label').style.color = css(li, '--ink');
    return el;
  }

  // Decorative row of cans in the story section (both modes).
  const shelf = document.querySelector('.story__shelf');
  items.forEach((li) => shelf.append(makeCan(li)));

  // ---------- Store filter (works with or without motion) ----------
  const filterBtns = [...document.querySelectorAll('.find__filter button')];
  const stores = [...document.querySelectorAll('.find__list li')];
  filterBtns.forEach((b) => b.addEventListener('click', () => {
    filterBtns.forEach((x) => x.setAttribute('aria-pressed', x === b));
    stores.forEach((s) => { s.hidden = b.dataset.area !== 'all' && s.dataset.area !== b.dataset.area; });
  }));

  if (!motion) {
    // Reduce motion or a missing library: same content, no motion. Each flavour gets its can.
    items.forEach((li) => li.append(makeCan(li)));
    root.classList.remove('has-loader');
    return;
  }

  // ======================================================================
  // Motion mode
  // ======================================================================
  root.classList.add('js-turn');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Layout is chosen once on load; crossing 767 px or rotating reloads (Fiamma lesson).
  matchMedia('(max-width: 767px)').addEventListener('change', () => location.reload());
  addEventListener('orientationchange', () => location.reload());

  const lenis = window.Lenis ? new Lenis({ anchors: true }) : null; // smooths the wheel; touch stays native
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const stage = document.querySelector('.turn__stage');
  const ring = stage.querySelector('.turn__ring');
  const disc = ring.querySelector('.turn__disc');
  const wordEl = stage.querySelector('.turn__word');
  const glow = stage.querySelector('.turn__glow');
  const copy = stage.querySelector('.flavours');
  const picker = stage.querySelector('.picker');
  const bar = stage.querySelector('.turn__bar span');
  const N = items.length;
  const STEP = 360 / N;
  const INTRO = 0.14;               // first part of the pin: the front can is taken apart
  const SLOT = (1 - INTRO) / N;

  const cans = items.map((li) => {
    const el = makeCan(li);
    ring.append(el);
    return { el, shade: el.querySelector('.can__shade'), sheen: el.querySelector('.can__sheen') };
  });

  // Smooth-scroll to the middle of flavour k's part of the pin (picker buttons and swipes).
  const flavourY = (k) => st.start + (INTRO + (k + 0.5) * SLOT) * (st.end - st.start);
  const goToFlavour = (k) => {
    const y = flavourY(k);
    lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' });
  };
  const buttons = items.map((li, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<span>${String(k + 1).padStart(2, '0')}</span><span class="picker__name">${flavourName(li)}</span>`;
    b.addEventListener('click', () => goToFlavour(k));
    picker.append(b);
    return b;
  });

  // ---------- Geometry ----------
  const table = { angle: 0 };
  const wob = { v: 0 };
  const intro = { others: 0, shown: false };
  let geo;

  function measure() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    // Desktop cans stay below ~36% of the height so the copy above never sits on a can.
    const R = phone ? W * 0.44 : Math.min(W * 0.32, 500);
    const tilt = phone ? 0.18 : 0.3;
    const ch = H * (phone ? 0.38 : 0.44);
    const cw = ch * CAN_RATIO;
    const front = H * (phone ? 0.84 : 0.88);
    geo = { W, H, cx: W / 2, cy: front - R * tilt, R, tilt, ch, cw, front, frontH: ch * 1.15 };
    stage.style.setProperty('--ch', ch + 'px');
    stage.style.setProperty('--cw', cw + 'px');

    const dw = 2 * R + cw * 1.4;
    const dh = dw * tilt;
    Object.assign(disc.style, { width: dw + 'px', height: dh + 'px', transform: `translate(${geo.cx - dw / 2}px, ${geo.cy - dh / 2}px)` });

    const g = geo.frontH * 1.7;
    Object.assign(glow.style, { width: g + 'px', height: g + 'px', transform: `translate(${geo.cx - g / 2}px, ${front - geo.frontH * 0.55 - g / 2}px)` });

    explode.style.transform = `translate3d(${geo.cx}px, ${front - ch}px, 0) scale(1.15)`;
    placeCaptions();
    placeSlots();
    fizzResize();
    fitWord();
    introTl.invalidate();
    render();
  }

  // Place every can on the ellipse. Front (theta 0) is lowest on screen, biggest, brightest.
  function render() {
    const { cx, cy, R, tilt, ch } = geo;
    cans.forEach(({ el, shade }, i) => {
      const th = ((i * STEP - table.angle - wob.v) * Math.PI) / 180;
      const d = (Math.cos(th) + 1) / 2;
      // Phones: only the front can and its two neighbours; the back three fade out.
      let op = phone ? gsap.utils.clamp(0, 1, (d - 0.4) / 0.3) : 1;
      if (i !== 0) op *= 1 - intro.others;
      el.style.opacity = op;
      el.style.visibility = i === 0 && intro.shown ? 'hidden' : '';
      if (!op) return;
      const hero = 1 + 0.15 * Math.max(0, (d - 0.9) / 0.1);
      const s = (0.35 + 0.65 * d) * hero; // back can is 35% of the front one
      el.style.transform = `translate3d(${cx + R * Math.sin(th)}px, ${cy + R * tilt * Math.cos(th) - ch}px, 0) scale(${s})`;
      el.style.zIndex = Math.round(d * 100);
      shade.style.opacity = (1 - d) * 0.45; // opacity, not filter: brightness(), stays cheap on iPhone
    });
  }

  // ---------- Giant word behind the cans ----------
  let wordTl;
  function setWord(text) {
    wordEl.innerHTML = [...text].map((ch) => `<span class="w"><span class="l">${ch}</span></span>`).join('');
    fitWord();
  }
  function fitWord() {
    if (!geo || !wordEl.firstChild) return;
    wordEl.style.fontSize = '100px';
    const w = wordEl.scrollWidth; // the letters, not the box (Fiamma lesson)
    let fs = (100 * geo.W * (phone ? 0.94 : 0.7)) / w;
    fs = Math.min(fs, geo.H * (phone ? 0.2 : 0.34)); // short words would get absurdly tall
    wordEl.style.fontSize = fs + 'px';
    // Centre on the front can's body, but never above the copy block (which sits under the nav).
    const copyBottom = copy.offsetTop + copy.offsetHeight;
    const top = Math.max(geo.front - geo.frontH * 0.55 - fs * 0.45, copyBottom + 12);
    wordEl.style.top = top + 'px';
  }
  function swapWord(text, dir) {
    if (wordTl) wordTl.kill();
    const old = wordEl.querySelectorAll('.l');
    wordTl = gsap.timeline();
    if (old.length) wordTl.to(old, { yPercent: -110 * dir, duration: 0.28, stagger: 0.02, ease: 'power2.in' });
    wordTl.add(() => {
      setWord(text);
      gsap.from(wordEl.querySelectorAll('.l'), { yPercent: 110 * dir, duration: 0.6, stagger: 0.035, ease: 'power3.out' });
    });
  }

  // ---------- Fizz: outlined bubbles, normal blending (bubbles, not embers) ----------
  const canvas = stage.querySelector('.turn__fizz');
  const ctx = canvas.getContext('2d');
  const bubbles = [];
  const CAP = phone ? 40 : 110;
  let fizzRate = 0, fizzLevel = 0.5, fizzOn = false, fizzRunning = false, spawnAcc = 0;

  function fizzResize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = geo.W * dpr;
    canvas.height = geo.H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn() {
    const f = fizzLevel;
    bubbles.push({
      x0: geo.cx + (Math.random() - 0.5) * geo.cw * 3.2,
      y: geo.front - Math.random() * geo.frontH * 0.35,
      r: (1.5 + Math.random() ** 2 * 6) * (phone ? 0.8 : 1),
      vy: (30 + Math.random() * 50) * (0.6 + f),
      acc: 25 * (0.5 + f),
      amp: 2 + Math.random() * 6,
      fq: 2 + Math.random() * 3,
      age: 0,
      a: 0.85,
      top: geo.H * (0.15 + Math.random() * 0.35),
    });
  }
  function fizzTick(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    if (fizzOn) {
      spawnAcc = Math.min(spawnAcc + fizzRate * dt, 3);
      while (spawnAcc >= 1 && bubbles.length < CAP) { spawn(); spawnAcc -= 1; }
    }
    ctx.clearRect(0, 0, geo.W, geo.H);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      b.age += dt;
      b.vy += b.acc * dt;
      b.y -= b.vy * dt;
      // Leaving the section: stop spawning and fade the live ones out fast (Fiamma freeze bug).
      if (!fizzOn) b.a -= dt * 3;
      else if (b.y < b.top) b.a -= dt * 1.5;
      if (b.a <= 0 || b.y < -10) { bubbles.splice(i, 1); continue; }
      const x = b.x0 + Math.sin(b.age * b.fq) * b.amp;
      ctx.globalAlpha = b.a;
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, Math.max(0.6, b.r * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!fizzOn && !bubbles.length) { gsap.ticker.remove(fizzTick); fizzRunning = false; ctx.clearRect(0, 0, geo.W, geo.H); }
  }
  function setFizz(on) {
    fizzOn = on;
    if (on && !fizzRunning) { gsap.ticker.add(fizzTick); fizzRunning = true; }
  }

  // ---------- Floating fruit and ice ----------
  // x, y: centre as a fraction of the stage; s: size; d: parallax depth. Kept clear of the copy and picker.
  const SLOTS = phone
    ? [
        // Phone: the band between the copy and the can tops, and the corners beside the picker.
        { x: 0.12, y: 0.43, s: 0.6, d: 0.25 }, { x: 0.88, y: 0.43, s: 0.6, d: 0.3 }, { x: 0.7, y: 0.39, s: 0.42, d: 0.2 },
        { x: 0.07, y: 0.88, s: 0.42, d: 0.3 }, { x: 0.93, y: 0.88, s: 0.42, d: 0.25 },
      ]
    : [
        { x: 0.86, y: 0.2, s: 1, d: 0.6 }, { x: 0.95, y: 0.52, s: 0.7, d: 1 }, { x: 0.91, y: 0.8, s: 0.9, d: 0.4 },
        { x: 0.06, y: 0.55, s: 0.85, d: 0.8 }, { x: 0.09, y: 0.84, s: 0.6, d: 0.5 }, { x: 0.66, y: 0.22, s: 0.55, d: 0.3 },
        { x: 0.55, y: 0.14, s: 0.42, d: 0.2 }, { x: 0.33, y: 0.5, s: 0.5, d: 0.25 },
      ];
  const slotsWrap = stage.querySelector('.turn__slots');
  // Below 360 px the picker fills the bottom edge, so the two corner slots go.
  const slots = SLOTS.filter((s) => !(phone && innerWidth < 360 && s.y > 0.8)).map((s, k) => {
    const el = document.createElement('div');
    el.className = 'slot';
    el.innerHTML = '<div class="slot__drift"><img alt="" decoding="async"></div>';
    slotsWrap.append(el);
    const drift = el.firstChild;
    // Slow idle bob and wobble, each slot on its own rhythm.
    gsap.to(drift, {
      y: gsap.utils.random(8, 16) * (k % 2 ? 1 : -1), rotation: gsap.utils.random(4, 10) * (k % 2 ? -1 : 1),
      duration: gsap.utils.random(2.6, 4), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random() * 2,
    });
    return { ...s, el, img: drift.firstChild, yTo: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' }), tl: null };
  });
  function placeSlots() {
    const base = phone ? 84 : 132;
    // Phone copy spans the full width, so the upper-band slots must start below it (short screens).
    const copyBottom = copy.offsetTop + copy.offsetHeight + 6;
    slots.forEach((s) => {
      const size = base * s.s;
      const floor = phone && s.y < 0.8 ? copyBottom : 84; // 84: never up under the nav
      const top = Math.max(s.y * geo.H - size / 2, floor);
      Object.assign(s.el.style, { width: size + 'px', left: s.x * geo.W - size / 2 + 'px', top: top + 'px' });
    });
  }
  // Every 3rd slot is ice; the rest alternate whole fruit and its cut piece.
  const CUT = { cherry: 'cherry-half', lime: 'lime-slice', grape: 'grape-pair', peach: 'peach-half', pineapple: 'pineapple-ring', blueberry: 'blueberry-one' };
  const ICE = ['ice', 'ice-chip', 'ice-2'];
  const slotArt = (li, k) => {
    if (k % 3 === 1) return art(ICE[(k - 1) / 3]);
    const f = li.dataset.fruit;
    return art(k % 2 ? CUT[f] : f);
  };
  function swapSlots(li, dir, first) {
    slots.forEach((s, k) => {
      const src = slotArt(li, k);
      if (s.tl) s.tl.kill();
      if (first) { s.img.src = src; gsap.fromTo(s.img, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.8, delay: k * 0.05 }); return; }
      const spin = (k % 2 ? 1 : -1) * 35 * dir;
      s.tl = gsap.timeline({ delay: k * 0.04 })
        .to(s.img, { autoAlpha: 0, scale: 0.5, rotation: spin, duration: 0.3, ease: 'power2.in' })
        .add(() => { s.img.src = src; })
        .fromTo(s.img, { autoAlpha: 0, scale: 0.5, rotation: -spin }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'power3.out' });
    });
  }
  // Preload every piece of art so swaps never flash empty.
  new Set(items.flatMap((li) => SLOTS.map((_, k) => slotArt(li, k)))).forEach((src) => { new Image().src = src; });

  // ---------- Intro: the front can taken apart into rings ----------
  const RINGS = [
    // Rings lift upward from a base that stays put, so nothing drops onto the picker.
    // Cut lines follow the photo: silver top ends at 20.7%, white body ends at 96.5%.
    { t: 0, b: 79.3, y: -0.3, x: -4, r: -4, cap: 'Aluminium lid. The whole can is endlessly recyclable.' },
    { t: 20.7, b: 44, y: -0.19, x: 6, r: 2, cap: '12% real fruit juice in every can.' },
    { t: 56, b: 3.5, y: -0.08, x: -6, r: -2, cap: 'Lightly sparkling, never sharp.' },
    { t: 96.5, b: 0, y: 0, x: 4, r: 3, cap: 'No artificial colours. The colour is the fruit.' },
  ];
  const explode = makeCan(items[0]);
  explode.classList.add('can--explode');
  explode.innerHTML = '<div class="can__liquid"></div>' +
    RINGS.map((r) => `<div class="can__strip" style="--t:${r.t}%;--b:${r.b}%">${bodyHTML()}</div>`).join('');
  explode.querySelectorAll('.can__label').forEach((l) => { l.style.color = css(items[0], '--ink'); });
  explode.style.visibility = 'hidden';
  ring.append(explode);
  const strips = [...explode.querySelectorAll('.can__strip')];
  const liquid = explode.querySelector('.can__liquid');

  const capList = stage.querySelector('.turn__captions');
  const caps = RINGS.map((r, k) => {
    const li = document.createElement('li');
    li.textContent = r.cap;
    capList.append(li);
    gsap.set(li, { yPercent: -50 }); // GSAP owns transform; position via left/top
    return li;
  });
  function placeCaptions() {
    const fh = geo.frontH;
    const top = geo.front - fh;
    const gap = geo.cw * 1.15 * 0.5 + (phone ? 18 : 28);
    RINGS.forEach((r, k) => {
      const mid = top + fh * ((r.t + (100 - r.b)) / 200) + r.y * fh;
      caps[k].style.left = geo.cx + gap + 'px'; // all on the right: the copy block owns the top-left
      caps[k].style.top = mid + 'px';
    });
  }

  const introTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .to(intro, { others: 1, duration: 0.2, onUpdate: render }, 0)
    .to(liquid, { opacity: 1, duration: 0.15 }, 0.12);
  strips.forEach((s, k) => {
    const r = RINGS[k];
    introTl.to(s, { y: () => r.y * geo.ch, x: r.x, rotation: r.r, duration: 0.33, ease: 'power2.inOut' }, 0.1);
    introTl.to(s, { y: 0, x: 0, rotation: 0, duration: 0.22, ease: 'power2.inOut' }, 0.66);
  });
  introTl
    .to(slotsWrap, { opacity: 0, duration: 0.15 }, 0)
    .to(slotsWrap, { opacity: 1, duration: 0.14 }, 0.86)
    // Phones have no room beside the copy, so the copy steps aside while the can is apart.
    .to(copy, { opacity: phone ? 0 : 1, duration: 0.12 }, 0.08)
    .to(copy, { opacity: 1, duration: 0.12 }, 0.86)
    // Same for the picker: the last caption runs down to it. autoAlpha so hidden buttons can't be tapped.
    .to(picker, { autoAlpha: phone ? 0 : 1, duration: 0.12 }, 0.08)
    .to(picker, { autoAlpha: 1, duration: 0.12 }, 0.86)
    .fromTo(caps, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.1, stagger: 0.04 }, 0.3)
    .to(caps, { opacity: 0, duration: 0.08 }, 0.6)
    .to(liquid, { opacity: 0, duration: 0.1 }, 0.78)
    .to(intro, { others: 0, duration: 0.14, onUpdate: render }, 0.86)
    .set({}, {}, 1);

  function setIntro(p) {
    const shown = p > 0.001 && p < 0.999;
    if (shown !== intro.shown) {
      intro.shown = shown;
      explode.style.visibility = shown ? '' : 'hidden';
      render();
    }
  }
  const introSmooth = { p: 0 };

  // ---------- State changes (timed) ----------
  let current = -1;
  gsap.set(items, { autoAlpha: 0 });

  function go(i, dir) {
    const prev = current;
    current = i;
    const li = items[i];
    // Table, colour, copy, giant word, fruit and fizz all start on the same state change.
    gsap.to(table, { angle: i * STEP, duration: 0.9, ease: 'power3.inOut', overwrite: true, onUpdate: render });
    gsap.to(root, { '--bg': css(li, '--bg'), '--ink': css(li, '--ink'), duration: 0.9, ease: 'power2.inOut', overwrite: true });
    if (prev >= 0) gsap.to(items[prev], { autoAlpha: 0, y: -20 * dir, duration: 0.3, ease: 'power2.in', overwrite: true });
    gsap.fromTo(li, { autoAlpha: 0, y: 20 * dir },
      { autoAlpha: 1, y: 0, duration: 0.55, delay: prev >= 0 ? 0.22 : 0, ease: 'power3.out', overwrite: true });
    buttons.forEach((b, k) => b.setAttribute('aria-current', k === i));
    swapWord(li.dataset.word, dir);
    swapSlots(li, dir, prev < 0);
    fizzLevel = +li.dataset.fizz;
    fizzRate = fizzLevel * (phone ? 22 : 40);
    // The arriving can catches the light as it turns to the front.
    const { sheen } = cans[i];
    gsap.fromTo(sheen, { opacity: 1, backgroundPosition: '100% 0' },
      { backgroundPosition: '0% 0', duration: 1.1, delay: prev >= 0 ? 0.45 : 0.2, ease: 'power2.inOut', overwrite: true,
        onComplete: () => gsap.set(sheen, { opacity: 0 }) });
    document.querySelector('meta[name="theme-color"]').content = css(li, '--bg');
  }

  const indexAt = (p) => gsap.utils.clamp(0, N - 1, Math.floor((p - INTRO) / SLOT));

  const st = ScrollTrigger.create({
    trigger: stage,
    pin: true,
    start: 'top top',
    end: () => '+=' + innerHeight * (phone ? 7 : 8),
    invalidateOnRefresh: true,
    onRefresh: measure,
    onToggle: (self) => setFizz(self.isActive),
    onUpdate(self) {
      const p = self.progress;
      const i = indexAt(p);
      if (i !== current) go(i, self.direction);
      bar.style.transform = `scaleX(${p})`;
      // Followed: the take-apart (smoothed like scrub: 1), parallax and a small lean of the table with speed.
      gsap.to(introSmooth, { p: gsap.utils.clamp(0, 1, p / INTRO), duration: 0.6, ease: 'power3.out', overwrite: true,
        onUpdate: () => { introTl.progress(introSmooth.p); setIntro(introSmooth.p); } });
      const local = (p - INTRO - (i + 0.5) * SLOT) / SLOT; // -0.5 .. 0.5 inside this flavour
      slots.forEach((s) => s.yTo(-local * s.d * 90));
      const v = gsap.utils.clamp(-3, 3, self.getVelocity() / 600);
      gsap.to(wob, {
        v, duration: 0.3, overwrite: true, onUpdate: render,
        onComplete: () => gsap.to(wob, { v: 0, duration: 0.8, ease: 'power2.out', overwrite: true, onUpdate: render }),
      });
    },
  });

  // ---------- Touch: a sideways swipe on the stage turns the table too (touch-action: pan-y in CSS) ----------
  let touch = null;
  stage.addEventListener('touchstart', (e) => {
    const y = scrollY;
    // Only inside the pin: before it, a sideways swipe would jump the page down.
    touch = e.touches.length === 1 && y >= st.start - 2 && y <= st.end + 2
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY, scroll: y, from: current, axis: null, dx: 0 }
      : null;
  }, { passive: true });
  stage.addEventListener('touchmove', (e) => {
    if (!touch) return;
    const dx = e.touches[0].clientX - touch.x;
    const dy = e.touches[0].clientY - touch.y;
    if (!touch.axis) {
      if (Math.hypot(dx, dy) < 8) return;
      touch.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (touch.axis !== 'x') return;
    e.preventDefault();
    touch.dx = dx;
    // The table follows the finger: 60% of the screen width = one flavour (1:1 needed a drag of half a screen height).
    // Capped at one flavour either side of where the swipe started, and never back into the intro
    // (on phones the intro hides the 01-06 picker).
    const slotPx = SLOT * (st.end - st.start);
    const y = touch.scroll - dx * slotPx / (0.6 * innerWidth);
    const introEnd = st.start + INTRO * (st.end - st.start) + 1;
    scrollTo(0, gsap.utils.clamp(Math.max(Math.min(touch.scroll, introEnd), flavourY(touch.from - 1)), Math.min(st.end - 1, flavourY(touch.from + 1)), y));
  }, { passive: false });
  const endSwipe = () => {
    if (touch && touch.axis === 'x') {
      // Swipe left = next flavour, right = previous; a short drag snaps back to the nearest one.
      const k = Math.abs(touch.dx) > 40
        ? gsap.utils.clamp(0, N - 1, touch.from + (touch.dx < 0 ? 1 : -1))
        : indexAt(st.progress);
      // Native smooth scroll, not Lenis: Lenis hasn't seen the drag's scrollTo yet and can skip a target it thinks it is at.
      scrollTo({ top: flavourY(k), behavior: 'smooth' });
    }
    touch = null;
  };
  stage.addEventListener('touchend', endSwipe);
  stage.addEventListener('touchcancel', endSwipe);

  measure();
  const start = indexAt(st.progress);
  table.angle = start * STEP; // no turn on load
  go(start, 1);
  setFizz(st.isActive || st.progress === 0);
  introSmooth.p = gsap.utils.clamp(0, 1, st.progress / INTRO);
  introTl.progress(introSmooth.p);
  setIntro(introSmooth.p);

  // Refit the giant word once the display font has really loaded (fonts.ready can resolve too early).
  const fontsReady = Promise.all([
    document.fonts.load('800 100px Bricolage'),
    document.fonts.load('400 16px Instrument'),
  ]).catch(() => {});
  fontsReady.then(() => { fitWord(); ScrollTrigger.refresh(); });

  // ---------- Nav: hide on the way down, back on the way up, near the top or on focus ----------
  const nav = document.querySelector('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 120),
  });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  ScrollTrigger.create({ trigger: '.story', start: 'top top+=72', end: 'max', toggleClass: { targets: nav, className: 'is-solid' } });
  document.querySelectorAll('.story, .menu, .find').forEach((sec) => ScrollTrigger.create({
    trigger: sec, start: 'top top+=36', end: 'bottom top+=36', toggleClass: { targets: nav, className: 'is-light' },
  }));

  // ---------- Headlines rise line by line from a mask ----------
  function splitLines(el) {
    const text = el.textContent.trim();
    el.innerHTML = text.split(/\s+/).map((w) => `<span class="wd">${w}</span>`).join(' ');
    const lines = [];
    let top = null;
    el.querySelectorAll('.wd').forEach((s) => {
      if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
      lines[lines.length - 1].push(s.textContent);
    });
    el.innerHTML = lines.map((l) => `<span class="line"><span>${l.join(' ')}</span></span>`).join('');
    return text;
  }
  fontsReady.then(() => {
    document.querySelectorAll('.reveal').forEach((el) => {
      const text = splitLines(el);
      gsap.from(el.querySelectorAll('.line > span'), {
        yPercent: 105, duration: 0.9, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onComplete: () => { el.textContent = text; }, // plain text again, so a later resize can re-wrap it
      });
    });
    ScrollTrigger.refresh();
  });

  // ---------- Numbers count up ----------
  document.querySelectorAll('.count').forEach((el) => {
    const to = +el.dataset.to;
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: to, duration: 1.6, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = Math.round(o.v); },
    });
  });

  // ---------- Story shelf: cans rise in ----------
  gsap.from(shelf.children, {
    y: 60, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out',
    scrollTrigger: { trigger: shelf, start: 'top 80%', once: true },
  });

  // ---------- Footer wordmark letters rise one by one ----------
  const mark = document.querySelector('.foot__mark');
  mark.innerHTML = [...mark.textContent].map((c) => `<span class="l">${c}</span>`).join('');
  gsap.from(mark.children, {
    yPercent: 100, autoAlpha: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out',
    scrollTrigger: { trigger: mark, start: 'top 92%', once: true },
  });

  // ---------- Desktop pointer extras ----------
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    // Magnetic buttons.
    document.querySelectorAll('.btn').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // A can follows the cursor over the flavour rows, in that row's colour.
    const menu = document.querySelector('.menu');
    const follow = menu.querySelector('.menu__follow');
    const fcan = makeCan(items[0]);
    follow.append(fcan);
    const fx = gsap.quickTo(follow, 'x', { duration: 0.5, ease: 'power3.out' });
    const fy = gsap.quickTo(follow, 'y', { duration: 0.5, ease: 'power3.out' });
    const frot = gsap.quickTo(follow, 'rotation', { duration: 0.6, ease: 'power3.out' });
    let lastX = 0;
    menu.querySelectorAll('.menu__row').forEach((row, k) => {
      row.addEventListener('pointerenter', () => {
        fcan.style.setProperty('--c', css(items[k], '--bg'));
        fcan.querySelector('.can__label').style.color = css(items[k], '--ink');
        gsap.to(follow, { autoAlpha: 1, duration: 0.25, overwrite: 'auto' });
      });
    });
    menu.querySelector('.menu__list').addEventListener('pointerleave', () => gsap.to(follow, { autoAlpha: 0, duration: 0.25, overwrite: 'auto' }));
    menu.addEventListener('pointermove', (e) => {
      const r = menu.getBoundingClientRect();
      const x = e.clientX - r.left;
      fx(x + 70); // sits to the right of the cursor so it doesn't cover the line being read
      fy(e.clientY - r.top - 110);
      frot(gsap.utils.clamp(-12, 12, (x - lastX) * 0.6));
      lastX = x;
    });
  }

  // ---------- Intro loader: 0 to 88, wait for fonts and images (max 5 s), 100, panels split ----------
  async function runLoader() {
    if (!root.classList.contains('has-loader')) return;
    const loader = document.querySelector('.loader');
    const num = loader.querySelector('.loader__count span');
    const c = { v: 0 };
    const show = () => { num.textContent = Math.round(c.v); };
    if (lenis) lenis.stop();
    const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const ready = Promise.race([Promise.all([fontsReady, loaded]), new Promise((r) => setTimeout(r, 5000))]);
    await gsap.to(c, { v: 88, duration: 1.2, ease: 'power2.out', onUpdate: show });
    await ready;
    await gsap.to(c, { v: 100, duration: 0.35, ease: 'power1.out', onUpdate: show });
    gsap.to(loader.querySelector('.loader__inner'), { autoAlpha: 0, y: -20, duration: 0.3 });
    gsap.to(loader.querySelector('.loader__panel--top'), { yPercent: -100, duration: 0.9, ease: 'power3.inOut', delay: 0.15 });
    await gsap.to(loader.querySelector('.loader__panel--bottom'), { yPercent: 100, duration: 0.9, ease: 'power3.inOut', delay: 0.15 });
    loader.remove();
    root.classList.remove('has-loader');
    try { sessionStorage.setItem('swivel-intro', '1'); } catch (e) {}
    if (lenis) lenis.start();
  }
  runLoader();
})();
