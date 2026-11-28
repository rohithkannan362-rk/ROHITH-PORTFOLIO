import { CatmullRomCurve3, Texture, Vector3 } from "three";
import noise from "@/shaders/noise.glsl";
import aurora from "@/shaders/aurora.glsl";
import glass from "@/shaders/glass.glsl";

/**
 * Uniforms shared by reference across every material, so the sky colour, theme and time
 * are written once per frame and every glass surface stays in sync with the aurora.
 */
export const shared = {
  uSkyA: { value: new Vector3(1, 0.84, 0.88) },
  uSkyB: { value: new Vector3(0.89, 0.85, 1) },
  uSkyC: { value: new Vector3(1, 0.9, 0.82) },
  uSkyD: { value: new Vector3(0.8, 0.9, 1) },
  uAuroraTime: { value: 0 },
  uTheme: { value: 0 },
  uTrail: { value: null as Texture | null },
  /** the aurora, rendered once per frame at low resolution and sampled by every surface */
  uAuroraTex: { value: null as Texture | null },
  uResolution: { value: new Vector3(1, 1, 1) },
};

/** GLSL prelude for fragment shaders that use glassShade() (samples the aurora texture). */
export const GLASS_PRELUDE = `${glass}
`;
/** Full aurora generator, used only by the low-resolution aurora pass. */
export const AURORA_SRC = `${noise}
${aurora}
`;
export const NOISE = noise;

/** sRGB → linear, then three's output conversion. Append to fragment shaders. */
export const OUTPUT = /* glsl */ `
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2));
  #include <colorspace_fragment>
`;

// ── Islands in world space and the camera path through them ──
export const ANCHORS: Vector3[] = [
  new Vector3(0, 0, 0), // hero
  new Vector3(-7, -2, -16), // about
  new Vector3(5, 1.5, -34), // work
  new Vector3(-4, 4, -52), // skills
  new Vector3(6, -1, -70), // journey
  new Vector3(0, 0.5, -90), // contact
];

/** where the camera sits relative to each island when it is centred */
const CAM_OFFSET: Vector3[] = [
  new Vector3(0, 0, 8.5),
  new Vector3(1.6, 0.4, 8),
  new Vector3(0, 0.6, 9.5),
  new Vector3(0, 0, 9),
  new Vector3(0, 0, 9.5),
  new Vector3(0, 0, 8.5),
];

export const camCurve = new CatmullRomCurve3(
  ANCHORS.map((a, i) => a.clone().add(CAM_OFFSET[i])),
  false,
  "centripetal",
);
export const targetCurve = new CatmullRomCurve3(
  ANCHORS.map((a) => a.clone()),
  false,
  "centripetal",
);
