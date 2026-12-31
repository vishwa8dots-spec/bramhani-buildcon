/**
 * Generates the "Our Journey" Lottie animations (public/lottie/*.json).
 * Hand-built shape-layer animations, so no third-party artwork or licences.
 * Run: node scripts/build-lottie.mjs
 *
 * Colours are mid-tones that read on both the light and the dark theme.
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const FR = 30;
const W = 240;
const H = 200;
const C = {
  gold: [0.788, 0.604, 0.282, 1],
  goldL: [0.941, 0.769, 0.416, 1],
  terra: [0.753, 0.439, 0.247, 1],
  steel: [0.435, 0.561, 0.682, 1],
  slate: [0.42, 0.475, 0.56, 1],
  win: [0.98, 0.83, 0.5, 1],
  green: [0.18, 0.7, 0.43, 1],
};
const EASE = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.65, 0, 0.35, 1],
  in: [0.5, 0, 0.75, 0],
  back: [0.34, 1.56, 0.64, 1],
  lin: [0, 0, 1, 1],
};

const st = (k) => ({ a: 0, k });
const isAnim = (x) => x && typeof x === 'object' && x.a === 1;
const prop = (x) => (isAnim(x) ? x : st(x));

/** keyframes: [[frame, value, ease?], ...]; ease applies from this key to the next */
function kf(list) {
  return {
    a: 1,
    k: list.map(([t, val, e = 'out'], i) => {
      const s = Array.isArray(val) ? val : [val];
      const key = { t, s };
      if (i < list.length - 1) {
        if (e === 'hold') key.h = 1;
        else {
          const [ox, oy, ix, iy] = EASE[e];
          key.o = { x: [ox], y: [oy] };
          key.i = { x: [ix], y: [iy] };
        }
      }
      return key;
    }),
  };
}

const tr = () => ({ ty: 'tr', p: st([0, 0]), a: st([0, 0]), s: st([100, 100]), r: st(0), o: st(100), sk: st(0), sa: st(0), nm: 'Transform' });
const fill = (c) => ({ ty: 'fl', c: st(c), o: st(100), r: 1, bm: 0, nm: 'Fill' });
const stroke = (c, w = 2) => ({ ty: 'st', c: st(c), o: st(100), w: st(w), lc: 2, lj: 2, ml: 4, bm: 0, nm: 'Stroke' });
const paint = ({ f, s, sw }) => [f && fill(f), s && stroke(s, sw)].filter(Boolean);

function rect(w, h, x, y, opt = {}) {
  return { ty: 'gr', nm: 'rect', it: [{ ty: 'rc', d: 1, s: st([w, h]), p: st([x, y]), r: st(opt.r ?? 0), nm: 'r' }, ...paint(opt), tr()], np: 3 };
}
function ellipse(w, h, x, y, opt = {}) {
  return { ty: 'gr', nm: 'ellipse', it: [{ ty: 'el', d: 1, s: st([w, h]), p: st([x, y]), nm: 'e' }, ...paint(opt), tr()], np: 3 };
}
function path(points, opt = {}) {
  const v = points;
  const z = points.map(() => [0, 0]);
  const it = [{ ty: 'sh', ks: st({ i: z, o: z, v, c: !!opt.closed }), nm: 'p' }];
  if (opt.trim) it.push({ ty: 'tm', s: st(0), e: prop(opt.trim), o: st(0), m: 1, nm: 'trim' });
  it.push(...paint(opt), tr());
  return { ty: 'gr', nm: 'path', it, np: it.length };
}

let IND = 0;
function layer({ nm = 'layer', p = [0, 0, 0], a, s = [100, 100, 100], r = 0, o = 100, shapes, parent, ip = 0, op }) {
  const anchor = a ?? (isAnim(p) ? [0, 0, 0] : p);
  const l = {
    ddd: 0,
    ind: ++IND,
    ty: 4,
    nm,
    sr: 1,
    ks: { o: prop(o), r: prop(r), p: prop(p), a: prop(anchor), s: prop(s) },
    ao: 0,
    shapes,
    ip,
    op,
    st: 0,
    bm: 0,
  };
  if (parent) l.parent = parent;
  return l;
}

function comp(nm, op, layers) {
  // Lottie draws the first layer on top: reverse so callers list back-to-front.
  return { v: '5.7.4', fr: FR, ip: 0, op, w: W, h: H, nm, ddd: 0, assets: [], layers: layers.reverse() };
}

/* Shared: ground line that draws in */
const ground = (op, y = 172) =>
  layer({ nm: 'ground', op, shapes: [path([[16, y], [W - 16, y]], { s: C.slate, sw: 2.5, trim: kf([[0, 0], [18, 100]]) })] });

/* Fade everything out at the end so the loop restarts cleanly */
const loopFade = (op) => kf([[0, 100, 'hold'], [op - 14, 100], [op - 2, 0]]);

/* ------------------------------------------------------------------ */
/* 1997 · Foundation: footings pop in, bricks drop and stack            */
/* ------------------------------------------------------------------ */
function foundation() {
  IND = 0;
  const op = 150;
  const L = [ground(op)];
  [60, 120, 180].forEach((x, i) => {
    L.push(
      layer({
        nm: `footing${i}`,
        op,
        p: [x, 172, 0],
        a: [x, 172, 0],
        s: kf([[10 + i * 4, [0, 0, 100], 'back'], [24 + i * 4, [100, 100, 100]]]),
        shapes: [rect(26, 10, x, 177, { f: C.slate })],
      }),
    );
  });
  const rows = [
    { y: 164, xs: [72, 104, 136, 168] },
    { y: 150, xs: [88, 120, 152] },
    { y: 136, xs: [104, 136] },
    { y: 122, xs: [120] },
  ];
  let n = 0;
  rows.forEach((row) =>
    row.xs.forEach((x) => {
      const t = 28 + n * 7;
      const color = n % 3 === 1 ? C.gold : C.terra;
      L.push(
        layer({
          nm: `brick${n}`,
          op,
          p: kf([[t, [x, row.y - 70, 0], 'in'], [t + 9, [x, row.y + 2, 0], 'out'], [t + 13, [x, row.y, 0]]]),
          a: [x, row.y, 0],
          o: kf([[0, 0, 'hold'], [t, 0], [t + 3, 100, 'hold'], [op - 14, 100], [op - 2, 0]]),
          shapes: [rect(30, 13, x, row.y, { f: color, s: [0, 0, 0, 0.15], sw: 1, r: 1.5 })],
        }),
      );
      n++;
    }),
  );
  // trowel sweeping across the top course
  L.push(
    layer({
      nm: 'trowel',
      op,
      p: kf([[100, [70, 100, 0], 'inOut'], [120, [170, 104, 0], 'inOut'], [134, [120, 100, 0]]]),
      a: [0, 0, 0],
      r: kf([[100, -18, 'inOut'], [120, 8, 'inOut'], [134, -10]]),
      o: kf([[0, 0, 'hold'], [98, 0], [104, 100, 'hold'], [130, 100], [138, 0]]),
      shapes: [path([[-14, 6], [0, -4], [14, 6]], { f: C.steel, closed: true }), rect(3, 14, 0, -10, { f: C.gold })],
    }),
  );
  // sparkle when the course is complete
  L.push(
    layer({
      nm: 'sparkle',
      op,
      p: [120, 100, 0],
      a: [0, 0, 0],
      s: kf([[100, [0, 0, 100], 'back'], [112, [110, 110, 100], 'out'], [126, [0, 0, 100]]]),
      r: kf([[100, 0, 'lin'], [126, 90]]),
      shapes: [path([[0, -14], [3, -3], [14, 0], [3, 3], [0, 14], [-3, 3], [-14, 0], [-3, -3]], { f: C.goldL, closed: true })],
    }),
  );
  return comp('foundation', op, L);
}

/* ------------------------------------------------------------------ */
/* 2008 · Crane: trolley runs out, load lowers onto the next floor      */
/* ------------------------------------------------------------------ */
function crane() {
  IND = 0;
  const op = 180;
  const L = [ground(op)];
  // building under construction
  [0, 1].forEach((f) =>
    L.push(layer({ nm: `floor${f}`, op, shapes: [rect(70, 24, 165, 160 - f * 26, { f: f ? C.steel : C.slate, r: 1.5 }), rect(60, 3, 165, 147 - f * 26, { f: C.gold })] })),
  );
  // windows on lower floors
  L.push(
    layer({
      nm: 'windows',
      op,
      o: kf([[0, 60, 'inOut'], [60, 100, 'inOut'], [120, 60]]),
      shapes: [140, 165, 190].flatMap((x) => [rect(12, 9, x, 161, { f: C.win, r: 1 }), rect(12, 9, x, 135, { f: C.win, r: 1 })]),
    }),
  );
  // third floor appears when the load lands
  L.push(
    layer({
      nm: 'floor2',
      op,
      p: [165, 121, 0],
      a: [165, 121, 0],
      s: kf([[0, [100, 0, 100], 'hold'], [78, [100, 0, 100], 'back'], [92, [100, 100, 100], 'hold'], [op - 14, [100, 100, 100]], [op - 2, [100, 0, 100]]]),
      shapes: [rect(70, 24, 165, 109, { f: C.gold, r: 1.5 })],
    }),
  );
  // mast (lattice)
  const mastX = 56;
  const zig = [];
  for (let y = 172; y > 46; y -= 14) zig.push([mastX - 7, y], [mastX + 7, y - 7]);
  L.push(
    layer({
      nm: 'mast',
      op,
      shapes: [
        path([[mastX - 7, 172], [mastX - 7, 40]], { s: C.gold, sw: 2.5 }),
        path([[mastX + 7, 172], [mastX + 7, 40]], { s: C.gold, sw: 2.5 }),
        path(zig, { s: C.gold, sw: 1.2 }),
        rect(26, 8, mastX, 174, { f: C.slate }),
      ],
    }),
  );
  // jib, counter-jib, counterweight, cab, tie lines
  L.push(
    layer({
      nm: 'jib',
      op,
      shapes: [
        path([[18, 40], [218, 40]], { s: C.gold, sw: 3 }),
        path([[mastX, 20], [218, 40]], { s: C.gold, sw: 1 }),
        path([[mastX, 20], [18, 40]], { s: C.gold, sw: 1 }),
        path([[mastX, 20], [mastX, 40]], { s: C.gold, sw: 2 }),
        rect(18, 14, 26, 48, { f: C.slate, r: 1 }),
        rect(14, 11, mastX + 14, 47, { f: C.steel, r: 2 }),
      ],
    }),
  );
  // trolley (parent of cable + load)
  const trolley = layer({
    nm: 'trolley',
    op,
    p: kf([[0, [90, 40, 0], 'inOut'], [36, [165, 40, 0], 'hold'], [120, [165, 40, 0], 'inOut'], [156, [90, 40, 0], 'hold'], [op, [90, 40, 0]]]),
    a: [0, 0, 0],
    shapes: [rect(14, 6, 0, 3, { f: C.slate, r: 1 })],
  });
  L.push(trolley);
  L.push(
    layer({
      nm: 'cable',
      op,
      parent: trolley.ind,
      p: [0, 6, 0],
      a: [0, 0, 0],
      s: kf([[0, [100, 20, 100], 'hold'], [36, [100, 20, 100], 'inOut'], [74, [100, 100, 100], 'hold'], [96, [100, 100, 100], 'inOut'], [120, [100, 20, 100], 'hold'], [op, [100, 20, 100]]]),
      shapes: [rect(1.6, 60, 0, 30, { f: C.slate })],
    }),
  );
  L.push(
    layer({
      nm: 'load',
      op,
      parent: trolley.ind,
      p: kf([[0, [0, 18, 0], 'hold'], [36, [0, 18, 0], 'inOut'], [74, [0, 66, 0], 'hold'], [96, [0, 66, 0], 'inOut'], [120, [0, 18, 0], 'hold'], [op, [0, 18, 0]]]),
      a: [0, 0, 0],
      o: kf([[0, 100, 'hold'], [76, 100], [80, 0, 'hold'], [120, 0], [126, 100]]),
      r: kf([[36, -4, 'inOut'], [55, 4, 'inOut'], [74, 0]]),
      shapes: [path([[-8, 0], [0, -8], [8, 0]], { s: C.slate, sw: 1.2 }), rect(56, 10, 0, 5, { f: C.gold, r: 1 })],
    }),
  );
  return comp('crane', op, L);
}

/* ------------------------------------------------------------------ */
/* 2015 · New name: a tower rises floor by floor, flag + rings          */
/* ------------------------------------------------------------------ */
function rise() {
  IND = 0;
  const op = 180;
  const L = [ground(op)];
  const floors = 6;
  const fh = 18;
  const cx = 120;
  // ripple rings behind the tower
  [0, 1].forEach((k) =>
    L.push(
      layer({
        nm: `ring${k}`,
        op,
        p: [cx, 100, 0],
        a: [0, 0, 0],
        s: kf([[96 + k * 18, [20, 20, 100], 'out'], [150 + k * 18, [180, 180, 100]]]),
        o: kf([[0, 0, 'hold'], [96 + k * 18, 0], [100 + k * 18, 70, 'out'], [150 + k * 18, 0]]),
        shapes: [ellipse(90, 90, 0, 0, { s: C.gold, sw: 1.5 })],
      }),
    ),
  );
  for (let f = 0; f < floors; f++) {
    const base = 172 - f * fh;
    const t = 12 + f * 10;
    L.push(
      layer({
        nm: `floor${f}`,
        op,
        p: [cx, base, 0],
        a: [cx, base, 0],
        s: kf([[0, [100, 0, 100], 'hold'], [t, [100, 0, 100], 'back'], [t + 12, [100, 100, 100], 'hold'], [op - 14, [100, 100, 100]], [op - 2, [100, 0, 100]]]),
        shapes: [
          rect(76 - f * 2, fh - 2, cx, base - fh / 2, { f: f % 2 ? C.steel : C.slate, r: 1.5 }),
          ...[-24, 0, 24].map((dx) => rect(12, 8, cx + dx, base - fh / 2, { f: C.win, r: 1 })),
        ],
      }),
    );
  }
  const top = 172 - floors * fh;
  // gold crown band
  L.push(
    layer({
      nm: 'crown',
      op,
      p: [cx, top, 0],
      a: [cx, top, 0],
      s: kf([[0, [0, 100, 100], 'hold'], [76, [0, 100, 100], 'out'], [92, [100, 100, 100], 'hold'], [op - 14, [100, 100, 100]], [op - 2, [0, 100, 100]]]),
      shapes: [rect(80, 5, cx, top - 2.5, { f: C.gold, r: 2 })],
    }),
  );
  // flag pole + waving flag
  L.push(
    layer({
      nm: 'pole',
      op,
      p: [cx, top - 5, 0],
      a: [cx, top - 5, 0],
      s: kf([[0, [100, 0, 100], 'hold'], [86, [100, 0, 100], 'out'], [98, [100, 100, 100], 'hold'], [op - 14, [100, 100, 100]], [op - 2, [100, 0, 100]]]),
      shapes: [rect(2, 30, cx, top - 20, { f: C.slate })],
    }),
  );
  L.push(
    layer({
      nm: 'flag',
      op,
      p: [cx + 1, top - 34, 0],
      a: [cx + 1, top - 34, 0],
      s: kf([[0, [0, 100, 100], 'hold'], [96, [0, 100, 100], 'back'], [106, [100, 100, 100], 'inOut'], [122, [80, 92, 100], 'inOut'], [138, [100, 100, 100], 'inOut'], [154, [84, 94, 100], 'inOut'], [op - 14, [100, 100, 100]], [op - 2, [0, 100, 100]]]),
      shapes: [path([[cx + 1, top - 34], [cx + 24, top - 29], [cx + 1, top - 22]], { f: C.gold, closed: true })],
    }),
  );
  return comp('rise', op, L);
}

/* ------------------------------------------------------------------ */
/* Today · Across Gujarat: skyline grows, location pin drops + pulses   */
/* ------------------------------------------------------------------ */
function skyline() {
  IND = 0;
  const op = 180;
  const L = [ground(op)];
  const towers = [
    { x: 36, w: 30, h: 56, c: C.slate },
    { x: 72, w: 34, h: 92, c: C.steel },
    { x: 116, w: 38, h: 120, c: C.slate },
    { x: 160, w: 32, h: 80, c: C.steel },
    { x: 200, w: 30, h: 60, c: C.slate },
  ];
  towers.forEach((tw, i) => {
    const t = 8 + i * 7;
    const rows = Math.floor((tw.h - 10) / 14);
    const wins = [];
    for (let r = 0; r < rows; r++) wins.push(rect(tw.w - 14, 5, tw.x, 172 - 10 - r * 14, { f: C.win, r: 1 }));
    L.push(
      layer({
        nm: `tower${i}`,
        op,
        p: [tw.x, 172, 0],
        a: [tw.x, 172, 0],
        s: kf([[0, [100, 0, 100], 'hold'], [t, [100, 0, 100], 'back'], [t + 18, [100, 100, 100], 'hold'], [op - 14, [100, 100, 100]], [op - 2, [100, 0, 100]]]),
        shapes: [rect(tw.w, tw.h, tw.x, 172 - tw.h / 2, { f: tw.c, r: 2 }), ...wins],
      }),
    );
  });
  // pin pulse rings on the tallest tower roof
  const px = 116;
  const py = 52;
  [0, 1, 2].forEach((k) =>
    L.push(
      layer({
        nm: `pulse${k}`,
        op,
        p: [px, py, 0],
        a: [0, 0, 0],
        s: kf([[60 + k * 22, [10, 10, 100], 'out'], [110 + k * 22, [200, 60, 100]]]),
        o: kf([[0, 0, 'hold'], [60 + k * 22, 0], [62 + k * 22, 90, 'out'], [110 + k * 22, 0]]),
        shapes: [ellipse(40, 40, 0, 0, { s: C.gold, sw: 2 })],
      }),
    ),
  );
  // the pin: drops in, bounces, then floats
  L.push(
    layer({
      nm: 'pin',
      op,
      p: kf([[0, [px, -30, 0], 'hold'], [40, [px, -30, 0], 'in'], [56, [px, py - 22, 0], 'back'], [66, [px, py - 28, 0], 'inOut'], [96, [px, py - 20, 0], 'inOut'], [126, [px, py - 28, 0], 'inOut'], [156, [px, py - 20, 0]]]),
      a: [0, 0, 0],
      o: kf([[0, 0, 'hold'], [40, 0], [44, 100, 'hold'], [op - 14, 100], [op - 2, 0]]),
      shapes: [
        ellipse(9, 9, 0, -4, { f: [1, 1, 1, 1] }),
        {
          ty: 'gr',
          nm: 'drop',
          it: [
            {
              ty: 'sh',
              nm: 'p',
              ks: st({
                c: true,
                v: [[0, 18], [-13, -4], [0, -18], [13, -4]],
                i: [[0, 0], [0, 8], [-7.2, 0], [0, -8]],
                o: [[0, 0], [0, -8], [7.2, 0], [0, 8]],
              }),
            },
            fill(C.gold),
            tr(),
          ],
          np: 2,
        },
      ],
    }),
  );
  return comp('skyline', op, L);
}

const out = new URL('../public/lottie/', import.meta.url);
mkdirSync(out, { recursive: true });
const files = { 'journey-foundation.json': foundation(), 'journey-crane.json': crane(), 'journey-rise.json': rise(), 'journey-skyline.json': skyline() };
for (const [name, data] of Object.entries(files)) {
  writeFileSync(new URL(name, out), JSON.stringify(data));
  console.log('wrote public/lottie/' + name);
}
