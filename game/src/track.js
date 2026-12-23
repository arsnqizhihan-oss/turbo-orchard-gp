// Track geometry: a seeded closed loop of control points smoothed into a
// racing line the physics and the AI both follow.
function mulberry(seed) {
  let a = seed * 2654435761 >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildTrack(def) {
  const rand = mulberry(def.seed);
  const spokes = def.corners + 6;
  const control = [];
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    const wobble = 0.62 + rand() * 0.55;
    control.push({
      x: Math.cos(angle) * 1500 * wobble,
      y: Math.sin(angle) * 1050 * (0.7 + rand() * 0.45),
    });
  }
  const points = [];
  const per = 26;
  for (let i = 0; i < spokes; i++) {
    const p0 = control[(i + spokes - 1) % spokes];
    const p1 = control[i];
    const p2 = control[(i + 1) % spokes];
    const p3 = control[(i + 2) % spokes];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      points.push({
        x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  let length = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    a.heading = Math.atan2(b.y - a.y, b.x - a.x);
    a.seg = Math.hypot(b.x - a.x, b.y - a.y);
    a.at = length;
    length += a.seg;
  }
  return { def, points, length, halfWidth: 118 };
}

export function pointAt(track, distance) {
  const n = track.points.length;
  const wrapped = ((distance % track.length) + track.length) % track.length;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (track.points[mid].at <= wrapped) lo = mid;
    else hi = mid - 1;
  }
  const a = track.points[lo];
  const b = track.points[(lo + 1) % n];
  const f = a.seg > 0 ? (wrapped - a.at) / a.seg : 0;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    heading: a.heading,
    index: lo,
  };
}

// Nearest sample near a hint index: cheap off-track and progress checks.
export function nearestOnTrack(track, x, y, hint) {
  const n = track.points.length;
  let best = hint;
  let bestD = Infinity;
  for (let k = -40; k <= 90; k++) {
    const i = ((hint + k) % n + n) % n;
    const p = track.points[i];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const p = track.points[best];
  return { index: best, dist: Math.sqrt(bestD), at: p.at, heading: p.heading };
}

export function gridSlot(track, slot) {
  const back = 90 + Math.floor(slot / 2) * 95;
  const side = slot % 2 === 0 ? -52 : 52;
  const base = pointAt(track, -back);
  const nx = Math.cos(base.heading + Math.PI / 2);
  const ny = Math.sin(base.heading + Math.PI / 2);
  return { x: base.x + nx * side, y: base.y + ny * side, heading: base.heading };
}
