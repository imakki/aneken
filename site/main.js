// Two small demos. Nothing here is tracked or sent anywhere.
{
  const $ = id => document.getElementById(id);

  // ---------- Scroll test: re-draw everything vs draw only what is new ----------
  const DISHES = ['Masala dosa', 'Paneer roll', 'Veg biryani', 'Idli and vada', 'Chole bhature', 'Lemon rice', 'Pav bhaji', 'Dal khichdi'];
  const HUES = [38, 12, 48, 95, 22, 54, 5, 70], START = 1500, PAGE = 3, RUN_MS = 5000, SPEED = 1.1; // px per ms
  const card = n => `<div class="card"><i style="background:linear-gradient(hsl(${HUES[n % 8]} 85% 62%),hsl(${HUES[n % 8]} 80% 48%))"></i><span><b>${DISHES[n % 8]}</b><em>${20 + n % 25} min, ${(3.8 + n % 12 / 10).toFixed(1)} stars</em></span><u>₹${90 + n * 17 % 210}</u></div>`;
  const cards = (from, to) => { let s = ''; for (let n = from; n < to; n++) s += card(n); return s; };
  const frame = () => new Promise(requestAnimationFrame);
  const phone = $('phone'), list = $('list'), canvas = $('frames');
  list.innerHTML = cards(0, 12);

  function draw(times, base) {
    const w = canvas.clientWidth, h = canvas.clientHeight, r = devicePixelRatio || 1, c = canvas.getContext('2d');
    if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    times.slice(-Math.floor(w / 4)).forEach((t, i) => {
      const y = Math.min(h, Math.max(4, t / base * 12));
      c.fillStyle = t > base * 1.5 ? '#d91f16' : '#111'; c.fillRect(i * 4, h - y, 3, y);
    });
  }
  /** Scrolls for a few seconds and returns the share of frames the screen could not show in time. */
  async function run(redrawAll, base) {
    let count = START; list.innerHTML = cards(0, count);
    phone.scrollTop = phone.scrollHeight - phone.clientHeight - 700;
    await frame(); await frame();
    const times = [], start = await frame(); let last = start, y = phone.scrollTop;
    while (last - start < RUN_MS) {
      const now = await frame(), dt = now - last; last = now; times.push(dt);
      y += Math.min(dt, 50) * SPEED; phone.scrollTop = y;
      if (count * 92 - y - phone.clientHeight < 500) {
        if (redrawAll) list.innerHTML = cards(0, count + PAGE); else list.insertAdjacentHTML('beforeend', cards(count, count + PAGE));
        count += PAGE;
      }
      draw(times, base);
    }
    const expected = times.reduce((s, t) => s + Math.max(1, Math.round(t / base)), 0);
    return { dropped: (expected - times.length) / expected * 100, worst: Math.max(...times), times };
  }
  $('run').onclick = async () => {
    const button = $('run'), status = $('status'); button.disabled = true;
    try {
      const idle = []; let last = await frame(); for (let i = 0; i < 30; i++) { const t = await frame(); idle.push(t - last); last = t; }
      const base = idle.sort((a, b) => a - b)[15], out = [];
      for (const [i, text] of ['Run 1 of 2: re-drawing every card', 'Run 2 of 2: drawing only new cards'].entries()) { status.textContent = text; out.push(await run(i === 0, base)); }
      const top = Math.max(...out.map(o => o.dropped), 1);
      out.forEach((o, i) => { $('b' + i).style.width = o.dropped / top * 100 + '%'; $('r' + i).textContent = o.dropped.toFixed(1) + '%'; });
      draw(out[0].times, base);
      status.textContent = `The chart shows the end of run 1. Below: share of frames dropped, at your screen's ${Math.round(1000 / base)}Hz. Longest frame: ${Math.round(out[0].worst)} ms, then ${Math.round(out[1].worst)} ms.`;
    } finally { list.innerHTML = cards(0, 12); phone.scrollTop = 0; button.disabled = false; button.textContent = 'Run it again'; }
  };

  // ---------- Claim check: numbers and names must appear on this page ----------
  const claim = $('claim'), verdict = $('verdict');
  const page = document.querySelector('main').cloneNode(true); page.querySelectorAll('.check,.lab').forEach(n => n.remove());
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
