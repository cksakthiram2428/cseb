import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ShowcaseProjectItem } from '../data/showcaseProjects';
import {
  getCached3DProjectImage,
  request3DProjectImage,
  subscribe3DProjectImage,
} from '../three/showcaseFallback3D';

export interface ShowcaseSequenceState {
  scrollProgress: number;
  activeIndex: number;
  totalItems: number;
  stepNonce: number;
  stepDirection: 1 | -1;
  openAmount: number;
  revealAmount: number;
  holderRotY: number;
  activeProjectId: string;
  activeImageUrl: string;
  activeTitle: string;
  activeCategory: string;
  activeStatus: string;
  activeIndexLabel: string;
}

interface ProjectsShowcase3DProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  sequenceRef: React.MutableRefObject<ShowcaseSequenceState>;
  projects: ShowcaseProjectItem[];
  aiImages: Record<string, string>;
  prefersReducedMotion: boolean;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    const consumedWords = lines.join(' ').split(/\s+/).filter(Boolean).length + current.split(/\s+/).filter(Boolean).length;
    const hasMore = consumedWords < words.length;
    lines.push(hasMore ? `${current.slice(0, 26)}…` : current);
  }
  return lines;
}

function createFallbackTexture(
  title: string,
  category: string,
  status = 'ACTIVE',
  indexLabel = '01'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const accent =
      category === 'Hardware'
        ? '#e5c158'
        : category === 'Startup'
        ? '#a78bfa'
        : '#38bdf8';

    ctx.clearRect(0, 0, 768, 480);
    const grad = ctx.createLinearGradient(0, 0, 768, 480);
    grad.addColorStop(0, 'rgba(14, 16, 15, 0.56)');
    grad.addColorStop(0.5, 'rgba(20, 23, 22, 0.48)');
    grad.addColorStop(1, 'rgba(26, 29, 28, 0.42)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 480);

    // Architectural coordinate grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 768; x += 38.4) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 480);
      ctx.stroke();
    }
    for (let y = 0; y <= 480; y += 38.4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(768, y);
      ctx.stroke();
    }

    // Subtle concentric orbital rings watermark
    ctx.save();
    ctx.translate(580, 240);
    ctx.strokeStyle = `${accent}33`;
    ctx.lineWidth = 1.5;
    [90, 145, 200].forEach((r) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // Outer metallic frame
    ctx.strokeStyle = 'rgba(229, 193, 88, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 720, 432);

    // Top-middle uppercase header + title
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '600 17px monospace';
    ctx.fillText(
      `${indexLabel}  ·  ${category.toUpperCase()}  ·  ${status.toUpperCase()}`,
      384,
      64
    );

    // Wrapped uppercase title
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 32px sans-serif';
    const lines = wrapTextLines(ctx, title.toUpperCase(), 660, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 384, 114 + idx * 44);
    });
    ctx.textAlign = 'left';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ProjectsShowcase3D: React.FC<ProjectsShowcase3DProps> = ({
  sectionRef,
  sequenceRef,
  projects,
  aiImages,
  prefersReducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Sync latest projects & images for background preloading
  const projectsRef = useRef(projects);
  projectsRef.current = projects;
  const aiImagesRef = useRef(aiImages);
  aiImagesRef.current = aiImages;

  useEffect(() => {
    const container = mountRef.current;
    const sectionEl = sectionRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const glCanvas = document.createElement('canvas');
        const gl = glCanvas.getContext('webgl2') || glCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e100f, 0.022);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.65, 7.6);
    camera.lookAt(0, 0.05, 0);

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Environment reflection map for glass facets and golden metals
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Lighting: warm gold key, electric cyan fill, subtle violet back rim
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0e100f, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfde68a, 1.9);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);

    const blueFillLight = new THREE.PointLight(0x38bdf8, 2.4, 18, 1.6);
    blueFillLight.position.set(-4.5, 1.5, 4.0);
    scene.add(blueFillLight);

    const violetRimLight = new THREE.PointLight(0x8b5cf6, 1.8, 16, 1.6);
    violetRimLight.position.set(3.5, -1.2, -4.0);
    scene.add(violetRimLight);

    const coreGlowLight = new THREE.PointLight(0xe5c158, 2.0, 9, 1.5);
    coreGlowLight.position.set(0, 0.15, 0);
    scene.add(coreGlowLight);

    // Master Space Stage Group (keeps center visual framed slightly left-center on wide screens for info panel balance)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // 1. Space Starlight Particles (InstancedMesh)
    const starCount = 260;
    const starGeo = new THREE.OctahedronGeometry(0.032, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
    });
    const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const r = 6.5 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      const x = r * Math.cos(theta) * Math.cos(phi);
      const y = r * Math.sin(phi) + 0.5;
      const z = r * Math.sin(theta) * Math.cos(phi) - 2.0;
      const s = 0.5 + Math.random() * 1.1;

      _vec3.set(x, y, z);
      _quat.setFromAxisAngle(_vec3.clone().set(0, 1, 0), Math.random() * Math.PI);
      _scale.setScalar(s);
      _mat4.compose(_vec3, _quat, _scale);
      starMesh.setMatrixAt(i, _mat4);

      if (i % 4 === 0) _color.setHex(0xe5c158);
      else if (i % 3 === 0) _color.setHex(0x38bdf8);
      else if (i % 7 === 0) _color.setHex(0xa78bfa);
      else _color.setHex(0xe2e8f0);
      starMesh.setColorAt(i, _color);
    }
    starMesh.instanceMatrix.needsUpdate = true;
    if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true;
    stageGroup.add(starMesh);

    // 2. Futuristic Circular Platform below the floating crystalline holder
    const platformGroup = new THREE.Group();
    platformGroup.position.set(0, -2.05, 0);
    stageGroup.add(platformGroup);

    const pedestalProfile = [
      new THREE.Vector2(0.0, -0.35),
      new THREE.Vector2(2.45, -0.35),
      new THREE.Vector2(2.35, -0.14),
      new THREE.Vector2(2.05, -0.12),
      new THREE.Vector2(1.92, 0.02),
      new THREE.Vector2(1.45, 0.04),
      new THREE.Vector2(1.32, 0.12),
      new THREE.Vector2(0.0, 0.12),
    ];
    const pedestalGeo = new THREE.LatheGeometry(pedestalProfile, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x161918,
      metalness: 0.82,
      roughness: 0.32,
    });
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    platformGroup.add(pedestalMesh);

    const platformBlueRingGeo = new THREE.TorusGeometry(2.34, 0.024, 14, 72);
    const platformBlueMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const platformBlueRing = new THREE.Mesh(platformBlueRingGeo, platformBlueMat);
    platformBlueRing.rotation.x = Math.PI / 2;
    platformBlueRing.position.y = -0.12;
    platformGroup.add(platformBlueRing);

    const platformGoldRingGeo = new THREE.TorusGeometry(1.92, 0.02, 14, 72);
    const platformGoldMat = new THREE.MeshBasicMaterial({
      color: 0xe5c158,
      transparent: true,
      opacity: 0.9,
    });
    const platformGoldRing = new THREE.Mesh(platformGoldRingGeo, platformGoldMat);
    platformGoldRing.rotation.x = Math.PI / 2;
    platformGoldRing.position.y = 0.03;
    platformGroup.add(platformGoldRing);

    // Holographic radial grid disc on top of the circular platform
    const holoDiscGeo = new THREE.CircleGeometry(1.86, 64);
    const holoDiscMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.5 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uEnergy;
        varying vec2 vUv;

        void main() {
          vec2 centered = (vUv - 0.5) * 2.0;
          float r = length(centered);
          if (r > 1.0) discard;

          float angle = atan(centered.y, centered.x);
          float rings = smoothstep(0.94, 0.99, sin(r * 28.0 - uTime * 1.4) * 0.5 + 0.5);
          float spokes = smoothstep(0.97, 1.0, abs(cos(angle * 6.0 + uTime * 0.35)));
          float sweep = smoothstep(0.4, 1.0, sin(angle - uTime * 1.1));
          float radialFade = (1.0 - smoothstep(0.55, 1.0, r)) * smoothstep(0.06, 0.25, r);

          vec3 colBlue = vec3(0.22, 0.74, 0.97);
          vec3 colGold = vec3(0.90, 0.76, 0.34);
          vec3 col = mix(colBlue, colGold, sweep * 0.55);

          float alpha = (rings * 0.45 + spokes * 0.35 + sweep * 0.14) * radialFade * (0.45 + uEnergy * 0.45);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const holoDisc = new THREE.Mesh(holoDiscGeo, holoDiscMat);
    holoDisc.rotation.x = -Math.PI / 2;
    holoDisc.position.y = 0.13;
    platformGroup.add(holoDisc);

    // Subtle upward projection column from platform to holder
    const beamConeGeo = new THREE.CylinderGeometry(1.15, 0.65, 2.2, 32, 1, true);
    const beamConeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float fadeY = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
          float stripe = 0.7 + 0.3 * sin(vUv.x * 25.1327 + uTime * 1.2);
          vec3 col = mix(vec3(0.22, 0.74, 0.97), vec3(0.90, 0.76, 0.34), vUv.y);
          gl_FragColor = vec4(col, fadeY * stripe * 0.11);
        }
      `,
    });
    const beamCone = new THREE.Mesh(beamConeGeo, beamConeMat);
    beamCone.position.y = 1.15;
    platformGroup.add(beamCone);

    // 3. Animated Orbital Rings surrounding the Crystalline Holder
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 0.18, 0);
    stageGroup.add(orbitGroup);

    const goldRingMat = new THREE.MeshPhysicalMaterial({
      color: 0xe5c158,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.6,
      emissive: 0x4b3808,
      emissiveIntensity: 0.45,
    });
    const blueRingMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.65,
      roughness: 0.22,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.65,
    });
    const violetRingMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      metalness: 0.6,
      roughness: 0.25,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.5,
    });

    const outerGoldOrbitGeo = new THREE.TorusGeometry(2.38, 0.032, 18, 96);
    const outerGoldOrbit = new THREE.Mesh(outerGoldOrbitGeo, goldRingMat);
    outerGoldOrbit.rotation.set(Math.PI / 3.4, Math.PI / 8, 0);
    orbitGroup.add(outerGoldOrbit);

    const midBlueOrbitGeo = new THREE.TorusGeometry(1.96, 0.02, 16, 84);
    const midBlueOrbit = new THREE.Mesh(midBlueOrbitGeo, blueRingMat);
    midBlueOrbit.rotation.set(-Math.PI / 2.8, Math.PI / 5, 0);
    orbitGroup.add(midBlueOrbit);

    const innerVioletOrbitGeo = new THREE.TorusGeometry(1.62, 0.015, 14, 72);
    const innerVioletOrbit = new THREE.Mesh(innerVioletOrbitGeo, violetRingMat);
    innerVioletOrbit.rotation.set(Math.PI / 2.1, -Math.PI / 6, 0);
    orbitGroup.add(innerVioletOrbit);

    const satGeo = new THREE.OctahedronGeometry(0.085, 0);
    const orbitalNodes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const node = new THREE.Mesh(satGeo, i % 2 === 0 ? goldRingMat : blueRingMat);
      orbitGroup.add(node);
      orbitalNodes.push(node);
    }

    // 4. Floating Futuristic 3D Crystalline Geometric Holder
    const holderGroup = new THREE.Group();
    holderGroup.position.set(0, 0.18, 0);
    stageGroup.add(holderGroup);

    // Glowing Abstract Core (prominent in Frame 1 & pulses when projecting)
    const coreGroup = new THREE.Group();
    holderGroup.add(coreGroup);

    const coreShaderGeo = new THREE.IcosahedronGeometry(0.46, 2);
    const coreShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPulse: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        uniform float uTime;
        void main() {
          vec3 p = position + normal * (sin(position.y * 6.0 + uTime * 2.4) * 0.025);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPulse;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(0.0, dot(viewDir, vNormal)), 2.2);
          vec3 gold = vec3(0.92, 0.77, 0.34);
          vec3 cyan = vec3(0.22, 0.74, 0.97);
          vec3 violet = vec3(0.55, 0.36, 0.96);
          float mixWave = sin(uTime * 1.4 + vNormal.y * 3.0) * 0.5 + 0.5;
          vec3 col = mix(cyan, gold, mixWave);
          col = mix(col, violet, fresnel * 0.42);
          float alpha = (0.38 + fresnel * 0.62) * uPulse;
          gl_FragColor = vec4(col * 1.35, alpha);
        }
      `,
    });
    const abstractCore = new THREE.Mesh(coreShaderGeo, coreShaderMat);
    coreGroup.add(abstractCore);

    const coreCageGeo = new THREE.OctahedronGeometry(0.62, 0);
    const coreCageEdges = new THREE.EdgesGeometry(coreCageGeo);
    const coreCageMat = new THREE.LineBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.88,
    });
    const coreCage = new THREE.LineSegments(coreCageEdges, coreCageMat);
    coreGroup.add(coreCage);

    // Articulated Crystalline Glass Facets (single-pass reflective glass for 60fps scroll smoothness)
    const crystalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9bd7ff,
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      envMapIntensity: 1.75,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.32,
      side: THREE.DoubleSide,
    });

    const blueEdgeLineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.92,
    });
    const goldEdgeLineMat = new THREE.LineBasicMaterial({
      color: 0xe5c158,
      transparent: true,
      opacity: 0.85,
    });

    // Faceted crystal prism geometry for each petal
    const petalGeo = new THREE.CylinderGeometry(0.04, 0.62, 1.08, 4, 1);
    const petalEdgesGeo = new THREE.EdgesGeometry(petalGeo);
    const innerRibGeo = new THREE.OctahedronGeometry(0.32, 0);
    const innerRibEdgesGeo = new THREE.EdgesGeometry(innerRibGeo);

    interface CrystalPetal {
      pivot: THREE.Group;
      azimuth: number;
      tier: 1 | -1;
    }
    const crystalPetals: CrystalPetal[] = [];

    for (let tier of [1, -1] as const) {
      for (let i = 0; i < 4; i++) {
        const azimuth = (i * Math.PI) / 2 + (tier === 1 ? Math.PI / 4 : 0);
        const pivot = new THREE.Group();
        pivot.rotation.y = azimuth;

        const mesh = new THREE.Mesh(petalGeo, crystalGlassMat);
        mesh.position.y = tier * 0.56;
        if (tier === -1) mesh.rotation.x = Math.PI;
        mesh.renderOrder = 3;

        const edgeLines = new THREE.LineSegments(
          petalEdgesGeo,
          i % 2 === 0 ? blueEdgeLineMat : goldEdgeLineMat
        );
        mesh.add(edgeLines);

        const innerAccent = new THREE.LineSegments(
          innerRibEdgesGeo,
          i % 2 === 0 ? goldEdgeLineMat : blueEdgeLineMat
        );
        innerAccent.scale.set(0.7, 1.4, 0.7);
        mesh.add(innerAccent);

        pivot.add(mesh);
        holderGroup.add(pivot);
        crystalPetals.push({ pivot, azimuth, tier });
      }
    }

    // 5. Dynamic Carousel Project Projection emerging from the Crystalline Core
    const projectionGroup = new THREE.Group();
    projectionGroup.position.set(0, 0.18, 0);
    stageGroup.add(projectionGroup);

    const outgoingGroup = new THREE.Group();
    outgoingGroup.position.set(0, 0.18, 2.28);
    outgoingGroup.visible = false;
    stageGroup.add(outgoingGroup);

    const textureLoader = new THREE.TextureLoader();
    const textureCache = new Map<string, THREE.Texture>();
    const renderUnsubs: Array<() => void> = [];
    const preloadTimers: number[] = [];
    const fallbackTex = createFallbackTexture('PROJECT SHOWCASE', 'SPACE EXHIBITION', 'READY', '01');
    let currentLoadedKey = '';
    let activeTextureRef: THREE.Texture = fallbackTex;

    const createLabeledImageTexture = (
      source: HTMLImageElement | HTMLCanvasElement,
      title: string,
      category: string,
      status: string,
      indexLabel: string
    ): THREE.CanvasTexture => {
      const targetW = 896;
      const targetH = 560;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.fillStyle = '#0e100f';
        ctx.fillRect(0, 0, targetW, targetH);

        const srcW =
          source instanceof HTMLImageElement ? source.naturalWidth : source.width;
        const srcH =
          source instanceof HTMLImageElement ? source.naturalHeight : source.height;
        let drawW = targetW;
        let drawH = targetH;
        let drawX = 0;
        let drawY = 0;

        if (srcW > 0 && srcH > 0) {
          const imgRatio = srcW / srcH;
          const boxRatio = targetW / targetH;
          if (imgRatio > boxRatio) {
            drawW = targetH * imgRatio;
            drawX = (targetW - drawW) * 0.5;
          } else {
            drawH = targetW / imgRatio;
            drawY = (targetH - drawH) * 0.5;
          }
        }

        ctx.drawImage(source, drawX, drawY, drawW, drawH);

        // Top-only subtle gradient scrim for crisp top-middle uppercase label readability
        const topScrim = ctx.createLinearGradient(0, 0, 0, 200);
        topScrim.addColorStop(0, 'rgba(8, 10, 12, 0.78)');
        topScrim.addColorStop(0.55, 'rgba(8, 10, 12, 0.36)');
        topScrim.addColorStop(1, 'rgba(8, 10, 12, 0)');
        ctx.fillStyle = topScrim;
        ctx.fillRect(0, 0, targetW, 200);

        const accent =
          category === 'Hardware'
            ? '#e5c158'
            : category === 'Startup'
            ? '#a78bfa'
            : '#38bdf8';

        ctx.textAlign = 'center';

        ctx.fillStyle = accent;
        ctx.font = '600 17px monospace';
        ctx.fillText(
          `${indexLabel}  ·  ${category.toUpperCase()}  ·  ${status.toUpperCase()}`,
          targetW * 0.5,
          42
        );

        ctx.font = '700 33px sans-serif';
        const lines = wrapTextLines(ctx, title.toUpperCase(), 790, 2);
        lines.forEach((line, idx) => {
          const yPos = 84 + idx * 40;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
          ctx.fillText(line, targetW * 0.5 + 1.5, yPos + 1.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(line, targetW * 0.5, yPos);
        });
        ctx.textAlign = 'left';
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      return tex;
    };

    const loadOrGetTexture = (
      projectId: string,
      url: string,
      title: string,
      category: string,
      status: string,
      indexLabel: string,
      priority = false
    ): THREE.Texture => {
      const cacheKey = url ? `${projectId}:${url}` : projectId;
      const existing = textureCache.get(cacheKey);
      if (existing) return existing;

      if (!url && projectId !== 'standby') {
        const cached3D =
          getCached3DProjectImage(projectId) ??
          (priority ? request3DProjectImage(projectId, true) : null);
        if (cached3D) {
          const labeledTex = createLabeledImageTexture(
            cached3D.canvas,
            title,
            category,
            status,
            indexLabel
          );
          textureCache.set(cacheKey, labeledTex);
          return labeledTex;
        }
      }

      const placeholder = createFallbackTexture(title, category, status, indexLabel);
      textureCache.set(cacheKey, placeholder);

      if (url) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const compositeTex = createLabeledImageTexture(
              img,
              title,
              category,
              status,
              indexLabel
            );
            textureCache.set(cacheKey, compositeTex);
            placeholder.dispose();
            if (currentLoadedKey === cacheKey) {
              activeTextureRef = compositeTex;
              projMat.uniforms.uMap.value = compositeTex;
            }
          } catch {
            textureLoader.load(
              url,
              (loadedTex) => {
                loadedTex.colorSpace = THREE.SRGBColorSpace;
                loadedTex.minFilter = THREE.LinearFilter;
                loadedTex.magFilter = THREE.LinearFilter;
                loadedTex.generateMipmaps = false;
                textureCache.set(cacheKey, loadedTex);
                placeholder.dispose();
                if (currentLoadedKey === cacheKey) {
                  activeTextureRef = loadedTex;
                  projMat.uniforms.uMap.value = loadedTex;
                }
              },
              undefined,
              () => {
                // Keep bespoke holographic placeholder on load failure
              }
            );
          }
        };
        img.onerror = () => {
          // Keep bespoke holographic placeholder on load failure
        };
        img.src = url;
      } else if (projectId !== 'standby') {
        const unsub = subscribe3DProjectImage(projectId, (rendered3D) => {
          const compositeTex = createLabeledImageTexture(
            rendered3D.canvas,
            title,
            category,
            status,
            indexLabel
          );
          const prevTex = textureCache.get(cacheKey);
          textureCache.set(cacheKey, compositeTex);
          if (prevTex && prevTex !== compositeTex) {
            prevTex.dispose();
          }
          if (currentLoadedKey === cacheKey) {
            activeTextureRef = compositeTex;
            projMat.uniforms.uMap.value = compositeTex;
          }
        });
        renderUnsubs.push(unsub);
      }

      return placeholder;
    };

    // Stagger background preloading so frame rate stays locked at 60fps on mount
    projectsRef.current.forEach((p, idx) => {
      const targetUrl = aiImagesRef.current[p.student.id] || p.imageUrl;
      if (idx <= 2) {
        loadOrGetTexture(p.id, targetUrl, p.name, p.category, p.status, p.indexLabel, idx === 0);
      } else {
        const tId = window.setTimeout(() => {
          loadOrGetTexture(p.id, targetUrl, p.name, p.category, p.status, p.indexLabel, false);
        }, 45 * idx);
        preloadTimers.push(tId);
      }
    });

    const projWidth = 2.48;
    const projHeight = 1.55;
    const projGeo = new THREE.PlaneGeometry(projWidth, projHeight);
    const createCarouselCardMaterial = () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: fallbackTex },
          uOpacity: { value: 0.0 },
          uTime: { value: 0.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uOpacity;
          uniform float uTime;
          varying vec2 vUv;

          void main() {
            if (uOpacity <= 0.01) discard;

            vec4 tex = texture2D(uMap, vUv);

            float scan = 0.98 + 0.02 * sin(vUv.y * 90.0 - uTime * 3.0);
            // GPU luminance lift so 3D artwork shines brightly with crisp white typography
            vec3 lifted = pow(max(tex.rgb, vec3(0.001)), vec3(0.88)) * 1.28;
            vec3 finalCol = clamp(lifted * scan, 0.0, 1.0);

            vec2 corner = max(abs(vUv - 0.5) - vec2(0.47), 0.0);
            float cornerDist = length(corner);
            float cornerMask = 1.0 - smoothstep(0.02, 0.032, cornerDist);

            float alphaOut = uOpacity * min(max(tex.a, 0.96), 0.99) * cornerMask;
            gl_FragColor = vec4(finalCol, alphaOut);
          }
        `,
      });

    const projMat = createCarouselCardMaterial();
    const projMesh = new THREE.Mesh(projGeo, projMat);
    projMesh.renderOrder = 6;
    projectionGroup.add(projMesh);

    const outgoingMat = createCarouselCardMaterial();
    const outgoingMesh = new THREE.Mesh(projGeo, outgoingMat);
    outgoingMesh.renderOrder = 5;
    outgoingGroup.add(outgoingMesh);

    // Glowing outer border placeholder (kept invisible per border-less styling)
    const frameBorderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(projWidth + 0.06, projHeight + 0.06));
    const frameBorderMat = new THREE.LineBasicMaterial({
      color: 0xe5c158,
      transparent: true,
      opacity: 0,
    });
    const frameBorder = new THREE.LineSegments(frameBorderGeo, frameBorderMat);
    frameBorder.visible = false;
    projectionGroup.add(frameBorder);

    // Holographic projector rays connecting core (0,0,0) to emerging image corners
    const beamVerts = new Float32Array(24);
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(beamVerts, 3));
    const beamMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const projectionRays = new THREE.LineSegments(beamGeo, beamMat);
    projectionRays.renderOrder = 5;
    stageGroup.add(projectionRays);

    const updateBeamVertices = (
      targetX: number,
      targetY: number,
      targetZ: number,
      targetScale: number
    ) => {
      const hw = (projWidth * 0.5) * targetScale;
      const hh = (projHeight * 0.5) * targetScale;
      const originY = 0.18;
      const corners = [
        [targetX - hw, targetY + hh, targetZ],
        [targetX + hw, targetY + hh, targetZ],
        [targetX + hw, targetY - hh, targetZ],
        [targetX - hw, targetY - hh, targetZ],
      ];
      const arr = beamGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < 4; i++) {
        const idx = i * 6;
        arr[idx] = 0;
        arr[idx + 1] = originY;
        arr[idx + 2] = 0;
        arr[idx + 3] = corners[i][0];
        arr[idx + 4] = corners[i][1];
        arr[idx + 5] = corners[i][2];
      }
      beamGeo.attributes.position.needsUpdate = true;
    };

    // IntersectionObserver so Three.js only renders when #projects is in view
    let isSectionVisible = true;
    let observer: IntersectionObserver | null = null;
    if (sectionEl) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isSectionVisible = Boolean(entry?.isIntersecting);
          window.dispatchEvent(
            new CustomEvent('apex:showcase-visibility', {
              detail: { active: isSectionVisible && (entry?.intersectionRatio ?? 0) > 0.35 },
            })
          );
          if (isSectionVisible && !frameId && !contextLost) {
            clock.getDelta();
            tick();
          }
        },
        { threshold: [0, 0.2, 0.35, 0.6] }
      );
      observer.observe(sectionEl);
    }

    // Pointer tilt interactivity
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const nextRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(nextRatio);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Smoothed carousel pop-out & damping state
    let smoothedOpen = 0.85;
    let smoothedHolderRotY = 0;
    let smoothedStageX = 0;
    let lastStepNonce = -1;
    let popProgress = 1;
    let activeDir: 1 | -1 = 1;
    let hasOutgoing = false;
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          if (!isSectionVisible) {
            if (sync) gl.deleteSync(sync);
            frameId = 0;
            return;
          }
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          if (isSectionVisible) {
            frameId = window.setTimeout(cb, 70);
          } else {
            frameId = 0;
          }
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      frameId = 0;
      if (contextLost || !isSectionVisible) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const seq = sequenceRef.current;

      // Detect discrete step or active image switch to trigger smooth carousel pop-out from the middle
      const activeTexKey = seq.activeImageUrl
        ? `${seq.activeProjectId}:${seq.activeImageUrl}`
        : seq.activeProjectId;

      if (seq.stepNonce !== lastStepNonce || (activeTexKey && activeTexKey !== currentLoadedKey)) {
        const hadPrev = Boolean(currentLoadedKey);
        if (hadPrev && activeTexKey !== currentLoadedKey) {
          outgoingMat.uniforms.uMap.value = activeTextureRef;
          hasOutgoing = true;
        }
        activeDir = seq.stepDirection || 1;
        lastStepNonce = seq.stepNonce;
        popProgress = prefersReducedMotion ? 1 : 0;

        if (activeTexKey && activeTexKey !== currentLoadedKey) {
          currentLoadedKey = activeTexKey;
          const nextTex = loadOrGetTexture(
            seq.activeProjectId,
            seq.activeImageUrl,
            seq.activeTitle,
            seq.activeCategory,
            seq.activeStatus,
            seq.activeIndexLabel,
            true
          );
          activeTextureRef = nextTex;
          projMat.uniforms.uMap.value = nextTex;
        }
      }

      if (popProgress < 1) {
        popProgress = Math.min(1, popProgress + delta / 0.46);
      }

      // Exponential ease-out + delicate mid-pop bloom curve
      const popEase = 1 - Math.pow(1 - popProgress, 3.6);
      const midPulse = Math.sin(popProgress * Math.PI);

      // Smooth exponential damping for holder rotation and stage positioning
      const targetOpen = seq.openAmount + midPulse * 0.22;
      smoothedOpen = THREE.MathUtils.damp(smoothedOpen, targetOpen, 8.0, delta);
      smoothedHolderRotY = THREE.MathUtils.damp(smoothedHolderRotY, seq.holderRotY, 7.2, delta);

      const isWideScreen = (container.clientWidth || window.innerWidth) >= 1024;
      const targetStageX = isWideScreen ? -0.35 : 0;
      smoothedStageX = THREE.MathUtils.damp(smoothedStageX, targetStageX, 6.5, delta);
      stageGroup.position.x = smoothedStageX;

      // Holder idle float + scroll-driven multi-axis rotation
      const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.25) * 0.07;
      holderGroup.position.y = 0.18 + floatY;
      holderGroup.rotation.y =
        smoothedHolderRotY + (prefersReducedMotion ? 0 : elapsed * 0.12) + pointerX * 0.14;
      holderGroup.rotation.x = -pointerY * 0.09 + Math.sin(smoothedOpen * Math.PI * 0.65) * 0.12;

      // Articulate the 8 crystalline facets radially & flare gracefully on carousel pop-out
      for (const petal of crystalPetals) {
        const radialSpread = smoothedOpen * 0.88;
        const verticalSpread = petal.tier * smoothedOpen * 0.34;
        const tiltOut = smoothedOpen * 0.92 * petal.tier;

        petal.pivot.position.set(
          Math.cos(petal.azimuth) * radialSpread,
          verticalSpread,
          -Math.sin(petal.azimuth) * radialSpread
        );
        petal.pivot.rotation.z = -tiltOut;
      }

      // Abstract core rotation & energy burst on pop-out
      coreGroup.rotation.y = -elapsed * 0.65;
      coreGroup.rotation.x = elapsed * 0.32;
      const coreScale = THREE.MathUtils.lerp(0.95, 0.72, popEase) + midPulse * 0.18;
      coreGroup.scale.setScalar(coreScale);
      coreShaderMat.uniforms.uTime.value = elapsed;
      coreShaderMat.uniforms.uPulse.value = 0.82 + midPulse * 0.65;
      coreGlowLight.intensity = 1.9 + Math.sin(elapsed * 2.5) * 0.3 + midPulse * 1.1;

      // Golden & electric-blue orbital rings animation
      orbitGroup.position.y = 0.18 + floatY * 0.6;
      if (!prefersReducedMotion) {
        outerGoldOrbit.rotation.z = elapsed * 0.28 + smoothedHolderRotY * 0.35;
        midBlueOrbit.rotation.z = -elapsed * 0.38 - smoothedHolderRotY * 0.5;
        innerVioletOrbit.rotation.y = elapsed * 0.52;

        orbitalNodes.forEach((node, idx) => {
          const angle =
            elapsed * (idx % 2 === 0 ? 0.55 : -0.45) + (idx / orbitalNodes.length) * Math.PI * 2;
          const radius = idx % 2 === 0 ? 2.38 : 1.96;
          node.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle * 1.4) * 0.68,
            Math.sin(angle) * radius
          );
          node.rotation.y += delta * 1.8;
        });

        starMesh.rotation.y = elapsed * 0.018 + smoothedHolderRotY * 0.06;
      }

      // Platform shader uniforms
      holoDiscMat.uniforms.uTime.value = elapsed;
      holoDiscMat.uniforms.uEnergy.value = 0.7 + midPulse * 0.3;
      beamConeMat.uniforms.uTime.value = elapsed;

      // Active Carousel Card: pops smoothly straight out from the glowing middle core
      const projZ = THREE.MathUtils.lerp(0.06, 2.28, popEase);
      const projScale = THREE.MathUtils.lerp(0.18, 1.0, popEase) + midPulse * 0.038;
      const projX = THREE.MathUtils.lerp(activeDir * 0.22, 0, popEase);
      const projY = 0.18 + floatY * 0.45;
      projectionGroup.position.set(projX, projY, projZ);
      projectionGroup.scale.setScalar(projScale);
      projectionGroup.rotation.y =
        THREE.MathUtils.lerp(activeDir * 0.36, 0, popEase) + pointerX * 0.07;
      projectionGroup.rotation.x = -pointerY * 0.05;
      projectionGroup.visible = true;

      projMat.uniforms.uOpacity.value = Math.min(1, popProgress * 2.8);
      projMat.uniforms.uTime.value = elapsed;

      // Outgoing Carousel Card: glides smoothly sideways & recedes into depth so zero gap occurs
      if (hasOutgoing && popProgress < 0.76) {
        const outT = Math.min(1, popProgress / 0.76);
        const outEase = 1 - Math.pow(1 - outT, 2.6);
        outgoingGroup.visible = true;
        outgoingGroup.position.set(
          -activeDir * outEase * 2.05,
          0.18 + floatY * 0.35 - outEase * 0.08,
          THREE.MathUtils.lerp(2.28, 0.48, outEase)
        );
        outgoingGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.48, outEase));
        outgoingGroup.rotation.y = -activeDir * outEase * 0.56 + pointerX * 0.04;
        outgoingGroup.rotation.x = -pointerY * 0.04;
        outgoingMat.uniforms.uOpacity.value = 1.0 - outEase;
        outgoingMat.uniforms.uTime.value = elapsed;
      } else {
        outgoingGroup.visible = false;
        outgoingMat.uniforms.uOpacity.value = 0;
        if (popProgress >= 0.76) hasOutgoing = false;
      }

      beamMat.opacity = 0.22 + midPulse * 0.26;
      updateBeamVertices(projX, projY, projZ, projScale);

      // Gentle camera parallax
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerX * 0.25, 4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.65 - pointerY * 0.18, 4, delta);
      camera.lookAt(smoothedStageX * 0.45, 0.05, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      observer?.disconnect();
      window.dispatchEvent(
        new CustomEvent('apex:showcase-visibility', { detail: { active: false } })
      );
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      preloadTimers.forEach((id) => window.clearTimeout(id));

      renderUnsubs.forEach((unsub) => unsub());
      renderUnsubs.length = 0;
      textureCache.forEach((tex) => tex.dispose());
      textureCache.clear();
      fallbackTex.dispose();

      starGeo.dispose();
      starMat.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      platformBlueRingGeo.dispose();
      platformBlueMat.dispose();
      platformGoldRingGeo.dispose();
      platformGoldMat.dispose();
      holoDiscGeo.dispose();
      holoDiscMat.dispose();
      beamConeGeo.dispose();
      beamConeMat.dispose();
      outerGoldOrbitGeo.dispose();
      midBlueOrbitGeo.dispose();
      innerVioletOrbitGeo.dispose();
      goldRingMat.dispose();
      blueRingMat.dispose();
      violetRingMat.dispose();
      satGeo.dispose();
      coreShaderGeo.dispose();
      coreShaderMat.dispose();
      coreCageGeo.dispose();
      coreCageEdges.dispose();
      coreCageMat.dispose();
      petalGeo.dispose();
      petalEdgesGeo.dispose();
      innerRibGeo.dispose();
      innerRibEdgesGeo.dispose();
      crystalGlassMat.dispose();
      blueEdgeLineMat.dispose();
      goldEdgeLineMat.dispose();
      projGeo.dispose();
      projMat.dispose();
      outgoingMat.dispose();
      frameBorderGeo.dispose();
      frameBorderMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      envTex.dispose();

      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
      renderer.dispose();
    };
  }, [sectionRef, sequenceRef, prefersReducedMotion]);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="relative w-64 h-64 rounded-full border border-[#e5c158]/35 flex items-center justify-center">
          <div className="w-44 h-44 rotate-45 border border-[#38bdf8]/45 bg-[#141716]/75" />
          <div className="absolute w-20 h-20 rounded-full bg-[#38bdf8]/20 border border-[#e5c158]/60" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
