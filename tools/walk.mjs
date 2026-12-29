// A pretend player finishes each place with ordinary controls. node tools/walk.mjs
import { PLACES } from '../src/sim/places.js'; import { Game } from '../src/sim/game.js'; import { STEP } from '../src/sim/body.js';
const { abs } = Math; let bad = 0;
// orders: go to x (leaping gaps, climbing), use a thing, wait for a lift
const PLAN = { tollgate: [['go', 53], ['use', 'tare'], ['go', 81], ['use', 'lever'], ['lift', 'scale'], ['go', 140], ['use', 'office']] };
export function finish(P, level, seed = 1) {
  let W = new Game(P, level), deaths = 0, t = 0, i = 0, stuck = 0, lx = 0; W.s = seed * 97 + 3; const plan = PLAN[P.id];
  while (i < plan.length && t < 400) {
    t += STEP; const h = W.hero, [op, a] = plan[i], I = { x: 0, run: 1 }; if (W.back > 1) { W = new Game(P, level, W.save()); W.s = seed * 131 + deaths; deaths++; if (deaths > 25) break; continue; }
    const L = W.foes.filter(f => !f.dead && abs(f.x - h.x) < 15 && abs(f.z - h.z) < 3), near = L.sort((p, q) => abs(p.x - h.x) - abs(q.x - h.x))[0], shot = W.shots.some(s => s.by && abs(s.x - h.x) < 12), dir = near && Math.sign(near.x - h.x);
    if (near && h.grounded && W.R.floor(h.x + 1, h.z + .1, h.z - .5)) { I.run = 0; const arm = L.find(f => f.mode === 'raise' && f.mt > .24); if (near.mode === 'bash' && abs(near.x - h.x) < 3) { I.x = dir; I.down = 1; I.J = h.st === 'crouch'; } else if (arm || shot) I.S = 1; else if (dir !== h.face) I.x = dir; else if (near.low && !h.low) I.down = 1; else if (near.kind === 'porter' && near.shieldUp) { if (abs(near.x - h.x) > 4) I.x = dir; } else { if (near.low) I.down = 1; if (h.gun <= 0 && W.rnd() < .15) I.F = 1; } if (abs(near.x - h.x) > 13) I.x = dir; }
    else if (op === 'use') { if (W.near && W.near.id === a) { I.use = 1; i++; } else { const u = P.uses.find(q => q.id === a); I.x = Math.sign(u.x - h.x); I.run = 0; } } else if (op === 'lift') { const l = W.lifts.find(q => q.lift.id === a); if (!l.vz && l.up) i++; }
    else { const d = a - h.x; if (abs(d) < .8 && h.grounded) { i++; continue; } I.x = Math.sign(d); if (h.st === 'hang') I.up = 1; if (h.grounded && ['run', 'walk', 'idle', 'stop'].includes(h.st)) { const gap = !W.R.floor(h.x + I.x * .7, h.z + .1, h.z - 3, .1), wall = W.R.hit(h.x + I.x * .5 - .1, h.z + .4, h.x + I.x * .9 + .1, h.z + 2.6); if (gap) I.J = 1; else if (wall) { I.J = 1; I.up = 1; if (wall.z1 - h.z > 2.5) I.x = 0; } } if (h.st === 'jump' && h.kind === 'up') { I.x = 0; } }
    const ev = W.play(I); if (abs(h.x - lx) > .5) { lx = h.x; stuck = 0; } else if ((stuck += STEP) > 40) break;
  } return { done: i >= plan.length, t, deaths, x: W.hero.x, z: W.hero.z, at: plan[i] };
}
if (process.argv[1].endsWith('walk.mjs')) { for (const P of PLACES) for (const l of ['easy', 'normal', 'hard']) { const R = Array.from({ length: 12 }, (_, i) => finish(P, l, i + 1)), ok = R.filter(r => r.done).length; if (ok < 12) bad++; const f = R.find(r => !r.done); console.log(P.id, l.padEnd(6), `finished ${ok}/12, time ${(R.reduce((a, r) => a + r.t, 0) / 12).toFixed(0)}s, deaths ${(R.reduce((a, r) => a + r.deaths, 0) / 12).toFixed(1)}`, f ? JSON.stringify(f) : ''); } process.exit(bad ? 1 : 0); }
