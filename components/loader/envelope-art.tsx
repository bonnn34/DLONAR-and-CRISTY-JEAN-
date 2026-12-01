'use client';

import type { CSSProperties } from 'react';
import { mixHex } from '@/lib/intro-content';

/**
 * Realistic envelope artwork (SVG) for the "Realistic" look — matte paper with grain and tooth,
 * curved flap + pocket with fold shadows, a lined inside, and a poured wax seal with a stamped monogram.
 * Colours come from the dashboard (Envelope → Colours / Seal / Inside the envelope).
 */

const SHADOW = '#22180c';

export interface EnvPalette {
  env: string;
  shade: string;
  deep: string;
  light: string;
  lighter: string;
  edge: string;
}

export function envPalette(env: string): EnvPalette {
  return {
    env,
    shade: mixHex(env, '#000000', 0.12),
    deep: mixHex(env, '#000000', 0.26),
    light: mixHex(env, '#ffffff', 0.1),
    lighter: mixHex(env, '#ffffff', 0.2),
    edge: mixHex(env, '#ffffff', 0.5),
  };
}

/* matte paper: fine grain, soft mottling and tooth lit from the top-left */
function PaperDefs({ id }: { id: string }) {
  return (
    <>
      <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.06  0 0 0 0.11 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <filter id={`mottle-${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="11" result="m" />
        <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.16  0 0 0 0 0.1  0 0 0 0.09 -0.02" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      <filter id={`tooth-${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="t" />
        <feDiffuseLighting in="t" surfaceScale="0.9" lightingColor="#fff" result="l">
          <feDistantLight azimuth="225" elevation="58" />
        </feDiffuseLighting>
        <feColorMatrix in="l" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.16 0 0 0 -0.1" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
    </>
  );
}

const Paper = ({ d, id }: { d: string; id: string }) => (
  <>
    <path d={d} fill="#fff" filter={`url(#mottle-${id})`} />
    <path d={d} fill="#fff" filter={`url(#tooth-${id})`} />
    <path d={d} fill="#fff" filter={`url(#grain-${id})`} />
  </>
);

/** Front of the envelope: side flaps from the top corners, bottom flap rising in a soft curved V. */
export function EnvelopeFront({ p }: { p: EnvPalette }) {
  const left = 'M0 6 Q0 0 6 2 L292 214 Q300 222 292 230 L6 396 Q0 400 0 394 Z';
  const right = 'M600 6 Q600 0 594 2 L308 214 Q300 222 308 230 L594 396 Q600 400 600 394 Z';
  const bottomEdge = 'M0 384 C 96 326, 196 262, 270 214 Q300 194 330 214 C 404 262, 504 326, 600 384';
  const bottom = `${bottomEdge} L600 394 Q600 400 594 400 L6 400 Q0 400 0 394 Z`;
  return (
    <svg className="env-art-svg" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden>
      <defs>
        <PaperDefs id="front" />
        <linearGradient id="env-sideL" x1="0" y1="0" x2="1" y2=".3">
          <stop offset="0" stopColor={p.env} />
          <stop offset=".7" stopColor={p.shade} />
          <stop offset="1" stopColor={p.deep} />
        </linearGradient>
        <linearGradient id="env-sideR" x1="1" y1="0" x2="0" y2=".3">
          <stop offset="0" stopColor={p.env} />
          <stop offset=".7" stopColor={p.shade} />
          <stop offset="1" stopColor={p.deep} />
        </linearGradient>
        <linearGradient id="env-bottomG" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={p.env} />
          <stop offset=".75" stopColor={p.light} />
          <stop offset="1" stopColor={p.lighter} />
        </linearGradient>
        <filter id="env-foldShadow" x="-10%" y="-30%" width="120%" height="160%">
          <feDropShadow dx="0" dy="-1.5" stdDeviation="2.2" floodColor={SHADOW} floodOpacity="0.3" />
        </filter>
        <filter id="env-sideShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="0" stdDeviation="1.6" floodColor={SHADOW} floodOpacity="0.22" />
        </filter>
      </defs>
      <path d={left} fill="url(#env-sideL)" filter="url(#env-sideShadow)" />
      <path d={right} fill="url(#env-sideR)" filter="url(#env-sideShadow)" />
      <Paper d={left} id="front" />
      <Paper d={right} id="front" />
      <path d={bottom} fill="url(#env-bottomG)" filter="url(#env-foldShadow)" />
      <Paper d={bottom} id="front" />
      {/* crisp folded edge: bright lip, then a hairline shadow under it */}
      <path d={bottomEdge} fill="none" stroke={p.edge} strokeOpacity=".75" strokeWidth="1.1" transform="translate(0 1)" />
      <path d={bottomEdge} fill="none" stroke={SHADOW} strokeOpacity=".22" strokeWidth=".8" transform="translate(0 -.6)" />
      <path d="M1.5 8 L1.5 392 M598.5 8 L598.5 392" stroke={p.edge} strokeOpacity=".35" strokeWidth="1" />
    </svg>
  );
}

/** Outside of the flap (closed): a curved V ending in a rounded point. */
export function FlapOuter({ p }: { p: EnvPalette }) {
  const edge = 'M0 4 C 104 72, 214 158, 270 204 Q300 230 330 204 C 386 158, 496 72, 600 4';
  const shape = 'M0 4 Q0 0 6 0 L594 0 Q600 0 600 4 C 496 72, 386 158, 330 204 Q300 230 270 204 C 214 158, 104 72, 0 4 Z';
  return (
    <svg className="env-art-svg" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden>
      <defs>
        <PaperDefs id="flap" />
        <linearGradient id="env-flapG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.shade} />
          <stop offset=".45" stopColor={p.env} />
          <stop offset="1" stopColor={p.lighter} />
        </linearGradient>
        <filter id="env-flapShadow" x="-5%" y="-5%" width="110%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.4" floodColor={SHADOW} floodOpacity="0.3" />
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor={SHADOW} floodOpacity="0.14" />
        </filter>
      </defs>
      <path d={shape} fill="url(#env-flapG)" filter="url(#env-flapShadow)" />
      <Paper d={shape} id="flap" />
      <path d={edge} fill="none" stroke={p.edge} strokeOpacity=".7" strokeWidth="1.1" transform="translate(0 -.8)" />
      <path d="M0 1 L600 1" stroke={p.edge} strokeOpacity=".4" strokeWidth="1.2" />
    </svg>
  );
}

/* Inside of the open flap (point up), as a polygon so the CSS liner can fill it */
function cubic(a: number[], b: number[], c: number[], d: number[], t: number) {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
}
function quad(a: number[], b: number[], c: number[], t: number) {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * a[k] + 2 * u * t * b[k] + t * t * c[k]);
}
const FLAP_IN_POINTS: number[][] = (() => {
  const pts: number[][] = [[0, 240], [600, 240], [600, 236]];
  for (let i = 1; i <= 12; i++) pts.push(cubic([600, 236], [496, 168], [386, 82], [330, 36], i / 12));
  for (let i = 1; i <= 8; i++) pts.push(quad([330, 36], [300, 10], [270, 36], i / 8));
  for (let i = 1; i <= 12; i++) pts.push(cubic([270, 36], [214, 82], [104, 168], [0, 236], i / 12));
  return pts;
})();
const toPolygon = (pts: number[][], scale = 1) =>
  `polygon(${pts
    .map(([x, y]) => {
      // scale about the middle of the base (the hinge)
      const sx = 300 + (x - 300) * scale;
      const sy = 240 + (y - 240) * scale;
      return `${((sx / 600) * 100).toFixed(2)}% ${((sy / 240) * 100).toFixed(2)}%`;
    })
    .join(', ')})`;
export const FLAP_INNER_CLIP = toPolygon(FLAP_IN_POINTS);
// same width at the hinge as the liner inside the body (3.7% margin each side), so the pattern runs on unbroken
export const FLAP_LINER_CLIP = toPolygon(FLAP_IN_POINTS, 0.926);

export function FlapInner() {
  return (
    <span className="env-art-flap-in" aria-hidden>
      <span className="env-art-flap-in-paper" style={{ clipPath: FLAP_INNER_CLIP }} />
      <span className="env-art-flap-in-liner" style={{ clipPath: FLAP_LINER_CLIP }} />
    </span>
  );
}

/* ── Wax seal ── */

export function sealPalette(wax: string) {
  return {
    hi: mixHex(wax, '#ffffff', 0.38),
    wax,
    dark: mixHex(wax, '#000000', 0.42),
    in1: mixHex(wax, '#000000', 0.12),
    in2: mixHex(wax, '#000000', 0.32),
    stamp: mixHex(wax, '#000000', 0.5),
  };
}

/** Poured wax with an irregular edge, a stamped recess, soft gold rim and a gloss highlight. */
export function WaxSeal({ color }: { color: string }) {
  const s = sealPalette(color);
  return (
    <svg className="env-art-seal-svg" viewBox="0 0 120 120" aria-hidden>
      <defs>
        <radialGradient id="env-waxG" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor={s.hi} />
          <stop offset=".45" stopColor={s.wax} />
          <stop offset="1" stopColor={s.dark} />
        </radialGradient>
        <radialGradient id="env-waxInner" cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor={s.in1} />
          <stop offset="1" stopColor={s.in2} />
        </radialGradient>
        <filter id="env-waxShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="1" dy="4" stdDeviation="3.5" floodColor="#1a0406" floodOpacity=".55" />
        </filter>
      </defs>
      <path
        filter="url(#env-waxShadow)"
        fill="url(#env-waxG)"
        d="M60 4 C 74 3, 82 9, 92 12 C 104 16, 109 26, 113 37 C 118 48, 116 58, 117 68 C 118 82, 111 92, 102 101 C 93 110, 82 115, 68 116 C 55 118, 44 117, 33 111 C 21 105, 12 97, 7 85 C 2 73, 3 62, 4 51 C 5 39, 10 27, 19 19 C 29 10, 44 5, 60 4 Z"
      />
      <circle cx="60" cy="60" r="38" fill="url(#env-waxInner)" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="#26070c" strokeOpacity=".45" strokeWidth="2" />
      <circle cx="60" cy="60" r="40.5" fill="none" stroke="#e2bd84" strokeOpacity=".35" strokeWidth="1.5" />
      <ellipse cx="40" cy="30" rx="16" ry="7" fill="#fff" fillOpacity=".16" transform="rotate(-30 40 30)" />
    </svg>
  );
}

/**
 * Monogram pressed into the wax: a dark impression, a light catch on the lower-right lip and a
 * shadow on the upper-left — the way a real stamp reads under light from the top-left.
 */
export function StampedMonogram({ src, color }: { src: string; color: string }) {
  const s = sealPalette(color);
  const mask = { ['--env-stamp' as string]: `url("${src.replace(/"/g, '%22')}")` } as CSSProperties;
  return (
    <span className="env-art-stamp" style={mask} aria-hidden>
      <span className="env-art-stamp-layer env-art-stamp-light" />
      <span className="env-art-stamp-layer env-art-stamp-shadow" style={{ background: s.dark }} />
      <span className="env-art-stamp-layer env-art-stamp-main" style={{ background: s.stamp }} />
    </span>
  );
}
