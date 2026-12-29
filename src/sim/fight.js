// Gunfights: rivets, the folding shield, and the people who shoot back. No drawing here.
import { Body, HW, LOW, TALL, STEP } from './body.js';
const { abs, sign, min, max } = Math;
export const LEVELS = {
  easy: { hp: 6, foe: .7, tell: 1.45, parry: .26, heal: true }, normal: { hp: 5, foe: 1, tell: 1, parry: .18, heal: false }, hard: { hp: 4, foe: 1.25, tell: .78, parry: .13, heal: false },
};
export const RIVET = { v: 34, gap: .34, z: 2.28, low: 1.12, life: 1.1 };
export const FAN = { max: 3, back: 2.6, drain: 1 };
// see: how far they notice; tell: seconds between raising the arm and the shot; rest: seconds between volleys
export const FOES = {
  bailiff: { name: 'BAILIFF', hp: 3, see: 17, tell: .44, rest: .85, shots: 1, walk: 2.6, near: 6, far: 12, ducks: true },
  porter: { name: 'PORTER', hp: 4, see: 14, tell: .55, rest: 1.3, shots: 1, walk: 2.2, near: 1.5, far: 8, shield: true, turn: .75, bash: true, open: .95 },
  weigh: { name: 'WEIGHMASTER', hp: 6, see: 16, tell: .8, rest: 1.6, shots: 1, walk: 1.8, near: 3, far: 13, bash: true, turn: .6, lob: true },
  second: { name: 'SECOND', hp: 9, see: 20, tell: .36, rest: .8, shots: 2, walk: 3, near: 5, far: 12, ducks: true },
  kite: { name: 'KITE', hp: 1, see: 9, fly: true, tell: 1.2, rest: 2 },
};
export class Hero extends Body {
  constructor(x, z, L) { super(x, z); this.L = L; this.max = L.hp; this.hp = L.hp; this.fan = FAN.max; this.fanT = 9; this.fanUp = false; this.fanRest = 0; this.armed = false; this.gun = 0; this.hit = 0; this.inv = 0; this.dead = false; this.id = 0; }
  // I also holds: draw (pressed), F (fire pressed), S (shield held)
  act(W, I, dt = STEP) {
    this.gun = max(0, this.gun - dt); this.inv = max(0, this.inv - dt); this.hit = max(0, this.hit - dt); this.fanT += dt; if (this.dead) { this.step(W.R, { x: 0 }, dt); return; }
    if (I.draw && this.grounded) { this.armed = !this.armed; W.say('draw', this, { on: this.armed }); }
    const can = this.grounded && this.st !== 'roll' && this.st !== 'hard' && this.st !== 'wind' && this.hit <= 0, was = this.fanUp; this.fanUp = !!I.S && can && this.fan > 0; if (this.fanUp && !was) { this.fanT = 0; this.armed = true; W.say('fan', this); }
    if (this.fanUp) this.fanRest = 0; else { this.fanRest += dt; if (this.fanRest > FAN.back && this.fan < FAN.max) { this.fan++; this.fanRest = 0; W.say('charge', this); } }
    // pressing fire with the riveter holstered draws it, and the shot follows
    if (I.F && !this.armed && can) { this.armed = true; this.gun = .12; this.want = true; W.say('draw', this, { on: true }); } else if (I.F) this.want = true; if (!I.F && this.wantT > .2) this.want = false; this.wantT = this.want ? (this.wantT || 0) + dt : 0;
    if (this.want && this.armed && can && !this.fanUp && this.gun <= 0) { this.want = false; this.gun = RIVET.gap; const k = W.foes.find(f => !f.dead && f.F.fly && (f.x - this.x) * this.face > -.5 && abs(f.x - this.x) < 12 && f.z - this.z > 2.5 && f.z - this.z < 8); W.shoot(this, this.low ? RIVET.low : RIVET.z, k && !W.foes.some(f => !f.dead && !f.F.fly && abs(f.x - this.x) < 12 && abs(f.z - this.z) < 2) ? k : null); }
    const held = this.fanUp || this.gun > .16 || this.hit > 0; this.step(W.R, held ? { x: 0, down: I.down, armed: true } : { ...I, armed: this.armed && !I.run }, dt);
    // a hard landing costs one point, a very long fall costs all of them
    if (this.hurt) { const n = this.hurt; this.hurt = 0; this.wound(W, n === 99 ? this.hp : 1, 0, 'fall'); }
  }
  wound(W, n, dir, how) { if (this.dead || (this.inv > 0 && how !== 'fall')) return; this.hp = max(0, this.hp - n); this.inv = 1.1; this.hit = .34; this.fanUp = false; if (this.st === 'hang' || this.st === 'climb') this.go('fall'); W.say('ouch', this, { dir, how }); if (this.hp <= 0) { this.dead = true; this.vx = 0; W.say('died', this); } }
}
const F0 = f => f.F.rest;
export class Foe extends Body {
  constructor(W, kind, x, z, o = {}) { super(x, z, o.face ?? -1); this.kind = kind; this.F = FOES[kind]; this.hp = this.F.hp; this.mode = o.mode || 'guard'; this.home = x; this.range = o.range ?? 4; this.mt = 0; this.n = 0; this.wake = 0; this.hit = 0; this.dead = false; this.id = W.nid++; this.shieldUp = !!this.F.shield; this.seed = this.id * .37 % 1; this.post = o.post; }
  set(m) { this.mode = m; this.mt = 0; }
  sees(W) { const h = W.hero, d = (h.x - this.x) * this.face; if (h.dead || d < -.5 || d > this.F.see || abs(h.z - this.z) > 2.6) return false; const z = this.z + (h.low ? 1.2 : 2.6); return !W.R.hit(min(this.x, h.x), z - .05, max(this.x, h.x), z + .05); }
  think(W, dt) {
    if (this.F.fly) return this.hover(W, dt);
    const h = W.hero, L = W.L, F = this.F, I = { x: 0, armed: true }; this.mt += dt; this.hit = max(0, this.hit - dt); if (this.dead) { this.step(W.R, { x: 0 }, dt); return; } if (this.hit > 0) { this.step(W.R, I, dt); return; }
    const dx = h.x - this.x, d = abs(dx), toward = sign(dx) || 1, seen = this.sees(W); if (seen) this.last = h.x;
    switch (this.mode) {
      case 'guard': case 'patrol': if (this.mode === 'patrol') { const a = this.home - this.range, b = this.home + this.range; if (this.mt > 1.2) { I.x = this.face; I.armed = false; if ((this.x > b && this.face > 0) || (this.x < a && this.face < 0)) { this.face *= -1; this.mt = 0; I.x = 0; } } }
        if (seen) { this.wake += dt * (d < 6 ? 3 : 1.4); if (this.wake > .35) { this.set('alert'); this.mt = F0(this) * .6; W.say('spot', this); } } else this.wake = max(0, this.wake - dt); if (W.noise && abs(W.noise.x - this.x) < W.noise.r && abs(W.noise.z - this.z) < 5) { this.face = sign(W.noise.x - this.x) || this.face; this.last = W.noise.x; if (W.noise.loud) this.set('alert'); else this.set('look'); W.say('huh', this); } break;
      case 'look': if (seen) { this.set('alert'); W.say('spot', this); } else if (abs(this.last - this.x) > 1.2 && this.mt < 4) { I.x = sign(this.last - this.x); I.armed = false; } else if (this.mt > 5.5) this.set('back'); break;
      case 'back': if (seen) this.set('alert'); else if (abs(this.home - this.x) > .5) { I.x = sign(this.home - this.x); I.armed = false; if (this.mt > 12) this.home = this.x; } else this.set(this.range && this.post !== 1 ? 'patrol' : 'guard'); break;
      case 'alert': // choose a distance, then raise the arm
        if (toward !== this.face) { this.tn = (this.tn || 0) + dt; if (this.tn > (F.turn || .28) / L.foe) { this.face = toward; this.tn = 0; } break; } this.tn = 0; if (!seen) { if (this.mt > 2.4) { this.last = this.last ?? this.x; this.set('look'); } else if (d > F.near) I.x = this.face; break; }
        if (F.bash && d < 2.1) { this.set('bash'); W.say('tell', this, { k: 'bash' }); break; } if (d > F.far && this.mt < 2.5) I.x = this.face; else if (this.mt > (F.rest * (.75 + .5 * W.rnd())) / L.foe) { this.lowShot = h.low && W.rnd() < .6; this.n = F.shots; this.set('raise'); W.say('tell', this, { k: 'shot' }); } break;
      case 'raise': if (this.squat) I.down = true; if (F.shield) this.shieldUp = this.mt < F.tell * L.tell * .45; if (this.mt >= F.tell * L.tell) { if (F.lob) W.lob(this); else W.shoot(this, this.lowShot ? RIVET.low : RIVET.z); this.n--; this.set(this.n > 0 ? 'raise' : 'lower'); } break;
      case 'lower': if (this.squat) I.down = this.mt < .3; if (this.mt > (F.open || .42)) { this.squat = false; this.shieldUp = !!F.shield; this.set('alert'); } break;
      case 'bash': if (this.mt > .5 * L.tell && !this.done) { this.done = true; W.say('bash', this); if (abs(h.x - this.x) < 2.5 && sign(h.x - this.x) === this.face && abs(h.z - this.z) < 2 && h.st !== 'roll') { h.wound(W, 1, this.face, 'bash'); h.vx = this.face * 7; } } if (this.mt > 1.15) { this.done = false; this.set('alert'); } break;
      case 'duck': I.down = true; if (this.mt > .42 / L.foe) { this.squat = true; this.lowShot = true; this.n = 1; this.set('raise'); W.say('tell', this, { k: 'shot' }); } break;
    }
    if (d < 1.1 && abs(h.z - this.z) < 1.5 && this.grounded && h.st !== 'roll' && !h.dead) { const n = this.x - (dx ? toward : this.face) * 2.4 * dt; if (W.R.floor(n, this.z + .1, this.z - .4, .1)) this.slide(W.R, n - this.x); }
    this.step(W.R, I, dt); this.ev.length = 0;
  }
  // a kite drifts on its line; if its lamp rests on you for long enough, it stings and calls the bailiffs
  hover(W, dt) { const h = W.hero; this.mt += dt; this.hit = max(0, this.hit - dt); this.t += dt; if (this.dead) { this.z -= dt * 6; return; } this.oz = this.oz ?? this.z; this.z = this.oz + Math.sin(W.t * 1.7 + this.id) * .35; const lit = !h.dead && abs(h.x - this.x) < 2.2 && h.z < this.z && this.z - h.z < 9 && !W.R.hit(min(h.x, this.x) - .02, h.z + 2.9, max(h.x, this.x) + .02, this.z - .3); this.wake = max(0, min(1, this.wake + (lit ? dt / (1.1 * W.L.tell) : -dt * .8))); if (!lit) { this.x += this.face * 1.7 * dt; if (abs(this.x - this.home) > this.range) this.face = -sign(this.x - this.home); } if (lit && this.wake >= 1) { this.wake = .2; h.wound(W, 1, sign(h.x - this.x) || 1, 'sting'); W.say('sting', this); W.next = { x: h.x, z: h.z, r: 16, loud: true }; } }
  // front: the rivet arrives from the side they are facing
  struck(W, r) { if (this.F.fly) { this.hp = 0; this.dead = true; W.say('pop', this); return true; } const front = sign(r.vx) !== this.face; if (this.shieldUp && front) { W.say('clang', this, { dir: sign(r.vx) }); return false; } this.hp -= r.back ? 2 : 1; this.hit = this.hp > 5 && this.mode === 'raise' ? .05 : .3; if (['guard', 'patrol', 'look', 'back'].includes(this.mode)) { this.face = -sign(r.vx); this.hp -= front ? 0 : 1; this.set('alert'); } else if (this.mode === 'raise' && !this.low) this.set('alert'); if (this.F.ducks && this.hp > 0 && !this.low) this.set('duck'); if (this.hp <= 0) { this.dead = true; this.shieldUp = false; W.say('down', this, { dir: sign(r.vx) }); } else W.say('hurt', this, { dir: sign(r.vx) }); return true; }
}
export class Fight {
  constructor(R, level = 'normal', seed = 3) { this.R = R; this.L = LEVELS[level]; this.nid = 1; this.foes = []; this.shots = []; this.ev = []; this.t = 0; this.s = seed; this.noise = null; this.stats = { fired: 0, blocked: 0, parried: 0 }; }
  rnd() { this.s = this.s * 16807 % 2147483647; return this.s / 2147483647; }
  say(e, b, o = {}) { this.ev.push({ e, x: b.x, z: b.z, id: b.id, ...o }); }
  add(kind, x, z, o) { const f = new Foe(this, kind, x, z, o); this.foes.push(f); return f; }
  // a thrown weight: high and slow, lands where she was standing, cannot be blocked
  lob(b) { const h = this.hero, x = b.x + b.face * .6, z = b.z + 3, T = .95, tx = max(b.x - 13, min(b.x + 13, h.x)); this.say('lob', b); this.shots.push({ x, z, vx: (tx - x) / T, vz: (h.z + .3 - z + 11 * T * T) / T, g: 22, by: b.id, t: 0, lob: true }); }
  shoot(b, z, up = null) { const x = b.x + b.face * .95; this.stats.fired++; this.say('shot', b, { sx: x, sz: b.z + z, dir: b.face }); if (b === this.hero) this.next = { x: b.x, z: b.z, r: 13, loud: true }; if (this.R.hit(min(b.x, x), b.z + z - .04, max(b.x, x), b.z + z + .04)) { this.say('spark', { x, z: b.z + z }); return; } const d = up ? Math.hypot(up.x - x, up.z - b.z - z) : 1; this.shots.push({ x, z: b.z + z, vx: up ? (up.x - x) / d * RIVET.v : b.face * RIVET.v, vz: up ? (up.z - b.z - z) / d * RIVET.v : 0, by: b.id, t: 0, back: false }); }
  step(I, dt = STEP) {
    this.t += dt; this.noise = this.next || null; this.next = null; const h = this.hero; h.act(this, I, dt); for (const e of h.ev.splice(0)) this.ev.push({ ...e, id: 0 }); for (const f of this.foes) f.think(this, dt);
    for (const s of this.shots) {
      const x0 = s.x; s.t += dt; if (s.lob) { s.vz -= s.g * dt; s.x += s.vx * dt; s.z += s.vz * dt; if (!h.dead && h.inv <= 0 && abs(s.x - h.x) < .8 && s.z > h.z && s.z < h.z + h.h && h.st !== 'roll') { h.wound(this, 1, sign(s.vx), 'weight'); s.gone = true; } if (this.R.hit(s.x - .1, s.z - .2, s.x + .1, s.z) || s.t > 3) { s.gone = true; this.say('thud', { x: s.x, z: s.z }); } continue; } s.x += s.vx * dt; s.z += (s.vz || 0) * dt; const a = min(x0, s.x), b = max(x0, s.x); const wall = this.R.hit(a, s.z - .04, b, s.z + .04); if (wall || s.t > RIVET.life) { s.gone = true; if (wall) this.say('spark', { x: s.vx > 0 ? wall.x0 : wall.x1, z: s.z }, { dir: sign(s.vx) }); if (wall && s.by !== 0) continue; if (wall) continue; }
      if (s.gone) continue; const meets = q => q.F && q.F.fly ? b > q.x - .7 && a < q.x + .7 && abs(s.z - q.z) < .8 : b > q.x - HW && a < q.x + HW && s.z > q.z && s.z < q.z + (q.low || q.st === 'roll' ? LOW + .05 : TALL + .1);
      if (s.by === 0) { for (const f of this.foes) if (!f.dead && meets(f)) { s.gone = true; f.struck(this, s); break; } }
      else if (!h.dead && meets(h)) { const front = sign(s.vx) !== h.face; if (h.st === 'roll') continue; if (h.fanUp && front) { if (h.fanT <= this.L.parry) { s.vx *= -1.15; s.by = 0; s.back = true; s.t = 0; s.x = h.x + h.face * .9; this.stats.parried++; this.say('parry', h); } else { s.gone = true; h.fan = max(0, h.fan - FAN.drain); this.stats.blocked++; this.say('block', h, { left: h.fan }); if (!h.fan) { h.fanUp = false; this.say('spent', h); } } } else if (h.inv <= 0) { s.gone = true; h.wound(this, 1, sign(s.vx), 'shot'); } }
    }
    this.shots = this.shots.filter(s => !s.gone); return this.ev.splice(0);
  }
}
