import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flower2, Maximize2, RotateCcw, Sparkles } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { TaskStatus, TulipCycleState } from '../types';

interface TulipGardenProps {
  tulipCycle: TulipCycleState;
  moodStatus: TaskStatus;
  t: TranslationDictionary;
  onRevealQuote: (category?: TaskStatus) => void;
  expanded?: boolean;
}

/**
 * Generates a procedural petal texture with delicate longitudinal veining
 * and a rich crimson -> rose-pink -> warm amber edge gradient.
 */
function createPetalTextures(mood: TaskStatus): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 768;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Gradient base depending on user mood
  const grad = ctx.createLinearGradient(0, height, 0, 0);
  if (mood === 'green') {
    grad.addColorStop(0.0, '#1f0410');
    grad.addColorStop(0.18, '#6e0d2e');
    grad.addColorStop(0.55, '#d62857');
    grad.addColorStop(0.84, '#fb7185');
    grad.addColorStop(1.0, '#fde68a');
  } else if (mood === 'yellow') {
    grad.addColorStop(0.0, '#240b06');
    grad.addColorStop(0.22, '#8a2315');
    grad.addColorStop(0.58, '#d9532f');
    grad.addColorStop(0.86, '#f59e0b');
    grad.addColorStop(1.0, '#fef08a');
  } else {
    grad.addColorStop(0.0, '#140308');
    grad.addColorStop(0.22, '#5c081d');
    grad.addColorStop(0.58, '#be123c');
    grad.addColorStop(0.86, '#f43f5e');
    grad.addColorStop(1.0, '#fda4af');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Darken outer edges softly for sculptural depth
  const edgeGrad = ctx.createLinearGradient(0, 0, width, 0);
  edgeGrad.addColorStop(0, 'rgba(18, 2, 8, 0.45)');
  edgeGrad.addColorStop(0.2, 'rgba(18, 2, 8, 0)');
  edgeGrad.addColorStop(0.5, 'rgba(255, 224, 180, 0.14)');
  edgeGrad.addColorStop(0.8, 'rgba(18, 2, 8, 0)');
  edgeGrad.addColorStop(1, 'rgba(18, 2, 8, 0.45)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, width, height);

  // Neutral bump background
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Delicate organic longitudinal veins
  const veinCount = 26;
  for (let i = 0; i < veinCount; i += 1) {
    const t = i / (veinCount - 1);
    const startX = width * (0.28 + t * 0.44);
    const midX = width * (0.08 + t * 0.84);
    const endX = width * (0.14 + t * 0.72);
    const alpha = 0.08 + (1 - Math.abs(t - 0.5) * 2) * 0.12;

    ctx.beginPath();
    ctx.moveTo(startX, height);
    ctx.bezierCurveTo(
      midX,
      height * 0.65,
      midX + (t - 0.5) * 28,
      height * 0.3,
      endX,
      0
    );
    ctx.strokeStyle = i % 3 === 0 ? `rgba(255, 232, 200, ${alpha})` : `rgba(40, 2, 14, ${alpha * 1.15})`;
    ctx.lineWidth = i % 4 === 0 ? 2.2 : 1.1;
    ctx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(startX, height);
    bCtx.bezierCurveTo(
      midX,
      height * 0.65,
      midX + (t - 0.5) * 28,
      height * 0.3,
      endX,
      0
    );
    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(215,215,215,0.45)' : 'rgba(90,90,90,0.35)';
    bCtx.lineWidth = 1.6;
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Builds a sculptural curved tulip petal BufferGeometry.
 */
function createTulipPetalGeometry(isInner: boolean): THREE.BufferGeometry {
  const segU = 22;
  const segV = 30;
  const height = isInner ? 2.38 : 2.55;
  const maxHalfWidth = isInner ? 0.68 : 0.78;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv += 1) {
    const v = iv / segV; // 0 = base, 1 = tip
    // Natural tulip width profile: narrow base, lush belly, softly rounded tip
    const widthProfile = Math.pow(Math.sin(Math.pow(v, 0.78) * Math.PI), 0.76) * (0.95 + (1 - v) * 0.14);
    const halfW = maxHalfWidth * widthProfile;

    // Outward cup curve (bell-shaped)
    const radialCurve =
      Math.sin(v * Math.PI * 0.86) * (isInner ? 0.44 : 0.56) +
      Math.pow(v, 2.4) * (isInner ? 0.08 : 0.18);

    const y = v * height;

    for (let iu = 0; iu <= segU; iu += 1) {
      const u = iu / segU; // 0..1 across width
      const s = u * 2 - 1; // -1..1
      const x = s * halfW;

      // Cup depth across petal width so edges wrap inward gracefully
      const cup = (1 - s * s) * (isInner ? 0.34 : 0.42) * Math.sin(v * Math.PI * 0.92);
      // Slight gentle tip ripple
      const ripple = Math.sin(s * Math.PI * 2) * 0.015 * Math.pow(v, 2);
      const z = radialCurve + cup + ripple;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv += 1) {
    for (let iu = 0; iu < segU; iu += 1) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a sleek, curved botanical tulip leaf.
 */
function createLeafGeometry(length: number, width: number, bend: number): THREE.BufferGeometry {
  const segU = 10;
  const segV = 24;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv += 1) {
    const v = iv / segV;
    const w = width * Math.sin(Math.pow(v, 0.7) * Math.PI) * (1 - v * 0.25);
    const y = v * length;
    const zCurve = Math.pow(v, 1.55) * bend;

    for (let iu = 0; iu <= segU; iu += 1) {
      const s = (iu / segU) * 2 - 1;
      const x = s * w;
      const fold = Math.abs(s) * 0.09 * Math.sin(v * Math.PI);
      positions.push(x, y, zCurve + fold);
    }
  }

  for (let iv = 0; iv < segV; iv += 1) {
    for (let iu = 0; iu < segU; iu += 1) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function TulipGarden({
  tulipCycle,
  moodStatus,
  t,
  onRevealQuote,
  expanded = false,
}: TulipGardenProps) {
  const { bloomProgress, completedTulips, currentTulipNumber, daysInCurrentCycle, cycleLength } =
    tulipCycle;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const targetBloomRef = useRef(bloomProgress);
  const onRevealQuoteRef = useRef(onRevealQuote);
  const moodRef = useRef(moodStatus);

  const [webglError, setWebglError] = useState(false);
  const [zoomHintTriggered, setZoomHintTriggered] = useState(false);

  targetBloomRef.current = bloomProgress;
  onRevealQuoteRef.current = onRevealQuote;
  moodRef.current = moodStatus;

  const cameraResetRef = useRef<(() => void) | null>(null);

  const stageLabel =
    bloomProgress >= 0.82
      ? t.garden.stages.radiant
      : bloomProgress >= 0.6
        ? t.garden.stages.opening
        : bloomProgress >= 0.38
          ? t.garden.stages.bud
          : t.garden.stages.seed;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const defaultDist = expanded ? 7.0 : 7.6;
    let cameraDist = defaultDist;
    let targetDist = defaultDist;
    let rotY = 0.25;
    let targetRotY = 0.25;
    let rotX = 0.22;
    let targetRotX = 0.22;

    const resetCamera = () => {
      targetDist = defaultDist;
      targetRotX = 0.22;
      targetRotY = 0.25;
    };
    cameraResetRef.current = resetCamera;

    // Cinematic warm amber-rose rim lighting setup
    const ambient = new THREE.AmbientLight(0x28131b, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffcf9e, 2.35);
    keyLight.position.set(4.5, 6.2, 4.0);
    scene.add(keyLight);

    const roseRimLight = new THREE.SpotLight(0xf43f5e, 18, 22, Math.PI / 4, 0.65);
    roseRimLight.position.set(-4.2, 4.5, -4.5);
    scene.add(roseRimLight);

    const amberRimLight = new THREE.PointLight(0xf59e0b, 7.5, 14);
    amberRimLight.position.set(2.8, 1.8, -3.2);
    scene.add(amberRimLight);

    const innerGlow = new THREE.PointLight(0xfda4af, 4.2, 5.5);
    innerGlow.position.set(0, 1.5, 0);
    scene.add(innerGlow);

    const emeraldBounce = new THREE.PointLight(0x10b981, 1.8, 8);
    emeraldBounce.position.set(0, -3.2, 1.5);
    scene.add(emeraldBounce);

    // Master tulip group
    const tulipGroup = new THREE.Group();
    tulipGroup.position.y = -0.35;
    scene.add(tulipGroup);

    // Curved botanical stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -3.6, 0),
      new THREE.Vector3(0.08, -2.0, -0.04),
      new THREE.Vector3(-0.05, -0.6, 0.05),
      new THREE.Vector3(0, 0.25, 0),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 28, 0.075, 14, false);
    const stemMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f5132,
      roughness: 0.58,
      metalness: 0.02,
      clearcoat: 0.18,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    tulipGroup.add(stemMesh);

    // Leaves
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e5e3c,
      emissive: 0x022114,
      emissiveIntensity: 0.35,
      roughness: 0.48,
      side: THREE.DoubleSide,
      clearcoat: 0.22,
    });
    const leaf1 = new THREE.Mesh(createLeafGeometry(2.85, 0.44, 0.92), leafMat);
    leaf1.position.set(0.04, -2.9, 0.02);
    leaf1.rotation.set(0.08, 0.85, -0.18);
    tulipGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(createLeafGeometry(2.35, 0.36, 0.78), leafMat);
    leaf2.position.set(-0.04, -2.4, -0.02);
    leaf2.rotation.set(0.1, -2.05, 0.12);
    tulipGroup.add(leaf2);

    // Bloom head pivot
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.2, 0);
    tulipGroup.add(headGroup);

    // Golden stamen cluster inside the bloom
    const stamenGroup = new THREE.Group();
    const filamentMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    const antherMat = new THREE.MeshStandardMaterial({
      color: 0xffc86b,
      emissive: 0xd97706,
      emissiveIntensity: 0.8,
      roughness: 0.4,
    });
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.95, 8), filamentMat);
      filament.position.set(Math.cos(ang) * 0.12, 0.48, Math.sin(ang) * 0.12);
      filament.rotation.z = -Math.cos(ang) * 0.15;
      filament.rotation.x = Math.sin(ang) * 0.15;
      const anther = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 4, 8), antherMat);
      anther.position.set(Math.cos(ang) * 0.18, 0.98, Math.sin(ang) * 0.18);
      stamenGroup.add(filament, anther);
    }
    const pistil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.075, 1.05, 12),
      new THREE.MeshStandardMaterial({ color: 0xa7f3d0, emissive: 0x059669, emissiveIntensity: 0.35 })
    );
    pistil.position.y = 0.5;
    stamenGroup.add(pistil);
    headGroup.add(stamenGroup);

    // 6 Sculpted Petals (3 inner + 3 outer)
    const { map, bumpMap } = createPetalTextures(moodStatus);
    const petalMat = new THREE.MeshPhysicalMaterial({
      map,
      bumpMap,
      bumpScale: 0.022,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.32,
      clearcoatRoughness: 0.32,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xfda4af),
      sheenRoughness: 0.42,
      emissive: new THREE.Color(moodStatus === 'yellow' ? 0x3b1305 : 0x330715),
      emissiveIntensity: 0.38,
      side: THREE.DoubleSide,
    });

    const innerGeo = createTulipPetalGeometry(true);
    const outerGeo = createTulipPetalGeometry(false);
    const petalPivots: { pivot: THREE.Group; isInner: boolean; baseAngle: number }[] = [];

    for (let i = 0; i < 3; i += 1) {
      const innerAngle = (i / 3) * Math.PI * 2;
      const innerPivot = new THREE.Group();
      innerPivot.rotation.y = innerAngle;
      const innerMesh = new THREE.Mesh(innerGeo, petalMat);
      innerMesh.position.z = 0.05;
      innerPivot.add(innerMesh);
      headGroup.add(innerPivot);
      petalPivots.push({ pivot: innerPivot, isInner: true, baseAngle: innerAngle });

      const outerAngle = innerAngle + Math.PI / 3;
      const outerPivot = new THREE.Group();
      outerPivot.rotation.y = outerAngle;
      const outerMesh = new THREE.Mesh(outerGeo, petalMat);
      outerMesh.position.z = 0.08;
      outerPivot.add(outerMesh);
      headGroup.add(outerPivot);
      petalPivots.push({ pivot: outerPivot, isInner: false, baseAngle: outerAngle });
    }

    // Keep previously completed 10-day tulips softly blooming in the background (up to 4 visible around hero)
    const keptGroups: THREE.Group[] = [];
    const keptCount = Math.min(completedTulips, 4);
    const keptMat = petalMat.clone();
    keptMat.emissiveIntensity = 0.28;
    const keptOffsets = [
      { x: -1.75, z: -1.25, y: -0.7, scale: 0.64, rotY: 0.45, tiltZ: 0.14 },
      { x: 1.72, z: -1.35, y: -0.75, scale: 0.6, rotY: -0.6, tiltZ: -0.13 },
      { x: -1.2, z: -2.25, y: -0.85, scale: 0.54, rotY: 0.9, tiltZ: 0.1 },
      { x: 1.18, z: -2.35, y: -0.9, scale: 0.52, rotY: -0.85, tiltZ: -0.1 },
    ];
    for (let k = 0; k < keptCount; k += 1) {
      const cfg = keptOffsets[k];
      const kg = new THREE.Group();
      kg.position.set(cfg.x, cfg.y, cfg.z);
      kg.scale.setScalar(cfg.scale);
      kg.rotation.set(0, cfg.rotY, cfg.tiltZ);

      const kStem = new THREE.Mesh(stemGeo, stemMat);
      kg.add(kStem);

      const kHead = new THREE.Group();
      kHead.position.set(0, 0.2, 0);
      for (let i = 0; i < 3; i += 1) {
        const ang = (i / 3) * Math.PI * 2;
        const ip = new THREE.Group();
        ip.rotation.y = ang;
        const im = new THREE.Mesh(innerGeo, keptMat);
        im.position.z = 0.05;
        im.rotation.x = 0.34;
        ip.add(im);
        kHead.add(ip);

        const op = new THREE.Group();
        op.rotation.y = ang + Math.PI / 3;
        const om = new THREE.Mesh(outerGeo, keptMat);
        om.position.z = 0.08;
        om.rotation.x = 0.58;
        op.add(om);
        kHead.add(op);
      }
      kg.add(kHead);
      scene.add(kg);
      keptGroups.push(kg);
    }

    // Subtle floating ambient dust / ember particles
    const particleCount = 72;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 1.6 + Math.random() * 3.8;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * radius;
      pPositions[i * 3 + 1] = -3.0 + Math.random() * 7.0;
      pPositions[i * 3 + 2] = Math.sin(theta) * radius;
      pSpeeds[i] = 0.12 + Math.random() * 0.25;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      size: 0.042,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Subtle pedestal halo ring
    const ringGeo = new THREE.RingGeometry(1.05, 1.07, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfda4af,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const haloRing = new THREE.Mesh(ringGeo, ringMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = -3.45;
    scene.add(haloRing);

    // Pointer interaction (orbit + click detection)
    let isDragging = false;
    let dragDistance = 0;
    let lastX = 0;
    let lastY = 0;
    let zoomQuoteFired = false;

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.style.touchAction = 'none';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      targetRotY += dx * 0.0085;
      targetRotX = Math.max(-0.35, Math.min(0.85, targetRotX + dy * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      dom.style.cursor = 'grab';
      if (dragDistance < 7) {
        onRevealQuoteRef.current(moodRef.current);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetDist = Math.max(3.6, Math.min(10.5, targetDist + e.deltaY * 0.0038));
      if (targetDist <= 4.35 && !zoomQuoteFired) {
        zoomQuoteFired = true;
        setZoomHintTriggered(true);
        onRevealQuoteRef.current(moodRef.current);
      } else if (targetDist > 5.0) {
        zoomQuoteFired = false;
        setZoomHintTriggered(false);
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(120, entry.contentRect.width);
      const h = Math.max(120, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animId = 0;
    let smoothBloom = targetBloomRef.current;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!isDragging) {
        targetRotY += 0.0022;
      }

      rotY += (targetRotY - rotY) * 0.075;
      rotX += (targetRotX - rotX) * 0.075;
      cameraDist += (targetDist - cameraDist) * 0.085;
      smoothBloom += (targetBloomRef.current - smoothBloom) * 0.04;

      // Update camera orbit
      const camX = Math.sin(rotY) * Math.cos(rotX) * cameraDist;
      const camY = Math.sin(rotX) * cameraDist + 0.55;
      const camZ = Math.cos(rotY) * Math.cos(rotX) * cameraDist;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.35, 0);

      // Gentle breathing sway
      tulipGroup.rotation.z = Math.sin(elapsed * 0.72) * 0.028;
      tulipGroup.rotation.x = Math.cos(elapsed * 0.52) * 0.018;

      // Apply bloom openness to petals
      const breathe = Math.sin(elapsed * 1.15) * 0.02;
      for (const p of petalPivots) {
        const tilt = p.isInner
          ? 0.02 + (smoothBloom + breathe) * 0.36
          : 0.08 + (smoothBloom + breathe) * 0.58;
        p.pivot.children[0].rotation.x = tilt;
      }

      keptGroups.forEach((kg, idx) => {
        kg.rotation.z =
          keptOffsets[idx].tiltZ + Math.sin(elapsed * 0.65 + idx * 1.3) * 0.024;
      });

      innerGlow.intensity = 2.6 + smoothBloom * 3.8 + Math.sin(elapsed * 1.6) * 0.35;

      // Float ambient particles slowly upward
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i += 1) {
        let py = posAttr.getY(i) + pSpeeds[i] * 0.01;
        if (py > 4.2) py = -3.2;
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = elapsed * 0.035;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      map.dispose();
      bumpMap.dispose();
      innerGeo.dispose();
      outerGeo.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      leafMat.dispose();
      petalMat.dispose();
      keptMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [expanded, moodStatus, completedTulips]);

  const cyclePct = Math.round((daysInCurrentCycle / cycleLength) * 100);

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-black ${
        expanded ? 'min-h-[540px] sm:min-h-[620px]' : 'min-h-[410px]'
      }`}
    >
      {/* Ambient cinematic vignette directly behind canvas */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          moodStatus === 'green'
            ? 'bg-[radial-gradient(circle_at_50%_42%,rgba(225,29,72,0.16),rgba(245,158,11,0.06)_38%,rgba(0,0,0,0.96)_72%)]'
            : moodStatus === 'yellow'
              ? 'bg-[radial-gradient(circle_at_50%_42%,rgba(245,158,11,0.18),rgba(225,29,72,0.06)_38%,rgba(0,0,0,0.96)_72%)]'
              : 'bg-[radial-gradient(circle_at_50%_42%,rgba(190,18,60,0.22),rgba(245,158,11,0.05)_40%,rgba(0,0,0,0.97)_72%)]'
        }`}
      />

      {/* Top overlay header */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between p-4 sm:p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase text-amber-200/85 backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-rose-400" />
            {stageLabel} · {t.garden.cycleLabel} #{currentTulipNumber}: {daysInCurrentCycle} / {cycleLength}{' '}
            {t.garden.dayUnit}
          </span>
          <h2 className="font-display mt-2 text-2xl font-medium tracking-tight text-[#faf6f1] sm:text-3xl">
            {t.garden.title}
          </h2>
          <p className="mt-0.5 max-w-sm text-xs text-neutral-400">{t.garden.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => cameraResetRef.current?.()}
          className="pointer-events-auto cursor-pointer rounded-full border border-white/12 bg-black/50 p-2 text-neutral-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white"
          title={t.garden.resetCamera}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative flex-1">
        {webglError ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 h-24 w-24 rounded-full bg-gradient-to-t from-rose-900 via-rose-500 to-amber-200 opacity-80 blur-[2px]" />
            <p className="font-display text-lg text-neutral-200">{t.garden.title}</p>
            <p className="mt-1 text-xs text-neutral-500">{t.garden.phaseNote}</p>
          </div>
        ) : (
          <div ref={mountRef} className="h-full min-h-[260px] w-full" />
        )}
      </div>

      {/* 10-Day Bloom Cycle Progress Bar */}
      <div className="relative z-10 border-t border-white/[0.06] bg-black/45 px-4 pt-3 pb-2 backdrop-blur-md sm:px-5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-medium text-neutral-200">
            {t.garden.cycleLabel} #{currentTulipNumber}:{' '}
            <strong className="font-num text-amber-200">
              {daysInCurrentCycle} / {cycleLength} {t.garden.dayUnit}
            </strong>
          </span>
          {completedTulips > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-200">
              <Flower2 className="h-3 w-3" />
              {t.garden.completedTulips}: <strong className="font-num">{completedTulips}</strong>
            </span>
          ) : (
            <span className="font-num text-[10px] text-neutral-500">{cyclePct}%</span>
          )}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${Math.max(4, cyclePct)}%` }}
          />
        </div>
      </div>

      {/* Bottom overlay controls */}
      <div className="relative z-10 flex flex-col gap-2.5 bg-black/55 px-4 pt-2 pb-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <span className="text-[11px] text-neutral-400">
          {zoomHintTriggered ? t.garden.quoteTitle[moodStatus] : t.garden.interactHint}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRevealQuote(moodStatus)}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-gradient-to-r from-rose-500/20 to-amber-500/20 px-3.5 py-1.5 text-[11px] font-semibold text-rose-100 transition-all hover:from-rose-500/30 hover:to-amber-500/30"
          >
            <Maximize2 className="h-3 w-3" />
            {t.garden.openQuote}
          </button>
        </div>
      </div>
    </div>
  );
}
