// Mesh builder for floors, walls and buildings, and lists of scenery and lamps.
import { trs, makeRng, sin, lerp, hypot } from '../core/math.js';
export const N = v => { const l = hypot(v[0], v[1], v[2]); return v.map(x => x / l); };
export class G {
  constructor() { this.v = []; this.i = []; this.n = 0; }
  q(a, b, c, d, n, uv, k, col, pm = 0, ex = 0) { const V = this.v, P = [a, b, c, d]; for (let j = 0; j < 4; j++) V.push(...P[j], ...n, uv[j][0], uv[j][1], ex, k, col[0], col[1], col[2], pm); const o = this.n; this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); this.n += 4; return this; }
  floor(x0, x1, y0, y1, z, k, col, pm = 0, ex = 0) { const s = Math.ceil((x1 - x0) / 40); for (let j = 0; j < s; j++) { const a = lerp(x0, x1, j / s), b = lerp(x0, x1, (j + 1) / s); this.q([a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], [0, 0, 1], [[a, y0], [b, y0], [b, y1], [a, y1]], k, col, pm, ex); } return this; }
  // facing the camera. u0: where the pattern starts
  wall(x0, x1, y, z0, z1, k, col, pm = 0, ex = 0, u0 = 0, v0 = z0) { return this.q([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], [[x0 - u0, z0 - v0], [x1 - u0, z0 - v0], [x1 - u0, z1 - v0], [x0 - u0, z1 - v0]], k, col, pm, ex); }
  side(x, y0, y1, z0, z1, d, k, col, pm = 0) { return this.q([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1], [d, 0, 0], [[y0, z0], [y1, z0], [y1, z1], [y0, z1]], k, col, pm); }
  box(x0, x1, y0, y1, z0, z1, k, col, pm = 0, k2 = k, c2 = col) { this.wall(x0, x1, y0, z0, z1, k2, c2, pm); this.side(x0, y0, y1, z0, z1, -1, k2, c2, pm); this.side(x1, y0, y1, z0, z1, 1, k2, c2, pm); return this.floor(x0, x1, y0, y1, z1, k, col, pm); }
  slope(x0, x1, y0, z0, y1, z1, k, col, pm = 0) { const n = N([0, z0 - z1, y1 - y0]), l = hypot(y1 - y0, z1 - z0); return this.q([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], n, [[x0, 0], [x1, 0], [x1, l], [x0, l]], k, col, pm); }
  // a rolling height field, for hills and quilts
  field(x0, x1, y0, y1, nx, ny, f, k, col, pm = 0) { const o = this.n; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), y = lerp(y0, y1, j / ny), z = f(x, y), e = .2, n = N([f(x - e, y) - f(x + e, y), f(x, y - e) - f(x, y + e), 2 * e]); this.v.push(x, y, z, ...n, x, y, 0, k, col[0], col[1], col[2], pm); this.n++; } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = o + j * (nx + 1) + i; this.i.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } return this; }
  done(solid) { return { v: new Float32Array(this.v), i: new Uint32Array(this.i), solid }; }
}
export class Scenery {
  constructor(seed) { this.g = new G(); this.P = []; this.L = []; this.R = makeRng(seed); this.steps = []; }
  p(m, x, y, z = 0, yaw = 0, s = 1, o = null, r = 4) { this.P.push({ m, x, r: r * (s.length ? 1 : s), T: Array.isArray(yaw) ? trs(x, y, z, yaw[0], yaw[1], yaw[2], s) : trs(x, y, z, yaw, 0, 0, s), o }); return this; }
  l(x, y, z, rad, r, g, b, fl = 0, air = 1) { this.L.push([x, y, z, rad, r, g, b, fl, air]); return this; }
  each(f) { this.steps.push(f); return this; }
  draw(R, t, cam, W, fx, dt) { for (const p of this.P) if (Math.abs(p.x - cam) < 20 + p.r) R.mesh(p.m, p.T, p.o); for (const l of this.L) if (Math.abs(l[0] - cam) < 18 + l[3]) { const k = l[7] ? 1 - l[7] * (.5 + .5 * sin(t * 11 + l[0] * 7) * sin(t * 7.3 + l[0])) : 1; R.light(l[0], l[1], l[2], l[3], l[4] * k, l[5] * k, l[6] * k, l[8]); } for (const f of this.steps) f(R, t, cam, W, fx, dt); }
}
