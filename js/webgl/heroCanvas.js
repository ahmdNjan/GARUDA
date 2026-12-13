import * as THREE from 'three';

/**
 * Membangkitkan koordinat 3D siluet Sayap & Perisai Garuda.
 */
function generateGarudaPositions(count) {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const section = Math.random();

    if (section < 0.68) {
      // Sayap Kiri & Kanan Garuda (simetris berlapis bulu)
      const side = Math.random() < 0.5 ? -1 : 1;
      const t = Math.random();
      const featherLayer = Math.floor(Math.random() * 5) / 5;
      const spreadX = 0.65 + t * 5.2;
      const archY =
        Math.sin(t * Math.PI * 0.85) * 2.1 -
        featherLayer * (0.45 + t * 1.45) +
        (Math.random() - 0.5) * 0.18;
      const depthZ = (Math.random() - 0.5) * 0.65 - t * 0.5;

      positions[i3] = side * spreadX;
      positions[i3 + 1] = archY + 0.35;
      positions[i3 + 2] = depthZ;
    } else if (section < 0.86) {
      // Perisai Tengah & Dada Garuda
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 1.15;
      positions[i3] = Math.cos(angle) * radius * 0.82;
      positions[i3 + 1] = Math.sin(angle) * radius * 1.1 - 0.15;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.45 + 0.25;
    } else if (section < 0.94) {
      // Mahkota & Kepala Garuda
      const t = Math.random();
      positions[i3] = (Math.random() - 0.5) * 0.65 + 0.12 * t;
      positions[i3 + 1] = 1.05 + t * 1.25;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.35;
    } else {
      // Ekor Kipas Bawah
      const fanAngle = (Math.random() - 0.5) * 1.15;
      const dist = 0.9 + Math.random() * 1.35;
      positions[i3] = Math.sin(fanAngle) * dist;
      positions[i3 + 1] = -0.8 - Math.cos(fanAngle) * dist * 0.85;
      positions[i3 + 2] = (Math.random() - 0.5) * 0.4;
    }
  }

  return positions;
}

/**
 * Membangkitkan koordinat 3D gugusan Kepulauan Nusantara
 * (Sumatra, Jawa, Kalimantan, Sulawesi, Bali-Nusa Tenggara, Maluku, Papua).
 */
function generateNusantaraPositions(count) {
  const positions = new Float32Array(count * 3);

  const islands = [
    { cx: -4.4, cy: 0.45, rx: 1.55, ry: 0.42, rot: -0.62, weight: 0.22 }, // Sumatra
    { cx: -2.0, cy: -1.15, rx: 1.5, ry: 0.22, rot: -0.08, weight: 0.16 }, // Jawa
    { cx: -1.35, cy: 0.72, rx: 1.15, ry: 0.95, rot: 0.2, weight: 0.2 },   // Kalimantan
    { cx: 0.95, cy: 0.35, rx: 0.72, ry: 0.92, rot: 0.35, weight: 0.12 },  // Sulawesi
    { cx: 0.3, cy: -1.3, rx: 1.25, ry: 0.16, rot: 0.04, weight: 0.08 },   // Bali - NTT
    { cx: 2.35, cy: -0.1, rx: 0.65, ry: 0.65, rot: 0.1, weight: 0.06 },   // Maluku
    { cx: 4.3, cy: -0.25, rx: 1.45, ry: 0.62, rot: -0.22, weight: 0.16 }  // Papua
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    let r = Math.random();
    let chosen = islands[islands.length - 1];

    for (const island of islands) {
      if (r <= island.weight) {
        chosen = island;
        break;
      }
      r -= island.weight;
    }

    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random());
    const lx = Math.cos(angle) * rad * chosen.rx;
    const ly = Math.sin(angle) * rad * chosen.ry;

    const cosR = Math.cos(chosen.rot);
    const sinR = Math.sin(chosen.rot);

    positions[i3] = chosen.cx + lx * cosR - ly * sinR;
    positions[i3 + 1] = chosen.cy + lx * sinR + ly * cosR;
    positions[i3 + 2] = (Math.random() - 0.5) * 0.75;
  }

  return positions;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform vec2 uMouse;

  attribute vec3 aTarget;
  attribute vec3 aColor;
  attribute float aScale;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 basePos = mix(position, aTarget, uMorph);

    // Gerakan napas lembut kosmik
    float wave = sin(uTime * 0.85 + aPhase + basePos.x * 0.65);
    basePos.y += wave * 0.09;
    basePos.z += cos(uTime * 0.65 + aPhase) * 0.11;

    // Interaksi kursor halus pada bidang XY
    vec2 pointerWorld = uMouse * vec2(5.2, 3.0);
    vec2 diff = basePos.xy - pointerWorld;
    float dist = length(diff);
    float influence = smoothstep(2.2, 0.0, dist);
    basePos.xy += normalize(diff + 0.0001) * influence * 0.42;
    basePos.z += influence * 0.55;

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float sizeAttenuation = (28.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(sizeAttenuation, 1.5, 22.0);

    vColor = aColor;
    vAlpha = 0.58 + 0.42 * sin(uTime * 1.4 + aPhase);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    // Inti partikel bercahaya halus
    float glow = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

/**
 * Menginisialisasi Kanvas WebGL Hero dengan manajemen GPU lengkap.
 */
export function initHeroCanvas(container) {
  if (!container) return { destroy() {} };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const particleCount = window.innerWidth < 768 ? 1600 : 3200;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    52,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.1, 8.8);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const garudaPos = generateGarudaPositions(particleCount);
  const nusantaraPos = generateNusantaraPositions(particleCount);

  const colors = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);

  const goldColor = new THREE.Color('#D4AF37');
  const warmGold = new THREE.Color('#F3D97D');
  const crimsonColor = new THREE.Color('#DC2626');
  const ivoryColor = new THREE.Color('#F8FAFC');

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const pick = Math.random();
    let c = goldColor;
    if (pick > 0.72) c = ivoryColor;
    else if (pick > 0.54) c = crimsonColor;
    else if (pick > 0.3) c = warmGold;

    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;

    scales[i] = 0.55 + Math.random() * 1.15;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(garudaPos, 3));
  geometry.setAttribute('aTarget', new THREE.BufferAttribute(nusantaraPos, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPixelRatio: { value: dpr },
      uMouse: { value: new THREE.Vector2(0, 0) }
    }
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // State interaksi dengan Exponential Damping
  const targetMouse = new THREE.Vector2(0, 0);
  const smoothMouse = new THREE.Vector2(0, 0);
  let targetMorph = 0;
  let currentMorph = 0;
  let elapsedTime = 0;
  let isVisible = true;

  const onPointerMove = (e) => {
    targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };

  const onScroll = () => {
    const heroHeight = Math.max(container.clientHeight, 1);
    targetMorph = THREE.MathUtils.clamp(window.scrollY / (heroHeight * 0.75), 0, 1);
  };

  const onResize = () => {
    const w = container.clientWidth;
    const h = Math.max(container.clientHeight, 1);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(w, h);
    material.uniforms.uPixelRatio.value = nextDpr;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.01 }
  );
  observer.observe(container);

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  onScroll();

  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!isVisible) return;

    const reduced = prefersReducedMotion.matches;
    const damp = 1 - Math.exp(-5.0 * dt);

    if (!reduced) {
      elapsedTime += dt;
      smoothMouse.lerp(targetMouse, damp);
      currentMorph = THREE.MathUtils.lerp(currentMorph, targetMorph, damp);

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, smoothMouse.x * 0.55, damp);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.1 + smoothMouse.y * 0.35, damp);
      points.rotation.y = smoothMouse.x * 0.14;
      points.rotation.x = -smoothMouse.y * 0.08;
    } else {
      currentMorph = targetMorph;
      smoothMouse.set(0, 0);
      camera.position.set(0, 0.1, 8.8);
      points.rotation.set(0, 0, 0);
    }

    camera.lookAt(0, 0, 0);
    material.uniforms.uTime.value = elapsedTime;
    material.uniforms.uMorph.value = currentMorph;
    material.uniforms.uMouse.value.copy(smoothMouse);

    renderer.render(scene, camera);
  });

  // Cleanup GPU eksplisit untuk mencegah VRAM memory leak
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
