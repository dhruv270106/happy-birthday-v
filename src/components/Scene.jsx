import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Studio HDRI reflection setup so eyes, porcelain, satin ribbon, dewdrops & chrome shine realistically
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;
    return () => {
      scene.environment = null;
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Procedural plush fur texture & multi-shell alpha strands
let cachedPlush = null;
function getPlushTextures() {
  if (cachedPlush) return cachedPlush;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = 512;
  colCanvas.height = 512;
  const ctx = colCanvas.getContext('2d');
  ctx.fillStyle = '#e0be99';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let i = 0; i < 18000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 3 + rand() * 7;
    const a = -Math.PI / 2 + (rand() - 0.5) * 0.9;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(255,244,230,0.34)' : 'rgba(164,116,74,0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  const colorTex = new THREE.CanvasTexture(colCanvas);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(2.5, 2.5);
  colorTex.colorSpace = THREE.SRGBColorSpace;

  // Shell alpha maps (5 concentric fur layers -> soft fuzzy silhouette!)
  const shellAlphas = [0.68, 0.52, 0.38, 0.26, 0.16].map((density, layerIdx) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const cctx = c.getContext('2d');
    cctx.fillStyle = '#000000';
    cctx.fillRect(0, 0, 256, 256);

    let s = 331 + layerIdx * 71;
    const r = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };

    const count = Math.floor(8500 * density);
    cctx.fillStyle = '#ffffff';
    for (let i = 0; i < count; i++) {
      const px = r() * 256;
      const py = r() * 256;
      const rad = 1.1 + (1 - layerIdx * 0.15) * 1.1;
      cctx.beginPath();
      cctx.arc(px, py, rad, 0, Math.PI * 2);
      cctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  });

  cachedPlush = { colorTex, shellAlphas };
  return cachedPlush;
}

// Organic buttercream & sponge cross-section textures
let cachedCakeTex = null;
function getCakeTextures() {
  if (cachedCakeTex) return cachedCakeTex;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 7) {
    bctx.strokeStyle = y % 14 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(30,30,30,0.22)';
    bctx.lineWidth = 3.5;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(170, y + 4, 340, y - 4, 512, y);
    bctx.stroke();
  }
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3, 1);

  // Sponge & cream layered cut cross-section texture
  const sliceCanvas = document.createElement('canvas');
  sliceCanvas.width = 256;
  sliceCanvas.height = 256;
  const sctx = sliceCanvas.getContext('2d');
  sctx.fillStyle = '#f8e3ba';
  sctx.fillRect(0, 0, 256, 256);
  // Crumb pores
  let s = 77;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 1800; i++) {
    sctx.fillStyle = r() > 0.5 ? 'rgba(205,160,96,0.28)' : 'rgba(255,248,230,0.35)';
    sctx.fillRect(r() * 256, r() * 256, 2 + r() * 2, 2 + r() * 2);
  }
  // Cream & blueberry compote filling layers
  sctx.fillStyle = '#fffaf4';
  sctx.fillRect(0, 80, 256, 28);
  sctx.fillStyle = '#6c8fd4';
  sctx.fillRect(0, 106, 256, 12);
  sctx.fillStyle = '#fffaf4';
  sctx.fillRect(0, 162, 256, 24);
  const sliceTex = new THREE.CanvasTexture(sliceCanvas);
  sliceTex.colorSpace = THREE.SRGBColorSpace;

  cachedCakeTex = { bumpTex, sliceTex };
  return cachedCakeTex;
}

// Velvety gradient petal texture for real botanical 3D roses
let cachedPetalTex = null;
function getRosePetalTexture() {
  if (cachedPetalTex) return cachedPetalTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, '#781430');
  grad.addColorStop(0.35, '#be284d');
  grad.addColorStop(0.75, '#e85175');
  grad.addColorStop(1, '#ff9bb4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle organic petal veins
  ctx.strokeStyle = 'rgba(255, 220, 232, 0.14)';
  ctx.lineWidth = 1.3;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(128, 256);
    ctx.quadraticCurveTo(128 + i * 16, 128, 128 + i * 26, 0);
    ctx.stroke();
  }
  cachedPetalTex = new THREE.CanvasTexture(c);
  cachedPetalTex.colorSpace = THREE.SRGBColorSpace;
  return cachedPetalTex;
}

function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(32, 62, 108, 0.34)');
  grad.addColorStop(0.55, 'rgba(48, 88, 140, 0.14)');
  grad.addColorStop(1, 'rgba(48, 88, 140, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createHeartGeometry(scale = 0.12, depth = 0.04) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.35 * scale);
  s.bezierCurveTo(0, 0.65 * scale, -0.55 * scale, 0.72 * scale, -0.55 * scale, 0.22 * scale);
  s.bezierCurveTo(-0.55 * scale, -0.18 * scale, 0, -0.45 * scale, 0, -0.72 * scale);
  s.bezierCurveTo(0, -0.45 * scale, 0.55 * scale, -0.18 * scale, 0.55 * scale, 0.22 * scale);
  s.bezierCurveTo(0.55 * scale, 0.72 * scale, 0, 0.65 * scale, 0, 0.35 * scale);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: depth * 0.35,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function createStarGeometry(outerR = 0.08, innerR = 0.036, depth = 0.025) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

// Curved, cupped botanical rose petal geometry
function createRosePetalGeometry() {
  const segU = 12;
  const segV = 14;
  const geo = new THREE.PlaneGeometry(0.36, 0.44, segU, segV);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -0.18..0.18
    const y = pos.getY(i); // -0.22..0.22
    const u = x / 0.18; // -1..1
    const v = (y + 0.22) / 0.44; // 0 (base) .. 1 (tip)

    // Taper base narrowly, widen nicely toward upper rim
    const widthProfile = Math.sin(Math.pow(v, 0.68) * Math.PI * 0.88) * 1.15 + 0.14;
    const px = x * widthProfile;
    const py = y + 0.22; // pivot at bottom stem attachment (0..0.44)

    // Cupped curvature + delicate outward lip curl at top
    const cupZ = (1 - u * u) * Math.sin(v * Math.PI) * 0.11;
    const curlBack = v > 0.72 ? -Math.pow((v - 0.72) / 0.28, 2) * 0.13 : 0;
    const ruffle = Math.sin(u * Math.PI * 2) * 0.012 * v;

    pos.setXYZ(i, px, py, cupZ + curlBack + ruffle);
  }
  geo.computeVertexNormals();
  return geo;
}

// Pear-shaped chubby teddy torso LatheGeometry
function createTorsoGeometry() {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24; // 0 bottom .. 1 neck
    const angle = t * Math.PI;
    const pear = 1 + Math.sin(t * Math.PI) * 0.15 - t * 0.24;
    const r = Math.sin(angle) * 0.72 * pear;
    const y = (t - 0.48) * 1.58;
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(pts, 36);
}

// Multi-shell plush mesh wrapper: base plush + 5 soft fuzzy alpha fur shells
function PlushPart({ geometry, scale = [1, 1, 1], position = [0, 0, 0], rotation = [0, 0, 0], color = '#e1be99', castShadow = true }) {
  const { colorTex, shellAlphas } = useMemo(() => getPlushTextures(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry} castShadow={castShadow} receiveShadow>
        <meshPhysicalMaterial
          map={colorTex}
          color={color}
          roughness={0.92}
          sheen={1.0}
          sheenRoughness={0.62}
          sheenColor="#fff1df"
        />
      </mesh>
      {shellAlphas.map((alphaMap, idx) => {
        const s = 1.008 + idx * 0.0085;
        return (
          <mesh key={idx} geometry={geometry} scale={[s, s, s]}>
            <meshPhysicalMaterial
              map={colorTex}
              alphaMap={alphaMap}
              alphaTest={0.44}
              color={color}
              roughness={0.95}
              sheen={1.0}
              sheenRoughness={0.55}
              sheenColor="#fff6ea"
            />
          </mesh>
        );
      })}
    </group>
  );
}

function FloatingMiniHeart({ offset, speed, active }) {
  const ref = useRef();
  const geo = useMemo(() => createHeartGeometry(0.16, 0.03), []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (!active) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;
    const t = ((clock.elapsedTime * speed + offset) % 2.4) / 2.4;
    ref.current.position.y = -0.1 + t * 2.25;
    ref.current.position.x = Math.sin(offset * 7 + t * 4) * 1.05;
    ref.current.position.z = 0.68 + Math.cos(offset * 5 + t * 3) * 0.25;
    const s = Math.sin(t * Math.PI) * 1.1;
    ref.current.scale.setScalar(Math.max(0.001, s));
    ref.current.rotation.y = clock.elapsedTime * 1.5 + offset;
  });
  return (
    <mesh ref={ref} geometry={geo}>
      <meshPhysicalMaterial
        color="#ff7aa8"
        emissive="#ff528e"
        emissiveIntensity={0.32}
        roughness={0.2}
        clearcoat={0.8}
      />
    </mesh>
  );
}

function Teddy({ chapter, open, pointer, petCount }) {
  const rootRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const petBurstRef = useRef(0);

  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 32, 26), []);
  const torsoGeo = useMemo(() => createTorsoGeometry(), []);
  const capsuleLimbGeo = useMemo(() => new THREE.CapsuleGeometry(0.24, 0.44, 12, 24), []);
  const heartGeo = useMemo(() => createHeartGeometry(0.24, 0.032), []);
  const smileGeo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.095, 0, 0),
      new THREE.Vector3(0, -0.06, 0.025),
      new THREE.Vector3(0.095, 0, 0)
    );
    return new THREE.TubeGeometry(curve, 16, 0.012, 8, false);
  }, []);
  const seamGeo = useMemo(() => {
    const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0.02, 0), new THREE.Vector3(0, -0.1, 0.01));
    return new THREE.TubeGeometry(curve, 6, 0.009, 6, false);
  }, []);

  useEffect(() => {
    if (petCount > 0) petBurstRef.current = 1;
  }, [petCount]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const isHug = chapter === 3 && open;
    const isFinale = chapter === 14;
    const isIntro = chapter === 0;

    if (petBurstRef.current > 0) {
      petBurstRef.current = Math.max(0, petBurstRef.current - delta * 2.2);
    }
    const petBounce = Math.sin(petBurstRef.current * Math.PI) * 0.25;

    if (rootRef.current) {
      const targetScaleZ = isHug ? 1.07 : 1;
      const targetScaleXY = isHug ? 0.97 : 1;
      const breath = 1 + Math.sin(t * 2.1) * 0.014;
      rootRef.current.scale.x = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScaleXY * breath, 0.12);
      rootRef.current.scale.y = THREE.MathUtils.lerp(
        rootRef.current.scale.y,
        (isHug ? 1.03 : 1) * breath + petBounce * 0.3,
        0.12
      );
      rootRef.current.scale.z = THREE.MathUtils.lerp(rootRef.current.scale.z, targetScaleZ, 0.12);

      const targetZ = isHug ? 0.58 : 0;
      rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, targetZ, 0.1);
      rootRef.current.position.y =
        -0.26 + (isFinale ? Math.abs(Math.sin(t * 4.2)) * 0.18 : Math.sin(t * 1.7) * 0.04) + petBounce;

      const targetRotY = pointer.x * 0.24 + (isFinale ? Math.sin(t * 2.2) * 0.24 : Math.sin(t * 0.65) * 0.07);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.09);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        isHug ? 0.1 : -pointer.y * 0.07,
        0.1
      );
    }

    if (headRef.current) {
      const tilt = isHug ? 0.1 : isFinale ? Math.sin(t * 4.2) * 0.13 : Math.sin(t * 1.2) * 0.045;
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, tilt, 0.1);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, pointer.x * 0.3, 0.12);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -pointer.y * 0.16, 0.12);
    }

    const blinkCycle = t % 3.5;
    const blinkScale = blinkCycle > 3.34 ? Math.max(0.08, Math.abs(Math.cos(((blinkCycle - 3.34) / 0.16) * Math.PI))) : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = blinkScale;
      rightEyeRef.current.scale.y = blinkScale;
    }

    if (leftArmRef.current && rightArmRef.current) {
      let lZ = 0.26 + Math.sin(t * 1.7) * 0.035;
      let rZ = -0.26 - Math.sin(t * 1.7) * 0.035;
      let lX = -0.14;
      let rX = -0.14;
      let lY = 0;
      let rY = 0;

      if (isIntro) {
        rZ = -2.18 + Math.sin(t * 6.2) * 0.32;
        rX = -0.32;
      } else if (isHug) {
        const hugWave = Math.sin(t * 2.4) * 0.09;
        lX = -1.2;
        rX = -1.2;
        lY = 0.68 + hugWave;
        rY = -0.68 - hugWave;
        lZ = 0.14;
        rZ = -0.14;
      } else if (isFinale) {
        lZ = 2.02 + Math.sin(t * 5.8) * 0.26;
        rZ = -2.02 - Math.sin(t * 5.8) * 0.26;
      }

      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lX, 0.12);
      leftArmRef.current.rotation.y = THREE.MathUtils.lerp(leftArmRef.current.rotation.y, lY, 0.12);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lZ, 0.12);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rX, 0.12);
      rightArmRef.current.rotation.y = THREE.MathUtils.lerp(rightArmRef.current.rotation.y, rY, 0.12);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rZ, 0.12);
    }
  });

  const furColor = '#e2be98';
  const bodyColor = '#dcb68e';
  const creamColor = '#f9ead9';
  const blushOpacity = chapter === 3 && open ? 0.72 : 0.44;

  return (
    <group ref={rootRef} position={[0, -0.26, 0]}>
      {/* Organic Pear-shaped Fur-Shelled Torso */}
      <PlushPart geometry={torsoGeo} scale={[1.05, 1.06, 0.88]} position={[0, 0.04, 0]} color={bodyColor} />

      {/* Cream Belly Patch */}
      <mesh position={[0, -0.02, 0.48]} scale={[0.48, 0.56, 0.22]} castShadow receiveShadow>
        <sphereGeometry args={[1, 28, 22]} />
        <meshPhysicalMaterial color={creamColor} roughness={0.94} sheen={0.9} sheenColor="#ffffff" />
      </mesh>
      {/* Embroidered Satin Heart */}
      <mesh position={[0, 0.04, 0.69]} geometry={heartGeo} castShadow>
        <meshPhysicalMaterial color="#68aaef" roughness={0.35} sheen={0.8} clearcoat={0.25} />
      </mesh>

      {/* Sculpted Satin Blue Ribbon Bow-Tie */}
      <group position={[0, 0.66, 0.54]}>
        <mesh position={[-0.2, 0.02, 0]} rotation={[0, 0.22, 0.24]} scale={[0.23, 0.14, 0.09]} castShadow>
          <sphereGeometry args={[1, 22, 16]} />
          <meshPhysicalMaterial color="#5897e8" roughness={0.26} sheen={1.0} sheenColor="#cce6ff" clearcoat={0.3} />
        </mesh>
        <mesh position={[0.2, 0.02, 0]} rotation={[0, -0.22, -0.24]} scale={[0.23, 0.14, 0.09]} castShadow>
          <sphereGeometry args={[1, 22, 16]} />
          <meshPhysicalMaterial color="#5897e8" roughness={0.26} sheen={1.0} sheenColor="#cce6ff" clearcoat={0.3} />
        </mesh>
        <mesh position={[0, 0.02, 0.045]} scale={[0.09, 0.09, 0.08]} castShadow>
          <sphereGeometry args={[1, 18, 14]} />
          <meshPhysicalMaterial color="#3c79cc" roughness={0.24} sheen={1.0} />
        </mesh>
        <mesh position={[-0.08, -0.15, 0.01]} rotation={[0, 0, 0.28]} castShadow>
          <boxGeometry args={[0.075, 0.24, 0.018]} />
          <meshPhysicalMaterial color="#4e8ce0" roughness={0.28} sheen={1.0} />
        </mesh>
        <mesh position={[0.08, -0.15, 0.01]} rotation={[0, 0, -0.28]} castShadow>
          <boxGeometry args={[0.075, 0.24, 0.018]} />
          <meshPhysicalMaterial color="#4e8ce0" roughness={0.28} sheen={1.0} />
        </mesh>
      </group>

      {/* Head Group */}
      <group ref={headRef} position={[0, 1.12, 0.04]}>
        <PlushPart geometry={sphereGeo} scale={[0.84, 0.75, 0.72]} color={furColor} />

        {/* Ears with plush fur shells */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.65, 0.56, -0.02]}>
            <PlushPart geometry={sphereGeo} scale={[0.29, 0.29, 0.19]} color={furColor} />
            <mesh position={[0, 0, 0.14]} scale={[0.17, 0.17, 0.07]}>
              <sphereGeometry args={[1, 20, 16]} />
              <meshPhysicalMaterial color={creamColor} roughness={0.94} sheen={0.8} />
            </mesh>
          </group>
        ))}

        {/* Snout Muzzle */}
        <mesh position={[0, -0.16, 0.6]} scale={[0.35, 0.25, 0.22]} castShadow>
          <sphereGeometry args={[1, 28, 22]} />
          <meshPhysicalMaterial color={creamColor} roughness={0.94} sheen={0.85} />
        </mesh>
        {/* Nose + Stitch Seam + Smile */}
        <mesh position={[0, -0.06, 0.79]} scale={[0.11, 0.078, 0.068]} castShadow>
          <sphereGeometry args={[1, 20, 16]} />
          <meshPhysicalMaterial color="#4a2e2a" roughness={0.28} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, -0.09, 0.81]} geometry={seamGeo}>
          <meshStandardMaterial color="#583733" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.2, 0.81]} geometry={smileGeo}>
          <meshStandardMaterial color="#583733" roughness={0.7} />
        </mesh>

        {/* Glossy Glass Eyes with Iris Depth & Studio Catchlights */}
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={side < 0 ? leftEyeRef : rightEyeRef}
            position={[side * 0.29, 0.11, 0.63]}
          >
            <mesh scale={[0.088, 0.102, 0.072]}>
              <sphereGeometry args={[1, 22, 18]} />
              <meshPhysicalMaterial color="#18121a" roughness={0.05} metalness={0.05} clearcoat={1.0} clearcoatRoughness={0.04} />
            </mesh>
            <mesh position={[-0.024, 0.036, 0.065]} scale={[0.025, 0.025, 0.015]}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.022, -0.025, 0.065]} scale={[0.011, 0.011, 0.01]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {/* Rosy Blush Cheeks */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.44, -0.08, 0.56]} rotation={[0, side * 0.4, 0]} scale={[0.14, 0.09, 0.04]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#f58fa8" transparent opacity={blushOpacity} roughness={0.9} />
          </mesh>
        ))}

        {/* Birthday Party Hat in Finale */}
        {chapter === 14 && (
          <group position={[0.04, 0.88, 0.02]} rotation={[0.05, 0, -0.08]}>
            <mesh castShadow>
              <coneGeometry args={[0.32, 0.72, 28]} />
              <meshPhysicalMaterial color="#5897e8" roughness={0.3} sheen={0.9} clearcoat={0.3} />
            </mesh>
            <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.32, 0.042, 12, 28]} />
              <meshPhysicalMaterial color="#f8df97" roughness={0.25} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.39, 0]} scale={[0.115, 0.115, 0.115]}>
              <sphereGeometry args={[1, 16, 14]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.9} sheen={1.0} />
            </mesh>
          </group>
        )}
      </group>

      {/* Left & Right Fur-Shelled Arms */}
      <group ref={leftArmRef} position={[-0.68, 0.38, 0.06]}>
        <PlushPart geometry={capsuleLimbGeo} position={[-0.14, -0.28, 0.12]} rotation={[0.3, 0, 0.2]} color={furColor} />
        <mesh position={[-0.18, -0.58, 0.26]} scale={[0.16, 0.16, 0.12]}>
          <sphereGeometry args={[1, 16, 14]} />
          <meshPhysicalMaterial color={creamColor} roughness={0.94} />
        </mesh>
      </group>

      <group ref={rightArmRef} position={[0.68, 0.38, 0.06]}>
        <PlushPart geometry={capsuleLimbGeo} position={[0.14, -0.28, 0.12]} rotation={[0.3, 0, -0.2]} color={furColor} />
        <mesh position={[0.18, -0.58, 0.26]} scale={[0.16, 0.16, 0.12]}>
          <sphereGeometry args={[1, 16, 14]} />
          <meshPhysicalMaterial color={creamColor} roughness={0.94} />
        </mesh>
      </group>

      {/* Legs & Toe-Bean Paw Pads */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.46, -0.72, 0.26]}>
          <PlushPart
            geometry={sphereGeo}
            rotation={[0.3, side * -0.15, 0]}
            scale={[0.35, 0.3, 0.46]}
            color={furColor}
          />
          <mesh position={[0, -0.02, 0.42]} scale={[0.21, 0.22, 0.08]}>
            <sphereGeometry args={[1, 18, 14]} />
            <meshPhysicalMaterial color={creamColor} roughness={0.94} />
          </mesh>
          <mesh position={[0, -0.05, 0.485]} scale={[0.1, 0.09, 0.04]}>
            <sphereGeometry args={[1, 14, 12]} />
            <meshStandardMaterial color="#f0b6c8" roughness={0.75} />
          </mesh>
          {[-0.08, 0, 0.08].map((tx, tidx) => (
            <mesh key={tidx} position={[tx, 0.08 - Math.abs(tx) * 0.15, 0.48]} scale={[0.036, 0.036, 0.025]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#f0b6c8" roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Floating 3D Hearts during Hug or Petting */}
      {[0, 0.5, 1.0, 1.5, 2.0].map((off, idx) => (
        <FloatingMiniHeart key={idx} offset={off} speed={0.55 + idx * 0.08} active={(chapter === 3 && open) || petCount > 0} />
      ))}
    </group>
  );
}

// ---------- REAL 3D BOTANICAL BLOOMING ROSE BOUQUET (Slide 5) ----------
function SingleRose({ position, rotation, scale = 1, delay = 0 }) {
  const headRef = useRef();
  const petalRefs = useRef([]);
  const bornAt = useRef(performance.now());
  const petalGeo = useMemo(() => createRosePetalGeometry(), []);
  const petalTex = useMemo(() => getRosePetalTexture(), []);

  // 22 petals spiraled at the Golden Angle (137.508 deg)
  const petals = useMemo(() => {
    const golden = 2.3999632;
    return Array.from({ length: 22 }, (_, i) => {
      const ratio = i / 21; // 0 inner bud -> 1 outer petal
      return {
        angle: i * golden,
        radius: 0.03 + ratio * 0.19,
        baseTilt: 0.2 + ratio * 0.88,
        scale: 0.56 + ratio * 0.62,
        yOff: (1 - ratio) * 0.06,
      };
    });
  }, []);

  const stemGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.03, -0.7, 0.02),
      new THREE.Vector3(-0.02, -1.45, -0.02),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.026, 8, false);
  }, []);

  useFrame(({ clock }) => {
    const elapsed = Math.max(0, (performance.now() - bornAt.current) / 1000 - delay);
    const bloom = Math.min(1, elapsed / 1.15);
    const eased = 1 - Math.pow(1 - bloom, 3);

    if (headRef.current) {
      headRef.current.scale.setScalar(0.35 + eased * 0.65);
      headRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.4 + position[0] * 4) * 0.03;
    }
    petalRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const p = petals[i];
      mesh.rotation.x = 0.08 + p.baseTilt * eased;
    });
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stem */}
      <mesh geometry={stemGeo} castShadow>
        <meshPhysicalMaterial color="#3c784c" roughness={0.55} clearcoat={0.2} />
      </mesh>
      {/* 2 Glossy Rose Leaves */}
      {[-1, 1].map((side, idx) => (
        <mesh
          key={idx}
          position={[side * 0.18, -0.58 - idx * 0.25, 0.05]}
          rotation={[0.4, side * 0.4, side * -0.9]}
          scale={[0.24, 0.42, 0.03]}
          castShadow
        >
          <sphereGeometry args={[1, 14, 10]} />
          <meshPhysicalMaterial color="#3c7d4d" roughness={0.32} clearcoat={0.55} />
        </mesh>
      ))}

      {/* Flower Head */}
      <group ref={headRef} position={[0, 0.02, 0]}>
        {/* Green Calyx Base */}
        <mesh position={[0, -0.05, 0]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial color="#458255" roughness={0.6} />
        </mesh>
        {Array.from({ length: 5 }, (_, s) => {
          const a = (s / 5) * Math.PI * 2;
          return (
            <mesh
              key={s}
              position={[Math.sin(a) * 0.09, -0.03, Math.cos(a) * 0.09]}
              rotation={[1.15, a, 0]}
              scale={[0.045, 0.14, 0.015]}
            >
              <coneGeometry args={[1, 1.5, 6]} />
              <meshStandardMaterial color="#3d784c" roughness={0.55} />
            </mesh>
          );
        })}

        {/* 22 Spiraled Velvet Petals */}
        {petals.map((p, i) => (
          <group key={i} rotation={[0, p.angle, 0]} position={[0, p.yOff, 0]}>
            <mesh
              ref={(el) => (petalRefs.current[i] = el)}
              geometry={petalGeo}
              position={[0, 0, p.radius]}
              scale={p.scale}
              castShadow
            >
              <meshPhysicalMaterial
                map={petalTex}
                roughness={0.52}
                sheen={1.0}
                sheenRoughness={0.5}
                sheenColor="#ffc4d6"
                clearcoat={0.18}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        ))}

        {/* Morning Dewdrops on outer petals */}
        {[
          [0.14, 0.16, 0.22],
          [-0.16, 0.12, 0.19],
          [0.04, 0.22, -0.18],
        ].map((dp, di) => (
          <mesh key={di} position={dp}>
            <sphereGeometry args={[0.022, 12, 10]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transmission={0.9}
              opacity={1}
              transparent
              roughness={0.04}
              ior={1.33}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function RoseBouquetScene({ roseCount = 0, pointer }) {
  const groupRef = useRef();
  const petalGeo = useMemo(() => createRosePetalGeometry(), []);
  const petalTex = useMemo(() => getRosePetalTexture(), []);
  const fallingRefs = useRef([]);

  const roseSlots = [
    { pos: [0, 0.35, 0.12], rot: [0.14, 0, 0], scale: 1.12 },
    { pos: [-0.54, 0.18, 0.0], rot: [0.18, 0.3, 0.26], scale: 1.0 },
    { pos: [0.54, 0.18, 0.0], rot: [0.18, -0.3, -0.26], scale: 1.0 },
    { pos: [-0.32, 0.48, -0.22], rot: [0.06, 0.2, 0.15], scale: 0.96 },
    { pos: [0.32, 0.48, -0.22], rot: [0.06, -0.2, -0.15], scale: 0.96 },
  ];

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, pointer.x * 0.35 + Math.sin(t * 0.5) * 0.12, 0.08);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -pointer.y * 0.12, 0.08);
    }
    fallingRefs.current.forEach((m, idx) => {
      if (!m) return;
      if (roseCount === 0) {
        m.visible = false;
        return;
      }
      m.visible = true;
      const cycle = ((t * 0.28 + idx * 0.31) % 1);
      m.position.y = 1.6 - cycle * 3.1;
      m.position.x = Math.sin(t * 1.4 + idx * 2.1) * 1.15;
      m.position.z = 0.5 + Math.cos(t + idx) * 0.4;
      m.rotation.set(t + idx, t * 0.8 + idx, t * 0.5);
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.12, 0]}>
      {roseSlots.slice(0, roseCount).map((slot, idx) => (
        <SingleRose key={idx} position={slot.pos} rotation={slot.rot} scale={slot.scale} />
      ))}

      {/* Satin Ribbon Bouquet Wrap when roses appear */}
      {roseCount > 0 && (
        <group position={[0, -0.68, 0.05]}>
          <mesh rotation={[0.1, 0, 0]} castShadow>
            <cylinderGeometry args={[0.19, 0.15, 0.22, 24]} />
            <meshPhysicalMaterial color="#67a8ef" roughness={0.28} sheen={1.0} sheenColor="#d9edff" clearcoat={0.25} />
          </mesh>
          <mesh position={[-0.14, 0.02, 0.17]} rotation={[0, 0.3, 0.25]} scale={[0.18, 0.1, 0.06]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshPhysicalMaterial color="#7cb9f8" roughness={0.28} sheen={1.0} />
          </mesh>
          <mesh position={[0.14, 0.02, 0.17]} rotation={[0, -0.3, -0.25]} scale={[0.18, 0.1, 0.06]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshPhysicalMaterial color="#7cb9f8" roughness={0.28} sheen={1.0} />
          </mesh>
        </group>
      )}

      {/* Drifting 3D Velvet Rose Petals */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} ref={(el) => (fallingRefs.current[i] = el)} geometry={petalGeo} scale={0.48}>
          <meshPhysicalMaterial map={petalTex} roughness={0.5} sheen={1.0} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// ---------- REAL BAKERY 3D CAKE + CANDLE GLOW + KNIFE & SLICE ----------
function Candle({ position, open }) {
  const flameOuter = useRef();
  const flameInner = useRef();
  const haloRef = useRef();
  const smokeGroup = useRef();
  const blownAt = useRef(null);

  useEffect(() => {
    blownAt.current = open ? performance.now() : null;
  }, [open]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const seed = position[0] * 11 + position[2] * 7;

    if (!open && flameOuter.current && flameInner.current && haloRef.current) {
      const flicker = 1 + Math.sin(t * 17 + seed) * 0.1 + Math.cos(t * 29 + seed) * 0.08;
      const sway = Math.sin(t * 9 + seed) * 0.14;
      flameOuter.current.scale.set(0.052 * (1 + (1 - flicker) * 0.3), 0.14 * flicker, 0.052);
      flameOuter.current.rotation.z = sway;
      flameInner.current.scale.set(0.026, 0.08 * flicker, 0.026);
      flameInner.current.rotation.z = sway * 0.7;
      haloRef.current.scale.setScalar(0.22 * flicker);
    }

    if (open && smokeGroup.current && blownAt.current !== null) {
      const elapsed = (performance.now() - blownAt.current) / 1000;
      smokeGroup.current.children.forEach((puff, i) => {
        const localT = elapsed - i * 0.15;
        if (localT < 0 || localT > 2.8) {
          puff.visible = false;
          return;
        }
        puff.visible = true;
        const p = localT / 2.8;
        puff.position.y = 0.25 + p * 0.92;
        puff.position.x = Math.sin(p * 6 + seed + i) * 0.09 * p;
        puff.scale.setScalar(0.03 + p * 0.1);
        puff.material.opacity = (1 - p) * 0.42;
      });
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.036, 0.04, 0.46, 18]} />
        <meshPhysicalMaterial color="#87b8f2" roughness={0.28} clearcoat={0.35} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.039, 0.039, 0.055, 18]} />
        <meshStandardMaterial color="#f6d57a" roughness={0.3} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.05, 8]} />
        <meshStandardMaterial color="#2a1f1d" />
      </mesh>

      {!open && (
        <>
          <mesh ref={haloRef} position={[0, 0.35, 0]}>
            <sphereGeometry args={[1, 12, 12]} />
            <meshBasicMaterial color="#ffb84d" transparent opacity={0.26} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh ref={flameOuter} position={[0, 0.34, 0]}>
            <sphereGeometry args={[1, 16, 14]} />
            <meshBasicMaterial color="#ff9d2e" transparent opacity={0.92} />
          </mesh>
          <mesh ref={flameInner} position={[0, 0.32, 0]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#fff9d6" />
          </mesh>
        </>
      )}

      <group ref={smokeGroup}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} visible={false}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial color="#eef5fd" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CutCrossSection({ radius, height, theta, sliceTex }) {
  return (
    <group rotation={[0, theta, 0]}>
      <mesh position={[0, 0, radius / 2]}>
        <boxGeometry args={[0.012, height * 0.99, radius]} />
        <meshStandardMaterial map={sliceTex} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Cake({ chapter, open, decor = [], cut, pointer }) {
  const cakeGroupRef = useRef();
  const sliceRef = useRef();
  const plateRef = useRef();
  const knifeRef = useRef();
  const lightRef = useRef();
  const cutAnimTime = useRef(0);

  const { bumpTex, sliceTex } = useMemo(() => getCakeTextures(), []);
  const starGeo = useMemo(() => createStarGeometry(0.068, 0.032, 0.022), []);
  const heartGeo = useMemo(() => createHeartGeometry(0.088, 0.024), []);

  const SLICE_START = -Math.PI / 8;
  const SLICE_ANGLE = Math.PI / 4;
  const MAIN_START = SLICE_START + SLICE_ANGLE;
  const MAIN_LENGTH = Math.PI * 2 - SLICE_ANGLE;

  const tiers = [
    { y: -0.52, r: 1.08, h: 0.5, color: '#9ac6f7', drip: '#ffffff' },
    { y: -0.02, r: 0.82, h: 0.5, color: '#fff4e6', drip: '#7db6f4' },
    { y: 0.46, r: 0.56, h: 0.46, color: '#f4c2d8', drip: '#ffffff' },
  ];

  useEffect(() => {
    if (!cut) cutAnimTime.current = 0;
  }, [cut]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (cakeGroupRef.current) {
      const targetRotY = pointer.x * 0.36 + (cut ? -0.14 : Math.sin(t * 0.45) * 0.14);
      cakeGroupRef.current.rotation.y = THREE.MathUtils.lerp(cakeGroupRef.current.rotation.y, targetRotY, 0.08);
      cakeGroupRef.current.position.y = -0.18 + Math.sin(t * 1.4) * 0.022;
    }

    if (lightRef.current) {
      const targetIntensity = !open ? 2.4 + Math.sin(t * 18) * 0.3 : 0;
      lightRef.current.intensity = THREE.MathUtils.lerp(lightRef.current.intensity, targetIntensity, 0.12);
    }

    if (cut) cutAnimTime.current = Math.min(2.5, cutAnimTime.current + delta);

    if (knifeRef.current) {
      if (chapter === 10 && open && !cut) {
        knifeRef.current.visible = true;
        knifeRef.current.position.y = 1.28 + Math.sin(t * 3) * 0.06;
        knifeRef.current.position.z = 0.65;
        knifeRef.current.rotation.x = 0.22;
      } else if (cut && cutAnimTime.current < 1.35) {
        knifeRef.current.visible = true;
        const p = cutAnimTime.current;
        if (p < 0.6) {
          const down = p / 0.6;
          knifeRef.current.position.y = THREE.MathUtils.lerp(1.28, 0.04, down);
          knifeRef.current.rotation.x = THREE.MathUtils.lerp(0.22, 0.04, down);
        } else {
          const up = (p - 0.6) / 0.75;
          knifeRef.current.position.y = THREE.MathUtils.lerp(0.04, 1.85, up);
          knifeRef.current.position.z = THREE.MathUtils.lerp(0.65, 1.45, up);
        }
      } else {
        knifeRef.current.visible = false;
      }
    }

    const slideProgress = cut ? Math.max(0, Math.min(1, (cutAnimTime.current - 0.55) / 0.85)) : 0;
    const eased = 1 - Math.pow(1 - slideProgress, 3);

    if (sliceRef.current) {
      sliceRef.current.position.z = eased * 0.74;
      sliceRef.current.position.y = eased * -0.04;
    }
    if (plateRef.current) {
      plateRef.current.visible = eased > 0.05;
      plateRef.current.position.z = 1.25;
      plateRef.current.scale.setScalar(0.5 + eased * 0.5);
    }
  });

  const toppingAngles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      arr.push(MAIN_START + 0.22 + (i / 9) * (MAIN_LENGTH - 0.44));
    }
    return arr;
  }, [MAIN_START, MAIN_LENGTH]);

  return (
    <group ref={cakeGroupRef} position={[0, -0.18, 0]}>
      <pointLight ref={lightRef} position={[0, 1.38, 0.2]} color="#ffbd59" distance={5} intensity={2.4} />

      {/* Glossy Reflective Porcelain Pedestal Stand */}
      <group position={[0, -0.82, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[1.25, 1.2, 0.08, 52]} />
          <meshPhysicalMaterial color="#fbfdff" roughness={0.14} metalness={0.05} clearcoat={0.9} clearcoatRoughness={0.08} />
        </mesh>
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.29, 0.4, 28]} />
          <meshPhysicalMaterial color="#eef6ff" roughness={0.16} clearcoat={0.85} />
        </mesh>
        <mesh position={[0, -0.44, 0]} receiveShadow>
          <cylinderGeometry args={[0.57, 0.63, 0.07, 36]} />
          <meshPhysicalMaterial color="#fbfdff" roughness={0.14} clearcoat={0.9} />
        </mesh>
      </group>

      {/* Main Cake Body */}
      <group>
        {tiers.map(({ y, r, h, color, drip }) => (
          <group key={y} position={[0, y, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[r, r, h, 56, 1, false, MAIN_START, MAIN_LENGTH]} />
              <meshPhysicalMaterial bumpMap={bumpTex} bumpScale={0.018} color={color} roughness={0.55} sheen={0.45} />
            </mesh>
            <CutCrossSection radius={r} height={h} theta={SLICE_START} sliceTex={sliceTex} />
            <CutCrossSection radius={r} height={h} theta={MAIN_START} sliceTex={sliceTex} />

            {/* Piped whipped-cream pearls */}
            {Array.from({ length: 18 }, (_, i) => {
              const a = MAIN_START + 0.1 + (i / 17) * (MAIN_LENGTH - 0.2);
              return (
                <mesh key={i} position={[Math.sin(a) * (r + 0.015), -h / 2 + 0.035, Math.cos(a) * (r + 0.015)]} castShadow>
                  <sphereGeometry args={[0.045, 12, 10]} />
                  <meshPhysicalMaterial color="#ffffff" roughness={0.42} sheen={0.5} />
                </mesh>
              );
            })}

            {/* Glossy Ganache Drips */}
            {Array.from({ length: 12 }, (_, i) => {
              const a = MAIN_START + 0.18 + (i / 11) * (MAIN_LENGTH - 0.36);
              const dripH = 0.09 + (i % 3) * 0.055;
              return (
                <mesh key={i} position={[Math.sin(a) * (r + 0.012), h / 2 - dripH * 0.5, Math.cos(a) * (r + 0.012)]}>
                  <capsuleGeometry args={[0.028, dripH, 6, 10]} />
                  <meshPhysicalMaterial color={drip} roughness={0.15} clearcoat={0.95} clearcoatRoughness={0.08} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* Cut Cake Slice Wedge */}
      <group ref={sliceRef}>
        {tiers.map(({ y, r, h, color }) => (
          <group key={y} position={[0, y, 0]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[r, r, h, 24, 1, false, SLICE_START, SLICE_ANGLE]} />
              <meshPhysicalMaterial bumpMap={bumpTex} bumpScale={0.018} color={color} roughness={0.55} />
            </mesh>
            <CutCrossSection radius={r} height={h} theta={SLICE_START} sliceTex={sliceTex} />
            <CutCrossSection radius={r} height={h} theta={SLICE_START + SLICE_ANGLE} sliceTex={sliceTex} />
          </group>
        ))}
      </group>

      {/* Mini Porcelain Plate that glides under the cut slice */}
      <mesh ref={plateRef} visible={false} position={[0, -0.84, 1.25]} receiveShadow>
        <cylinderGeometry args={[0.62, 0.45, 0.05, 32]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={0.9} />
      </mesh>

      {/* Real 3D Toppings */}
      {decor.includes('Blueberries') &&
        toppingAngles.map((a, idx) => (
          <group key={'b' + idx} position={[Math.sin(a) * 0.45, 0.72, Math.cos(a) * 0.45]}>
            <mesh castShadow>
              <sphereGeometry args={[0.052, 16, 14]} />
              <meshPhysicalMaterial color="#274c94" roughness={0.18} clearcoat={0.8} />
            </mesh>
            <mesh position={[0, 0.048, 0]}>
              <cylinderGeometry args={[0.018, 0.01, 0.015, 6]} />
              <meshStandardMaterial color="#162b54" roughness={0.6} />
            </mesh>
          </group>
        ))}

      {decor.includes('Stars') &&
        toppingAngles.slice(0, 7).map((a, idx) => (
          <mesh
            key={'s' + idx}
            geometry={starGeo}
            position={[Math.sin(a + 0.15) * 0.72, 0.27, Math.cos(a + 0.15) * 0.72]}
            rotation={[0, a, 0.1]}
            castShadow
          >
            <meshPhysicalMaterial color="#ffd76a" roughness={0.18} metalness={0.78} clearcoat={0.5} />
          </mesh>
        ))}

      {decor.includes('Hearts') &&
        toppingAngles.slice(0, 8).map((a, idx) => (
          <mesh
            key={'h' + idx}
            geometry={heartGeo}
            position={[Math.sin(a - 0.1) * 0.97, -0.22, Math.cos(a - 0.1) * 0.97]}
            rotation={[0, a, 0]}
            castShadow
          >
            <meshPhysicalMaterial color={idx % 2 === 0 ? '#ff8fb8' : '#73b9f5'} roughness={0.2} clearcoat={0.75} />
          </mesh>
        ))}

      {[
        [-0.2, 0.88, -0.14],
        [0, 0.88, -0.24],
        [0.2, 0.88, -0.14],
      ].map((pos, idx) => (
        <Candle key={idx} position={pos} open={open} />
      ))}

      {/* Mirror-Chrome Cake Knife */}
      <group ref={knifeRef} visible={false} position={[0, 1.28, 0.65]}>
        <mesh position={[0, 0, -0.45]} rotation={[0.06, 0, 0]} castShadow>
          <boxGeometry args={[0.02, 0.14, 0.95]} />
          <meshPhysicalMaterial color="#f2f7fc" metalness={0.96} roughness={0.08} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0.28]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.048, 0.5, 16]} />
          <meshPhysicalMaterial color="#fff9f2" roughness={0.22} clearcoat={0.7} />
        </mesh>
        <mesh position={[0, 0.01, 0.03]}>
          <boxGeometry args={[0.06, 0.16, 0.04]} />
          <meshPhysicalMaterial color="#d8e3ef" metalness={0.9} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}

export default function Scene({ kind, open, chapter, decor, cut, roseCount = 0, onPet }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [petCount, setPetCount] = useState(0);
  const shadowTex = useMemo(() => createShadowTexture(), []);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x: THREE.MathUtils.clamp(nx, -1, 1), y: THREE.MathUtils.clamp(ny, -1, 1) });
  };

  const handleTap = () => {
    if (kind === 'teddy') {
      setPetCount((c) => c + 1);
      onPet?.();
    }
  };

  return (
    <div
      className="scene3d"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      onClick={handleTap}
      title={kind === 'cake' ? 'Move cursor to admire the cake' : kind === 'rose' ? 'Move cursor to admire the roses' : 'Tap to cuddle teddy ♡'}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ position: [0, 0.35, 5.75], fov: 42 }}
      >
        <StudioEnvironment />
        <ambientLight intensity={0.45} color="#f5f9ff" />
        <directionalLight
          castShadow
          position={[3.8, 6.2, 4.5]}
          intensity={1.55}
          color="#fffaf0"
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight position={[-3.5, 2.2, -2.8]} intensity={0.85} color="#9bc7ff" />

        <mesh position={[0, -1.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.6, 2.4]} />
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>

        {kind === 'cake' ? (
          <Cake chapter={chapter} open={open} decor={decor} cut={cut} pointer={pointer} />
        ) : kind === 'rose' ? (
          <RoseBouquetScene roseCount={roseCount} pointer={pointer} />
        ) : (
          <Teddy chapter={chapter} open={open} pointer={pointer} petCount={petCount} />
        )}
      </Canvas>
    </div>
  );
}
