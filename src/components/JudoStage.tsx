import { useEffect, useRef } from 'react';
import {
  AttemptStats,
  MOBILITY_FX,
  Outfit,
  SimOutcome,
  Technique,
  getVerdict,
} from '../data/judoData';
import { playMatImpact, playResultTone, playSlip, playWhoosh } from '../utils/sound';

interface JudoStageProps {
  myOutfit: Outfit;
  oppOutfit: Outfit;
  technique: Technique;
  rate: number;
  outcome: SimOutcome;
  isRunning: boolean;
  runId: number;
  attemptStats?: AttemptStats;
  muted: boolean;
  onSimulationEnd: () => void;
}

type JointName =
  | 'head'
  | 'neck'
  | 'hip'
  | 'bE'
  | 'bH'
  | 'fE'
  | 'fH'
  | 'bK'
  | 'bF'
  | 'fK'
  | 'fF';

type Pose = Record<JointName, [number, number]>;

interface FigureRenderState {
  pose: Pose;
  o: Outfit;
  who: '나' | '상대';
  sx: number;
  rot: number;
  hx: number;
  hy: number;
}

interface PopText {
  txt: string;
  x: number;
  y: number;
  t0: number;
  col: string;
  size: number;
}

const FLOOR_Y = 292;
const SKIN = '#f1c9a5';
const INK = '#1b1f2a';

const BASE_POSES: Record<
  | 'stand'
  | 'guard'
  | 'reach'
  | 'hipIn'
  | 'pull'
  | 'kneel'
  | 'fly'
  | 'slap'
  | 'tuck',
  Pose
> = {
  stand: {
    head: [3, -162],
    neck: [2, -142],
    hip: [0, -86],
    bE: [-8, -114],
    bH: [-2, -90],
    fE: [12, -114],
    fH: [20, -92],
    bK: [-8, -45],
    bF: [-14, 0],
    fK: [10, -45],
    fF: [16, 0],
  },
  guard: {
    head: [5, -160],
    neck: [3, -140],
    hip: [0, -84],
    bE: [14, -118],
    bH: [32, -116],
    fE: [20, -120],
    fH: [38, -126],
    bK: [-10, -43],
    bF: [-16, 0],
    fK: [12, -43],
    fF: [18, 0],
  },
  reach: {
    head: [8, -158],
    neck: [5, -138],
    hip: [0, -84],
    bE: [26, -122],
    bH: [52, -118],
    fE: [30, -128],
    fH: [58, -134],
    bK: [-10, -43],
    bF: [-18, 0],
    fK: [14, -42],
    fF: [20, 0],
  },
  hipIn: {
    head: [30, -130],
    neck: [24, -114],
    hip: [2, -70],
    bE: [30, -104],
    bH: [14, -92],
    fE: [38, -100],
    fH: [20, -84],
    bK: [-12, -36],
    bF: [-14, 0],
    fK: [16, -36],
    fF: [18, 0],
  },
  pull: {
    head: [-14, -158],
    neck: [-12, -138],
    hip: [-6, -82],
    bE: [2, -114],
    bH: [18, -106],
    fE: [12, -118],
    fH: [28, -112],
    bK: [-14, -43],
    bF: [-22, 0],
    fK: [26, -30],
    fF: [52, -6],
  },
  kneel: {
    head: [-8, -124],
    neck: [-8, -104],
    hip: [-4, -50],
    bE: [6, -82],
    bH: [24, -74],
    fE: [12, -86],
    fH: [30, -80],
    bK: [-24, -14],
    bF: [-52, -2],
    fK: [18, -40],
    fF: [22, 0],
  },
  fly: {
    head: [0, -160],
    neck: [0, -140],
    hip: [0, -86],
    bE: [-20, -150],
    bH: [-34, -170],
    fE: [22, -150],
    fH: [36, -170],
    bK: [-14, -52],
    bF: [-26, -12],
    fK: [16, -50],
    fF: [28, -10],
  },
  slap: {
    head: [0, -160],
    neck: [0, -140],
    hip: [0, -86],
    bE: [-18, -126],
    bH: [-38, -120],
    fE: [-16, -122],
    fH: [-34, -112],
    bK: [-6, -46],
    bF: [-10, -2],
    fK: [20, -58],
    fF: [40, -52],
  },
  tuck: {
    head: [16, -112],
    neck: [10, -102],
    hip: [0, -72],
    bE: [18, -96],
    bH: [16, -78],
    fE: [22, -92],
    fH: [22, -74],
    bK: [12, -78],
    bF: [0, -54],
    fK: [18, -82],
    fF: [6, -58],
  },
};

const PZ = {
  ...BASE_POSES,
  sweepLo: {
    ...BASE_POSES.reach,
    hip: [2, -84] as [number, number],
    fK: [34, -40] as [number, number],
    fF: [62, -12] as [number, number],
  },
  sweepHi: {
    ...BASE_POSES.reach,
    head: [16, -156] as [number, number],
    neck: [12, -136] as [number, number],
    fK: [36, -76] as [number, number],
    fF: [66, -58] as [number, number],
  },
  hipInLeg: {
    ...BASE_POSES.hipIn,
    bK: [-28, -86] as [number, number],
    bF: [-60, -112] as [number, number],
    fK: [10, -38] as [number, number],
    fF: [14, 0] as [number, number],
  },
  slapM: Object.fromEntries(
    Object.entries(BASE_POSES.slap).map(([k, v]) => [k, [-v[0], v[1]]])
  ) as Pose,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const mixPose = (A: Pose, B: Pose, k: number): Pose => {
  const out = {} as Pose;
  for (const joint of Object.keys(A) as JointName[]) {
    out[joint] = [lerp(A[joint][0], B[joint][0], k), lerp(A[joint][1], B[joint][1], k)];
  }
  return out;
};

const bezier = (
  a: [number, number],
  c: [number, number],
  b: [number, number],
  t: number
): [number, number] => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

const mid = (a: [number, number], b: [number, number], k: number): [number, number] => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
];

const createStandingFigure = (
  pose: Pose,
  fx: number,
  rot: number,
  sx: number,
  o: Outfit,
  who: '나' | '상대'
): FigureRenderState => ({
  pose,
  o,
  who,
  rot,
  sx,
  hx: fx - pose.hip[1] * Math.sin(rot),
  hy: FLOOR_Y + pose.hip[1] * Math.cos(rot),
});

const pop = (
  txt: string,
  x: number,
  y: number,
  t0: number,
  col: string,
  size = 28
): PopText => ({ txt, x, y, t0, col, size });

function drawLimb(
  ctx: CanvasRenderingContext2D,
  pts: [number, number][],
  width: number,
  col: string
) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 4;
  ctx.stroke();
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawDot(
  ctx: CanvasRenderingContext2D,
  p: [number, number],
  r: number,
  col: string
) {
  ctx.beginPath();
  ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
  ctx.fillStyle = col;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function drawFigure(ctx: CanvasRenderingContext2D, f: FigureRenderState) {
  const o = f.o;
  const P = f.pose;
  const h0 = P.hip;
  const rel = (k: JointName): [number, number] => [P[k][0] - h0[0], P[k][1] - h0[1]];
  const head = rel('head');
  const neck = rel('neck');
  const hip: [number, number] = [0, 0];

  ctx.save();
  ctx.translate(f.hx, f.hy);
  ctx.rotate(f.rot);
  ctx.scale(f.sx, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawArm = (e: JointName, hk: JointName) => {
    const E = rel(e);
    const H = rel(hk);
    if (o.sl === 'short') {
      drawLimb(ctx, [neck, E, H], 8, SKIN);
      drawLimb(ctx, [neck, mid(neck, E, 0.6)], 12, o.top);
    } else {
      drawLimb(ctx, [neck, E, H], o.sl === 'puff' ? 15 : 11, o.top);
    }
    drawDot(ctx, H, 5.5, SKIN);
  };

  const drawLeg = (k: JointName, ft: JointName) => {
    const K = rel(k);
    const Fp = rel(ft);
    if (o.lg === 'long') {
      drawLimb(ctx, [hip, K, Fp], 13, o.pants);
    } else {
      drawLimb(ctx, [hip, K, Fp], 10, SKIN);
      if (o.lg === 'short') {
        drawLimb(ctx, [hip, mid(hip, K, 0.6)], 15, o.pants);
      }
    }
    ctx.beginPath();
    ctx.ellipse(Fp[0] + 4, Fp[1] - 2, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
  };

  drawArm('bE', 'bH');
  drawLeg('bK', 'bF');
  drawLeg('fK', 'fF');

  const d = [hip[0] - neck[0], hip[1] - neck[1]];
  const L = Math.hypot(d[0], d[1]) || 1;
  const u: [number, number] = [d[0] / L, d[1] / L];
  const n: [number, number] = [-u[1], u[0]];

  if (o.coat) {
    drawLimb(ctx, [neck, [u[0] * 46, u[1] * 46]], 34, o.top);
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
      const c = mid(neck, [u[0] * 46, u[1] * 46], i / 5);
      ctx.beginPath();
      ctx.moveTo(c[0] - n[0] * 15, c[1] - n[1] * 15);
      ctx.lineTo(c[0] + n[0] * 15, c[1] + n[1] * 15);
      ctx.stroke();
    }
  } else {
    drawLimb(ctx, [neck, hip], 24, o.top);
  }

  if (o.lg === 'skirt') {
    const w = [-u[0] * 14, -u[1] * 14];
    const hm = [u[0] * 40, u[1] * 40];
    ctx.beginPath();
    ctx.moveTo(w[0] + n[0] * 12, w[1] + n[1] * 12);
    ctx.lineTo(w[0] - n[0] * 12, w[1] - n[1] * 12);
    ctx.lineTo(hm[0] - n[0] * 25, hm[1] - n[1] * 25);
    ctx.lineTo(hm[0] + n[0] * 25, hm[1] + n[1] * 25);
    ctx.closePath();
    ctx.fillStyle = o.top;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  if (o.belt) {
    const b = [-u[0] * 6, -u[1] * 6];
    ctx.strokeStyle = '#1d1d1f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(b[0] - n[0] * 13, b[1] - n[1] * 13);
    ctx.lineTo(b[0] + n[0] * 13, b[1] + n[1] * 13);
    ctx.stroke();
  }

  if (o.hood) {
    drawDot(ctx, [head[0] - 8, head[1] + 5], 14, o.top);
  }

  drawArm('fE', 'fH');

  const v = [head[0] - neck[0], head[1] - neck[1]];
  const vl = Math.hypot(v[0], v[1]) || 1;
  const vu = [v[0] / vl, v[1] / vl];
  const fw = [-vu[1], vu[0]];
  const a = Math.atan2(vu[1], vu[0]);

  drawDot(ctx, head, 13, SKIN);
  ctx.beginPath();
  ctx.arc(head[0], head[1], 13, a - Math.PI / 2 - 0.25, a + Math.PI / 2 - 0.6);
  ctx.closePath();
  ctx.fillStyle = '#2b1e18';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(head[0] + fw[0] * 6 + vu[0], head[1] + fw[1] * 6 + vu[1], 1.9, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();

  if (Math.abs(f.rot) < 0.4) {
    const c = Math.cos(f.rot);
    const s = Math.sin(f.rot);
    const x = f.hx + c * f.sx * head[0] - s * head[1];
    const y = f.hy + s * f.sx * head[0] + c * head[1] - 32;
    const tx = `${f.who} · ${f.o.sh}`;
    ctx.font = '700 12px "Noto Sans KR", sans-serif';
    const tw = ctx.measureText(tx).width + 14;
    ctx.fillStyle = f.who === '나' ? '#e2412f' : '#10151f';
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - 11, tw, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tx, x, y);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, '#eef3fb');
  g.addColorStop(1, '#d6e0f2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, FLOOR_Y);

  ctx.strokeStyle = 'rgba(31,85,181,.08)';
  ctx.lineWidth = 2;
  for (let x = 40; x < 600; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }

  ctx.fillStyle = '#fff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(522, 26, 46, 112);
  ctx.strokeRect(522, 26, 46, 112);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(516, 22, 58, 6);
  ctx.fillStyle = INK;
  ctx.font = '700 30px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('柔', 545, 64);
  ctx.fillText('道', 545, 104);

  ctx.fillStyle = '#f5c518';
  ctx.fillRect(0, FLOOR_Y, 600, 8);
  const m = ctx.createLinearGradient(0, FLOOR_Y + 8, 0, 340);
  m.addColorStop(0, '#2d63c9');
  m.addColorStop(1, '#1d4aa0');
  ctx.fillStyle = m;
  ctx.fillRect(0, FLOOR_Y + 8, 600, 48);

  ctx.strokeStyle = 'rgba(0,0,0,.16)';
  for (let x = -20; x < 640; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 8);
    ctx.lineTo(x - 26, 340);
    ctx.stroke();
  }
}

function buildScene(
  t: number,
  tk: Technique,
  my: Outfit,
  op: Outfit,
  oc: SimOutcome
) {
  const figs: FigureRenderState[] = [];
  const fx: PopText[] = [];
  const puffs: [number, number, number][] = [];

  const A = ease(seg(t, 0, 0.25));
  const B = ease(seg(t, 0.25, 0.45));
  const C = ease(seg(t, 0.45, 0.8));
  const D = ease(seg(t, 0.8, 1));
  const idle = oc === 'idle';

  if (tk.ukemi) {
    const fail = oc === 'fail';
    if (tk.roll) {
      const R = idle ? 0 : ease(seg(t, 0.15, 0.8));
      const sn = Math.sin(Math.PI * R);
      const pose =
        R > 0 && R < 1 ? mixPose(PZ.stand, PZ.tuck, Math.min(1, sn * 1.6)) : PZ.guard;
      figs.push({
        pose,
        o: my,
        who: '나',
        sx: 1,
        rot: fail && R === 1 ? -Math.PI / 2 : R * Math.PI * 2,
        hx: lerp(190, 380, R),
        hy: fail && R === 1 ? FLOOR_Y - 15 : FLOOR_Y + pose.hip[1] + 46 * sn,
      });
      if (my.id === 'pad') fx.push(pop('데굴데굴~', 290, FLOOR_Y - 150, 0.4, '#1f55b5'));
      if (my.id === 'dress') fx.push(pop('치마 주의!', 290, FLOOR_Y - 160, 0.4, '#e2412f'));
      fx.push(
        fail
          ? pop('꽈당! 어깨부터 닿았어요', 380, FLOOR_Y - 110, 0.82, '#e2412f', 22)
          : pop('착!', 380, FLOOR_Y - 200, 0.82, '#1f55b5')
      );
    } else {
      const R = idle ? 0 : ease(seg(t, 0.2, 0.6));
      const p = bezier([300, FLOOR_Y - 84], [300, FLOOR_Y - 50], [262, FLOOR_Y - 15], R);
      const pose = mixPose(PZ.guard, fail ? PZ.fly : PZ.slap, R);
      figs.push({
        pose,
        o: my,
        who: '나',
        sx: 1,
        rot: (-Math.PI / 2) * R,
        hx: p[0],
        hy: p[1],
      });
      if (fail) {
        fx.push(pop('쿵… 아야!', 262, FLOOR_Y - 80, 0.6, '#e2412f'));
      } else {
        fx.push(pop('탁!', 228, FLOOR_Y - 40, 0.6, '#1f55b5'));
        if (my.id === 'pad') {
          fx.push(pop('에어백!', 300, FLOOR_Y - 110, 0.66, '#1f55b5'));
          puffs.push([262, FLOOR_Y - 8, 0.6], [290, FLOOR_Y - 6, 0.62], [236, FLOOR_Y - 10, 0.64]);
        }
        if (my.id === 'sum') {
          fx.push(pop('쓰윽…', 310, FLOOR_Y - 40, 0.68, '#e2412f', 22));
        }
      }
    }
    return { figs, fx, puffs };
  }

  if (tk.special) {
    const fa = idle ? 0 : ease(seg(t, 0.05, 0.35));
    const p = bezier([345, FLOOR_Y - 84], [370, FLOOR_Y - 100], [380, FLOOR_Y - 15], fa);
    figs.push({
      pose: mixPose(PZ.guard, PZ.slap, fa),
      o: op,
      who: '상대',
      sx: -1,
      rot: (Math.PI / 2) * fa,
      hx: p[0],
      hy: p[1],
    });
    const b = idle ? 0 : ease(seg(t, 0.35, 0.65));
    figs.push({
      pose: mixPose(PZ.guard, PZ.reach, b),
      o: my,
      who: '나',
      sx: 1,
      rot: (Math.PI / 2) * b,
      hx: lerp(215, 372, b),
      hy: lerp(FLOOR_Y - 84, FLOOR_Y - 46, b),
    });
    fx.push(
      pop('누르기 성공!', 300, FLOOR_Y - 170, 0.6, '#1f55b5'),
      pop('…근데 언제 일어나요?', 300, FLOOR_Y - 120, 0.82, '#e2412f', 21)
    );
    return { figs, fx, puffs };
  }

  const mv = tk.mv ?? 'front';
  const win = oc === 'win';
  const OX = 345;
  let mx = lerp(215, 262, idle ? 0 : A);
  let mp = mixPose(PZ.guard, PZ.reach, idle ? 0 : A);
  let sx = 1;
  let mr = 0;
  let orot = 0;

  if (!idle) {
    const slip =
      oc === 'grip' ||
      oc === 'timing' ||
      (oc === 'bulk' && mv !== 'over') ||
      (oc === 'mob' && mv === 'front');

    if (slip) {
      mx = lerp(mx, 232, B);
      mr = -0.12 * Math.sin(Math.PI * B);
      mp = mixPose(mp, PZ.guard, B);
      orot = t > 0.25 ? 0.07 * Math.sin(t * 28) * (1 - t) : 0;
      fx.push(pop(oc === 'timing' ? '어? 타이밍!' : '미끌!', 300, FLOOR_Y - 160, 0.3, '#e2412f'));
    } else if (mv === 'over') {
      sx = lerp(1, -1, B);
      mx = lerp(mx, 300, B);
      mp = mixPose(mp, PZ.hipIn, B);
      if (win) {
        if ((tk.leg ?? 0) >= 0.5) mp = mixPose(mp, PZ.hipInLeg, C);
        orot = lerp(0, -0.28, B);
      } else if (oc === 'mob') {
        mp = mixPose(mp, PZ.hipInLeg, 0.35 * C);
        mr = 0.04 * Math.sin(t * 40) * C;
        orot = lerp(0, -0.12, B) * (1 - C);
        fx.push(pop(MOBILITY_FX[my.id], 250, FLOOR_Y - 140, 0.55, '#e2412f'));
      } else {
        mx = lerp(mx, 268, C);
        orot = lerp(0, -0.12, B) * (1 - C);
        fx.push(pop('뽀용~', 320, FLOOR_Y - 130, 0.5, '#1f55b5'));
      }
    } else if (mv === 'back') {
      const sw = tk.id === 'deashi' ? PZ.sweepLo : PZ.sweepHi;
      mx = lerp(mx, 285, B);
      if (win) {
        mp = mixPose(mp, sw, B);
        orot = lerp(0, 0.25, B);
      } else {
        mp = mixPose(mp, sw, 0.35 * B);
        mr = 0.04 * Math.sin(t * 40) * B;
        fx.push(pop(MOBILITY_FX[my.id], 330, FLOOR_Y - 70, 0.4, '#e2412f'));
      }
    } else {
      mx = lerp(mx, 240, B);
      mp = mixPose(mp, tk.id === 'uki' ? PZ.kneel : PZ.pull, B);
      orot = lerp(0, -0.35, B);
    }
  }

  const me = createStandingFigure(mp, mx, mr, sx, my, '나');
  let opp = createStandingFigure(PZ.guard, OX, orot, -1, op, '상대');

  if (win && C > 0) {
    const st: [number, number] = [opp.hx, opp.hy];
    const end: [number, number] =
      mv === 'over' ? [175, FLOOR_Y - 15] : mv === 'back' ? [OX + 62, FLOOR_Y - 15] : [OX - 40, FLOOR_Y - 15];
    const ct: [number, number] =
      mv === 'over' ? [300, FLOOR_Y - 250] : mv === 'back' ? [OX + 40, FLOOR_Y - 120] : [OX - 15, FLOOR_Y - 130];

    const p = bezier(st, ct, end, C);
    const sl = mv === 'back' ? PZ.slap : PZ.slapM;
    let pose = mixPose(PZ.guard, PZ.fly, Math.min(1, C * 2.2));
    if (D > 0) pose = mixPose(PZ.fly, sl, Math.min(1, D * 4));

    opp = {
      pose,
      o: op,
      who: '상대',
      sx: -1,
      rot: lerp(orot, mv === 'back' ? Math.PI / 2 : -Math.PI / 2, C),
      hx: p[0],
      hy: p[1],
    };
    fx.push(pop('쿵!', end[0], FLOOR_Y - 80, 0.8, '#e2412f'));
    puffs.push([end[0] - 30, FLOOR_Y - 6, 0.8], [end[0] + 30, FLOOR_Y - 6, 0.82], [end[0], FLOOR_Y - 4, 0.84]);
    figs.push(me, opp);
  } else {
    figs.push(opp, me);
  }

  return { figs, fx, puffs };
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  t: number,
  tk: Technique,
  my: Outfit,
  op: Outfit,
  oc: SimOutcome
) {
  ctx.clearRect(0, 0, 600, 340);
  drawBackground(ctx);
  const s = buildScene(t, tk, my, op, oc);

  for (const f of s.figs) {
    ctx.beginPath();
    ctx.ellipse(f.hx, FLOOR_Y + 4, 30, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    ctx.fill();
  }
  for (const f of s.figs) {
    drawFigure(ctx, f);
  }

  for (const [x, y, t0] of s.puffs) {
    if (oc === 'idle' || t < t0) continue;
    const k = Math.min(1, (t - t0) / 0.15);
    ctx.beginPath();
    ctx.arc(x, y, 6 + 12 * k, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${0.9 - 0.4 * k})`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(27,31,42,.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  if (oc !== 'idle') {
    for (const e of s.fx) {
      if (t < e.t0) continue;
      const k = Math.min(1, (t - e.t0) / 0.06);
      const sc = 0.6 + 0.4 * k;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(sc, sc);
      ctx.font = `${e.size}px "Black Han Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#fff';
      ctx.lineJoin = 'round';
      ctx.strokeText(e.txt, 0, 0);
      ctx.fillStyle = e.col;
      ctx.fillText(e.txt, 0, 0);
      ctx.restore();
    }
  }
}

export function JudoStage({
  myOutfit,
  oppOutfit,
  technique,
  rate,
  outcome,
  isRunning,
  runId,
  attemptStats,
  muted,
  onSimulationEnd,
}: JudoStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const onEndRef = useRef(onSimulationEnd);
  onEndRef.current = onSimulationEnd;

  // Keep canvas sized crisply for HiDPI displays
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const fit = () => {
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (!w || !h) return;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform((w / 600) * dpr, 0, 0, (h / 340) * dpr, 0, 0);
      renderScene(ctx, progressRef.current, technique, myOutfit, oppOutfit, outcome);
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);

    if (document.fonts) {
      document.fonts.ready.then(fit).catch(() => {});
    }

    return () => ro.disconnect();
  }, [myOutfit, oppOutfit, technique, outcome]);

  // Run animation loop when a simulation starts
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    if (!isRunning || outcome === 'idle') {
      if (outcome === 'idle') {
        progressRef.current = 0;
      }
      renderScene(ctx, progressRef.current, technique, myOutfit, oppOutfit, outcome);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = 2300;
    const startTime = performance.now();
    let rafId = 0;
    let playedStart = false;
    let playedMid = false;
    let playedImpact = false;

    const step = (now: number) => {
      const t = reducedMotion ? 1 : Math.min(1, (now - startTime) / duration);
      progressRef.current = t;

      if (!reducedMotion) {
        if (!playedStart && t >= 0.05) {
          playedStart = true;
          playWhoosh(muted);
        }
        if (!playedMid && t >= 0.3) {
          playedMid = true;
          if (outcome === 'grip' || outcome === 'timing' || outcome === 'bulk' || outcome === 'mob') {
            playSlip(muted);
          }
        }
        if (!playedImpact && ((technique.ukemi && t >= 0.6) || (!technique.ukemi && t >= 0.8))) {
          playedImpact = true;
          if (outcome === 'win' || technique.ukemi) {
            playMatImpact(muted, outcome === 'win');
          }
        }
      }

      renderScene(ctx, t, technique, myOutfit, oppOutfit, outcome);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        playResultTone(muted, outcome === 'win');
        onEndRef.current();
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, runId, outcome, technique, myOutfit, oppOutfit, muted]);

  const [verdictLabel] = getVerdict(rate);
  const showTryResult = !isRunning && outcome !== 'idle' && attemptStats;
  const isWin = outcome === 'win';

  return (
    <div
      id="judo-stage"
      className="relative aspect-[600/340] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#dfe7f5] dark:border-slate-700"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label="유도 기술 시뮬레이션 무대"
      />

      <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
        <div className="flex items-baseline gap-2.5 rounded-lg border-2 border-[#2b3445] bg-[#10151f] px-3 py-1.5 text-white">
          <strong className="font-display tabular-nums text-[clamp(22px,3.4vw,34px)] text-[#f5c518]">
            {rate}%
          </strong>
          <span className="font-display text-[clamp(15px,2.1vw,20px)] text-white">
            {verdictLabel}
          </span>
        </div>

        <div
          className={`max-w-[54%] rounded-lg px-2.5 py-1.5 text-right text-xs font-bold sm:text-[13px] ${
            isRunning
              ? 'bg-white/95 text-slate-900'
              : showTryResult
                ? isWin
                  ? 'bg-[#1f55b5] text-white'
                  : 'bg-[#e2412f] text-white'
                : 'bg-white/90 text-slate-900'
          }`}
        >
          {isRunning
            ? '판정 중…'
            : showTryResult
              ? `이번 시도: ${isWin ? '성공!' : '실패'} · 이 조합 ${attemptStats.n}번 중 ${attemptStats.w}번 성공`
              : '아직 시도 전'}
        </div>
      </div>
    </div>
  );
}
