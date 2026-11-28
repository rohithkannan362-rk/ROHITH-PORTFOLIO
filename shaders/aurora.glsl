// Pastel aurora: a slow, silky flow of four colours. Shared by the sky and by every
// glass surface (which samples it at a refracted coordinate to fake transmission).
uniform vec3 uSkyA;
uniform vec3 uSkyB;
uniform vec3 uSkyC;
uniform vec3 uSkyD;
uniform float uAuroraTime;

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * snoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return v;
}

vec3 aurora(vec2 uv) {
  float t = uAuroraTime * 0.035;
  vec2 p = uv * vec2(0.62, 0.48);
  // domain warp gives the folded-silk look
  vec2 q = vec2(fbm(vec3(p, t)), fbm(vec3(p + 5.2, t * 1.3)));
  vec2 r = vec2(fbm(vec3(p + 1.1 * q + vec2(1.7, 9.2), t * 0.8)), fbm(vec3(p + 1.1 * q + vec2(8.3, 2.8), t * 1.1)));
  float f = fbm(vec3(p + 1.2 * r, t * 0.6));

  vec3 col = mix(uSkyA, uSkyB, smoothstep(-0.6, 0.6, f));
  col = mix(col, uSkyC, smoothstep(0.0, 0.9, length(q)) * 0.75);
  col = mix(col, uSkyD, smoothstep(0.1, 1.0, r.x) * 0.65);
  // soft luminous folds
  float sheen = smoothstep(0.35, 0.95, f + 0.45 * r.y);
  col += sheen * 0.06;
  return col;
}
