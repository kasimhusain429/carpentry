/* GLSL fragment shaders. All output premultiplied colour (blending is off). */

const COMMON = /* glsl */ `
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

vec2 coverUv(vec2 uv, vec2 res, vec2 tex) {
  float rs = res.x / res.y;
  float rt = tex.x / tex.y;
  vec2 s = rs > rt ? vec2(1.0, rt / rs) : vec2(rs / rt, 1.0);
  return (uv - 0.5) * s + 0.5;
}

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}
`;

/**
 * Hero centrepiece: a tree slice photographed on white. The white is keyed out,
 * the growth rings become a height map, and a raking light follows the pointer
 * so the end grain reads like an oiled, carved surface.
 */
export const HERO_SLICE = /* glsl */ `
${COMMON}
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uSpin;
uniform float uReveal;
uniform float uReady;

void main() {
  vec2 p = vUv - 0.5;
  vec2 q = rot(uSpin) * p * 1.02 + 0.5;
  vec3 c = texture2D(uTex, q).rgb;

  float d = length(vec3(1.0) - c);
  float a = smoothstep(0.05, 0.15, d);
  a *= step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);

  float h  = lum(c);
  float hx = lum(texture2D(uTex, q + vec2(uTexel.x, 0.0)).rgb);
  float hy = lum(texture2D(uTex, q + vec2(0.0, uTexel.y)).rgb);
  vec3 n = normalize(vec3((h - hx) * 6.0, (h - hy) * 6.0, 1.0));
  n.xy = rot(-uSpin) * n.xy;

  vec3 L = normalize(vec3((uMouse - vUv) * 1.5, 0.7));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 56.0);

  // oil-finish grade: deepen the pale ash towards oiled walnut so light type
  // reads over it (the reference sets cream type over a dark stone)
  vec3 col = pow(c, vec3(1.9)) * vec3(0.9, 0.64, 0.44);
  col = col * (0.3 + 0.95 * diff) + spec * 0.36 * vec3(1.0, 0.86, 0.66);

  float r = length(p) * 2.0;
  col *= 1.0 - 0.38 * smoothstep(0.45, 0.95, r);

  float R = uReveal * 1.35;
  float vis = 1.0 - smoothstep(R - 0.25, R, r);
  float A = a * vis * uReady;
  gl_FragColor = vec4(col * A, A);
}
`;

/**
 * Dark end grain rendered as relief, lit by a soft spotlight that follows the
 * pointer (the reference's "relief" background, in timber).
 */
export const RELIEF = /* glsl */ `
${COMMON}
uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform float uStrength;
uniform float uSpot;
uniform float uLevel;
uniform vec3 uBase;

void main() {
  vec2 uv = coverUv(vUv, uRes, uTexSize);
  uv = (uv - 0.5) * 0.92 + 0.5;
  vec2 tx = 1.5 / uTexSize;
  vec3 c = texture2D(uTex, uv).rgb;
  float h  = lum(c);
  float hx = lum(texture2D(uTex, uv + vec2(tx.x, 0.0)).rgb);
  float hy = lum(texture2D(uTex, uv + vec2(0.0, tx.y)).rgb);
  vec3 n = normalize(vec3((h - hx) * uStrength, (h - hy) * uStrength, 1.0));

  float aspect = uRes.x / uRes.y;
  vec2 dm = (uMouse - vUv) * vec2(aspect, 1.0);
  vec3 L = normalize(vec3(dm, 0.32));
  float diff = clamp(dot(n, L), 0.0, 1.0);
  float spot = exp(-dot(dm, dm) * uSpot);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(clamp(dot(n, H), 0.0, 1.0), 28.0);

  vec3 col = uBase + c * 0.12 + (c * diff * 0.75 + spec * 0.18) * spot;
  float vig = smoothstep(1.25, 0.25, length((vUv - 0.5) * vec2(aspect, 1.0)));
  col *= mix(0.55, 1.0, vig);
  col = mix(uBase, col, uLevel);
  col += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * Project viewer transition: the incoming photograph is "planed" in along the
 * grain of a timber texture used as a displacement map.
 */
export const DISPLACE = /* glsl */ `
${COMMON}
uniform sampler2D uFrom;
uniform sampler2D uTo;
uniform sampler2D uDisp;
uniform vec2 uSizeFrom;
uniform vec2 uSizeTo;
uniform vec2 uDispSize;
uniform float uProgress;
uniform float uDir;
uniform float uScale;

void main() {
  float p = uProgress;
  float g = texture2D(uDisp, coverUv(vUv, uRes, uDispSize)).r;
  float x = uDir > 0.0 ? vUv.x : 1.0 - vUv.x;
  float front = x * 0.78 + g * 0.22;
  float m = smoothstep(front - 0.06, front + 0.06, p * 1.14 - 0.02);
  float bend = sin(p * 3.14159265);

  vec2 off = vec2((g - 0.5) * 0.16 * bend * uDir, (g - 0.5) * 0.02 * bend);
  vec2 a = (coverUv(vUv, uRes, uSizeFrom) - 0.5) * (uScale - 0.05 * p) + 0.5 + off;
  vec2 b = (coverUv(vUv, uRes, uSizeTo) - 0.5) * (uScale - 0.08 * (1.0 - p)) + 0.5 - off * (1.0 - p);

  vec3 ca = texture2D(uFrom, a).rgb;
  vec3 cb = texture2D(uTo, b).rgb;
  float edge = 1.0 - abs(m - 0.5) * 2.0;
  vec3 col = mix(ca, cb, m);
  col *= 1.0 - edge * 0.4 * bend;
  col += edge * bend * 0.06 * vec3(1.0, 0.85, 0.65);
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * Enquiry backdrop: out-of-focus daylight through a workshop window — slow
 * drifting fbm haze with warm flares.
 */
export const HAZE = /* glsl */ `
${COMMON}
uniform float uLevel;

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  float t = uTime * 0.035;
  float n1 = fbm(p * 1.2 + vec2(t, -t * 0.6));
  float n2 = fbm(p * 2.2 - vec2(t * 0.7, t * 0.4) + n1 * 0.9);

  vec3 mist  = vec3(0.78, 0.81, 0.79);
  vec3 sage  = vec3(0.6, 0.65, 0.6);
  vec3 cream = vec3(0.91, 0.88, 0.82);
  vec3 sun   = vec3(0.985, 0.86, 0.6);

  vec3 col = mix(mist, sage, smoothstep(0.3, 0.75, n1));
  col = mix(col, cream, smoothstep(0.45, 0.85, n2) * 0.5);
  // keep the top darker so the giant white word reads, lighter behind the form
  col = mix(col * 0.9, col, smoothstep(0.85, 0.35, vUv.y) * 0.5 + 0.5);
  float flare = smoothstep(0.6, 0.88, fbm(p * 2.6 + vec2(-t * 1.3, t * 0.8) + n2 * 0.7));
  col = mix(col, sun, flare * 0.5);

  vec2 m = vec2(uMouse.x * aspect, uMouse.y);
  col += 0.07 * exp(-5.0 * dot(p - m, p - m)) * vec3(1.0, 0.93, 0.8);
  col = mix(cream, col, uLevel);
  col += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}
`;
