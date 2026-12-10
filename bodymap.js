// Original flat-style muscle map (front + back) highlighting what today's session trains.
const poly = (pts, off = 0) => pts.map(([x, y]) => `${x + off},${y}`).join(' ');
const ell = (cx, cy, rx, ry, off = 0) => `<ellipse cx="${cx + off}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const mirror = (pts) => pts.map(([x, y]) => [100 - x, y]);
const P = {
  delt: (o) => ell(22, 56, 9, 10, o) + ell(78, 56, 9, 10, o),
  chest: [[30, 56], [70, 56], [68, 78], [32, 78]],
  abs: [[40, 80], [60, 80], [59, 122], [41, 122]],
  arm: [[13, 62], [25, 62], [24, 100], [12, 100]],
  fore: [[11, 102], [23, 102], [19, 145], [8, 142]],
  thigh: [[33, 140], [49, 140], [47, 196], [34, 196]],
  calf: [[34, 200], [47, 200], [45, 250], [37, 250]],
  traps: [[38, 46], [62, 46], [72, 62], [50, 76], [28, 62]],
  lat: [[29, 66], [41, 72], [40, 106], [34, 108]],
  low: [[41, 104], [59, 104], [59, 124], [41, 124]],
  glute: [[34, 126], [50, 126], [50, 150], [34, 148]],
};
const both = (pts, o, fill) => `<polygon points="${poly(pts, o)}" fill="${fill}"/><polygon points="${poly(mirror(pts), o)}" fill="${fill}"/>`;
const FOCUS = {
  A: { front: ['fore', 'thigh', 'abs'], back: ['lat', 'glute', 'fore'] },
  B: { front: ['delt', 'chest', 'fore', 'arm'], back: ['traps', 'delt', 'arm', 'fore'] },
  D: { front: ['thigh', 'calf', 'abs'], back: ['glute', 'thigh', 'calf'] },
  C: { front: ['fore', 'thigh', 'abs'], back: ['traps', 'low', 'glute', 'thigh', 'fore'] },
};
function body(o, hl, back) {
  const base = '#3B4B64', on = '#5BC0A8', has = (k) => hl.includes(k);
  const c = (k) => (has(k) ? on : base);
  let s = '';
  s += `<circle cx="${50 + o}" cy="22" r="14" fill="${base}"/><rect x="${44 + o}" y="34" width="12" height="12" fill="${base}"/>`;
  s += `<polygon points="${poly([[26, 48], [74, 48], [68, 112], [60, 126], [40, 126], [32, 112]], o)}" fill="${base}"/>`;
  s += `<polygon points="${poly([[36, 122], [64, 122], [66, 142], [34, 142]], o)}" fill="${base}"/>`;
  s += both(P.arm, o, c('arm')) + both(P.fore, o, c('fore'));
  s += `<ellipse cx="${12 + o}" cy="148" rx="5" ry="6" fill="${base}"/><ellipse cx="${88 + o}" cy="148" rx="5" ry="6" fill="${base}"/>`;
  s += both(P.thigh, o, c('thigh')) + both(P.calf, o, c('calf'));
  s += `<ellipse cx="${41 + o}" cy="254" rx="8" ry="4" fill="${base}"/><ellipse cx="${59 + o}" cy="254" rx="8" ry="4" fill="${base}"/>`;
  s += `<g fill="${c('delt')}">${P.delt(o)}</g>`;
  if (!back) {
    s += `<polygon points="${poly(P.chest, o)}" fill="${c('chest')}"/><polygon points="${poly(P.abs, o)}" fill="${c('abs')}"/>`;
  } else {
    s += `<polygon points="${poly(P.traps, o)}" fill="${c('traps')}"/>` + both(P.lat, o, c('lat'));
    s += `<polygon points="${poly(P.low, o)}" fill="${c('low')}"/>` + both(P.glute, o, c('glute'));
  }
  return s;
}
export function bodyMap(sd) {
  const f = FOCUS[sd] || { front: [], back: [] };
  return `<svg viewBox="0 0 212 262" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Muscles trained today">${body(0, f.front, false)}${body(112, f.back, true)}</svg>`;
}
export const FOCUS_TEXT = {
  A: 'Quads · Glutes · Lats · Forearms',
  B: 'Shoulders · Triceps · Chest · Forearms',
  D: 'Legs · Calves · Core · Lateral power',
  C: 'Posterior chain · Traps · Core · Forearms',
};
