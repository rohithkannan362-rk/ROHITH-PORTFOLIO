import { Vector3 } from "three";

/** sRGB hex → raw vec3 (shaders convert to linear themselves). */
export const v3 = (hex: string) => {
  const c = parseInt(hex.slice(1), 16);
  return new Vector3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255);
};

export const PASTEL = {
  blush: "#FFD6E0",
  peach: "#FFE5D0",
  butter: "#FFF4C9",
  mint: "#CFF5E7",
  sky: "#CDE7FF",
  lavender: "#E3D9FF",
  lilac: "#C9B8FF",
  ink: "#2A1F3D",
  champagne: "#D9B98A",
  night: "#120E24",
};

/**
 * Aurora palettes per island (4 colours each). The sky drifts between them as you fly.
 * hero → about → work → skills → journey → contact
 */
export const ISLAND_SKY: [string, string, string, string][] = [
  ["#FFD6E0", "#E3D9FF", "#FFE5D0", "#CDE7FF"], // hero: blush dawn
  ["#E3D9FF", "#FFD6E0", "#CDE7FF", "#FFF4C9"], // about: lavender membrane
  ["#CFF5E7", "#CDE7FF", "#E3D9FF", "#FFF4C9"], // work: mint garden
  ["#CDE7FF", "#C9B8FF", "#CFF5E7", "#FFD6E0"], // skills: sky constellation
  ["#FFE5D0", "#FFD6E0", "#FFF4C9", "#E3D9FF"], // journey: peach helix
  ["#C9B8FF", "#FFD6E0", "#CDE7FF", "#CFF5E7"], // contact: lilac bloom
];

export const NIGHT_SKY: [string, string, string, string] = ["#1B1436", "#2A1B4A", "#14213D", "#2B1838"];

/** kept as raw sRGB vectors (not THREE.Color, which would convert to linear) */
export const islandColors = ISLAND_SKY.map((p) => p.map(v3));
export const nightColors = NIGHT_SKY.map(v3);

/** piecewise curve with smoothstep easing between keys: [[x, y], ...] sorted by x */
export function kf(x: number, keys: [number, number][]) {
  if (x <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [x1, y1] = keys[i];
    if (x <= x1) {
      const [x0, y0] = keys[i - 1];
      const t = (x - x0) / (x1 - x0 || 1);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return keys[keys.length - 1][1];
}

/** bell curve that is 1 at `at` and fades to 0 at ±width (used for per-island visibility) */
export const near = (c: number, at: number, width = 0.9) => {
  const d = Math.min(1, Math.abs(c - at) / width);
  return 1 - d * d * (3 - 2 * d);
};

export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));
