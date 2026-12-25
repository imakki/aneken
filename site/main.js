// Everything here runs in your browser. Nothing is tracked or sent anywhere.
{
  const $ = id => document.getElementById(id), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const frame = () => new Promise(requestAnimationFrame);
  /** Sizes a canvas for the screen's pixel density and returns its context, width and height. */
  const fit = c => { const r = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
  const seen = (els, fn, o) => { const io = new IntersectionObserver(l => l.forEach(e => fn(e, io)), o); els.forEach(e => io.observe(e)); };

  // ---------- Header, menu, reveals ----------
  const top = $('top'), menu = $('menu'); let lastY = scrollY;
  const setMenu = open => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; root.style.overflow = open ? 'hidden' : ''; };
  menu.onclick = () => setMenu(!top.classList.contains('open'));
  $('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); menu.focus(); } });
  root.classList.add('js');
  seen(document.querySelectorAll('.rv'), (e, io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });

  // ---------- The page times its own frames while you scroll ----------
  const meter = $('meter'), fps = $('fps'), ride = $('ride'), ticks = []; let until = 0, prev = 0, going = false, total = 0, late = 0, base = 1000 / 60, testing = false;
  const measure = now => {
    if (now > until || testing) { going = false; if (total > 60) ride.textContent = `You scrolled past ${total.toLocaleString()} frames to get here. ${late ? late.toLocaleString() + (late === 1 ? ' was' : ' were') : 'None were'} late.`; return; }
    const dt = now - prev; prev = now;
    if (dt > 1 && dt < 1000) {
      ticks.push(dt); if (ticks.length > 65) ticks.shift();
      if (ticks.length > 20) { base = [...ticks].sort((a, b) => a - b)[ticks.length >> 1]; total++; if (dt > base * 1.6) late++; }
      if (meter.clientWidth) {
        const [c, w, h] = fit(meter); ticks.forEach((t, i) => { c.fillStyle = t > base * 1.6 ? '#ff6257' : '#ffa36b'; c.fillRect(w - Math.min(w, Math.max(3, t / base * 7)), h - 2 - (ticks.length - 1 - i) * 2, w, 1); });
        if (total % 12 === 0) fps.textContent = `${Math.round(1000 / base)} fps, ${late} late`;
      }
    }
    requestAnimationFrame(measure);
  };
  addEventListener('scroll', () => {
    const y = scrollY; top.classList.toggle('moved', y > 40);
    if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 120); lastY = y; }
    until = performance.now() + 250; if (!going && !testing) { going = true; prev = performance.now(); requestAnimationFrame(measure); }
  }, { passive: true });

  // ---------- Hero: a field of needles that turn toward you ----------
  {
    const field = $('field'), hero = field.parentElement, GAP = 34; let on = false, mx = -1, my = -1, px = 0, py = 0, pull = 0;
    const paint = t => {
      const [c, w, h] = fit(field); if (mx >= 0) { px += (mx - px) * .12; py += (my - py) * .12; pull += (1 - pull) * .06; } else pull *= .95;
      const cool = new Path2D(), hot = new Path2D(), stretch = Math.min(1, scrollY / h);
      for (let y = GAP / 2; y < h; y += GAP) for (let x = GAP / 2; x < w; x += GAP) {
        const drift = Math.sin(x * .0042 + t * .00035) + Math.cos(y * .006 - t * .00028), dx = px - x, dy = py - y, near = pull * Math.exp(-(dx * dx + dy * dy) / 52000);
        let a = drift * 1.1 + stretch * 1.5; if (near > .01) { let d = Math.atan2(dy, dx) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); a += d * Math.min(1, near * 1.8); }
        const crest = Math.max(0, Math.sin(x * .005 + y * .003 - t * .0007) - .82) * 3, len = 4 + near * 9 + crest * 6 + stretch * 8, p = near + crest > .3 ? hot : cool, u = Math.cos(a) * len, v = Math.sin(a) * len;
        p.moveTo(x - u, y - v); p.lineTo(x + u, y + v);
      }
      c.lineWidth = 1.5; c.lineCap = 'round'; c.strokeStyle = '#1f3942'; c.stroke(cool); c.strokeStyle = '#a4684a'; c.stroke(hot);
    };
    const loop = t => { if (!on) return; paint(t); requestAnimationFrame(loop); };
    hero.addEventListener('pointermove', e => { const r = field.getBoundingClientRect(); if (mx < 0) { px = e.clientX - r.left; py = e.clientY - r.top; } mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = -1; });
    if (calm) { paint(0); addEventListener('resize', () => paint(0)); }
    else seen([hero], e => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(loop); });
  }

  // ---------- Photo: hover on a computer, tap on a phone ----------
  const photo = $('photo'); photo.onclick = () => photo.classList.toggle('on'); photo.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); photo.click(); } };

  // ---------- The story: the phone acts out each step ----------
  const DISHES = ['Masala dosa', 'Paneer roll', 'Veg biryani', 'Idli and vada', 'Chole bhature', 'Lemon rice', 'Pav bhaji', 'Dal khichdi'], HUES = [32, 14, 42, 48, 22, 52, 6, 38], ROW = 92;
  const dish = n => `<div class="dish"><i style="background:radial-gradient(circle at 38% 32%,hsl(${HUES[n % 8]} 78% 66%),hsl(${HUES[n % 8]} 62% 42%))"></i><span><b>${DISHES[n % 8]}</b><em>${20 + n % 25} min, ${(3.8 + n % 12 / 10).toFixed(1)} stars</em></span><u>₹${90 + n * 17 % 210}</u></div>`;
  const dishes = (from, to) => { let s = ''; for (let n = from; n < to; n++) s += dish(n); return s; };
  const story = $('story'), phone = $('phone'), list = $('list'), drawn = $('drawn'), steps = [...story.querySelectorAll('.step')]; let step = 0, count = 8, sum = 8, visible = false;
  const reset = () => { count = 8; sum = 8; list.innerHTML = dishes(0, 8); phone.scrollTop = 0; drawn.textContent = sum; };
  const light = (el, color) => el.animate([{ background: color }, { background: 'transparent' }], { duration: 700, easing: 'ease-out' });
  reset();
  const go = i => { if (i === step && steps[i].classList.contains('on')) return; const old = step; step = i; steps.forEach((s, n) => s.classList.toggle('on', n === i)); if (!testing && (i === 1 || i === 2) && old !== i) reset(); };
  go(0);
  seen(steps, e => { if (e.isIntersecting) go(steps.indexOf(e.target)); }, { rootMargin: innerWidth > 860 ? '-50% 0px -49% 0px' : '-68% 0px -31% 0px' });
  seen([story], e => { visible = e.isIntersecting; });
  setInterval(() => {
    if (!visible || testing || document.hidden || step === 3) return;
    if (count > 40) reset();
    list.insertAdjacentHTML('beforeend', dishes(count, count + 2)); count += 2;
    const fixed = step === 2, all = [...list.children]; sum += fixed ? 2 : count; drawn.textContent = sum;
    phone.scrollTo({ top: phone.scrollHeight, behavior: calm ? 'auto' : 'smooth' });
    if (step && !calm) (fixed ? all.slice(-2) : all.slice(-9)).forEach(c => light(c, fixed ? '#ffc49f' : '#ff9a92'));
  }, 1300);

  // ---------- The test: re-draw everything vs draw only what is new ----------
  const START = 1500, PAGE = 3, RUN_MS = 5000, SPEED = 1.1; // px per ms
  function chart(times, beat) {
    const [c, w, h] = fit($('frames'));
    times.slice(-Math.floor(w / 4)).forEach((t, i) => { const y = Math.min(h, Math.max(3, t / beat * 12)); c.fillStyle = t > beat * 1.5 ? '#ff6257' : '#56757e'; c.fillRect(i * 4, h - y, 2.5, y); });
  }
  /** Scrolls for a few seconds and returns the share of frames the screen could not show in time. */
  async function run(redrawAll, beat) {
    let n = START; list.innerHTML = dishes(0, n); phone.scrollTop = n * ROW - phone.clientHeight - 700; await frame(); await frame();
    const times = [], start = await frame(); let last = start, y = phone.scrollTop, work = 0;
    while (last - start < RUN_MS) {
      const now = await frame(), dt = now - last; last = now; times.push(dt); y += Math.min(dt, 50) * SPEED; phone.scrollTop = y;
      if (n * ROW - y - phone.clientHeight < 500) { if (redrawAll) list.innerHTML = dishes(0, n + PAGE); else list.insertAdjacentHTML('beforeend', dishes(n, n + PAGE)); n += PAGE; work += redrawAll ? n : PAGE; drawn.textContent = work.toLocaleString(); }
      chart(times, beat);
    }
    const expected = times.reduce((s, t) => s + Math.max(1, Math.round(t / beat)), 0);
    return { dropped: (expected - times.length) / expected * 100, worst: Math.max(...times), times };
  }
  $('run').onclick = async () => {
    const button = $('run'), status = $('status'); button.disabled = true; testing = true;
    try {
      const idle = []; let last = await frame(); for (let i = 0; i < 30; i++) { const t = await frame(); idle.push(t - last); last = t; }
      const beat = idle.sort((a, b) => a - b)[15], out = [];
      for (const [i, text] of ['Run 1 of 2: re-drawing every card', 'Run 2 of 2: drawing only new cards'].entries()) { status.textContent = text; out.push(await run(i === 0, beat)); }
      const most = Math.max(...out.map(o => o.dropped), 1);
      out.forEach((o, i) => { $('b' + i).style.setProperty('--w', o.dropped / most * 100 + '%'); $('r' + i).textContent = o.dropped.toFixed(1) + '%'; });
      chart(out[0].times, beat); status.textContent = `Frames dropped at your screen's ${Math.round(1000 / beat)}Hz. The chart shows the end of run 1. Longest frame: ${Math.round(out[0].worst)} ms, then ${Math.round(out[1].worst)} ms.`;
    } finally { testing = false; reset(); button.disabled = false; button.textContent = 'Run it again'; }
  };

  // ---------- Closet: 85 outfits, 15 by rules, 3 by the model ----------
  { const picks = [12, 38, 71], best = [3, 12, 17, 24, 29, 38, 41, 46, 52, 58, 63, 69, 71, 77, 82];
    $('dots').innerHTML = Array.from({ length: 85 }, (_, i) => `<i class="${picks.includes(i) ? 'b' : best.includes(i) ? 'a' : ''}"></i>`).join('');
    seen([$('funnel')], (e, io) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add('go'), 700); io.disconnect(); } }, { threshold: .5 }); }

  // ---------- Brand Store: order the parts, or name the loop ----------
  {
    const NODES = { Theme: [260, 34], Banner: [90, 130], Filters: [400, 130], Products: [290, 226], Offers: [110, 296] }, LINKS = [['Theme', 'Banner'], ['Theme', 'Filters'], ['Filters', 'Products'], ['Banner', 'Offers'], ['Products', 'Offers']];
    const extra = ['Offers', 'Theme']; let loop = false;
    /** Depth-first search: returns a drawing order, or the loop that makes one impossible. */
    const solve = links => { const state = {}, path = [], order = []; const visit = n => { if (state[n] === 2) return null; if (state[n] === 1) return path.slice(path.indexOf(n)); state[n] = 1; path.push(n); for (const [a, b] of links) if (a === n) { const l = visit(b); if (l) return l; } path.pop(); state[n] = 2; order.unshift(n); return null; }; for (const n in NODES) { const l = visit(n); if (l) return { loop: l }; } return { order }; };
    const show = () => {
      const links = loop ? [...LINKS, extra] : LINKS, r = solve(links), bad = (a, b) => r.loop && r.loop.includes(a) && r.loop[(r.loop.indexOf(a) + 1) % r.loop.length] === b;
      $('graph').innerHTML = links.map(([a, b]) => { const [x, y] = NODES[a], [u, v] = NODES[b], back = a === extra[0]; return `<path class="edge${bad(a, b) ? ' no' : ''}" d="${back ? `M${x - 50} ${y}C-40 250 -30 20 ${u - 52} ${v}` : `M${x} ${y}L${u} ${v}`}"/>`; }).join('') + Object.entries(NODES).map(([n, [x, y]]) => `<g class="node${r.loop?.includes(n) ? ' no' : ''}"><rect x="${x - 52}" y="${y - 22}" width="104" height="44" rx="6"/><text x="${x}" y="${y + 6}">${n}</text></g>`).join('');
      $('order').textContent = r.loop ? `Blocked. ${[...r.loop, r.loop[0]].join(' needs ')}.`.replace(/ needs /g, ' → ') : `Safe to draw: ${r.order.join(', ')}.`; $('order').classList.toggle('no', !!r.loop); $('loop').textContent = loop ? 'Remove it' : 'Add a circular link';
    };
    $('loop').onclick = () => { loop = !loop; show(); }; show();
  }

  // ---------- Job tabs ----------
  { const jobs = $('jobs'), tabs = [...jobs.querySelectorAll('[role=tab]')], panels = [...jobs.querySelectorAll('[role=tabpanel]')];
    const pick = (i, focus) => { tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; panels[n].classList.toggle('off', n !== i); }); jobs.style.setProperty('--t', i); if (focus) tabs[i].focus(); };
    tabs.forEach((t, i) => { t.onclick = () => pick(i); t.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }; }); pick(0); }

  // ---------- Claim check: numbers and names must appear on this page ----------
  const claim = $('claim'), verdict = $('verdict');
  const page = document.querySelector('main').cloneNode(true); page.querySelectorAll('.check,#lab').forEach(n => n.remove());
  const words = [], walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) words.push(walk.currentNode.data);   // joined with spaces, so "Before" and "21.9%" stay apart
  const facts = new Set(words.join(' ').toLowerCase().match(/[\p{L}\p{N}]+(?:[.,][\p{N}]+)*/gu) || []);
  const FREE = new Set(['i', 'im', 'ive', 'my', 'the', 'a', 'and']);
  function check() {
    verdict.replaceChildren(); let bad = 0, first = true;
    for (const part of claim.value.split(/([\p{L}\p{N}]+(?:[.,'’+#][\p{L}\p{N}]+)*)/u)) {
      const word = /[\p{L}\p{N}]/u.test(part), key = part.toLowerCase().replace(/['’]/g, '');
      const suspect = word && (/\p{N}/u.test(part) || (/^\p{Lu}/u.test(part) && !first)) && !facts.has(key) && !FREE.has(key);
      if (suspect) { const s = document.createElement('s'); s.textContent = part; verdict.append(s); bad++; } else verdict.append(part);
      if (word) first = false; else if (/[.!?]/.test(part)) first = true;
    }
    const note = document.createElement('span');
    note.textContent = !claim.value.trim() ? 'Write a claim to check.' : bad ? `${bad} ${bad === 1 ? 'thing' : 'things'} not backed up by this page.` : 'No unknown numbers or names.';
    verdict.append(note);
  }
  claim.oninput = check; check();
}
