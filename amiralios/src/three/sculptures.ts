import * as THREE from 'three';
import { Station } from './sceneConfig';
import {
  createContactShadowTexture,
  createDialTexture,
  createGlowDiscTexture,
} from './textures';

export interface AnimatedRig {
  update: (elapsed: number, dt: number, pointerX: number, pointerY: number) => void;
}

export interface StationHandle {
  station: Station;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  kinetic: THREE.Object3D;
  ringMat: THREE.MeshStandardMaterial;
  setHovered: (hovered: boolean) => void;
  setSelected: (selected: boolean) => void;
  update: (elapsed: number, dt: number) => void;
}

export function createMaterialPalette(isSoftwareGl: boolean) {
  const brass = new THREE.MeshPhysicalMaterial({
    color: 0xd9a74a,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.2,
  });

  const charcoal = new THREE.MeshStandardMaterial({
    color: 0x1a1e27,
    metalness: 0.35,
    roughness: 0.62,
  });

  const obsidian = new THREE.MeshStandardMaterial({
    color: 0x101319,
    metalness: 0.55,
    roughness: 0.28,
  });

  const ivory = new THREE.MeshStandardMaterial({
    color: 0xf0ece1,
    metalness: 0.04,
    roughness: 0.78,
  });

  const tealGlass = new THREE.MeshPhysicalMaterial({
    color: 0x149186,
    metalness: 0.05,
    roughness: 0.14,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.5 : 0.92,
    thickness: 0.8,
    ior: 1.5,
    clearcoat: 1.0,
  });

  const amberGlass = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    metalness: 0.08,
    roughness: 0.16,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.8,
  });

  const coral = new THREE.MeshStandardMaterial({
    color: 0xe8795a,
    metalness: 0.15,
    roughness: 0.42,
    emissive: 0xe8795a,
    emissiveIntensity: 0.12,
  });

  const frosted = new THREE.MeshPhysicalMaterial({
    color: 0xdde2e6,
    metalness: 0.04,
    roughness: 0.42,
    transparent: true,
    opacity: 0.76,
  });

  return {
    brass,
    charcoal,
    obsidian,
    ivory,
    tealGlass,
    amberGlass,
    coral,
    frosted,
  };
}

export type MaterialPalette = ReturnType<typeof createMaterialPalette>;

export function buildHeroAstrolabe(
  mats: MaterialPalette,
  maxAnisotropy: number
): { group: THREE.Group; rig: AnimatedRig } {
  const group = new THREE.Group();

  // Contact shadow disc
  const shadowTex = createContactShadowTexture('rgba(0,0,0,0.75)');
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 6.8),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.008;
  group.add(shadowPlane);

  // Subtle floor glow under hero
  const heroGlowTex = createGlowDiscTexture('#0F766E');
  const heroGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 6.2),
    new THREE.MeshBasicMaterial({
      map: heroGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.5,
    })
  );
  heroGlow.rotation.x = -Math.PI / 2;
  heroGlow.position.y = 0.012;
  group.add(heroGlow);

  // Tiered circular plinth (bottom-center flush on y = 0)
  const lowerStep = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.7, 0.16, 64),
    mats.obsidian
  );
  lowerStep.position.y = 0.08;
  lowerStep.receiveShadow = true;
  lowerStep.castShadow = true;
  group.add(lowerStep);

  const brassTrim = new THREE.Mesh(
    new THREE.TorusGeometry(2.52, 0.025, 16, 96),
    mats.brass
  );
  brassTrim.rotation.x = Math.PI / 2;
  brassTrim.position.y = 0.16;
  group.add(brassTrim);

  const upperStep = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.22, 0.16, 64),
    mats.charcoal
  );
  upperStep.position.y = 0.24;
  upperStep.receiveShadow = true;
  upperStep.castShadow = true;
  group.add(upperStep);

  // Azimuth coordinate dial plate on top of plinth
  const dialTex = createDialTexture(maxAnisotropy);
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    roughness: 0.45,
    metalness: 0.25,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const dialDisc = new THREE.Mesh(new THREE.CircleGeometry(2.04, 64), dialMat);
  dialDisc.rotation.x = -Math.PI / 2;
  dialDisc.position.y = 0.325;
  dialDisc.receiveShadow = true;
  group.add(dialDisc);

  // Cradle support arms rising from plinth
  const cradleArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.04, 16, 64, Math.PI),
    mats.obsidian
  );
  cradleArc.position.y = 1.9;
  cradleArc.rotation.z = Math.PI;
  cradleArc.castShadow = true;
  group.add(cradleArc);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.14, 0.36, 24),
    mats.brass
  );
  stem.position.y = 0.48;
  group.add(stem);

  // Kinetic gyroscope assembly centered at y = 1.95
  const gyroRoot = new THREE.Group();
  gyroRoot.position.y = 1.98;
  group.add(gyroRoot);

  // Outer brushed brass gimbal ring + instanced radial degree pins
  const outerRingGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.045, 20, 96),
    mats.brass
  );
  outerRing.castShadow = true;
  outerRingGroup.add(outerRing);

  const pinCount = 24;
  const pinGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8);
  const pins = new THREE.InstancedMesh(pinGeo, mats.ivory, pinCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pinCount; i++) {
    const a = (i / pinCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0);
    dummy.rotation.set(0, 0, a + Math.PI / 2);
    dummy.scale.set(1, i % 6 === 0 ? 1.55 : 0.9, 1);
    dummy.updateMatrix();
    pins.setMatrixAt(i, dummy.matrix);
  }
  pins.computeBoundingSphere();
  outerRingGroup.add(pins);
  gyroRoot.add(outerRingGroup);

  // Middle charcoal anodized gimbal ring
  const midRingGroup = new THREE.Group();
  const midRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.048, 20, 80),
    mats.charcoal
  );
  midRing.castShadow = true;
  midRingGroup.add(midRing);

  const midTrimA = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    mats.brass
  );
  midTrimA.position.set(1.22, 0, 0);
  const midTrimB = midTrimA.clone();
  midTrimB.position.set(-1.22, 0, 0);
  midRingGroup.add(midTrimA, midTrimB);
  gyroRoot.add(midRingGroup);

  // Inner optical teal glass ring
  const innerRingGroup = new THREE.Group();
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.065, 24, 64),
    mats.tealGlass
  );
  innerRingGroup.add(innerRing);
  gyroRoot.add(innerRingGroup);

  // Floating core prism + wireframe cage + orbiting data beads
  const coreGroup = new THREE.Group();
  const coreMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.46, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f766e,
      emissive: 0x0f766e,
      emissiveIntensity: 0.25,
      roughness: 0.14,
      metalness: 0.22,
      clearcoat: 1.0,
      flatShading: true,
    })
  );
  coreMesh.castShadow = true;
  coreGroup.add(coreMesh);

  const cage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    })
  );
  coreGroup.add(cage);

  // Orbiting data nodes
  const orbitGroup = new THREE.Group();
  const nodeColors = [0xf3f0e8, 0xf59e0b, 0xe8795a, 0x14b8a6, 0xf3f0e8, 0xf59e0b];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 14),
      new THREE.MeshStandardMaterial({
        color: nodeColors[i],
        emissive: nodeColors[i],
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    node.position.set(
      Math.cos(a) * 1.02,
      Math.sin(a * 2) * 0.28,
      Math.sin(a) * 1.02
    );
    orbitGroup.add(node);
  }
  coreGroup.add(orbitGroup);
  gyroRoot.add(coreGroup);

  const rig: AnimatedRig = {
    update: (elapsed, dt, pointerX, pointerY) => {
      // Gentle breathing levitation
      gyroRoot.position.y = 1.98 + Math.sin(elapsed * 1.1) * 0.08;

      // Smooth pointer lean
      const targetRotY = pointerX * 0.35;
      const targetRotX = pointerY * 0.22;
      gyroRoot.rotation.y = THREE.MathUtils.damp(gyroRoot.rotation.y, targetRotY, 3.5, dt);
      gyroRoot.rotation.x = THREE.MathUtils.damp(gyroRoot.rotation.x, targetRotX, 3.5, dt);

      // Layered independent gimbal rotations
      outerRingGroup.rotation.y = elapsed * 0.22;
      outerRingGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.24 + 0.35;

      midRingGroup.rotation.x = elapsed * 0.32;
      midRingGroup.rotation.z = Math.cos(elapsed * 0.28) * 0.35 + 0.45;

      innerRingGroup.rotation.y = -elapsed * 0.48;
      innerRingGroup.rotation.z = elapsed * 0.19;

      coreMesh.rotation.y = elapsed * 0.55;
      coreMesh.rotation.x = elapsed * 0.3;
      cage.rotation.y = -elapsed * 0.22;
      orbitGroup.rotation.y = elapsed * 0.72;
    },
  };

  return { group, rig };
}

export function buildStationSculpture(
  station: Station,
  mats: MaterialPalette
): StationHandle {
  const group = new THREE.Group();
  group.position.set(station.position[0], 0, station.position[2]);
  group.rotation.y = station.rotationY;

  const accentColor = new THREE.Color(station.accent);

  // Radial glow on floor
  const glowTex = createGlowDiscTexture(station.accent);
  const glowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.42,
    })
  );
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.y = 0.01;
  group.add(glowDisc);

  // Contact shadow
  const shadowTex = createContactShadowTexture('rgba(0,0,0,0.72)');
  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.012;
  group.add(shadowDisc);

  // Ground-flush architectural pedestal
  const basePlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.05, 0.14, 36),
    mats.obsidian
  );
  basePlate.position.y = 0.07;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  group.add(basePlate);

  const ringMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.55,
  });
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.86, 0.024, 14, 48),
    ringMat
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.15;
  group.add(collarRing);

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 0.62, 36),
    mats.charcoal
  );
  pedestal.position.y = 0.45;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.06, 36),
    mats.brass
  );
  topCap.position.y = 0.79;
  topCap.castShadow = true;
  group.add(topCap);

  // Kinetic bespoke sculpture mounted above the plinth
  const kinetic = new THREE.Group();
  kinetic.position.y = 1.62;
  group.add(kinetic);

  if (station.id === 'rview') {
    // Fanned structured HTML folio slabs + brass rule
    for (let i = 0; i < 5; i++) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.96, 0.045),
        i === 2 ? mats.tealGlass : mats.ivory
      );
      slab.position.set((i - 2) * 0.18, (i - 2) * 0.04, (i - 2) * -0.11);
      slab.rotation.y = (i - 2) * 0.18;
      slab.castShadow = true;
      kinetic.add(slab);
    }
    const rule = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.06, 0.06),
      mats.brass
    );
    rule.position.set(0, -0.58, 0.25);
    rule.rotation.z = -0.12;
    kinetic.add(rule);
  } else if (station.id === 'filimo') {
    // Cascading cinema acrylic slides
    for (let i = 0; i < 6; i++) {
      const slide = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.48, 0.03),
        i % 2 === 0 ? mats.amberGlass : mats.tealGlass
      );
      const t = i - 2.5;
      slide.position.set(t * 0.17, t * 0.12, t * 0.12);
      slide.rotation.y = -0.25 + i * 0.08;
      kinetic.add(slide);
    }
    const frameRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 1.35, 12),
      mats.brass
    );
    frameRod.position.set(-0.55, 0, 0);
    kinetic.add(frameRod);
  } else if (station.id === 'hr') {
    // Stepped bars + pivoting coral balance beam
    const heights = [0.35, 0.62, 0.88, 0.52, 0.74];
    heights.forEach((h, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, h, 0.16),
        i === 2 ? mats.frosted : mats.ivory
      );
      bar.position.set((i - 2) * 0.24, -0.45 + h / 2, 0);
      bar.castShadow = true;
      kinetic.add(bar);
    });
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 1.25, 12),
      mats.brass
    );
    beam.rotation.z = Math.PI / 2 - 0.16;
    beam.position.set(0, 0.36, 0.24);
    kinetic.add(beam);

    const counterweight = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 20, 20),
      mats.coral
    );
    counterweight.position.set(0.42, 0.44, 0.24);
    kinetic.add(counterweight);
  } else if (station.id === 'research') {
    // Intersecting optical glass petri rings & diffusion halos
    const positions: Array<[number, number, number]> = [
      [-0.28, 0.08, 0.06],
      [0.24, -0.05, 0.12],
      [0, 0.24, -0.1],
    ];
    positions.forEach(([x, y, z], i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.036, 18, 48),
        i === 1 ? mats.coral : mats.tealGlass
      );
      ring.position.set(x, y, z);
      ring.rotation.x = i * 0.4;
      ring.rotation.y = i * 0.6;
      kinetic.add(ring);

      const nucleus = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 16, 16),
        i === 2 ? mats.brass : mats.ivory
      );
      nucleus.position.set(x, y, z);
      kinetic.add(nucleus);
    });
  } else if (station.id === 'ml') {
    // Two drifting data clusters separated by a tilted translucent decision plane
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.95),
      new THREE.MeshPhysicalMaterial({
        color: 0xf3f0e8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        roughness: 0.1,
      })
    );
    plane.rotation.set(0.25, 0.35, -0.55);
    kinetic.add(plane);

    const clusterA = [
      [-0.42, 0.18, 0.14],
      [-0.32, -0.08, -0.12],
      [-0.5, -0.18, 0.05],
      [-0.26, 0.28, -0.18],
      [-0.38, 0.05, 0.26],
      [-0.18, -0.22, 0.16],
    ];
    clusterA.forEach(([x, y, z]) => {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mats.tealGlass);
      s.position.set(x, y, z);
      kinetic.add(s);
    });

    const clusterB = [
      [0.36, 0.24, -0.12],
      [0.44, -0.06, 0.15],
      [0.24, 0.16, 0.22],
      [0.48, 0.14, -0.22],
      [0.32, -0.26, -0.08],
      [0.18, 0.32, 0.04],
    ];
    clusterB.forEach(([x, y, z]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), mats.amberGlass);
      s.position.set(x, y, z);
      kinetic.add(s);
    });
  } else {
    // Noqte Maks — contemplative ivory disc, hovering amber pause dot & brass halo
    const tablet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.06, 48),
      mats.ivory
    );
    tablet.rotation.x = Math.PI / 2;
    tablet.position.set(0, -0.05, 0);
    tablet.castShadow = true;
    kinetic.add(tablet);

    const inkDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 28, 28),
      mats.obsidian
    );
    inkDot.position.set(0, -0.05, 0.14);
    kinetic.add(inkDot);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.02, 16, 64),
      mats.coral
    );
    halo.rotation.x = 0.25;
    kinetic.add(halo);
  }

  // Invisible hit-proxy cylinder strictly on raycast layer 1
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.7, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.35;
  hitProxy.layers.set(1);
  hitProxy.userData.stationId = station.id;
  group.add(hitProxy);

  let isHovered = false;
  let isSelected = false;
  let scaleCurr = 1;
  let glowCurr = 0.35;
  let yCurr = 1.62;

  return {
    station,
    group,
    hitProxy,
    kinetic,
    ringMat,
    setHovered: (h) => {
      isHovered = h;
    },
    setSelected: (s) => {
      isSelected = s;
    },
    update: (elapsed, dt) => {
      const targetScale = isSelected ? 1.12 : isHovered ? 1.08 : 1;
      const targetGlow = isSelected ? 1.65 : isHovered ? 1.15 : 0.35;
      const targetY =
        (isSelected ? 1.84 : isHovered ? 1.76 : 1.62) +
        Math.sin(elapsed * 1.35 + station.rotationY * 2) * 0.08;

      scaleCurr = THREE.MathUtils.damp(scaleCurr, targetScale, 6, dt);
      glowCurr = THREE.MathUtils.damp(glowCurr, targetGlow, 6, dt);
      yCurr = THREE.MathUtils.damp(yCurr, targetY, 5, dt);

      kinetic.scale.setScalar(scaleCurr);
      kinetic.position.y = yCurr;
      kinetic.rotation.y = elapsed * (isSelected ? 0.55 : isHovered ? 0.42 : 0.2);

      ringMat.emissiveIntensity = glowCurr;
      glowDisc.material.opacity = THREE.MathUtils.damp(
        glowDisc.material.opacity,
        isSelected ? 0.85 : isHovered ? 0.65 : 0.36,
        6,
        dt
      );
    },
  };
}

export function buildAmbientField(): {
  mesh: THREE.InstancedMesh;
  rig: AnimatedRig;
} {
  const count = 240;
  const geo = new THREE.OctahedronGeometry(0.055, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.45,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);

  const colors = [
    new THREE.Color('#F3F0E8'),
    new THREE.Color('#0F766E'),
    new THREE.Color('#F59E0B'),
    new THREE.Color('#E8795A'),
  ];

  const baseData: Array<{ r: number; angle: number; y: number; s: number; speed: number }> = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const angle = t * Math.PI * 2 * 5 + (i % 7) * 0.3;
    const r = 4.6 + ((i * 37) % 100) * 0.14;
    const y = 0.6 + ((i * 19) % 100) * 0.068;
    const s = 0.5 + ((i * 23) % 100) * 0.011;
    const speed = 0.04 + (i % 5) * 0.014;
    baseData.push({ r, angle, y, s, speed });

    dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, colors[i % colors.length]);
  }
  mesh.computeBoundingSphere();
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  const rig: AnimatedRig = {
    update: (elapsed) => {
      mesh.rotation.y = elapsed * 0.025;
      mesh.position.y = Math.sin(elapsed * 0.35) * 0.12;
    },
  };

  return { mesh, rig };
}

export function buildConnectingArcs(stations: Station[]): THREE.Group {
  const group = new THREE.Group();

  stations.forEach((station) => {
    const start = new THREE.Vector3(0, 0.03, 0);
    const end = new THREE.Vector3(station.position[0], 0.03, station.position[2]);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = 0.03;

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const points = curve.getPoints(32);
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(station.accent),
      transparent: true,
      opacity: 0.28,
    });
    const line = new THREE.Line(geo, mat);
    group.add(line);
  });

  // Outer coordinate orbit ring on floor
  const ringGeo = new THREE.TorusGeometry(7.9, 0.014, 8, 128);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf3f0e8,
    transparent: true,
    opacity: 0.09,
  });
  const orbitRing = new THREE.Mesh(ringGeo, ringMat);
  orbitRing.rotation.x = Math.PI / 2;
  orbitRing.position.y = 0.02;
  group.add(orbitRing);

  return group;
}
