'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { ScrollStateSnapshot } from '@/lib/scrollStops';

const TRACK_SPACING = 22;
const STAGE_COUNT = 6;

interface PulsePacket {
  mesh: THREE.Mesh;
  curve: THREE.Curve<THREE.Vector3>;
  speed: number;
  offset: number;
}

function buildStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x070709);

  const panels = [
    { pos: [6, 5, 4], rot: [0, -0.8, 0], size: [8, 6], color: 0xf3c48a, intensity: 2.2 },
    { pos: [-7, 3, 2], rot: [0, 1.1, 0], size: [8, 5], color: 0x6ab4ff, intensity: 1.5 },
    { pos: [0, 8, -2], rot: [Math.PI / 2, 0, 0], size: [10, 8], color: 0xffe0c2, intensity: 1.2 },
    { pos: [0, -6, 4], rot: [-Math.PI / 2, 0, 0], size: [10, 6], color: 0x251a14, intensity: 0.7 },
  ];

  panels.forEach((p) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(p.color).multiplyScalar(p.intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size[0], p.size[1]), mat);
    mesh.position.set(p.pos[0], p.pos[1], p.pos[2]);
    mesh.rotation.set(p.rot[0], p.rot[1], p.rot[2]);
    envScene.add(mesh);
  });

  const target = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose?.();
    if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
    else mesh.material?.dispose?.();
  });
  pmrem.dispose();
  return target;
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 126);
    grad.addColorStop(0, 'rgba(255, 212, 168, 0.34)');
    grad.addColorStop(0.28, 'rgba(226, 132, 58, 0.14)');
    grad.addColorStop(1, 'rgba(226, 132, 58, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addAmbientHalo(group: THREE.Group, texture: THREE.Texture, color: number, opacity = 0.28, size = 9.5) {
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.set(0, 0, -2.5);
  halo.scale.set(size, size, 1);
  group.add(halo);
}

function makeScreenTexture(title: string, subtitle: string, accent: string, variant: 'desktop' | 'laptop' | 'phone') {
  const canvas = document.createElement('canvas');
  canvas.width = variant === 'phone' ? 320 : 512;
  canvas.height = variant === 'phone' ? 560 : 350;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#10151d');
    grad.addColorStop(1, '#090b10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (variant !== 'phone') {
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, 118, h);
      ctx.fillStyle = accent;
      ctx.fillRect(20, 26, 70, 6);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i === 0 ? `${accent}44` : '#1b222c';
        ctx.fillRect(20, 66 + i * 30, 76, 11);
      }
      ctx.fillStyle = '#f3f2ee';
      ctx.font = '600 18px monospace';
      ctx.fillText(title, 142, 46);
      ctx.fillStyle = '#7e8a97';
      ctx.font = '12px monospace';
      ctx.fillText(subtitle, 142, 68);

      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const x = 142 + c * 172;
          const y = 98 + r * 106;
          ctx.fillStyle = '#151c26';
          ctx.fillRect(x, y, 154, 86);
          ctx.strokeStyle = r === 0 && c === 0 ? accent : '#263140';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, 154, 86);
          ctx.fillStyle = r === 0 && c === 0 ? accent : '#566575';
          ctx.fillRect(x + 14, y + 14, 28, 28);
          ctx.fillStyle = '#c8d0d8';
          ctx.fillRect(x + 54, y + 18, 78, 6);
          ctx.fillStyle = '#53606e';
          ctx.fillRect(x + 54, y + 34, 58, 5);
          ctx.fillRect(x + 14, y + 58, 124, 6);
        }
      }
    } else {
      ctx.fillStyle = '#f3f2ee';
      ctx.font = '600 17px monospace';
      ctx.fillText(title, 26, 60);
      ctx.fillStyle = accent;
      ctx.font = '12px monospace';
      ctx.fillText(subtitle, 26, 84);
      for (let i = 0; i < 4; i++) {
        const y = 114 + i * 98;
        ctx.fillStyle = '#161d27';
        ctx.fillRect(24, y, w - 48, 78);
        ctx.strokeStyle = i === 0 ? accent : '#263140';
        ctx.strokeRect(24, y, w - 48, 78);
        ctx.fillStyle = i === 0 ? accent : '#4b5a69';
        ctx.fillRect(40, y + 20, 34, 34);
        ctx.fillStyle = '#d0d7de';
        ctx.fillRect(88, y + 24, 140, 7);
        ctx.fillStyle = '#566473';
        ctx.fillRect(88, y + 42, 100, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDevice(
  width: number,
  height: number,
  depth: number,
  accentHex: number,
  title: string,
  subtitle: string,
  variant: 'desktop' | 'laptop' | 'phone',
  tilt = 0,
) {
  const device = new THREE.Group();
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: 0x24242b,
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.9,
  });

  const body = new THREE.Mesh(
    new RoundedBoxGeometry(width, height, depth, 4, Math.min(depth * 0.32, 0.04)),
    chassisMat,
  );
  device.add(body);

  const hexStr = `#${accentHex.toString(16).padStart(6, '0')}`;
  const screenTex = makeScreenTexture(title, subtitle, hexStr, variant);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.91, height * 0.89),
    new THREE.MeshBasicMaterial({ map: screenTex }),
  );
  screen.position.z = depth / 2 + 0.005;
  device.add(screen);

  // Subtle rim bezel glow
  const rim = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.94, height * 0.92),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.14 }),
  );
  rim.position.z = depth / 2 + 0.002;
  device.add(rim);

  if (variant === 'laptop') {
    const deckDepth = Math.min(0.62, width * 0.42);
    const deck = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.98, 0.06, deckDepth, 4, 0.02),
      new THREE.MeshPhysicalMaterial({ color: 0x2c2b33, metalness: 0.85, roughness: 0.28, clearcoat: 0.5 }),
    );
    deck.rotation.x = -0.14;
    deck.position.set(0, -height / 2 - 0.02, depth / 2 + deckDepth * 0.48);
    device.add(deck);
  } else if (variant === 'desktop') {
    const neck = new THREE.Mesh(
      new RoundedBoxGeometry(0.15, 0.36, 0.1, 3, 0.03),
      chassisMat,
    );
    neck.position.set(0, -height / 2 - 0.14, -0.02);
    device.add(neck);
    const base = new THREE.Mesh(
      new RoundedBoxGeometry(0.84, 0.055, 0.44, 4, 0.022),
      chassisMat,
    );
    base.position.set(0, -height / 2 - 0.32, 0.04);
    device.add(base);
  } else {
    const cameraPill = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.26, 0.028, 0.014, 3, 0.01),
      new THREE.MeshBasicMaterial({ color: 0x090b10 }),
    );
    cameraPill.position.set(0, height * 0.41, depth / 2 + 0.01);
    device.add(cameraPill);
  }

  device.rotation.y = tilt;
  return device;
}

// STAGE 00: Precision Kinetic Gyroscope / Engineering Astrolabe
function makeIntroScene(glow: THREE.Texture) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0xe2843a, 0.34, 10.5);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x16161c,
      emissive: 0x4b2209,
      emissiveIntensity: 0.9,
      metalness: 0.92,
      roughness: 0.15,
      clearcoat: 1,
    }),
  );
  core.userData.spinSpeed = [0.22, 0.36, 0.1];
  group.add(core);

  const wireCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: 0xf3c48a, wireframe: true, transparent: true, opacity: 0.38 }),
  );
  wireCore.userData.spinSpeed = [-0.14, 0.24, 0.08];
  group.add(wireCore);

  const ringSpecs = [
    { r: 1.48, tube: 0.022, color: 0xe2843a, rot: [0.65, 0.25, 0.1], spin: [0.18, 0.3, 0] },
    { r: 1.94, tube: 0.015, color: 0xf3c48a, rot: [-0.7, 0.45, 0.5], spin: [-0.22, 0.15, 0.12] },
    { r: 2.38, tube: 0.014, color: 0x73baff, rot: [1.15, -0.3, 0.25], spin: [0.1, -0.25, 0.16] },
  ];

  ringSpecs.forEach((spec, idx) => {
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    ringPivot.userData.spinSpeed = spec.spin;

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r, spec.tube, 12, 120),
      new THREE.MeshPhysicalMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.2,
      }),
    );
    ringPivot.add(ring);

    // Calibrated tick notches on the ring
    const tickCount = 12 + idx * 6;
    for (let t = 0; t < tickCount; t++) {
      const a = (t / tickCount) * Math.PI * 2;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.09, 0.02),
        new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: 0.68 }),
      );
      tick.position.set(Math.cos(a) * spec.r, Math.sin(a) * spec.r, 0);
      tick.rotation.z = a + Math.PI / 2;
      ringPivot.add(tick);
    }

    // Orbiting satellite crystal on each ring
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshPhysicalMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.12,
      }),
    );
    sat.position.set(spec.r, 0, 0);
    ringPivot.add(sat);
    group.add(ringPivot);
  });

  return group;
}

// STAGE 01: Personal Hub Multi-Device Sync Mesh
function makeHubScene(glow: THREE.Texture, markTexture: THREE.Texture, pulses: PulsePacket[]) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0x5c98cf, 0.3, 10);

  const hubCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x9bd5ff,
      emissive: 0x1e5c96,
      emissiveIntensity: 0.85,
      metalness: 0.65,
      roughness: 0.15,
      clearcoat: 1,
    }),
  );
  hubCore.position.set(0, 0, 0.35);
  hubCore.userData.spinSpeed = [0.15, 0.45, 0.05];
  group.add(hubCore);

  const badgePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 0.1, 64),
    new THREE.MeshPhysicalMaterial({ color: 0x13171f, metalness: 0.82, roughness: 0.2, clearcoat: 1 }),
  );
  badgePlate.rotation.x = Math.PI / 2;
  badgePlate.position.set(0, 0, 0.72);
  group.add(badgePlate);

  const brandMark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.58),
    new THREE.MeshBasicMaterial({ map: markTexture, transparent: true, toneMapped: false }),
  );
  brandMark.position.set(0, 0, 0.78);
  group.add(brandMark);

  const devices = [
    {
      pos: [-1.72, 0.56, -0.25] as [number, number, number],
      size: [1.82, 1.18, 0.09] as [number, number, number],
      tilt: 0.16,
      variant: 'desktop' as const,
      title: 'PERSONAL HUB',
      subtitle: 'Files · Vault · Web',
      color: 0x66b6ff,
    },
    {
      pos: [1.58, 0.62, -0.4] as [number, number, number],
      size: [1.42, 0.96, 0.08] as [number, number, number],
      tilt: -0.22,
      variant: 'laptop' as const,
      title: 'TAURI DESKTOP',
      subtitle: 'Offline Replicas',
      color: 0x89d4ff,
    },
    {
      pos: [0.68, -1.16, 0.48] as [number, number, number],
      size: [0.64, 1.15, 0.085] as [number, number, number],
      tilt: 0.24,
      variant: 'phone' as const,
      title: 'ANDROID',
      subtitle: 'Direct Peer Sync',
      color: 0xf3c48a,
    },
  ];

  const coreOrigin = new THREE.Vector3(0, 0, 0.35);
  devices.forEach((d, idx) => {
    const model = makeDevice(d.size[0], d.size[1], d.size[2], d.color, d.title, d.subtitle, d.variant, d.tilt);
    model.position.set(...d.pos);
    model.userData.floatPhase = idx * 1.15;
    model.userData.baseY = d.pos[1];
    group.add(model);

    const end = new THREE.Vector3(...d.pos);
    const mid = coreOrigin.clone().lerp(end, 0.5);
    mid.y += idx === 2 ? -0.35 : 0.42;
    mid.z += 0.32;
    const curve = new THREE.QuadraticBezierCurve3(coreOrigin, mid, end);

    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.012, 8, false),
        new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.5 }),
      ),
    );

    // Two animated sync packets moving along each fiber
    for (let p = 0; p < 2; p++) {
      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 12, 12),
        new THREE.MeshBasicMaterial({ color: idx === 2 ? 0xf3c48a : 0x9bd5ff }),
      );
      group.add(packet);
      pulses.push({ mesh: packet, curve, speed: 0.32 + idx * 0.07, offset: p * 0.5 + idx * 0.2 });
    }
  });

  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.58, 0.012, 8, 140),
    new THREE.MeshBasicMaterial({ color: 0x73baff, transparent: true, opacity: 0.38 }),
  );
  orbitRing.rotation.set(0.88, 0.14, 0.28);
  orbitRing.userData.spinSpeed = [0, 0, 0.08];
  group.add(orbitRing);

  return group;
}

// STAGE 02: Taas Card Table & Kinetic Fanned 3D Playing Cards
function makeCardTexture(rank: string, suit: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ece5d9';
    ctx.fillRect(0, 0, 256, 360);
    ctx.strokeStyle = '#9c8b76';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 232, 336);
    ctx.strokeStyle = 'rgba(156,139,118,0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 20, 216, 320);

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(rank, 40, 56);
    ctx.font = '32px Georgia, serif';
    ctx.fillText(suit, 40, 90);

    ctx.font = '126px Georgia, serif';
    ctx.fillText(suit, 128, 224);

    ctx.save();
    ctx.translate(256, 360);
    ctx.rotate(Math.PI);
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(rank, 40, 56);
    ctx.font = '32px Georgia, serif';
    ctx.fillText(suit, 40, 90);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCardBackTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#171920';
    ctx.fillRect(0, 0, 256, 360);
    ctx.strokeStyle = '#e2843a';
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, 228, 332);
    ctx.strokeStyle = '#f3c48a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, 208, 312);

    ctx.save();
    ctx.translate(128, 180);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(226,132,58,0.65)' : 'rgba(243,196,138,0.45)';
      ctx.strokeRect(-48, -48, 96, 96);
    }
    ctx.fillStyle = '#e2843a';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFeltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const felt = ctx.createRadialGradient(256, 256, 20, 256, 256, 260);
    felt.addColorStop(0, '#233b31');
    felt.addColorStop(0.65, '#15251f');
    felt.addColorStop(1, '#0b1310');
    ctx.fillStyle = felt;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(243,196,138,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, 185, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTaasScene(glow: THREE.Texture) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0x68b88e, 0.22, 9);

  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, -1.05, -0.35);
  tableGroup.rotation.x = 0.42;

  const felt = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.35, 0.14, 64),
    new THREE.MeshPhysicalMaterial({ map: makeFeltTexture(), roughness: 0.88, metalness: 0.05 }),
  );
  tableGroup.add(felt);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(2.37, 0.045, 16, 128),
    new THREE.MeshPhysicalMaterial({ color: 0xe2843a, metalness: 0.88, roughness: 0.24, clearcoat: 0.6 }),
  );
  brassRim.rotation.x = Math.PI / 2;
  brassRim.position.y = 0.06;
  tableGroup.add(brassRim);
  group.add(tableGroup);

  const cardBackTex = makeCardBackTexture();
  const cardSpecs = [
    { rank: 'A', suit: '♠', color: '#1b1d24' },
    { rank: 'K', suit: '♥', color: '#b53a30' },
    { rank: 'Q', suit: '♦', color: '#b53a30' },
    { rank: 'J', suit: '♣', color: '#1b1d24' },
    { rank: '10', suit: '♠', color: '#1b1d24' },
  ];

  const cardSlots: THREE.Group[] = [];
  cardSpecs.forEach((spec, idx) => {
    const card = new THREE.Group();
    const core = new THREE.Mesh(
      new RoundedBoxGeometry(0.94, 1.34, 0.036, 3, 0.025),
      new THREE.MeshPhysicalMaterial({ color: 0xd9d0c1, roughness: 0.45, metalness: 0.06, clearcoat: 0.4 }),
    );
    card.add(core);

    const front = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.3),
      new THREE.MeshBasicMaterial({ map: makeCardTexture(spec.rank, spec.suit, spec.color) }),
    );
    front.position.z = 0.02;
    card.add(front);

    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.3),
      new THREE.MeshBasicMaterial({ map: cardBackTex }),
    );
    back.rotation.y = Math.PI;
    back.position.z = -0.02;
    card.add(back);

    card.userData.cardIndex = idx - 2; // -2 .. +2
    card.userData.floatPhase = idx * 0.7;
    card.userData.baseY = 0.35;
    cardSlots.push(card);
    group.add(card);
  });
  group.userData.cardSlots = cardSlots;

  // Floating brass tokens
  for (let i = 0; i < 3; i++) {
    const chip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.055, 32),
      new THREE.MeshPhysicalMaterial({ color: i === 1 ? 0xf3c48a : 0xe2843a, metalness: 0.85, roughness: 0.2 }),
    );
    chip.position.set(-1.65 + i * 0.25, -0.78 + i * 0.08, 0.85 - i * 0.2);
    chip.rotation.x = 0.4;
    group.add(chip);
  }

  return group;
}

// STAGE 03: LoveLink Spatial Nearby Radar & Encrypted Constellation
function makeLoveLinkScene(glow: THREE.Texture, pulses: PulsePacket[]) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0xef8ea2, 0.3, 10);

  // Radar platform below
  const radarGroup = new THREE.Group();
  radarGroup.position.set(0, -1.15, 0);
  radarGroup.rotation.x = 0.36;

  const radarDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.45, 2.45, 0.06, 64),
    new THREE.MeshPhysicalMaterial({ color: 0x121016, metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.9 }),
  );
  radarGroup.add(radarDisc);

  [0.85, 1.6, 2.38].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, idx === 2 ? 0.022 : 0.01, 8, 96),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xf3c48a : 0xef8ea2, transparent: true, opacity: 0.55 - idx * 0.1 }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    radarGroup.add(ring);
  });

  // Rotating translucent radar sweep
  const sweepGeo = new THREE.RingGeometry(0.15, 2.35, 32, 1, 0, Math.PI / 3);
  const sweep = new THREE.Mesh(
    sweepGeo,
    new THREE.MeshBasicMaterial({ color: 0xef8ea2, transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
  );
  sweep.rotation.x = -Math.PI / 2;
  sweep.position.y = 0.045;
  sweep.userData.spinSpeed = [0, 0, -0.75];
  radarGroup.add(sweep);
  group.add(radarGroup);

  // Intertwined Central Link Core
  const centerA = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.075, 20, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xef8ea2,
      emissive: 0x702134,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1,
    }),
  );
  centerA.position.set(-0.22, 0.25, 0.2);
  centerA.rotation.set(0.35, 0.45, 0);
  centerA.userData.spinSpeed = [0.15, 0.35, 0];
  group.add(centerA);

  const centerB = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.075, 20, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xf3c48a,
      emissive: 0x6b3a16,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1,
    }),
  );
  centerB.position.set(0.22, 0.25, 0.2);
  centerB.rotation.set(-0.35, -0.45, 0.6);
  centerB.userData.spinSpeed = [-0.15, -0.3, 0.1];
  group.add(centerB);

  // Constellation Crystal Beacons + Encrypted Arcs
  const origin = new THREE.Vector3(0, 0.25, 0.2);
  const beaconCount = 7;
  for (let i = 0; i < beaconCount; i++) {
    const a = (i / beaconCount) * Math.PI * 2 + 0.3;
    const radius = i % 2 === 0 ? 2.15 : 1.65;
    const pos = new THREE.Vector3(
      Math.cos(a) * radius,
      0.15 + Math.sin(a * 2) * 0.55,
      Math.sin(a) * radius * 0.65,
    );

    const beacon = new THREE.Group();
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.MeshPhysicalMaterial({
        color: i % 2 === 0 ? 0xf3c48a : 0xef8ea2,
        emissive: i % 2 === 0 ? 0x5c3615 : 0x692234,
        metalness: 0.55,
        roughness: 0.12,
        clearcoat: 1,
      }),
    );
    beacon.add(crystal);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.01, 8, 32),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf3c48a : 0xef8ea2, transparent: true, opacity: 0.62 }),
    );
    beacon.add(halo);
    beacon.position.copy(pos);
    beacon.userData.floatPhase = i * 0.85;
    beacon.userData.baseY = pos.y;
    group.add(beacon);

    const mid = origin.clone().lerp(pos, 0.5);
    mid.y += 0.55;
    const curve = new THREE.QuadraticBezierCurve3(origin, mid, pos);
    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.008, 6, false),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xf3c48a : 0xef8ea2,
          transparent: true,
          opacity: 0.36,
        }),
      ),
    );

    if (i % 2 === 0) {
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf3c48a }),
      );
      group.add(pulse);
      pulses.push({ mesh: pulse, curve, speed: 0.28 + i * 0.04, offset: i * 0.17 });
    }
  }

  return group;
}

// STAGE 04: Exploded Layered Engineering Stack
function makeStackScene(glow: THREE.Texture) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0xf3c48a, 0.24, 9);

  const stackGroup = new THREE.Group();
  stackGroup.rotation.set(0.32, -0.58, 0.08);
  const layers: THREE.Group[] = [];
  const layerColors = [0x73baff, 0x7dc99e, 0xef8ea2, 0xe2843a];

  layerColors.forEach((col, i) => {
    const plateGroup = new THREE.Group();
    const plate = new THREE.Mesh(
      new RoundedBoxGeometry(2.45 - i * 0.1, 0.09, 2.45 - i * 0.1, 3, 0.025),
      new THREE.MeshPhysicalMaterial({
        color: 0x171820,
        metalness: 0.72,
        roughness: 0.2,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1,
      }),
    );
    plateGroup.add(plate);

    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.46 - i * 0.1, 0.1, 2.46 - i * 0.1)),
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.72 }),
    );
    plateGroup.add(frame);

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.02, 0.08),
      new THREE.MeshBasicMaterial({ color: col }),
    );
    bar.position.set(-0.35, 0.06, 0.68);
    plateGroup.add(bar);

    plateGroup.userData.layerIndex = 1.5 - i;
    layers.push(plateGroup);
    stackGroup.add(plateGroup);
  });

  // Vertical spine data buses
  [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]].forEach(([x, z]) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 2.8, 12),
      new THREE.MeshBasicMaterial({ color: 0xf3c48a, transparent: true, opacity: 0.42 }),
    );
    rod.position.set(x, 0, z);
    stackGroup.add(rod);
  });

  group.userData.stackLayers = layers;
  group.add(stackGroup);
  return group;
}

// STAGE 05: Orbital Signal Transceiver / Contact Beacon
function makeSignalScene(glow: THREE.Texture) {
  const group = new THREE.Group();
  addAmbientHalo(group, glow, 0xe2843a, 0.34, 10);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 40, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xe2843a,
      emissive: 0x8f3e12,
      emissiveIntensity: 1.0,
      metalness: 0.35,
      roughness: 0.15,
      clearcoat: 1,
    }),
  );
  group.add(core);

  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 2),
    new THREE.MeshBasicMaterial({ color: 0xf3c48a, wireframe: true, transparent: true, opacity: 0.25 }),
  );
  cage.userData.spinSpeed = [0.06, 0.14, 0.04];
  group.add(cage);

  const waveRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.012, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0xf3c48a, transparent: true, opacity: 0.5 }),
    );
    wave.rotation.set(Math.PI / 2.6, 0.25, 0);
    wave.userData.waveOffset = i / 3;
    waveRings.push(wave);
    group.add(wave);
  }
  group.userData.waveRings = waveRings;
  return group;
}

function makeGallery() {
  const gallery = new THREE.Group();
  const stationFrames: THREE.Group[] = [];
  const stageColors = [0xe2843a, 0x73baff, 0x7dc99e, 0xef8ea2, 0xf3c48a, 0xe2843a];

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 150),
    new THREE.MeshPhysicalMaterial({ color: 0x09090d, metalness: 0.35, roughness: 0.55 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -3.5, -56);
  gallery.add(floor);

  const pathPoints = [
    new THREE.Vector3(0, -3.44, 12),
    new THREE.Vector3(-0.9, -3.44, -12),
    new THREE.Vector3(1.1, -3.44, -34),
    new THREE.Vector3(-0.4, -3.44, -56),
    new THREE.Vector3(0.9, -3.44, -78),
    new THREE.Vector3(0.0, -3.44, -100),
    new THREE.Vector3(0.0, -3.44, -124),
  ];
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
  [-1, 1].forEach((side) => {
    const pts = pathCurve.getPoints(320).map((pt, idx, all) => {
      const prev = all[Math.max(0, idx - 1)];
      const next = all[Math.min(all.length - 1, idx + 1)];
      const dir = next.clone().sub(prev).normalize();
      const normal = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
      return pt.add(normal.multiplyScalar(side * 0.24));
    });
    gallery.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, side > 0 ? 0.014 : 0.01, 6, false),
        new THREE.MeshBasicMaterial({ color: side > 0 ? 0xe2843a : 0xf3c48a, transparent: true, opacity: 0.4 }),
      ),
    );
  });

  for (let index = 0; index < STAGE_COUNT; index++) {
    const frame = new THREE.Group();
    const accent = stageColors[index];
    const metal = new THREE.MeshPhysicalMaterial({ color: 0x26262e, metalness: 0.8, roughness: 0.28, clearcoat: 0.7 });
    const light = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.55 });
    const w = 9.2;
    const h = 6.5;
    const d = 0.14;

    const beams = [
      { s: [0.05, h, d], p: [-w / 2, 0, -2.2], m: metal },
      { s: [0.05, h, d], p: [w / 2, 0, -2.2], m: metal },
      { s: [w, 0.05, d], p: [0, h / 2, -2.2], m: metal },
      { s: [w, 0.04, d], p: [0, -h / 2, -2.2], m: metal },
      { s: [0.018, h * 0.78, 0.04], p: [w / 2 - 0.04, 0, -2.1], m: light },
      { s: [w * 0.35, 0.018, 0.04], p: [-w * 0.28, h / 2 - 0.04, -2.1], m: light },
    ];
    beams.forEach(({ s, p, m }) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...(s as [number, number, number])), m);
      mesh.position.set(...(p as [number, number, number]));
      frame.add(mesh);
    });

    // Subtle floor ring datum at each station
    const floorDatum = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 2.66, 64),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
    );
    floorDatum.rotation.x = -Math.PI / 2;
    floorDatum.position.set(0, -3.47, 0);
    frame.add(floorDatum);

    stationFrames.push(frame);
    gallery.add(frame);
  }
  return { gallery, stationFrames };
}

function stageOffsetsForWidth(width: number) {
  if (width < 768) return [0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
  if (width < 1024) return [1.85, 1.95, 1.9, 1.9, 1.85, 2.35];
  return [2.25, 2.38, 2.32, 2.28, 2.22, 3.05];
}

function stageScaleForWidth(width: number) {
  if (width >= 1024) return 1.0;
  if (width >= 768) return 0.84;
  return 0.62;
}

function makeCameraRoutes(width: number, stageXs: number[]) {
  const isMobile = width < 768;
  const camOffsets = isMobile
    ? [0, 0, 0, 0, 0, 0]
    : [0.05, -0.35, 0.45, -0.15, 0.35, 0.95];
  const targetOffsets = isMobile
    ? [0, 0, 0, 0, 0, 0]
    : [0.68, 0.72, 0.72, 0.68, 0.7, 1.48];

  const cameras = stageXs.map((sx, i) => {
    const z = (isMobile ? 9.4 : 8.4) - i * TRACK_SPACING;
    const y = isMobile ? -0.35 : i === 2 ? 0.15 : 0.12;
    return new THREE.Vector3(camOffsets[i] ?? 0, y, z);
  });

  const targets = stageXs.map((_, i) => {
    const z = -i * TRACK_SPACING;
    const y = isMobile ? -0.65 : 0;
    return new THREE.Vector3(targetOffsets[i] ?? 0.65, y, z);
  });

  return {
    camera: new THREE.CatmullRomCurve3(cameras, false, 'centripetal', 0.5),
    target: new THREE.CatmullRomCurve3(targets, false, 'centripetal', 0.5),
  };
}

export default function ThreeScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x08080a, 0.028);
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 180);
    camera.position.set(0, 0, isMobile ? 9.4 : 8.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, isMobile ? 1.15 : 1.75);
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(getPixelRatio());
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x08080a, 0);
    renderer.domElement.className = 'scene-canvas';
    container.appendChild(renderer.domElement);

    const envTarget = buildStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(getPixelRatio());
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(width, height), isMobile ? 0.16 : 0.24, 0.4, 0.76);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    scene.add(new THREE.AmbientLight(0x9e8270, 0.65));
    const keyLight = new THREE.PointLight(0xe2843a, 18, 28);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xf3c48a, 9, 26);
    scene.add(rimLight);

    const atmosphere = [0xe2843a, 0x73baff, 0x7dc99e, 0xef8ea2, 0xf3c48a, 0xe2843a].map((c) => new THREE.Color(c));

    let stageXs = stageOffsetsForWidth(width);
    let cameraRoutes = makeCameraRoutes(width, stageXs);
    const world = new THREE.Group();
    scene.add(world);

    const { gallery, stationFrames } = makeGallery();
    world.add(gallery);

    const glowTexture = makeGlowTexture();
    const hubLogoTexture = new THREE.TextureLoader().load('/assets/personal-hub-logo.png');
    hubLogoTexture.colorSpace = THREE.SRGBColorSpace;

    const pulses: PulsePacket[] = [];
    const stages = [
      makeIntroScene(glowTexture),
      makeHubScene(glowTexture, hubLogoTexture, pulses),
      makeTaasScene(glowTexture),
      makeLoveLinkScene(glowTexture, pulses),
      makeStackScene(glowTexture),
      makeSignalScene(glowTexture),
    ];

    stages.forEach((stage, index) => {
      stage.position.set(stageXs[index], isMobile ? 0.45 : 0, -index * TRACK_SPACING);
      stage.scale.setScalar(stageScaleForWidth(width));
      world.add(stage);
    });
    stationFrames.forEach((frame, index) => {
      frame.position.set(stageXs[index], 0, -index * TRACK_SPACING);
    });

    const particleCount = isMobile ? 280 : 620;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleStations = new Uint8Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const station = Math.floor(Math.random() * STAGE_COUNT);
      particleStations[i] = station;
      particlePositions[i * 3] = stageXs[station] + (Math.random() - 0.5) * 16;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 2] = -station * TRACK_SPACING + (Math.random() - 0.5) * 18;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xf3c48a,
      size: isMobile ? 0.025 : 0.034,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    world.add(particles);

    let targetProgress = window.__PORTFOLIO_SCROLL__?.sceneProgress ?? 0;
    let currentProgress = targetProgress;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let currentPointerX = 0;
    let currentPointerY = 0;

    const onScrollState = (event: Event) => {
      const snap = (event as CustomEvent<ScrollStateSnapshot>).detail;
      if (!snap) return;
      targetProgress = snap.sceneProgress;
      scrollVelocity = Math.min(3.5, Math.abs(snap.velocity));
      if (reducedMotion) {
        currentProgress = targetProgress;
        renderFrame(0, false);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (isMobile || event.pointerType !== 'mouse') return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(getPixelRatio());
      composer.setPixelRatio(getPixelRatio());
      composer.setSize(width, height);
      bloom.strength = isMobile ? 0.16 : 0.24;

      const prevXs = stageXs;
      stageXs = stageOffsetsForWidth(width);
      cameraRoutes = makeCameraRoutes(width, stageXs);

      for (let i = 0; i < particleCount; i++) {
        const s = particleStations[i];
        particlePositions[i * 3] += stageXs[s] - prevXs[s];
      }
      particleGeometry.attributes.position.needsUpdate = true;

      stages.forEach((stage, i) => {
        stage.position.x = stageXs[i];
        stage.position.y = isMobile ? 0.45 : 0;
        stage.position.z = -i * TRACK_SPACING;
        stage.scale.setScalar(stageScaleForWidth(width));
      });
      stationFrames.forEach((frame, i) => {
        frame.position.x = stageXs[i];
      });
    };

    window.addEventListener('portfolio:scroll-state', onScrollState);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let running = !document.hidden && !reducedMotion;

    const renderFrame = (elapsed: number, animate: boolean) => {
      if (animate) {
        if (window.__PORTFOLIO_SCROLL__) {
          targetProgress = window.__PORTFOLIO_SCROLL__.sceneProgress;
        }
        currentProgress += (targetProgress - currentProgress) * 0.14;
        scrollVelocity *= 0.92;
        currentPointerX += (pointerX - currentPointerX) * 0.045;
        currentPointerY += (pointerY - currentPointerY) * 0.045;
      } else {
        currentPointerX = 0;
        currentPointerY = 0;
      }

      const clampedProg = THREE.MathUtils.clamp(currentProgress, 0, STAGE_COUNT - 1);
      const colorIdx = Math.min(STAGE_COUNT - 2, Math.floor(clampedProg));
      const colorMix = THREE.MathUtils.clamp(clampedProg - colorIdx, 0, 1);

      keyLight.color.copy(atmosphere[colorIdx]).lerp(atmosphere[colorIdx + 1], colorMix);
      rimLight.color.copy(atmosphere[Math.min(STAGE_COUNT - 1, colorIdx + 1)]).lerp(
        atmosphere[Math.min(STAGE_COUNT - 1, colorIdx + 2)],
        colorMix,
      );

      const routeT = clampedProg / (STAGE_COUNT - 1);
      const camPt = cameraRoutes.camera.getPoint(routeT);
      const tgtPt = cameraRoutes.target.getPoint(routeT);

      const transitionWave = Math.sin((clampedProg % 1) * Math.PI);
      const driftX = animate ? transitionWave * 0.16 : 0;

      keyLight.position.set(tgtPt.x + 1.2, tgtPt.y + 2.6, tgtPt.z + 3.6);
      rimLight.position.set(tgtPt.x - 2.6, tgtPt.y - 1.2, tgtPt.z - 1.6);

      camera.position.set(
        camPt.x + currentPointerX * 0.22 + driftX,
        camPt.y - currentPointerY * 0.15,
        camPt.z,
      );
      camera.lookAt(tgtPt.x + currentPointerX * 0.25, tgtPt.y, tgtPt.z);

      camera.fov = 38 + (animate ? transitionWave * 2.4 + scrollVelocity * 1.1 : 0);
      camera.updateProjectionMatrix();
      if (animate) {
        camera.rotateZ(transitionWave * 0.024);
      }

      stages.forEach((stage, index) => {
        const proximity = THREE.MathUtils.clamp(1 - Math.abs(clampedProg - index), 0, 1);
        const focus = proximity * proximity * (3 - 2 * proximity);

        const baseScale = stageScaleForWidth(width);
        stage.scale.setScalar(baseScale * (0.86 + focus * 0.14));

        // Stage-specific scroll choreography (always positioned cleanly even under reduced-motion)
        if (index === 2 && Array.isArray(stage.userData.cardSlots)) {
          const spread = 0.25 + focus * 0.75;
          (stage.userData.cardSlots as THREE.Group[]).forEach((card) => {
            const ci = card.userData.cardIndex as number;
            const bob = animate ? Math.sin(elapsed * 0.9 + ci) * 0.055 : 0;
            card.position.x = ci * 0.56 * spread;
            card.position.y = 0.35 - Math.abs(ci) * 0.11 * spread + bob;
            card.position.z = (2 - Math.abs(ci)) * 0.26 * spread;
            card.rotation.z = -ci * 0.19 * spread;
            card.rotation.y = ci * 0.1 * spread;
            card.rotation.x = -0.06;
          });
        } else if (index === 4 && Array.isArray(stage.userData.stackLayers)) {
          const gap = 0.22 + focus * 0.44;
          (stage.userData.stackLayers as THREE.Group[]).forEach((plate) => {
            const li = plate.userData.layerIndex as number;
            plate.position.y = li * gap;
          });
        }

        if (animate) {
          stage.position.y = (isMobile ? 0.45 : 0) + Math.sin(elapsed * 0.35 + index * 0.9) * 0.05;
          stage.rotation.y =
            Math.sin(elapsed * 0.22 + index * 1.1) * 0.08 +
            currentPointerX * 0.14 * focus +
            (index - clampedProg) * 0.09;
          stage.rotation.x = Math.sin(elapsed * 0.18 + index) * 0.025 + currentPointerY * 0.08 * focus;

          if (index === 5 && Array.isArray(stage.userData.waveRings)) {
            (stage.userData.waveRings as THREE.Mesh[]).forEach((wave) => {
              const phase = (elapsed * 0.28 + (wave.userData.waveOffset as number)) % 1;
              wave.scale.setScalar(0.55 + phase * 1.65);
              (wave.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.52;
            });
          }

          stage.traverse((obj) => {
            const spin = obj.userData.spinSpeed as [number, number, number] | undefined;
            if (spin) {
              obj.rotation.x += spin[0] * 0.008;
              obj.rotation.y += spin[1] * 0.008;
              obj.rotation.z += spin[2] * 0.008;
            }
            const phase = obj.userData.floatPhase;
            const baseY = obj.userData.baseY;
            if (typeof phase === 'number' && typeof baseY === 'number' && index !== 2) {
              obj.position.y = baseY + Math.sin(elapsed * 0.75 + phase) * 0.075;
            }
          });
        }
      });

      if (animate) {
        pulses.forEach((p) => {
          const t = (elapsed * p.speed + p.offset) % 1;
          p.curve.getPointAt(t, p.mesh.position);
        });

        stationFrames.forEach((frame, index) => {
          frame.rotation.y = Math.sin(elapsed * 0.12 + index * 0.8) * 0.012;
        });

        particles.rotation.z = Math.sin(elapsed * 0.04) * 0.015;
      }

      composer.render();
    };

    const animate = () => {
      if (!running) return;
      rafId = requestAnimationFrame(animate);
      renderFrame(clock.getElapsedTime(), true);
    };

    const onVisibilityChange = () => {
      running = document.visibilityState === 'visible' && !reducedMotion;
      if (running) {
        clock.start();
        rafId = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(rafId);
        if (!document.hidden) renderFrame(0, false);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    if (running) animate();
    else renderFrame(0, false);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('portfolio:scroll-state', onScrollState);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);

      world.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        mats.forEach((m) => {
          const texMat = m as THREE.Material & { map?: THREE.Texture };
          texMat.map?.dispose();
          m.dispose();
        });
      });
      glowTexture.dispose();
      hubLogoTexture.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      envTarget.dispose();
      bloom.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="scene-container" />;
}
