// Closet's outfit rules, ported from the app's Python engine (weights and thresholds are the same).
// Left out here: weather, learned preferences beyond blocked pairs, and layers and bags.
const C = { white: ['neutral'], black: ['neutral'], navy: ['neutral'], tan: ['neutral'], denim: ['denim', 215], rust: ['earth', 18], mustard: ['earth', 45], teal: ['jewel', 180], pink: ['pastel', 340], red: ['bright', 0], green: ['bright', 120] };
const INK = { white: '#f4f3ef', black: '#26262a', navy: '#25335c', tan: '#b98a5b', denim: '#5f86b3', rust: '#b5522b', mustard: '#d9a02b', teal: '#17807d', pink: '#ee9fb8', red: '#cf2f35', green: '#3f9a55' };
const OCCASIONS = { college: [2, ['college', 'casual']], dates: [3, ['dates', 'events']], festive: [4, ['festive', 'events']] };
export const WEIGHTS = { colour: 25, formality: 15, style: 15, pattern: 10, fit: 10, preference: 15, novelty: 10 };
const item = (id, name, slot, shape, colour, formality, tags, occasions, pattern = '') => ({ id, name, slot, shape, colour, formality, tags, occasions, pattern });
export const CLOSET = [
  item('t1', 'white kurta', 'top', 'kurta', 'white', 3, ['ethnic', 'minimal'], ['college', 'festive'], 'embroidered'),
  item('t2', 'black tee', 'top', 'tee', 'black', 2, ['casual', 'minimal'], ['college', 'dates']),
  item('t3', 'rust shirt', 'top', 'shirt', 'rust', 2, ['casual', 'classic'], ['college', 'dates']),
  item('t4', 'pink floral blouse', 'top', 'blouse', 'pink', 3, ['romantic', 'classic'], ['college', 'dates'], 'floral'),
  item('t5', 'mustard kurta', 'top', 'kurta', 'mustard', 4, ['ethnic', 'classic'], ['festive']),
  item('b1', 'blue jeans', 'bottom', 'jeans', 'denim', 2, ['casual', 'classic'], ['college', 'dates']),
  item('b2', 'black trousers', 'bottom', 'trousers', 'black', 3, ['minimal', 'classic'], ['college', 'dates', 'festive']),
  item('b3', 'teal palazzo', 'bottom', 'palazzo', 'teal', 3, ['ethnic', 'romantic'], ['college', 'festive']),
  item('b4', 'denim shorts', 'bottom', 'shorts', 'denim', 1, ['casual'], ['college']),
  item('b5', 'green print skirt', 'bottom', 'skirt', 'green', 2, ['romantic', 'casual'], ['college', 'dates'], 'print'),
  item('d1', 'red dress', 'dress', 'dress', 'red', 3, ['romantic', 'classic'], ['dates', 'festive']),
  item('d2', 'navy floral dress', 'dress', 'dress', 'navy', 2, ['romantic', 'casual'], ['college', 'dates'], 'floral'),
  item('s1', 'white sneakers', 'shoes', 'sneaker', 'white', 2, ['casual', 'minimal'], ['college', 'dates']),
  item('s2', 'tan juttis', 'shoes', 'flat', 'tan', 4, ['ethnic', 'classic'], ['festive']),
  item('s3', 'black flats', 'shoes', 'flat', 'black', 3, ['minimal', 'classic'], ['college', 'dates']),
];
const neutral = n => C[n][0] === 'neutral' || C[n][0] === 'denim', loud = n => C[n][0] === 'bright';
const far = (a, b) => { const d = Math.abs(C[a][1] - C[b][1]) % 360; return Math.min(d, 360 - d); };
export function harmony(names) {
  const d = []; for (const n of names) if (!neutral(n) && !d.some(m => far(n, m) <= 15)) d.push(n);
  if (!d.length) return .85; if (d.length === 1) return 1; if (d.length > 2) return .3;
  const [a, b] = d, h = far(a, b); return h <= 40 ? .9 : h >= 140 ? (loud(a) && loud(b) ? .55 : .8) : !loud(a) && !loud(b) ? .6 : .35;
}
export function pairing(items) {
  const t = items.find(i => i.slot === 'top'), b = items.find(i => i.slot === 'bottom'), eth = i => i.tags.includes('ethnic');
  if (!t || !b || (eth(t) && eth(b))) return 1; if (eth(t)) return /shorts|skirt/.test(b.name) ? .3 : .85; return eth(b) ? .7 : 1;
}
const loudness = i => i.pattern === 'embroidered' ? .5 : i.pattern ? 1 : 0;
const overlap = (a, b) => { const x = a.tags.filter(t => t !== 'casual'), y = b.tags.filter(t => t !== 'casual'), all = new Set([...x, ...y]); return all.size ? x.filter(t => y.includes(t)).length / all.size : 0; };
const core = items => items.filter(i => i.slot !== 'shoes').map(i => i.id).join('+');
export function score(items, { occasion = 'college', shown = [] } = {}) {
  const [target, friends] = OCCASIONS[occasion], f = items.map(i => i.formality), n = items.length;
  const formality = Math.max(0, ({ 0: 1, 1: .85, 2: .5 }[Math.max(...f) - Math.min(...f)] ?? .15) - .15 * f.reduce((s, x) => s + Math.abs(x - target), 0) / n);
  const pairs = items.flatMap((a, i) => items.slice(i + 1).map(b => overlap(a, b))), coherence = pairs.length ? pairs.reduce((s, x) => s + x, 0) / pairs.length : .6;
  const seen = shown.flat().filter(id => items.some(i => i.id === id && i.slot !== 'shoes')).length;
  const parts = { colour: harmony(items.map(i => i.colour)), formality, style: (.6 * Math.min(1, .4 + coherence) + .4 * .5) * pairing(items), pattern: items.reduce((s, i) => s + loudness(i), 0) <= 1 ? 1 : .3,
    fit: .7 * items.reduce((s, i) => s + (1 + (friends.some(o => i.occasions.includes(o)) || i.formality === target)) / 2, 0) / n + .3, preference: .5, novelty: Math.max(0, 1 - .2 * seen - (shown.some(s => s.join('+') === core(items)) ? .5 : 0)) };
  return { items, core: core(items), parts, score: Math.round(Object.entries(parts).reduce((s, [k, v]) => s + WEIGHTS[k] * v, 0) * 10) / 10 };
}
/** Every top with every bottom, and every dress, each with its best shoes. Blocked pairs are never built. */
export function looks(ctx = {}, all = CLOSET) {
  const { occasion = 'college', blocked = [], tagged = true } = ctx, no = (a, b) => blocked.includes(`${a.id}+${b.id}`);
  let pool = tagged ? all.filter(i => i.occasions.includes(occasion)) : all; const of = s => pool.filter(i => i.slot === s);
  if (!of('dress').length && !(of('top').length && of('bottom').length)) pool = all;
  return [...of('top').flatMap(t => of('bottom').filter(b => !no(t, b)).map(b => [t, b])), ...of('dress').map(d => [d])]
    .map(base => of('shoes').map(s => score([...base, s], ctx)).sort((a, b) => b.score - a.score)[0] || score(base, ctx));
}
export const rank = ctx => looks(ctx).sort((a, b) => b.score - a.score);
/** Three that look different: another main piece and another colour first, then relax. */
export function diverse(list, n = 3) {
  const out = [], hero = l => l.items[0];
  for (const level of [2, 1, 0]) for (const l of list) if (out.length < n && !out.some(o => o.core === l.core) && !(level && out.some(o => hero(o).id === hero(l).id)) && !(level > 1 && out.some(o => hero(o).colour === hero(l).colour))) out.push(l);
  return out;
}
/** The app's own wording for when the AI model is unavailable. */
export function reason(l, occasion) {
  const names = l.items.map(i => i.colour), accent = names.find(n => !neutral(n)), plain = names.find(neutral);
  return `${!accent ? 'Easy neutrals that always work together' : plain ? `The ${accent} stands out against the ${plain}` : 'Colours that sit well together'}, ${{ college: 'an easy, put-together look for college', dates: 'polished without trying too hard', festive: 'festive and bright' }[occasion]}.`;
}

// Drawings
const SHAPE = {
  tee: 'M30 12 42 8Q50 19 58 8L70 12 92 34 79 46 72 40V92H28V40L21 46 8 34Z', shirt: 'M30 12 42 7 50 18 58 7 70 12 90 66 78 70 72 45V95H28V45L22 70 10 66Z', kurta: 'M34 8 44 5 50 24 56 5 66 8 88 52 77 57 69 37 77 107H23L31 37 23 57 12 52Z',
  blouse: 'M31 13Q50 28 69 13 93 17 91 43L74 46 70 37 75 86H25L30 37 26 46 9 43Q7 17 31 13Z', jeans: 'M30 5H70L77 106H56L50 40 44 106H23Z', trousers: 'M32 5H68L72 106H55L50 38 45 106H28Z', palazzo: 'M35 5H65L91 106H54L50 44 46 106H9Z',
  shorts: 'M28 20H72L81 72H54L50 46 46 72H19Z', skirt: 'M36 10H64L87 95Q50 107 13 95Z', dress: 'M35 5Q50 21 65 5L68 40 62 50 89 103Q50 112 11 103L38 50 32 40Z', sneaker: 'M8 82V48Q24 56 34 44L60 62Q88 64 92 78V86H8Z', flat: 'M6 72Q9 50 26 57 42 72 64 65 90 64 95 79 50 86 6 81Z' };
const DETAIL = { shirt: 'M50 18V95M58 34H66', kurta: 'M50 24V52M31 98H69', jeans: 'M31 14H69M50 14V40', trousers: 'M32 13H68', palazzo: 'M35 12H65', shorts: 'M27 28H73', skirt: 'M35 18H65', dress: 'M38 50H62', sneaker: 'M8 77H92M37 49 45 60M45 54 53 65', flat: 'M26 57Q34 70 48 70' };
export const PATTERNS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="p-floral" width="22" height="22" patternUnits="userSpaceOnUse"><g fill="#fff" opacity=".85"><circle cx="6" cy="3.5" r="2.3"/><circle cx="6" cy="8.5" r="2.3"/><circle cx="3.5" cy="6" r="2.3"/><circle cx="8.5" cy="6" r="2.3"/><circle cx="17" cy="16.5" r="2"/></g><circle cx="6" cy="6" r="1.5" fill="#e2a81f"/></pattern><pattern id="p-print" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 8Q4 0 8 8T16 8" fill="none" stroke="#dff2cf" stroke-width="2.2"/></pattern><pattern id="p-embroidered" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 3 8 6 6 9 4 6Z" fill="none" stroke="#c5bfae" stroke-width="1"/></pattern></defs></svg>`;
export const draw = i => `<svg class="cloth ${i.slot}" viewBox="0 0 100 112"><path d="${SHAPE[i.shape]}" fill="${INK[i.colour]}" stroke="#0004" stroke-width="1.5" stroke-linejoin="round"/>${i.pattern ? `<path d="${SHAPE[i.shape]}" fill="url(#p-${i.pattern})"/>` : ''}<path d="${DETAIL[i.shape] || ''}" fill="none" stroke="${i.colour === 'black' || i.colour === 'navy' ? '#fff4' : '#0003'}" stroke-width="1.8"/></svg>`;
