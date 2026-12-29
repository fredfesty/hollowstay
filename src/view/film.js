// Film moments: a few staged shots, each with its own place, camera move, people and line of text.
import { Game } from '../sim/game.js'; import { PLACES } from '../sim/places.js'; import { FX } from '../gfx/renderer.js'; import { rnd } from './particles.js'; import { trs, lerp, sat, sin } from '../core/math.js';
const at = id => PLACES.findIndex(p => p.id === id);
// a building comes away from its cables: [mesh, x, y, z, second it goes, size]
const falling = (S, t, L, dt) => { for (const [m, x, y, z, t0, k] of L) { const u = Math.max(0, t - t0), q = u * u * 5.5, tr = sat((t - t0 + 1.4) / 1.4) * (u ? 0 : 1); if (q > 70) continue; S.R.mesh(m, trs(x + tr * .10 * sin(t * 60), y, z - q, .1, u * .06, u * .09, k), null); if (u > 0 && u < 2.2 && Math.random() < dt * 40) S.fx.add({ k: FX.SMOKE, x: x + rnd(-4, 4), y, z: z + rnd(0, 8), vx: rnd(-1, 1), vz: rnd(-3, 0), life: 2.4, s0: 1, s1: 4, r: .42, g: .33, b: .36, a: .4, rot: rnd(6) }); } };
export const FILMS = {
  title: [{ p: 'tollgate', a: [40, 20, .60], b: [100, 24, .52], T: 150, s: '' }],
  opening: [
    { p: 'tollgate', a: [52, 23, .50], b: [70, 26, .46], T: 11, s: 'Hollowstay hangs from seven cables, under the clouds of a planet with no ground.' },
    { p: 'tollgate', a: [84, 5.4, 1.0], b: [89, 4.6, 1.25], T: 10, who: [['bailiff', 81.5, 2.4, 1, 0, 'hips']], s: 'Everything here has a weight. Every weight is written down. People pay a levy on what they own.' },
    { p: 'tollgate', a: [10.5, 3.3, 1.7], b: [13.5, 3.0, 2.0], T: 11, hero: [7, 0, 1.5], s: 'Odile Marrack has adjusted losses for the Halden & Rook Mutual for thirty years. She finds out what fell, and why, and what it was worth.' },
    { p: 'row', a: [26, 18.5, .62], b: [28, 16.5, .66], T: 9, fall: [['p_house', 24, 20, 14, 4.2, 1.1]], shake: [3, 5.4], snd: [[2.9, 'creak'], [4.2, 'fall'], [4.4, 'rumble']], s: 'This month the Mutual paid eleven claims for buildings that were still standing. This morning, the first one fell.' },
  ],
  vault: [
    { p: 'stay', a: [146, 24.6, .74], b: [146, 22, .62], T: 9, hold: 2.6, hero: [141.5, 20, 0], vault: 1.5, shake: [1.2, 3.6], snd: [[.4, 'clank'], [1.4, 'gong'], [1.7, 'rumble']], s: 'The hook opens. Three hundred tons of other people\'s money goes down into the plum-coloured dark, and never lands.' },
    { p: 'row', a: [48, 9.6, .92], b: [54, 9.0, 1.05], T: 10, who: [['nessa', 50, 4.6, 1, 0, 'idle'], ['tib', 52.4, 4.6, -1, 0, 'idle']], shake: [.8, 1.6], s: 'All along Lantern Row the lamps swing once, and settle. The city rises by the breadth of a hand.' },
    { p: 'mutual', a: [47, 9.4, .95], b: [55, 9.0, 1.1], T: 11, who: [['quist', 48, 5, 1, 0, 'hips'], ['ansel', 50.4, 5, -1, 0, 'fold'], ['nessa', 57.5, 5, -1, 0, 'idle']], s: 'The Mutual closed on the Monday. By the Friday the riggers had opened a new one, with one rule: every weight is written down where people can read it.' },
    { p: 'gardens', a: [20, 3.4, 1.7], b: [24, 5.4, .9], T: 11, hero: [17, 0, 1.3], s: 'Odile Marrack filed the last claim herself. Cause of loss: honesty. Paid in full, and on time.' },
  ],
  row: [
    { p: 'row', a: [134, 8.0, 1.5], b: [130, 9.6, .92], T: 10, hold: 1.2, hero: [134.6, 4.6, 0], snd: [[.5, 'bell'], [2.3, 'bell'], [4.1, 'bell'], [5.9, 'bell']], s: 'She leaves both hooks shut, and rings the storm bell with her own two hands until all of Lantern Row is awake.' },
    { p: 'row', a: [46, 8.0, 1.1], b: [54, 8.0, 1.2], T: 11, who: [['nessa', 44, 4.6, 1, 1.3], ['tib', 41, 4.6, 1, 1.35], ['ansel', 35.8, 4.6, 1, 1.0]], s: 'It takes the whole night. Nessa brings her mother down first. Tib goes back for the cat. Ansel leaves last, with one palm on the wall, listening.' },
    { p: 'row', a: [24, 18.5, .58], b: [28, 15.5, .60], T: 10, hold: .6, fall: [['p_house', 16, 20, 15, 2.4, 1.1], ['p_house', 26, 22, 13, 3.0, 1.15], ['p_house', 36, 20, 16, 3.7, 1.1], ['p_vault', 30, 26, 24, 3.3, 1.2]], shake: [1.4, 6], snd: [[1.2, 'creak'], [2.4, 'fall'], [2.6, 'rumble'], [3.4, 'thunder'], [3.8, 'rumble']], s: 'Just before first light, Stay Four lets go. The street falls empty, and it takes the vault down with it.' },
    { p: 'gardens', a: [18, 3.4, 1.8], b: [20, 4.8, 1.0], T: 10, hero: [18, 0, 0], who: [['tib', 21.6, 0, -1, 0, 'idle'], ['nessa', 23.4, 0, -1, 0, 'idle'], ['ansel', 25.4, 0, -1, 0, 'fold']], s: 'Nobody was hurt. In the box marked CAUSE, Odile wrote one word, and underlined it twice: "Known."' },
  ],
};
export class Film {
  constructor(id, level) { this.L = FILMS[id]; this.level = level; this.i = -1; this.t = 0; this.next(); }
  next() { this.i++; this.t = 0; this.n = 0; const q = this.q = this.L[this.i]; if (!q) return false; const W = this.W = new Game(PLACES[at(q.p)], this.level); W.foes.length = 0; Object.assign(W.hero, q.hero ? { x: q.hero[0], z: q.hero[1], top: q.hero[1], vx: q.hero[2], st: q.hero[2] ? 'walk' : 'idle' } : { x: q.a[0], z: q.a[1] - 2 }); this.stage = true; return true; }
  get text() { const h = this.q.hold ?? .5; return this.t < h ? 0 : (this.t - h) * 44 | 0; } get told() { return this.text >= this.q.s.length; }
  // step the shot, then hand the picture its camera
  draw(S, dt, snd) {
    const q = this.q; if (this.stage) { this.stage = false; if (S.id !== q.p) S.load(this.W); else S.reset(this.W); S.set.fall = 0; dt = Math.min(dt, .02); } this.t += dt; const t = this.t, u = sat(t / q.T), e = u * u * (3 - 2 * u), L = i => lerp(q.a[i], q.b[i], e), H = this.W.hero; if (q.hero && q.hero[2]) H.x += H.vx * dt; if (q.vault) S.set.fall = Math.max(0, t - q.vault); while (q.snd && this.n < q.snd.length && t > q.snd[this.n][0]) snd(q.snd[this.n++][1]);
    const sk = q.shake && t > q.shake[0] && t < q.shake[1] ? .9 * Math.min(1, (q.shake[1] - t) * 1.5) : 0; S.draw(this.W, dt, { hide: !q.hero, fade: sat(t * 1.8), cam: { x: L(0), z: L(1) - .95 / L(2), zoom: L(2), shake: sk }, film: (s, d) => { if (q.who) s.folk(q.who.map(([k, x, z, f, v, still]) => [k, x + f * v * t, z, f, v, still]), d); if (q.fall) falling(s, t, q.fall, d); } });
  }
}
