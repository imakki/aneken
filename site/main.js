// Everything here runs in your browser. Nothing is tracked or sent anywhere.
import { CLOSET, diverse, draw, looks, PATTERNS, rank, reason } from './closet.js';
{
  const $ = id => document.getElementById(id), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const frame = () => new Promise(requestAnimationFrame);
  /** Sizes a canvas for the screen's pixel density and returns its context, width and height. */
  const fit = c => { const r = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d'); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
  const ink = name => getComputedStyle(root).getPropertyValue(name);
  const seen = (els, fn, o) => { const io = new IntersectionObserver(l => l.forEach(e => fn(e, io)), o); els.forEach(e => io.observe(e)); };

  // ---------- Header and menu ----------
  const top = $('top'), menu = $('menu'); let lastY = scrollY;
  const setMenu = open => { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; root.style.overflow = open ? 'hidden' : ''; };
  menu.onclick = () => setMenu(!top.classList.contains('open'));
  $('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); menu.focus(); } });
  root.classList.add('js');

  // ---------- Rooms: the page takes on the colours of whatever crosses the middle of the screen ----------
  const theme = document.querySelector('meta[name=theme-color]');
  seen(document.querySelectorAll('[data-room]'), e => { if (e.isIntersecting) { root.dataset.room = e.target.dataset.room; theme.content = { forest: '#10332a', pink: '#f7bcd2', sky: '#cde2f6' }[e.target.dataset.room]; } }, { rootMargin: '-55% 0px -44% 0px' });

  addEventListener('scroll', () => {
    const y = scrollY; top.classList.toggle('moved', y > 40);
    if (Math.abs(y - lastY) > 6) { top.classList.toggle('away', y > lastY && y > 120); lastY = y; }
  }, { passive: true });

  // ---------- Photo: hover on a computer, tap on a phone ----------
  $('photo').onclick = () => $('photo').classList.toggle('on');

  let testing = false; // the frame test has the Flipkart phone

  // ---------- Stories: a stage that stays put while the steps scroll past it ----------
  /** Calls `show(step, progress)` as you scroll. Progress runs 0 to 1 through each step, both ways. */
  function story(el, show) {
    const steps = [...el.querySelectorAll('.step')]; let at = -1, on = false, wait = false;
    const update = () => {
      wait = false; if (!on) return; const line = innerHeight * (innerWidth >= 600 ? .5 : .72), tops = steps.map(s => s.getBoundingClientRect());
      let i = tops.findLastIndex(t => t.top <= line); if (i < 0) i = 0;
      const p = Math.min(1, Math.max(0, (line - tops[i].top) / tops[i].height)); if (i !== at) { at = i; steps.forEach((s, n) => s.classList.toggle('on', n === i)); } show(i, p);
    };
    const ask = () => { if (on && !wait) { wait = true; requestAnimationFrame(update); } };
    steps[0].classList.add('on'); show(0, 0); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    seen([el], e => { on = e.isIntersecting; ask(); });
  }
  /** Puts html in a screen only when it changed, so scrolling stays cheap. */
  const painter = el => { let old = ''; return html => { if (html !== old) { old = html; el.innerHTML = html; } }; };
  const span = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

  // ---------- Closet's screens: swipe, arrow keys or buttons ----------
  {
    const strip = $('tour').querySelector('ol'), slides = [...strip.children], back = $('tour-back'), next = $('tour-next'); let at = -1;
    const mark = () => {
      const mid = strip.scrollLeft + strip.clientWidth / 2, off = s => Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid), i = slides.reduce((best, s, n) => off(s) < off(slides[best]) ? n : best, 0);
      if (i === at) return; at = i; slides.forEach((s, n) => s.classList.toggle('on', n === i)); $('tour-at').textContent = `${i + 1} of ${slides.length}`; back.setAttribute('aria-disabled', i === 0); next.setAttribute('aria-disabled', i === slides.length - 1);
    };
    const go = n => { const s = slides[Math.max(0, Math.min(slides.length - 1, n))]; strip.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - strip.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); };
    back.onclick = () => go(at - 1); next.onclick = () => go(at + 1);
    slides.forEach((s, n) => { s.onclick = () => { if (n !== at) go(n); }; });
    strip.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(at + d); } };
    strip.addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
  }

  // ---------- Closet ----------
  {
    document.body.insertAdjacentHTML('afterbegin', PATTERNS);
    const paint = painter($('closet-screen')), count = $('closet-count'), fit = l => `<div class="fit">${l.items.map(draw).join('')}</div>`, names = l => l.items.slice(0, -1).map(i => i.name).join(' + ');
    const all = looks(), best = rank().slice(0, 15), picks = diverse(best), short = [...new Set([...best.slice(0, 3), ...picks])].slice(0, 5).sort((a, b) => b.score - a.score); for (const l of best) if (short.length < 5 && !short.includes(l)) short.push(l);
    const state = { occasion: 'college', shown: [], blocked: [] }; let current, step = 0;
    const pick = () => { current = diverse(rank(state), 1)[0]; };
    const today = () => {
      const place = { college: 'college', dates: 'your date', festive: 'the festival' }[state.occasion];
      if (step === 3) { paint(`<div class="today"><h5>For ${place}</h5>${fit(current)}<p>${reason(current, state.occasion)}</p></div>`); count.innerHTML = `Score <b>${current.score}</b> out of 100`; }
      const [a, ...rest] = current.items.map(i => i.name); $('look').textContent = `Wear the ${[a, ...rest].join(', ').replace(/, ([^,]*)$/, ' and $1')}.`; $('clash').disabled = current.items[1].slot === 'shoes';
    };
    pick(); today();
    story($('s-closet'), (i, p) => {
      step = i;
      if (i === 0) { paint(`<div class="rack">${CLOSET.map(c => `<div>${draw(c)}</div>`).join('')}</div>`); count.innerHTML = `<b>${CLOSET.length}</b> pieces`; }
      else if (i === 1) { const n = Math.min(all.length - 1, Math.floor(span(p, 0, .92) * all.length)), l = all[n], bar = (t, v) => `<div>${t}<i style="--v:${Math.round(v * 100)}%"></i></div>`;
        paint(`<div class="try">${fit(l)}<div class="marks"><strong>${l.score} <small>out of 100</small></strong>${bar('Colour', l.parts.colour)}${bar('Dressiness', l.parts.formality)}${bar('Pattern', l.parts.pattern)}${bar('Style', l.parts.style)}</div></div>`); count.innerHTML = `<b>${n + 1}</b> of ${all.length} scored`; }
      else if (i === 2) { const voted = p > .3, thrown = p > .6;
        paint(`<div class="votes">${short.map((l, n) => `<div class="${voted ? picks.includes(l) ? 'won' : 'lost' : ''}"><b>${n + 1}</b>${fit(l)}<span>${names(l)}</span><b>${l.score}</b></div>`).join('')}${voted ? `<div class="fake"><b>?</b><span>${thrown ? '<s>red silk gown</s><br>Not on the list. Ignored.' : 'red silk gown'}</span></div>` : '<div style="visibility:hidden"></div>'}</div>`);
        count.innerHTML = !voted ? 'Best 5 outfits' : thrown ? '<b>3</b> picked, 1 ignored' : 'AI answers'; }
      else today();
    });
    $('occasions').onclick = e => { const b = e.target.closest('button'); if (!b) return; [...$('occasions').children].forEach(x => x.setAttribute('aria-pressed', x === b)); state.occasion = b.dataset.o; state.shown = []; pick(); today(); };
    $('another').onclick = () => { state.shown.push(current.items.filter(i => i.slot !== 'shoes').map(i => i.id)); pick(); today(); };
    $('clash').onclick = () => { const [a, b] = current.items; state.blocked.push(`${a.id}+${b.id}`); pick(); today(); $('learned').textContent = `Noted. The ${a.name} and the ${b.name} won't be paired again.`; };
  }

  // ---------- RolePilot: the real check, loaded separately so an old browser only loses this part ----------
  import('./pilot.js').then(({ POST, NOTE, check }) => {
    const paint = painter($('pilot-screen')), count = $('pilot-count'), claim = $('claim'), verdict = $('verdict'), esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const lines = check(NOTE.join('\n')), about = [null, 'From the job post', 'In my profile', null, null, null]; let step = 0, approved = null;
    const bad = l => `<p class="${l.why ? 'bad' : ''}">${l.why ? `<s>${esc(l.line)}</s><small class="wrong">${esc(l.why[0].toUpperCase() + l.why.slice(1))}</small>` : esc(l.line)}</p>`;
    const mine = () => { const r = check(claim.value), n = r.filter(l => l.why).length;
      if (step === 4) { paint(r.map(bad).join('') + (approved === null ? '' : approved === claim.value ? '<div class="seal">Approved</div>' : '<div class="seal void">Not approved</div>')); count.innerHTML = n ? `<b>${n}</b> ${n === 1 ? 'line' : 'lines'} flagged` : 'Every line passes'; }
      $('approve').disabled = n > 0; verdict.textContent = n ? r.filter(l => l.why).map(l => `"${l.line}" was flagged: ${l.why}.`).join(' ') : approved === null ? 'Every line matches my profile.' : approved === claim.value ? 'Approved. Any edit cancels the approval.' : 'You changed the note, so approve it again.'; };
    claim.value = [NOTE[1], NOTE[2], NOTE[3].replace('led the OncoLLM work', 'helped bring OncoLLM into cancer-care software'), 'I have 12 years with Kubernetes.'].join('\n'); claim.oninput = mine;
    $('approve').onclick = () => { approved = claim.value; mine(); };
    const dots = n => `<div>${Array.from({ length: 27 }, (_, i) => `<i class="${i < n ? 'hit' : ''}"></i>`).join('')}</div>`;
    story($('s-pilot'), (i, p) => {
      step = i;
      if (i === 0) { paint(`<h5>${POST.title}</h5><p>${POST.company}, remote</p><p>${POST.description}</p>`); count.textContent = 'Job post'; }
      else if (i === 1) { const words = NOTE.join('\n').split(/(?<=\s)/), n = Math.ceil(span(p, 0, .75) * words.length), text = words.slice(0, n).join('');
        paint(text.split('\n').map(l => `<p>${p > .85 ? l.replace(/led the OncoLLM work|12 years with Kubernetes/, '<mark>$&</mark>') : l}</p>`).join('')); count.innerHTML = p > .85 ? '<b>2</b> lines aren’t true' : 'Drafting'; }
      else if (i === 2) { const n = Math.floor(span(p, .05, .8) * (lines.length + .99));
        paint(lines.map((l, k) => k < n ? l.why ? bad(l) : `<p>${l.line}${about[k] ? `<small class="good">${about[k]}</small>` : ''}</p>` : `<p>${l.line}</p>`).join('')); count.innerHTML = n >= lines.length ? '<b>2</b> lines flagged' : 'Checking'; }
      else if (i === 3) { paint(`<h5>False claims caught</h5><div class="exam"><div>First version: 1 of 27${dots(1)}</div><div>Now: 26 of 27${dots(26)}</div></div>`); count.textContent = 'Each dot is a false sentence'; }
      else mine();
    });
    mine();
  }).catch(() => { $('pilot-count').textContent = 'This demo needs a newer browser.'; $('approve').disabled = true; });

  // ---------- Flipkart: one phone, three lessons ----------
  const DISHES = ['Masala dosa', 'Paneer roll', 'Veg biryani', 'Idli and vada', 'Chole bhature', 'Lemon rice', 'Pav bhaji', 'Dal khichdi'], HUES = [32, 14, 42, 48, 22, 52, 6, 38]; let ROW = 92;
  const dish = n => `<div class="dish"><i style="background:radial-gradient(circle at 38% 32%,hsl(${HUES[n % 8]} 78% 66%),hsl(${HUES[n % 8]} 62% 42%))"></i><span><b>${DISHES[n % 8]}</b><em>${20 + n % 25} min, ${(3.8 + n % 12 / 10).toFixed(1)} stars</em></span><u>₹${90 + n * 17 % 210}</u></div>`;
  const dishes = (from, to) => { let s = ''; for (let n = from; n < to; n++) s += dish(n); return s; };
  const flip = $('s-flip'), phone = $('phone'), list = $('list'), drawn = $('drawn'), label = $('flip-count'), cards = [...label.childNodes]; let step = 0, count = 8, sum = 8, visible = false;
  const reset = () => { count = 8; sum = 8; list.innerHTML = dishes(0, 8); phone.scrollTop = 0; drawn.textContent = sum; };
  const light = (el, color) => el.animate([{ background: color }, { background: 'transparent' }], { duration: 700, easing: 'ease-out' });
  const flat = painter($('flip-screen')), say = t => { if (label.textContent !== t) label.textContent = t; };
  const cart = full => `<h5>Your cart</h5>${full ? dishes(0, 3) : '<p class="none">Your cart is empty</p>'}`;
  /** Closing and opening the app, driven by the scroll position. */
  const closing = (p, back, toast) => { const k = p < .3 ? 0 : p < .42 ? span(p, .3, .42) : p < .55 ? 1 : 1 - span(p, .55, .67); flat(`<div class="home"><i>m</i></div><div class="cart" style="transform:scale(${(1 - k * .78).toFixed(3)});opacity:${k >= 1 ? 0 : 1};border-radius:${Math.round(k * 60)}px;overflow:hidden">${cart(p < .5 || back)}</div>${toast && p > .82 ? '<div class="toast">Older reply from the server: 1 item.<br>Ignored. This cart is newer.</div>' : ''}`); say(p < .3 ? '3 dishes in the cart' : p < .55 ? 'App closed' : back ? 'Reopened with 3 dishes' : 'Reopened with 0 dishes'); };
  const ghosts = '<div class="ghost"><i></i><b></b></div>'.repeat(3), search = (q, body) => `<div class="query">${q}<u></u></div>${body}`;
  reset();
  story(flip, (i, p) => {
    const old = step; step = i;
    if (i < 4) { if (label.firstChild !== cards[0]) label.replaceChildren(...cards); flat(''); if (!testing && old !== i && (i === 1 || i === 2 || old > 3)) reset(); return; }
    if (old < 4 && !testing) phone.scrollTop = 0; if (testing) return;
    if (i === 4) closing(p, false); else if (i === 5) closing(p, true, true);
    else { const q = p < .22 ? 'p' : p < .42 ? 'pa' : 'pan', hits = { p: dish(1) + dish(6), pa: dish(1) + dish(6) }[q];
      if (hits) { flat(search(q, hits)); say(`${q.length} ${q.length === 1 ? 'letter' : 'letters'}`); }
      else if (i === 6) { flat(search(q, p > .72 ? '<div class="box" data-h="placeholder: 0px tall" style="height:4px;overflow:visible"></div>' : '')); say(p > .72 ? 'Hidden placeholder' : '3 letters, nothing shown'); }
      else { flat(search(q, p < .78 ? `<div class="box" data-h="276px tall">${ghosts}</div>` : dish(1))); say(p < .78 ? '3 letters, loading' : '3 letters, 1 result'); } }
  });
  seen([flip], e => { visible = e.isIntersecting; });
  setInterval(() => {
    if (!visible || testing || document.hidden || step > 2) return;
    if (count > 40) reset();
    list.insertAdjacentHTML('beforeend', dishes(count, count + 2)); count += 2;
    const fixed = step === 2, all = [...list.children]; sum += fixed ? 2 : count; drawn.textContent = sum;
    phone.scrollTo({ top: phone.scrollHeight, behavior: calm ? 'auto' : 'smooth' });
    if (step && !calm) (fixed ? all.slice(-2) : all.slice(-9)).forEach(c => light(c, fixed ? '#ffc6da' : '#ff9a88'));
  }, 1300);

  // ---------- The test: re-draw everything vs draw only what is new ----------
  const START = 1500, PAGE = 3, RUN_MS = 5000, SPEED = 1.1; // px per ms
  function chart(times, beat) {
    const [c, w, h] = fit($('frames'));
    times.slice(-Math.floor(w / 4)).forEach((t, i) => { const y = Math.min(h, Math.max(3, t / beat * 12)); c.fillStyle = t > beat * 1.5 ? ink('--bad') : ink('--text'); c.fillRect(i * 4, h - y, 2.5, y); });
  }
  /** Scrolls for a few seconds and returns the share of frames the screen could not show in time. */
  async function run(redrawAll, beat) {
    let n = START; list.innerHTML = dishes(0, n); ROW = list.firstElementChild.offsetHeight; phone.scrollTop = n * ROW - phone.clientHeight - 700; await frame(); await frame();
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
    const button = $('run'), status = $('status'); button.disabled = true; testing = true; $('results').classList.remove('pending'); [0, 1].forEach(i => { $('b' + i).style.setProperty('--w', '0%'); $('r' + i).textContent = ''; });
    try {
      const idle = []; let last = await frame(); for (let i = 0; i < 30; i++) { const t = await frame(); idle.push(t - last); last = t; }
      const beat = idle.sort((a, b) => a - b)[15], out = [];
      for (const [i, text] of ['Run 1 of 2, redrawing every card', 'Run 2 of 2, drawing new cards'].entries()) { status.textContent = text; out.push(await run(i === 0, beat)); }
      const most = Math.max(...out.map(o => o.dropped), 1);
      out.forEach((o, i) => { $('b' + i).style.setProperty('--w', o.dropped / most * 100 + '%'); $('r' + i).textContent = o.dropped.toFixed(1) + '%'; });
      chart(out[0].times, beat); status.textContent = `Dropped frames at ${Math.round(1000 / beat)}Hz. Each tall bar is one.`;
    } finally { testing = false; reset(); button.disabled = false; button.textContent = 'Run again'; }
  };

  // ---------- Brand Store: order the parts, or name the loop ----------
  {
    const NODES = { Theme: [260, 34], Banner: [90, 130], Filters: [400, 130], Products: [290, 226], Offers: [110, 296] }, LINKS = [['Theme', 'Banner'], ['Theme', 'Filters'], ['Filters', 'Products'], ['Banner', 'Offers'], ['Products', 'Offers']];
    const extra = ['Offers', 'Theme']; let loop = false;
    /** Depth-first search: returns a drawing order, or the loop that makes one impossible. */
    const solve = links => { const state = {}, path = [], order = []; const visit = n => { if (state[n] === 2) return null; if (state[n] === 1) return path.slice(path.indexOf(n)); state[n] = 1; path.push(n); for (const [a, b] of links) if (a === n) { const l = visit(b); if (l) return l; } path.pop(); state[n] = 2; order.unshift(n); return null; }; for (const n in NODES) { const l = visit(n); if (l) return { loop: l }; } return { order }; };
    const show = () => {
      const links = loop ? [...LINKS, extra] : LINKS, r = solve(links), bad = (a, b) => r.loop && r.loop.includes(a) && r.loop[(r.loop.indexOf(a) + 1) % r.loop.length] === b;
      $('graph').innerHTML = links.map(([a, b]) => { const [x, y] = NODES[a], [u, v] = NODES[b], back = a === extra[0]; return `<path class="edge${bad(a, b) ? ' no' : ''}" d="${back ? `M${x - 50} ${y}C-40 250 -30 20 ${u - 52} ${v}` : `M${x} ${y}L${u} ${v}`}"/>`; }).join('') + Object.entries(NODES).map(([n, [x, y]]) => `<g class="node${r.loop?.includes(n) ? ' no' : ''}"><rect x="${x - 52}" y="${y - 22}" width="104" height="44" rx="6"/><text x="${x}" y="${y + 6}">${n}</text></g>`).join('');
      $('order').textContent = r.loop ? `Blocked: ${[...r.loop, r.loop[0]].join(' needs ')}.`.replace(/ needs /g, ' → ') : `Loads in this order: ${r.order.join(', ')}.`; $('order').classList.toggle('no', !!r.loop); $('loop').textContent = loop ? 'Remove the loop' : 'Add a loop';
    };
    $('loop').onclick = () => { loop = !loop; show(); }; show();
  }

  // ---------- The resume opens over the page. The link still leads to the PDF without this script. ----------
  {
    const sheet = $('resume'), at = '#resume'; let pushed = false;
    const jobs = [['Diatoz', '2020-12', '2021-12'], ['Triomics', '2021-12', '2024-07'], ['Flipkart', '2024-07', null, [['Ads', '2024-07', '2026-05'], ['Food', '2026-05', null]]]];
    const months = (a, b) => { const [y, m] = a.split('-').map(Number), e = b ? b.split('-').map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1]; return Math.max(1, (e[0] - y) * 12 + e[1] - m); };
    const block = ([name, a, b, teams], i) => { const n = months(a, b); return `<div style="--n:${n};--i:${i}"><b>${name}</b><small>${n < 12 ? `${n} mo` : `${+(n / 12).toFixed(1)} yr`}</small>${teams ? `<div class="teams">${teams.map(block).join('')}</div>` : ''}</div>`; };
    $('years').innerHTML = jobs.map(block).join('');
    const show = () => { if (!sheet.open) { sheet.showModal(); sheet.scrollTop = 0; } };
    document.querySelectorAll('[data-resume]').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !sheet.showModal) return; e.preventDefault(); history.pushState(null, '', at); pushed = true; show(); }));
    $('cv-close').onclick = () => sheet.close(); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
    sheet.onclose = () => { if (location.hash !== at) return; if (pushed) history.back(); else history.replaceState(null, '', location.pathname); pushed = false; };
    addEventListener('popstate', () => { if (location.hash === at) show(); else if (sheet.open) { pushed = false; sheet.close(); } });
    if (location.hash === at) show();
  }
}
