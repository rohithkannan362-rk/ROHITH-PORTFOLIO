// Iridescent glass shading. Needs aurora.glsl. `screen` is the fragment's 0..1 screen uv.
uniform float uTheme;   // 0 day → 1 moonlight
uniform vec3 uResolution;

vec3 film(float t) {
  return 0.5 + 0.5 * cos(6.2831853 * (t + vec3(0.0, 0.33, 0.67)));
}

vec3 glassShade(vec3 N, vec3 V, vec2 screen, float thickness, float strength) {
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NdV, 2.4);
  // fake refraction: look at the sky through the bent surface
  vec2 sp = (screen - 0.5) * vec2(uResolution.x / uResolution.y, 1.0) * 2.0;
  vec3 behind = aurora(sp + N.xy * 0.22 * strength);
  vec3 R = reflect(-V, N);
  vec3 refl = aurora(R.xy * 0.8 + vec2(0.3, -0.2));
  vec3 irid = film(thickness + NdV * 0.9);

  vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
  float spec = pow(max(dot(R, L), 0.0), 90.0) * 0.8 + pow(max(dot(R, normalize(vec3(0.7, -0.2, 0.5))), 0.0), 26.0) * 0.25;

  vec3 col = mix(behind * 1.06, refl, 0.25 + 0.35 * fres);
  col = mix(col, col * mix(vec3(1.0), irid, 0.55), 0.45 + 0.4 * fres);
  col += mix(vec3(1.0), irid, 0.7) * fres * 0.32;
  col += spec;

  // moonlight: glass becomes luminous neon silk
  vec3 night = behind * 0.6 + irid * fres * 1.1 + spec;
  col = mix(col, night, uTheme);
  return col;
}
