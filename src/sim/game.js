// One place being played: the fight rules plus lifts, things to use, items, checkpoints and falls.
import { Room, STEP } from './body.js'; import { Fight, Hero } from './fight.js';
const { abs, min, max, sign } = Math;
export class Game extends Fight {
  constructor(P, level, from = null) {
    const lifts = P.lifts.map(l => ({ x0: l.x0, x1: l.x1, z0: l.z - l.h, z1: l.z, look: 'lift', lift: l, up: false, vz: 0 })); super(new Room([...P.solids.map(([x0, z0, x1, z1, look]) => ({ x0, z0, x1, z1, look, slick: look === 'wall' })), ...lifts]), level, 11);
    this.P = P; this.lifts = this.R.s.filter(b => b.lift); this.items = new Set(); this.used = new Set(); this.check = 0; this.near = null; this.back = 0; this.hero = new Hero(...P.start, this.L); for (const [k, x, z, o] of P.foes) this.add(k, x, z, o); if (from) this.load(from);
  }
  save() { return { check: this.check, items: [...this.items], used: [...this.used], lifts: this.lifts.map(l => l.up), foes: this.foes.map(f => f.dead) }; }
  load(s) { this.check = s.check; s.items.forEach(i => this.items.add(i)); s.used.forEach(i => this.used.add(i)); this.lifts.forEach((l, i) => { if (s.lifts[i]) { l.up = true; const h = l.lift.h; l.z1 = l.lift.to; l.z0 = l.z1 - h; } }); this.foes = this.foes.filter((f, i) => !s.foes[i]); const x = this.P.checks[s.check], f = this.R.floor(x, 40, -9); Object.assign(this.hero, { x, z: f ? f.z1 : 0 }); this.hero.top = this.hero.z; }
  play(I, dt = STEP) {
    const h = this.hero; for (const l of this.lifts) { const to = l.up ? l.lift.to : l.lift.z, d = to - l.z1, v = min(abs(d), l.lift.v * dt) * sign(d); l.vz = v / dt; l.z1 += v; l.z0 += v; if (v && abs(to - l.z1) < 1e-4) this.say('clunk', { x: (l.x0 + l.x1) / 2, z: l.z1 }); }
    const ev = this.step(I, dt); this.near = h.dead || !h.grounded || this.foes.some(f => !f.dead && f.mode !== 'guard' && f.mode !== 'patrol' && abs(f.x - h.x) < 14) ? null : this.P.uses.filter(u => abs(u.x - h.x) < 1.5 && abs(u.z - h.z) < 1 && !(u.k === 'item' && this.items.has(u.item))).sort((a, b) => abs(a.x - h.x) - abs(b.x - h.x))[0] || null;
    if (I.use && this.near) ev.push(...this.use(this.near)); const C = this.P.checks; if (this.check + 1 < C.length && h.x > C[this.check + 1] && h.grounded && !h.dead) { this.check++; if (this.L.heal) h.hp = h.max; else h.hp = min(h.max, h.hp + 2); ev.push({ e: 'check', x: h.x, z: h.z }); }
    if (h.z < -14 && !h.dead) { h.hp = 0; h.dead = true; ev.push({ e: 'died', x: h.x, z: h.z, how: 'fell' }); } if (h.dead) this.back += dt; return ev;
  }
  use(u) { const o = { x: u.x, z: u.z, u }; if (u.need && !this.items.has(u.need)) return [{ e: 'no', ...o, s: u.no }]; if (u.k === 'item') { this.items.add(u.item); return [{ e: 'item', ...o }]; } if (u.k === 'lever') { const l = this.lifts.find(q => q.lift.id === u.lift); l.up = !l.up; this.used.add(u.id); return [{ e: 'lever', ...o }]; } if (u.k === 'read') return [{ e: 'read', ...o, s: u.say[0] }]; this.used.add(u.id); return [{ e: 'talk', ...o, lines: this.P.talk[u.id] }]; }
}
