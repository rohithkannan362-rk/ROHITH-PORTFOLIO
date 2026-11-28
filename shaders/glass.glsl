// Iridescent glass shading. `screen` is the fragment's 0..1 screen uv. The sky behind is
// read from uAuroraTex (rendered once per frame at low resolution) rather than recomputed.
uniform float uTheme;   // 0 day → 1 moonlight
uniform vec3 uResolution;
uniform sampler2D uAuroraTex;

vec3 film(float t) {
  return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));
}

vec3 glassShade(vec3 N, vec3 V, vec2 screen, float thickness, float strength) {
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NdV, 2.4);
  // fake refraction: look at the sky through the bent surface
  vec2 bend = N.xy * 0.06 * strength * vec2(uResolution.y / uResolution.x, 1.0);
  vec3 behind = texture2D(uAuroraTex, clamp(screen + bend, 0.001, 0.999)).rgb;
  vec3 R = reflect(-V, N);
  vec3 refl = texture2D(uAuroraTex, clamp(0.5 + R.xy * 0.4, 0.001, 0.999)).rgb;
  vec3 irid = film(thickness + NdV * 0.9);

  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float spec = pow(max(dot(R, L), 0.0), 90.0) * 0.8 + pow(max(dot(R, normalize(vec3(0.7, -0.2, 0.5))), 0.0), 26.0) * 0.25;

  vec3 col = mix(behind * 1.06, refl, 0.25 + 0.35 * fres);
  col = mix(col, col * mix(vec3(1.0), irid, 0.55), 0.45 + 0.4 * fres);
  col += mix(vec3(1.0), irid, 0.7) * fres * 0.22;
  // daylight: shade the glass toward ink-violet so it holds its form on a light sky
  col *= mix(0.74 + 0.26 * NdV, 1.0, uTheme);
  col = mix(col * vec3(0.92, 0.88, 0.97), col, uTheme);
  col += spec;

  // moonlight: glass becomes luminous neon silk
  vec3 night = behind * 0.9 + irid * (0.16 + fres * 1.15) + spec;
  col = mix(col, night, uTheme);
  return col;
}
