// How a person moves: weight in the wind-ups, forgiveness in the timing. No drawing here, so it can be tested alone.
// x runs along the street, z is up, (x, z) is the point between the feet. A room is a list of solid boxes.
const { min, max, abs, sign } = Math;
export const HW = .42;
export const TALL = 3.1;
export const LOW = 1.6;
export const STEP = 1 / 60;
export const V = { walk: 3.3, run: 8.4, acc: 30, brake: 24, roll: 9.2, g: 27, upZ: 11.4, hopX: 6.4, hopZ: 8.6, leapX: 10.2, leapZ: 9.6, max: 24 };
export const T = { crouchJump: .09, hop: .10, turn: .16, roll: .56, climb: .72, vault: .46, down: .60, land: .12, hard: .55, buffer: .16, coyote: .10 };
export const DEADLY = 13;
export const SAFE = 7.5; // fall heights: below SAFE no harm, above DEADLY nobody gets up
export class Room {
  constructor(solids) { this.s = solids.map(b => ({ on: true, ...b })); }
  hit(x0, z0, x1, z1) { for (const b of this.s) if (b.on && x1 > b.x0 && x0 < b.x1 && z1 > b.z0 && z0 < b.z1) return b; return null; }
  // the highest floor under a body, no lower than `to`
  floor(x, z, to, hw = HW) { let f = null; for (const b of this.s) if (b.on && x + hw > b.x0 && x - hw < b.x1 && b.z1 <= z + .02 && b.z1 >= to && (!f || b.z1 > f.z1)) f = b; return f; }
  // an edge the hands can take: open above, room to stand on, wall below
  ledge(x, z, dir, reach = .75, lo = 2.5, hi = 4.35) {
    let best = null; for (const b of this.s) { if (!b.on || b.slick) continue; const e = dir > 0 ? b.x0 : b.x1, d = (e - x) * dir - HW, h = b.z1 - z; if (d < -.25 || d > reach || h < lo || h > hi) continue; const cx = e + dir * (HW + .1); const s0 = min(e - dir * HW * 2, e - dir * .02), s1 = max(e - dir * HW * 2, e - dir * .02); if (this.hit(cx - HW, b.z1 + .02, cx + HW, b.z1 + LOW) || this.hit(s0, max(z + .1, b.z1 - TALL + .4), s1, b.z1 + LOW)) continue; if (!best || abs(h - 3.4) < abs(best.z - z - 3.4)) best = { x: e, z: b.z1, b, dir }; } return best;
  }
}
export class Body {
  constructor(x, z, face = 1) { Object.assign(this, { x, z, vx: 0, vz: 0, face, st: 'idle', t: 0, low: false, top: z, jb: 0, air: 0, on: null, ev: [], hurt: 0, ledge: null }); }
  get h() { return this.low || this.st === 'roll' ? LOW : TALL; }
  get grounded() { return !['jump', 'fall', 'hang', 'climb', 'down', 'vault'].includes(this.st); }
  go(st) { this.st = st; this.t = 0; this.lowest = -1e9; }
  say(e, o = {}) { this.ev.push({ e, x: this.x, z: this.z, ...o }); }
  free(R, x, z, h = this.h) { return !R.hit(x - HW, z + .02, x + HW, z + h); }
  slide(R, dx) { // sideways, up small steps, stopped by walls
    if (!dx) return true; const n = Math.ceil(abs(dx) / .2); for (let i = 0; i < n; i++) { const x = this.x + dx / n; if (this.free(R, x, this.z)) this.x = x; else if (this.grounded && this.free(R, x, this.z + .36)) { const f = R.floor(x, this.z + .36, this.z); this.x = x; if (f) this.z = f.z1; } else { this.vx = 0; return false; } } return true;
  }
  // I: { x: -1..1, up, down, run, J: jump pressed this step, armed }
  step(R, I, dt = STEP) {
    this.t += dt; this.jb = I.J ? T.buffer : max(0, this.jb - dt); const ix = abs(I.x) > .3 ? sign(I.x) : 0;
    if (this.on && this.on.vx && this.grounded) this.slide(R, this.on.vx * dt); if (this.on && this.on.vz && this.grounded) this.z = this.on.z1;
    switch (this.st) { case 'idle': case 'walk': case 'run': case 'stop': case 'crouch': case 'turn': case 'land': case 'hard': this.ground(R, I, ix, dt); break; case 'wind': this.wind(R, I, ix); break; case 'roll': this.rolling(R, I, ix, dt); break; case 'jump': case 'fall': this.airborne(R, I, ix, dt); break; case 'hang': this.hang(R, I, ix); break; case 'climb': case 'down': this.climb(R); break; case 'vault': this.vault(R); break; }
    return this;
  }
  ground(R, I, ix, dt) {
    const f = R.floor(this.x, this.z + .1, this.z - .4); if (f) { this.on = f; this.z = f.z1; this.air = 0; this.top = this.z; } else { this.air += dt; this.on = null; if (this.air > T.coyote) { this.vz = 0; this.go('fall'); return; } }
    if (this.st === 'hard') { this.vx = 0; if (this.t > T.hard) this.go('idle'); return; } if (this.st === 'land' && this.t > T.land) this.go(abs(this.vx) > 4 ? 'run' : 'idle');
    if (this.st === 'turn') { this.vx *= Math.exp(-dt * 16); if (this.t >= T.turn) { this.go('idle'); } else { this.slide(R, this.vx * dt); return; } }
    // down: at an edge you lower yourself, running you roll, otherwise you crouch
    if (I.down && f) { if (abs(this.vx) > 5 && !this.low) { this.low = true; this.vx = this.face * V.roll; this.go('roll'); this.say('roll'); return; } if (!I.armed && this.lower(R, f)) return; this.low = true; }
    else if (this.low && this.free(R, this.x, this.z, TALL)) this.low = false;
    if (this.jb && this.low && ix) { this.jb = 0; this.face = ix; this.vx = ix * V.roll; this.go('roll'); this.say('roll'); return; }
    if ((this.jb || I.up) && !this.low) { const d = ix || this.face, L = R.ledge(this.x, this.z, d, .55, .37, 2.5); if (L) { this.jb = 0; this.face = d; this.ledge = L; this.sx = this.x; this.sz = this.z; this.vx = 0; this.go('vault'); this.say('climb'); return; } }
    if (this.jb && !this.low && this.st !== 'wind') { this.jb = 0; if (ix && ix !== this.face) this.face = ix; this.kind = abs(this.vx) > 5.5 && ix === sign(this.vx) ? 'leap' : ix ? 'hop' : 'up'; if (this.kind === 'leap') this.launch(); else { this.vx = 0; this.go('wind'); } return; }
    if (this.low) { this.vx = 0; if (ix) this.face = ix; if (this.st !== 'crouch') this.go('crouch'); return; }
    if (ix && ix !== this.face) { this.face = ix; if (abs(this.vx) > 4) this.say('skid'); this.go('turn'); return; }
    const want = ix * (I.run && !I.armed ? V.run : V.walk), a = ix ? V.acc : V.brake; this.vx += max(-a * dt, min(a * dt, want - this.vx)); if (this.st !== 'land') { const s = ix ? abs(this.vx) > 4.6 ? 'run' : 'walk' : abs(this.vx) > .4 ? 'stop' : 'idle'; if (s !== this.st) this.go(s); } if (this.st === 'idle') this.vx = 0;
    // a walk stops at a drop; a run does not
    if (!I.run && f && abs(this.vx) > 0 && abs(this.vx) <= 5) { const nx = this.x + this.vx * dt; if (!R.floor(nx + sign(this.vx) * .1, this.z + .1, this.z - 1.2, .12)) { this.vx = 0; return; } } this.slide(R, this.vx * dt);
  }
  lower(R, f) { for (const d of [this.face, -this.face]) { const e = d > 0 ? f.x1 : f.x0; if (f.slick || (e - this.x) * d > .8 || (e - this.x) * d < -HW) continue; const hx = e + d * (HW + .02), hz = f.z1 - 3.4; if (!R.hit(hx - HW, hz + .3, hx + HW, f.z1 + .6)) { this.ledge = { x: e, z: f.z1, b: f, dir: -d }; this.sx = this.x; this.face = -d; this.vx = 0; this.go('down'); this.say('lower'); return true; } } return false; }
  wind(R, I, ix) { const d = this.kind === 'up' ? T.crouchJump : T.hop; if (this.kind === 'up' && ix) { this.kind = 'hop'; this.face = ix; } if (this.t >= d) this.launch(); }
  launch() { const k = this.kind; this.vx = k === 'up' ? 0 : this.face * (k === 'leap' ? V.leapX : V.hopX); this.vz = k === 'up' ? V.upZ : k === 'leap' ? V.leapZ : V.hopZ; this.on = null; this.air = 1; this.top = this.z; this.go('jump'); this.say('jump', { k }); }
  rolling(R, I, ix, dt) { this.vx = this.face * V.roll * (this.t < T.roll * .7 ? 1 : .6); this.slide(R, this.vx * dt); const f = R.floor(this.x, this.z + .1, this.z - .4); if (f) { this.z = f.z1; this.on = f; this.top = this.z; } else { this.low = true; this.vz = 0; this.go('fall'); return; } if (this.t > T.roll) { this.low = I.down || !this.free(R, this.x, this.z, TALL); this.go(this.low ? 'crouch' : 'idle'); if (this.low) this.vx = 0; } }
  airborne(R, I, ix, dt) {
    if (this.low && this.free(R, this.x, this.z, TALL)) this.low = false; this.vz = max(-V.max, this.vz - V.g * dt); if (this.kind === 'up' && this.st === 'jump' && ix) this.vx += ix * 7 * dt; const wall = !this.slide(R, this.vx * dt); this.top = max(this.top, this.z);
    // hands go out for any edge ahead, on the way up late, on the way down always, unless down is held
    if (!I.down && this.vz < 5.5) { const L = R.ledge(this.x, this.z, this.face); if (L) { const z0 = this.z; this.ledge = L; this.x = L.x - L.dir * (HW + .02); this.z = L.z - 3.4; this.vx = this.vz = 0; const room = this.free(R, this.x, this.z); this.go(room ? 'hang' : 'climb'); if (!room) this.lowest = this.z = max(this.z, z0); this.say('catch'); return; } } if (wall && this.kind !== 'up') this.say('bump');
    let nz = this.z + this.vz * dt; if (this.vz > 0) { if (!this.free(R, this.x, nz)) { this.vz = 0; nz = this.z; } this.z = nz; } else { const f = R.floor(this.x, this.z, nz); if (f) this.touch(f, I); else { this.z = nz; if (this.st === 'jump' && this.vz < -9) this.go('fall'); } }
  }
  touch(f, I) { const d = this.top - f.z1, soft = f.soft; this.z = f.z1; this.on = f; this.vz = 0; this.air = 0; this.top = this.z; this.say('land', { d }); if (d > DEADLY && !soft) { this.vx = 0; this.hurt = 99; this.go('hard'); } else if (d > SAFE && !soft) { if (I.down && abs(this.vx) > 4) { this.low = true; this.go('roll'); this.say('roll'); } else { this.vx = 0; this.hurt = 1; this.go('hard'); } } else { if (!I.x) this.vx = 0; this.go('land'); } }
  hang(R, I, ix) { const L = this.ledge; if (!L.b.on) { this.go('fall'); return; } this.x = (L.dir > 0 ? L.b.x0 : L.b.x1) - L.dir * (HW + .02); this.z = L.b.z1 - 3.4; if (this.t < .12) return; if (I.up || this.jb && ix !== -this.face || ix === this.face) { this.jb = 0; this.go('climb'); this.say('climb'); } else if (this.jb && ix === -this.face) { this.jb = 0; this.face = ix; this.kind = 'hop'; this.launch(); } else if (I.down && this.t > .28) { this.top = this.z; this.vz = 0; this.go('fall'); this.say('letgo'); const f = R.floor(this.x, this.z + 1.2, this.z - 1); if (f) this.touch(f, I); else this.z -= 1; } }
  // up onto anything between knee and chest height, one hand down
  vault(R) { const L = this.ledge, u = min(1, this.t / T.vault), a = min(1, u / .6), b = max(0, (u - .4) / .6), z = L.b.z1; this.z = this.sz + (z - this.sz) * a * (2 - a); this.x = this.sx + ((L.dir > 0 ? L.b.x0 : L.b.x1) + L.dir * (HW + .1) - this.sx) * b * b * (3 - 2 * b); if (u >= 1) { this.z = z; this.on = L.b; this.air = 0; this.top = z; this.low = !this.free(R, this.x, z, TALL); this.go(this.low ? 'crouch' : 'idle'); } }
  climb(R) { const L = this.ledge, up = this.st === 'climb', u = min(1, this.t / (up ? T.climb : T.down)), k = up ? u : 1 - u, e = L.dir > 0 ? L.b.x0 : L.b.x1, z = L.b.z1, x0 = e - L.dir * (HW + .02), x1 = up ? e + L.dir * (HW + .1) : this.sx, a = min(1, k / .65), b = max(0, (k - .5) / .5); this.z = max(this.lowest, z - 3.4 * (1 - a * a * (3 - 2 * a))); this.x = x0 + (x1 - x0) * b * b * (3 - 2 * b); if (u >= 1) { if (up) { this.z = z; this.on = L.b; this.vx = 0; this.air = 0; this.top = z; this.low = !this.free(R, this.x, z, TALL); this.go(this.low ? 'crouch' : 'idle'); } else { this.go('hang'); } } }
}
