"use client";

import * as THREE from "three";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export type Uniforms = Record<string, THREE.IUniform>;

export type Quad = {
  uniforms: Uniforms;
  /** Draw one frame now. */
  render: () => void;
  /** Ask for a frame on the next tick (on-demand quads). */
  invalidate: () => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  fragmentShader: string;
  uniforms?: Uniforms;
  maxDpr?: number;
  /** Continuous loop while on screen; otherwise frames are drawn on invalidate(). */
  animate?: boolean;
  onFrame?: (dt: number, time: number) => void;
};

/**
 * A full-screen shader quad on its own canvas. Pauses itself when the canvas is
 * off screen, caps the pixel ratio, and outputs premultiplied colour so the
 * canvas composites cleanly over the page.
 */
export function createQuad({
  canvas,
  fragmentShader,
  uniforms: extra = {},
  maxDpr = 1.5,
  animate = true,
  onFrame,
}: Options): Quad | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const uniforms: Uniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    ...extra,
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader,
    uniforms,
    blending: THREE.NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geometry, material));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let visible = false;
  let raf = 0;
  let last = performance.now();
  let time = 0;

  const render = () => renderer.render(scene, camera);

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += dt;
    uniforms.uTime.value = time;
    onFrame?.(dt, time);
    render();
    if (animate && visible) raf = requestAnimationFrame(frame);
  };

  const invalidate = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    (uniforms.uRes.value as THREE.Vector2).set(w * dpr, h * dpr);
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) invalidate();
    },
    { rootMargin: "160px" },
  );
  io.observe(canvas);

  return {
    uniforms,
    render,
    invalidate,
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      Object.values(uniforms).forEach((u) => {
        const v = u.value as THREE.Texture | undefined;
        if (v && (v as THREE.Texture).isTexture) v.dispose();
      });
      geometry.dispose();
      material.dispose();
      // No forceContextLoss(): React may remount onto the same canvas, and a
      // lost context there would make the next renderer fail to initialise.
      renderer.dispose();
    },
  };
}

/** Load a CORS-enabled image as a texture (sRGB values passed straight through). */
export function loadTexture(url: string, repeat = false): Promise<THREE.Texture> {
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  return loader.loadAsync(url).then((tex) => {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (repeat) {
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.MirroredRepeatWrapping;
    }
    tex.needsUpdate = true;
    return tex;
  });
}

export function texSize(tex: THREE.Texture): THREE.Vector2 {
  const img = tex.image as { width: number; height: number };
  return new THREE.Vector2(img.width, img.height);
}

export { THREE };
