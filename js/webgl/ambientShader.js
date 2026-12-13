import * as THREE from 'three';

const QUAD_VERTEX_SHADER = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const AMBIENT_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_scroll;

  // Hash & Value Noise ringan beriterasi konstan
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Fractal Brownian Motion (iterasi konstan 4 oktaf)
  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);

    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p = rot * p * 2.02;
      amp *= 0.5;
    }
    return value;
  }

  // Cosine Palette bertema Nusantara Modern (Obsidian -> Crimson -> Emas Garuda)
  vec3 cosinePalette(float t) {
    vec3 a = vec3(0.08, 0.09, 0.13);
    vec3 b = vec3(0.24, 0.15, 0.09);
    vec3 c = vec3(1.0, 0.85, 0.55);
    vec3 d = vec3(0.05, 0.18, 0.35);
    return a + b * cos(6.28318 * (c * t + d));
  }

  // SDF Lingkaran Cincin Mandala Nusantara
  float sdRing(vec2 p, float r, float thickness) {
    return abs(length(p) - r) - thickness;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
    vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);

    float t = u_time * 0.12;
    vec2 pointerOffset = (u_mouse - 0.5) * 0.25;

    // Domain Warping berlapis
    vec2 q = vec2(
      fbm(p * 1.9 + vec2(t, u_scroll * 0.6)),
      fbm(p * 1.9 + vec2(5.2, 1.3) - t * 0.7)
    );

    float warped = fbm(p * 2.1 + 1.85 * q + pointerOffset);

    vec3 baseObsidian = vec3(0.043, 0.059, 0.090); // #0B0F17
    vec3 nebula = cosinePalette(warped * 0.85 + u_scroll * 0.2);
    vec3 color = mix(baseObsidian, nebula, smoothstep(0.18, 0.88, warped) * 0.72);

    // Motif SDF geometris anti-aliased dengan turunan layar fwidth()
    float dOuter = sdRing(p - pointerOffset * 0.35, 0.48, 0.0022);
    float dInner = sdRing(p - pointerOffset * 0.35, 0.32, 0.0016);

    float aaOuter = 1.0 - smoothstep(0.0, max(fwidth(dOuter) * 1.5, 0.001), dOuter);
    float aaInner = 1.0 - smoothstep(0.0, max(fwidth(dInner) * 1.5, 0.001), dInner);

    vec3 goldAccent = vec3(0.831, 0.686, 0.216); // #D4AF37
    color += goldAccent * (aaOuter * 0.14 + aaInner * 0.09);

    // Redupkan tepi atas & bawah agar menyatu mulus dengan section sekitarnya
    float verticalFade = smoothstep(0.0, 0.18, uv.y) * smoothstep(1.0, 0.82, uv.y);
    color = mix(baseObsidian, color, verticalFade);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * Menginisialisasi latar ambient GLSL shader untuk Section Mengenal Indonesia.
 */
export function initAmbientShader(container) {
  if (!container) return { destroy() {} };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: false,
    powerPreference: 'low-power'
  });

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const uniforms = {
    u_time: { value: 0 },
    u_resolution: {
      value: new THREE.Vector2(container.clientWidth * dpr, container.clientHeight * dpr)
    },
    u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
    u_scroll: { value: 0 }
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: QUAD_VERTEX_SHADER,
    fragmentShader: AMBIENT_FRAGMENT_SHADER,
    uniforms,
    depthTest: false,
    depthWrite: false
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const targetMouse = new THREE.Vector2(0.5, 0.5);
  let targetScroll = 0;
  let isVisible = false;
  let renderedOnce = false;

  const onPointerMove = (e) => {
    targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
    targetMouse.y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  };

  const onScroll = () => {
    const rect = container.getBoundingClientRect();
    const total = window.innerHeight + Math.max(rect.height, 1);
    targetScroll = THREE.MathUtils.clamp((window.innerHeight - rect.top) / total, 0, 1);
  };

  const onResize = () => {
    const w = container.clientWidth;
    const h = Math.max(container.clientHeight, 1);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(w, h);
    uniforms.u_resolution.value.set(w * nextDpr, h * nextDpr);
    renderedOnce = false;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.01 }
  );
  observer.observe(container);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!isVisible && renderedOnce) return;

    const reduced = prefersReducedMotion.matches;
    const damp = 1 - Math.exp(-4.0 * dt);

    if (!reduced) {
      uniforms.u_time.value += dt;
      uniforms.u_mouse.value.lerp(targetMouse, damp);
      uniforms.u_scroll.value = THREE.MathUtils.lerp(uniforms.u_scroll.value, targetScroll, damp);
    }

    renderer.render(scene, camera);
    renderedOnce = true;
  });

  return {
    destroy() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    }
  };
}
