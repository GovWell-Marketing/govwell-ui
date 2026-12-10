'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';

// The spinner's two unhappy siblings, for pages that didn't work out: GovWell's
// logomark (Logos/GovWell_Logomark) in the spinner's stop motion, redrawn 8
// times a second in a 4-second loop.
//
//  - variant="not-found" (a 404): the flag waves, then the whole mark snaps to
//    pixels, glitches, and the pixels blow away, the flag's free end first and
//    the square last, until nothing is left. Then the mark is back and it
//    starts over.
//  - variant="error" (something went wrong): the flag waves, then tips over:
//    its free end swings down to the floor the square stands on, the pole end
//    follows, and it lands flat beside the square with a small bounce. It lies
//    there a moment, springs back up and goes again.
//
// Set its width (w-16 by default, 147px on the error page); its height follows,
// so both variants draw the logomark at the same scale. It takes the colour of
// the text around it. Under prefers-reduced-motion it holds one still frame
// that tells the same story: half pixelated away, or the flag fallen flat.
// Decorative unless given a title.
//
//   <ErrorMark variant="not-found" className="w-24" />
//   <ErrorMark variant="error" title="Something went wrong" />

type ErrorMarkVariant = 'not-found' | 'error';

// The logomark's own geometry (its 149 × 108 artboard), as in the spinner.
const SQUARE = 'M51.2055 56.608H0V107.887H51.2055V56.608Z';
const POLE = 51.2058; // the flag's left edge, where it meets the square
const TIP = 148.494; // its free end
const TOP = 5.32928; // its top edge at the pole and the tip
const DEPTH = 51.2786; // top edge to bottom edge
const SWING = 5.2; // how far the logomark's curve swings from straight
// the flag's bottom corner at the pole, where it touches the square: the
// point it tips over round
const JOINT_Y = TOP + DEPTH;

const FPS = 8;
const FRAME_COUNT = 32; // 4 seconds a loop
const STEPS = 28;

// Room for every frame of both loops, measured: the ripple lifts the flag up
// to two swings above the artboard, the tipping flag's top corner swings out
// to x 161, drifting pixels reach 154, and a landing dips a hair below the
// floor. Centred on the logomark (x 0 to 148.5), so at rest it sits in the
// middle. Both variants share the frame: same scale, same place.
const VIEW_BOX = '-13.5 -12 175.5 122';

type Point = [number, number];

/** the flag's top edge at u (0 at the pole, 1 at the tip), rippled by phase */
function edge(u: number, phase: number, amp: number) {
  return TOP + amp * SWING * (Math.sin(Math.PI * 2 * u - phase) + Math.sin(phase) * (1 - u));
}

/** the flag's outline; at phase 0 and full strength, the logomark's curve */
function flagOutline(phase: number, amp = 1): Point[] {
  const top: Point[] = [];
  const bottom: Point[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS;
    const x = POLE + (TIP - POLE) * u;
    const y = edge(u, phase, amp);
    top.push([x, y]);
    bottom.unshift([x, y + DEPTH]);
  }
  return [...top, ...bottom];
}

/** turns points clockwise by `deg` round the joint */
function turn(points: Point[], deg: number): Point[] {
  if (deg === 0) return points;
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return points.map(([x, y]) => {
    const dx = x - POLE;
    const dy = y - JOINT_Y;
    return [POLE + dx * cos - dy * sin, JOINT_Y + dx * sin + dy * cos];
  });
}

const outlinePath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

/** the spinner's ripple: one wave every 2 seconds */
const wavePhase = (frame: number) => (frame / 16) * Math.PI * 2;

// ── error: the flag tips over ────────────────────────────────────────────────

// The floor the square stands on: the fallen flag lands on it too, a
// little apart from the square so the two read as two pieces.
const FLOOR = 107.887;
const GAP = 4;

/** the flag turned clockwise by `deg` round the joint, then moved by dx, dy */
function placedFlag(phase: number, amp: number, deg: number, dx: number, dy: number) {
  return outlinePath(turn(flagOutline(phase, amp), deg).map(([x, y]): Point => [x + dx, y + dy]));
}

/** how far the flag can drop at an angle with its free end's bottom corner on the floor */
const restingDrop = (deg: number) => FLOOR - JOINT_Y - (TIP - POLE) * Math.sin((deg * Math.PI) / 180);

// The fall, frame by frame after the second of waving: [angle, drop, slide
// apart, ripple]. It tips till its free end touches the floor, the pole end
// comes down so it lands flat, then it bounces twice and settles.
const LANDED = FLOOR - JOINT_Y;
const FALL: [number, number, number, number][] = [
  [8, 0, 0, 0.8],
  [18, 0, 0, 0.6],
  [30, 0, 0, 0.4],
  [20, restingDrop(20), 1.5, 0.2],
  [8, restingDrop(8), 3, 0],
  [0, LANDED, GAP, 0],
  [0, LANDED - 7, GAP, 0], // bounce
  [0, LANDED, GAP, 0],
  [0, LANDED - 2.5, GAP, 0], // a smaller one
];
// springing back up onto the pole at the end of the loop
const RISE: [number, number, number][] = [
  [LANDED * 0.66, GAP * 0.75, 0.3],
  [LANDED * 0.33, GAP * 0.5, 0.6],
  [LANDED * 0.08, GAP * 0.1, 0.9],
];

function fallFrames(): string[] {
  const frames: string[] = [];
  for (let f = 0; f < FRAME_COUNT; f++) {
    const fall = FALL[f - 8];
    const rise = RISE[f - (FRAME_COUNT - RISE.length)];
    if (f < 8) frames.push(placedFlag(wavePhase(f), 1, 0, 0, 0));
    else if (fall) frames.push(placedFlag(wavePhase(f), fall[3], fall[0], fall[2], fall[1]));
    else if (rise) frames.push(placedFlag(wavePhase(f), rise[2], 0, rise[1], rise[0]));
    // lying on the floor
    else frames.push(placedFlag(0, 0, 0, GAP, LANDED));
  }
  return frames;
}

// ── not found: the mark pixelates away ───────────────────────────────────────

// pixels the size of a sixth of the square, on a grid that sits on the
// square's top edge with its columns counted from the pole
const CELL = DEPTH / 6;
const GRID_TOP = JOINT_Y - 7 * CELL;
const PIXELATE_AT = 8; // the frame the flag snaps to pixels
const BLOW = 14; // frames the pixels take to blow away
const GLITCH_ROWS = [2, 5, 9]; // the rows that jump a pixel to the right

type Cell = { col: number; row: number };

/** a fixed sequence of random numbers, so every loop is the same */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The whole mark as pixels as it snaps: the square (six by six, left of the
 * pole) and the cells whose centres fall inside the flag. In the order they
 * blow away: the flag's free end first, the square last, with some scatter.
 */
function markCells(): Cell[] {
  const phase = wavePhase(PIXELATE_AT);
  const random = seeded(7);
  const cells: (Cell & { score: number })[] = [];
  const score = (col: number) => ((POLE + (col + 0.5) * CELL) / TIP) * 0.7 + random() * 0.3;
  for (let col = -6; col < 0; col++) {
    for (let row = 7; row < 13; row++) cells.push({ col, row, score: score(col) });
  }
  for (let col = 0; POLE + (col + 0.5) * CELL <= TIP; col++) {
    const u = (col + 0.5) / ((TIP - POLE) / CELL);
    const top = edge(u, phase, 1);
    for (let row = 0; row < 7; row++) {
      const yc = GRID_TOP + (row + 0.5) * CELL;
      if (yc >= top && yc <= top + DEPTH) cells.push({ col, row, score: score(col) });
    }
  }
  return cells.sort((a, b) => b.score - a.score).map(({ col, row }) => ({ col, row }));
}

/** one pixel, nudged by dx and dy (a hair oversize, so neighbours show no seam) */
function pixel({ col, row }: Cell, dx = 0, dy = 0) {
  const size = (CELL + 0.3).toFixed(2);
  return `M${(POLE + col * CELL + dx).toFixed(2)} ${(GRID_TOP + row * CELL + dy).toFixed(2)}h${size}v${size}h-${size}Z`;
}

function pixelFrames(): string[] {
  const cells = markCells();
  const perFrame = Math.ceil(cells.length / BLOW);
  const all = cells.map((c) => pixel(c)).join('');
  const frames: string[] = [];
  for (let f = 0; f < FRAME_COUNT; f++) {
    const k = f - PIXELATE_AT - 3;
    if (f < PIXELATE_AT) {
      // a second of waving, like the spinner
      frames.push(SQUARE + outlinePath(flagOutline(wavePhase(f))));
    } else if (f === PIXELATE_AT + 1) {
      // the glitch: three rows jump a pixel to the right
      frames.push(cells.map((c) => pixel(c, GLITCH_ROWS.includes(c.row) ? CELL : 0)).join(''));
    } else if (f <= PIXELATE_AT + 2) {
      frames.push(all);
    } else if (k < BLOW) {
      // this frame's pixels drift up and right as they go; earlier ones are gone
      const going = cells.slice(k * perFrame, (k + 1) * perFrame);
      const left = cells.slice((k + 1) * perFrame);
      frames.push(going.map((c) => pixel(c, CELL * 0.75, -CELL * 0.75)).join('') + left.map((c) => pixel(c)).join(''));
    } else {
      // nothing is left
      frames.push('');
    }
  }
  return frames;
}

const FRAMES: Record<ErrorMarkVariant, string[]> = { 'not-found': pixelFrames(), error: fallFrames() };

// the one frame shown under prefers-reduced-motion
const STILL: Record<ErrorMarkVariant, string> = {
  'not-found': (() => {
    const cells = markCells();
    return cells
      .slice(Math.floor(cells.length / 2))
      .map((c) => pixel(c))
      .join('');
  })(),
  error: placedFlag(0, 0, 0, GAP, LANDED),
};

type ErrorMarkProps = Omit<React.ComponentProps<'svg'>, 'children'> & {
  variant?: ErrorMarkVariant;
  /** an accessible name; without one the mark is hidden from assistive tech */
  title?: string;
};

function ErrorMark({ variant = 'error', title, className, ...props }: ErrorMarkProps) {
  const flagRef = React.useRef<SVGPathElement>(null);

  React.useEffect(() => {
    const flag = flagRef.current;
    if (!flag) return;
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      flag.setAttribute('d', STILL[variant]);
      return;
    }
    // a new frame every 1/8 s, counted from the start so the loop keeps time
    const frames = FRAMES[variant];
    const start = performance.now();
    const tick = window.setInterval(() => {
      const f = Math.floor((performance.now() - start) / (1000 / FPS)) % FRAME_COUNT;
      flag.setAttribute('d', frames[f]!);
    }, 1000 / FPS);
    return () => window.clearInterval(tick);
  }, [variant]);

  return (
    <svg
      data-slot="error-mark"
      data-variant={variant}
      viewBox={VIEW_BOX}
      fill="currentColor"
      className={cn('block h-auto w-16', className)}
      {...(title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true })}
      {...props}
    >
      {/* the not-found mark draws its square in the moving path, since it pixelates away too */}
      {variant === 'error' && <path d={SQUARE} />}
      <path ref={flagRef} d={FRAMES[variant][0]} />
    </svg>
  );
}

export { ErrorMark, type ErrorMarkVariant };
