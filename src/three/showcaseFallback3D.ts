import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Showcase3DRender {
  canvas: HTMLCanvasElement;
  dataUrl: string;
}

const RENDER_WIDTH = 896;
const RENDER_HEIGHT = 504;

const renderCache = new Map<string, Showcase3DRender>();
const pendingIds = new Set<string>();
const queue: string[] = [];
const listeners = new Map<string, Set<(render: Showcase3DRender) => void>>();

let offscreenRenderer: THREE.WebGLRenderer | null = null;
let sharedScene: THREE.Scene | null = null;
let sharedCamera: THREE.PerspectiveCamera | null = null;
let sharedFloor: THREE.Mesh | null = null;
let sharedEnvTex: THREE.Texture | null = null;
let workerTimer = 0;
let idleDisposeTimer = 0;
let webglBlocked = false;

function disposeOffscreenStudio() {
  if (sharedEnvTex) {
    sharedEnvTex.dispose();
    sharedEnvTex = null;
  }
  if (sharedFloor) {
    sharedFloor.geometry.dispose();
    (sharedFloor.material as THREE.Material).dispose();
    sharedFloor = null;
  }
  if (offscreenRenderer) {
    try {
      const gl = offscreenRenderer.getContext();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // ignore loseContext errors
    }
    offscreenRenderer.dispose();
    offscreenRenderer = null;
  }
  sharedScene = null;
  sharedCamera = null;
}

function ensureOffscreenStudio(): {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
} | null {
  if (webglBlocked) return null;
  if (offscreenRenderer && sharedScene && sharedCamera) {
    return { renderer: offscreenRenderer, scene: sharedScene, camera: sharedCamera };
  }

  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(RENDER_WIDTH, RENDER_HEIGHT);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e10);
    scene.fog = new THREE.FogExp2(0x0b0e10, 0.048);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();
    sharedEnvTex = envTex;

    const camera = new THREE.PerspectiveCamera(34, RENDER_WIDTH / RENDER_HEIGHT, 0.1, 40);
    camera.position.set(2.25, 1.85, 4.65);
    camera.lookAt(0, 0.1, 0);

    // Rich architectural 3D studio lighting matching our photography renders
    const hemiLight = new THREE.HemisphereLight(0x9bd7ff, 0x0b0e10, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 3.4);
    keyLight.position.set(-4.8, 6.4, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const cyanRimLight = new THREE.PointLight(0x38bdf8, 3.2, 16, 1.4);
    cyanRimLight.position.set(3.6, 2.1, -2.8);
    scene.add(cyanRimLight);

    const goldFillLight = new THREE.PointLight(0xe5c158, 1.8, 14, 1.5);
    goldFillLight.position.set(-3.2, 0.4, 2.5);
    scene.add(goldFillLight);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x111517,
      roughness: 0.85,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.82;
    floor.receiveShadow = true;
    scene.add(floor);

    offscreenRenderer = renderer;
    sharedScene = scene;
    sharedCamera = camera;
    sharedFloor = floor;
    return { renderer, scene, camera };
  } catch {
    webglBlocked = true;
    return null;
  }
}

interface StudioPalette {
  obsidian: THREE.MeshStandardMaterial;
  titanium: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  cyan: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  vermilion: THREE.MeshStandardMaterial;
  violet: THREE.MeshStandardMaterial;
  disposeAll: () => void;
}

function createStudioMaterials(): StudioPalette {
  const obsidian = new THREE.MeshStandardMaterial({
    color: 0x191e21,
    metalness: 0.78,
    roughness: 0.28,
  });
  const titanium = new THREE.MeshStandardMaterial({
    color: 0x8a9aa6,
    metalness: 0.88,
    roughness: 0.22,
  });
  const gold = new THREE.MeshStandardMaterial({
    color: 0xe5c158,
    metalness: 0.92,
    roughness: 0.18,
  });
  const cyan = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.35,
    roughness: 0.18,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.65,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xa5d8ff,
    metalness: 0.06,
    roughness: 0.08,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const vermilion = new THREE.MeshStandardMaterial({
    color: 0xe05336,
    metalness: 0.4,
    roughness: 0.24,
    emissive: 0x7c2210,
    emissiveIntensity: 0.4,
  });
  const violet = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    metalness: 0.45,
    roughness: 0.22,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.48,
  });

  return {
    obsidian,
    titanium,
    gold,
    cyan,
    glass,
    vermilion,
    violet,
    disposeAll: () => {
      obsidian.dispose();
      titanium.dispose();
      gold.dispose();
      cyan.dispose();
      glass.dispose();
      vermilion.dispose();
      violet.dispose();
    },
  };
}

function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function build3DSculpture(projectId: string, mats: StudioPalette): THREE.Group {
  const group = new THREE.Group();

  // Slate architectural specimen plinth
  addMesh(group, new THREE.CylinderGeometry(1.55, 1.66, 0.14, 48), mats.obsidian, [0, -0.75, 0]);
  addMesh(group, new THREE.TorusGeometry(1.57, 0.016, 12, 64), mats.gold, [0, -0.68, 0], [Math.PI / 2, 0, 0]);

  switch (projectId) {
    case 'sw-12': {
      // VYBE – Responsible Social Media: Faceted smoked-glass shield enclosing gold core + 5 verified nodes
      addMesh(group, new THREE.IcosahedronGeometry(0.86, 1), mats.glass, [0, 0.26, 0]);
      addMesh(group, new THREE.IcosahedronGeometry(0.38, 0), mats.gold, [0, 0.26, 0]);
      addMesh(group, new THREE.TorusGeometry(1.12, 0.022, 16, 64), mats.cyan, [0, 0.26, 0], [0.55, 0.3, 0]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        addMesh(group, new THREE.OctahedronGeometry(0.12, 0), i % 2 === 0 ? mats.cyan : mats.violet, [
          Math.cos(a) * 1.15,
          0.26 + Math.sin(a * 2) * 0.22,
          Math.sin(a) * 1.15,
        ]);
      }
      break;
    }

    case 'sw-13': {
      // Student Attendance Management System: Inclined slate biometric console deck with 3D tile matrix
      const deck = new THREE.Group();
      deck.position.set(0, 0.12, 0);
      deck.rotation.x = 0.44;
      addMesh(deck, new THREE.BoxGeometry(2.2, 0.12, 1.48), mats.obsidian, [0, 0, 0]);
      addMesh(deck, new THREE.BoxGeometry(2.26, 0.04, 1.54), mats.titanium, [0, -0.05, 0]);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          const mat = (r + c) % 4 === 0 ? mats.gold : (r * 5 + c) % 7 === 0 ? mats.vermilion : mats.cyan;
          const h = mat === mats.gold ? 0.24 : 0.14;
          addMesh(deck, new THREE.BoxGeometry(0.3, h, 0.3), mat, [-0.8 + c * 0.4, 0.07 + h * 0.5, -0.4 + r * 0.4]);
        }
      }
      group.add(deck);
      break;
    }

    case 'sw-17': {
      // Saloon Spa Management Automation: Interlocking arched sculptural ribbons + balance sphere
      addMesh(group, new THREE.TorusGeometry(0.78, 0.11, 20, 64, Math.PI), mats.gold, [-0.25, -0.35, 0], [0, 0.3, 0]);
      addMesh(group, new THREE.TorusGeometry(0.68, 0.09, 20, 64, Math.PI), mats.titanium, [0.3, -0.35, 0.2], [0, -0.3, 0]);
      addMesh(group, new THREE.TorusGeometry(0.5, 0.06, 20, 64, Math.PI), mats.glass, [0, -0.35, -0.25], [0, 0.7, 0]);
      addMesh(group, new THREE.SphereGeometry(0.22, 28, 28), mats.cyan, [0, 0.46, 0]);
      break;
    }

    case 'sw-18': {
      // Sign Bridge AI: Articulated 5-pillar kinematic hand array + concentric voice translation torus arcs
      for (let i = 0; i < 5; i++) {
        const x = -0.68 + i * 0.22;
        const h = 0.45 + (i === 2 ? 0.56 : i === 1 || i === 3 ? 0.42 : 0.24);
        addMesh(group, new THREE.CapsuleGeometry(0.062, h, 8, 16), i % 2 === 0 ? mats.titanium : mats.gold, [x, -0.18 + h * 0.4, 0.16], [0, 0, (2 - i) * 0.14]);
      }
      for (let i = 0; i < 3; i++) {
        addMesh(group, new THREE.TorusGeometry(0.42 + i * 0.24, 0.026, 14, 48, Math.PI * 0.8), i === 1 ? mats.gold : mats.cyan, [0.46, 0.28, -0.15], [0, 0.4, -Math.PI * 0.4]);
      }
      break;
    }

    case 'sw-19': {
      // College Complaint Management System: Multi-tier routing console + tracked status nodes
      addMesh(group, new THREE.BoxGeometry(1.9, 0.14, 1.3), mats.obsidian, [0, -0.26, 0]);
      for (let i = 0; i < 3; i++) {
        const y = 0.02 + i * 0.26;
        const w = 1.45 - i * 0.26;
        addMesh(group, new THREE.BoxGeometry(w, 0.1, 0.72 - i * 0.1), i === 2 ? mats.gold : mats.titanium, [0, y, 0]);
        addMesh(group, new THREE.SphereGeometry(0.08, 16, 16), i === 2 ? mats.cyan : mats.violet, [w * 0.5 + 0.16, y, 0]);
      }
      addMesh(group, new THREE.TorusGeometry(0.95, 0.022, 14, 48, Math.PI), mats.cyan, [0, 0.18, -0.22], [0.25, 0, 0]);
      break;
    }

    case 'sw-20': {
      // BOQ – Bill of Quantities: Architectural structural ledger blocks + calibrated gold prism
      addMesh(group, new THREE.BoxGeometry(2.0, 0.12, 1.4), mats.obsidian, [0, -0.34, 0]);
      for (let c = 0; c < 4; c++) {
        const h = 0.28 + c * 0.18;
        addMesh(group, new THREE.BoxGeometry(0.32, h, 0.32), c === 3 ? mats.gold : mats.titanium, [-0.66 + c * 0.44, -0.28 + h * 0.5, 0.18]);
      }
      addMesh(group, new THREE.BoxGeometry(1.4, 0.08, 0.54), mats.glass, [0, 0.28, -0.28], [0.28, 0, 0]);
      addMesh(group, new THREE.TorusGeometry(0.55, 0.024, 12, 40), mats.cyan, [0, 0.56, -0.1], [Math.PI / 2, 0, 0]);
      break;
    }

    case 'sw-21': {
      // Predictive Analytics for Cybercrime Cash Withdrawal Location Forecasting: Geospatial radar disc + predictive hotspot pillars + intercept arc
      addMesh(group, new THREE.CylinderGeometry(1.22, 1.32, 0.14, 48), mats.obsidian, [0, -0.34, 0]);
      addMesh(group, new THREE.TorusGeometry(1.06, 0.024, 14, 64), mats.cyan, [0, -0.24, 0], [Math.PI / 2, 0, 0]);
      addMesh(group, new THREE.TorusGeometry(0.68, 0.02, 14, 48), mats.gold, [0, -0.22, 0], [Math.PI / 2, 0, 0]);
      const hotspots: Array<[number, number, number, 'vermilion' | 'gold' | 'cyan']> = [
        [-0.48, -0.22, 0.34, 'cyan'],
        [0.44, -0.1, -0.32, 'gold'],
        [0.06, 0.16, 0.04, 'vermilion'],
        [-0.22, -0.18, -0.48, 'cyan'],
        [0.62, -0.2, 0.28, 'gold'],
      ];
      for (const [hx, hy, hz, matKey] of hotspots) {
        const h = matKey === 'vermilion' ? 0.84 : matKey === 'gold' ? 0.52 : 0.34;
        addMesh(group, new THREE.CylinderGeometry(0.06, 0.09, h, 16), mats[matKey], [hx, hy, hz]);
        addMesh(group, new THREE.OctahedronGeometry(matKey === 'vermilion' ? 0.14 : 0.085, 0), mats[matKey], [hx, hy + h * 0.5 + 0.12, hz]);
      }
      addMesh(group, new THREE.TorusGeometry(0.86, 0.022, 12, 48, Math.PI * 0.85), mats.cyan, [0, 0.18, 0], [0.35, 0.4, 0.1]);
      break;
    }

    case 'sw-22': {
      // AI-Based Smart Governance and Compliance Monitoring System for Coal Mines: Terraced obsidian strata + titanium gantry + telemetry sensor beacons
      for (let tier = 0; tier < 3; tier++) {
        const w = 2.1 - tier * 0.42;
        const d = 1.45 - tier * 0.28;
        addMesh(group, new THREE.BoxGeometry(w, 0.14, d), tier === 2 ? mats.titanium : mats.obsidian, [0, -0.34 + tier * 0.16, 0]);
      }
      addMesh(group, new THREE.TorusGeometry(0.72, 0.036, 14, 48, Math.PI), mats.gold, [0, 0.08, 0]);
      addMesh(group, new THREE.SphereGeometry(0.14, 24, 24), mats.cyan, [0, 0.72, 0]);
      for (const sx of [-0.62, 0.62]) {
        addMesh(group, new THREE.CylinderGeometry(0.05, 0.07, 0.42, 16), mats.titanium, [sx, 0.22, 0.28]);
        addMesh(group, new THREE.SphereGeometry(0.08, 16, 16), mats.gold, [sx, 0.46, 0.28]);
      }
      break;
    }

    case 'sw-23': {
      // Daily Task Reminder System: Precision chronometer ring + stacked schedule bars + alert beacon
      addMesh(group, new THREE.TorusGeometry(0.76, 0.055, 16, 64), mats.gold, [0, 0.22, -0.15]);
      addMesh(group, new THREE.CylinderGeometry(0.66, 0.66, 0.08, 40), mats.obsidian, [0, 0.22, -0.18], [Math.PI / 2, 0, 0]);
      addMesh(group, new THREE.BoxGeometry(0.05, 0.42, 0.05), mats.cyan, [0.1, 0.32, -0.1]);
      addMesh(group, new THREE.BoxGeometry(0.32, 0.05, 0.05), mats.titanium, [0.15, 0.22, -0.1]);
      for (let i = 0; i < 3; i++) {
        addMesh(group, new THREE.BoxGeometry(1.4 - i * 0.22, 0.1, 0.28), i === 0 ? mats.cyan : mats.titanium, [0, -0.45 + i * 0.18, 0.42]);
      }
      break;
    }

    case 'sw-24': {
      // Online Quiz Application: Interactive response matrix + central score trophy prism
      addMesh(group, new THREE.BoxGeometry(1.9, 0.12, 1.3), mats.obsidian, [0, -0.34, 0]);
      for (let i = 0; i < 4; i++) {
        const x = (i % 2 === 0 ? -0.46 : 0.46);
        const z = (i < 2 ? -0.3 : 0.3);
        addMesh(group, new THREE.BoxGeometry(0.56, i === 1 ? 0.26 : 0.14, 0.42), i === 1 ? mats.gold : mats.cyan, [x, -0.2 + (i === 1 ? 0.06 : 0), z]);
      }
      addMesh(group, new THREE.OctahedronGeometry(0.28, 0), mats.gold, [0, 0.42, 0]);
      addMesh(group, new THREE.TorusGeometry(0.58, 0.02, 12, 48), mats.cyan, [0, 0.42, 0], [0.5, 0.4, 0]);
      break;
    }

    case 'sw-25': {
      // Library Management System: Ordered vertical archival volumes + floating RFID reader ring
      addMesh(group, new THREE.BoxGeometry(2.0, 0.12, 1.1), mats.obsidian, [0, -0.36, 0]);
      for (let i = 0; i < 6; i++) {
        const h = 0.72 + (i % 3) * 0.14;
        const mat = i === 2 ? mats.gold : i % 2 === 0 ? mats.titanium : mats.obsidian;
        addMesh(group, new THREE.BoxGeometry(0.18, h, 0.58), mat, [-0.62 + i * 0.25, -0.3 + h * 0.5, 0], [0, 0, i === 5 ? -0.18 : 0]);
      }
      addMesh(group, new THREE.TorusGeometry(0.84, 0.022, 12, 48), mats.cyan, [0, 0.35, 0], [Math.PI / 2, 0, 0]);
      break;
    }

    case 'sw-26': {
      // Personal Budget Management System: Ascending financial bar graph + balanced ledger torus
      addMesh(group, new THREE.BoxGeometry(2.0, 0.12, 1.2), mats.obsidian, [0, -0.36, 0]);
      const heights = [0.34, 0.56, 0.44, 0.82, 1.06];
      heights.forEach((h, i) => {
        const mat = i >= 3 ? mats.gold : i === 2 ? mats.vermilion : mats.cyan;
        addMesh(group, new THREE.BoxGeometry(0.24, h, 0.28), mat, [-0.66 + i * 0.33, -0.3 + h * 0.5, 0]);
      });
      addMesh(group, new THREE.TorusGeometry(0.68, 0.024, 12, 48, Math.PI), mats.titanium, [0, 0.22, -0.26]);
      break;
    }

    case 'sw-27': {
      // Personal Digital Vault: Faceted obsidian vault chamber + rotating gold lock ring + glass core
      addMesh(group, new THREE.CylinderGeometry(0.78, 0.84, 0.76, 8), mats.obsidian, [0, 0.08, 0], [Math.PI / 2, 0, 0]);
      addMesh(group, new THREE.TorusGeometry(0.56, 0.06, 16, 48), mats.gold, [0, 0.08, 0.39]);
      addMesh(group, new THREE.IcosahedronGeometry(0.24, 0), mats.cyan, [0, 0.08, 0.44]);
      addMesh(group, new THREE.TorusGeometry(0.96, 0.022, 12, 48), mats.glass, [0, 0.08, 0], [0.4, 0.5, 0]);
      break;
    }

    case 'sw-28': {
      // Vinayak Healthcare: Intersecting medical cross monolith + biosignal pulse helix
      addMesh(group, new THREE.BoxGeometry(0.32, 1.08, 0.26), mats.titanium, [0, 0.18, 0]);
      addMesh(group, new THREE.BoxGeometry(1.08, 0.32, 0.26), mats.titanium, [0, 0.18, 0]);
      addMesh(group, new THREE.SphereGeometry(0.16, 24, 24), mats.cyan, [0, 0.18, 0.16]);
      addMesh(group, new THREE.TorusGeometry(0.86, 0.028, 14, 64), mats.gold, [0, 0.18, 0], [0.55, 0.25, 0]);
      addMesh(group, new THREE.TorusGeometry(0.86, 0.02, 14, 64), mats.cyan, [0, 0.18, 0], [-0.55, -0.25, 0]);
      break;
    }

    case 'hw-04': {
      // EMG-Based Wireless Controlling System: Titanium biometric cuff + gold electrodes + RF arcs + actuator
      addMesh(group, new THREE.CylinderGeometry(0.46, 0.52, 0.6, 32, 1, true), mats.obsidian, [-0.65, 0.16, 0], [0.2, 0, -Math.PI / 2.4]);
      addMesh(group, new THREE.TorusGeometry(0.49, 0.042, 14, 48), mats.gold, [-0.65, 0.16, 0], [0.2, Math.PI / 2, 0]);
      for (let i = 0; i < 3; i++) {
        addMesh(group, new THREE.TorusGeometry(0.36 + i * 0.22, 0.024, 14, 48, Math.PI * 0.6), mats.cyan, [-0.05, 0.26, 0], [0, 0, -Math.PI * 0.3]);
      }
      addMesh(group, new THREE.BoxGeometry(0.48, 0.66, 0.48), mats.titanium, [0.85, 0.18, 0], [0.2, -0.4, 0]);
      addMesh(group, new THREE.BoxGeometry(0.3, 0.18, 0.56), mats.gold, [0.85, 0.58, 0.12]);
      break;
    }

    case 'hw-06': {
      // Air Sense: Louvered architectural environmental sensor tower + glass optical dome
      addMesh(group, new THREE.CylinderGeometry(0.5, 0.6, 0.46, 36), mats.obsidian, [0, -0.42, 0]);
      for (let i = 0; i < 6; i++) {
        addMesh(group, new THREE.CylinderGeometry(0.52, 0.52, 0.06, 36), i % 2 === 0 ? mats.titanium : mats.obsidian, [0, -0.1 + i * 0.14, 0]);
      }
      addMesh(group, new THREE.CylinderGeometry(0.44, 0.44, 0.38, 36), mats.glass, [0, 0.84, 0]);
      addMesh(group, new THREE.TorusGeometry(0.46, 0.032, 14, 48), mats.cyan, [0, 0.98, 0], [Math.PI / 2, 0, 0]);
      addMesh(group, new THREE.SphereGeometry(0.16, 24, 24), mats.gold, [0, 0.84, 0]);
      break;
    }

    case 'hw-07': {
      // BrailleLink: Inclined slate tactile Braille deck with raised champagne gold & cyan tactile pins
      const deck = new THREE.Group();
      deck.position.set(0, 0.06, 0);
      deck.rotation.x = 0.46;
      addMesh(deck, new THREE.BoxGeometry(2.08, 0.18, 1.28), mats.obsidian, [0, 0, 0]);
      addMesh(deck, new THREE.BoxGeometry(1.92, 0.07, 0.18), mats.titanium, [0, 0.1, 0.44]);
      const pinGeo = new THREE.SphereGeometry(0.068, 16, 16);
      for (let cell = 0; cell < 3; cell++) {
        const cx = -0.62 + cell * 0.62;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 2; c++) {
            const raised = (cell + r + c) % 2 === 0;
            addMesh(deck, pinGeo, raised ? mats.gold : mats.cyan, [cx + (c - 0.5) * 0.18, raised ? 0.135 : 0.08, -0.28 + r * 0.2]);
          }
        }
      }
      group.add(deck);
      break;
    }

    case 'hw-08': {
      // Drone Based Thin Wire Detection System: Quadcopter body with rotor pods + scanned wire cables
      addMesh(group, new THREE.BoxGeometry(0.88, 0.22, 0.62), mats.obsidian, [0, 0.1, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.18, 0.22, 0.18, 24), mats.titanium, [0, 0.22, 0.15]);
      addMesh(group, new THREE.SphereGeometry(0.08, 16, 16), mats.cyan, [0, 0.12, 0.32]);
      for (const [rx, rz] of [[-0.65, -0.45], [0.65, -0.45], [-0.65, 0.45], [0.65, 0.45]]) {
        addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, 0.72, 12), mats.obsidian, [rx * 0.5, 0.1, rz * 0.5], [0, Math.atan2(rx, rz), Math.PI / 2]);
        addMesh(group, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 16), mats.gold, [rx, 0.12, rz]);
        addMesh(group, new THREE.TorusGeometry(0.24, 0.012, 8, 24), mats.titanium, [rx, 0.18, rz], [Math.PI / 2, 0, 0]);
      }
      for (let i = -1; i <= 1; i++) {
        addMesh(group, new THREE.CylinderGeometry(0.008, 0.008, 2.4, 8), mats.cyan, [0, 0.7 + i * 0.18, -0.2], [0, 0, Math.PI / 2]);
      }
      break;
    }

    case 'hw-09': {
      // AI-Powered Smart Seed Processing Machine: Feed hopper, optical vision sorting conveyor, dual diverter chutes & classified seeds
      addMesh(group, new THREE.BoxGeometry(2.15, 0.16, 1.15), mats.obsidian, [0, -0.44, 0]);
      addMesh(group, new THREE.BoxGeometry(1.95, 0.1, 0.66), mats.titanium, [0, -0.1, 0]);
      // Input hopper cone
      addMesh(group, new THREE.CylinderGeometry(0.46, 0.16, 0.56, 24), mats.titanium, [-0.68, 0.44, 0]);
      addMesh(group, new THREE.TorusGeometry(0.46, 0.025, 12, 36), mats.gold, [-0.68, 0.72, 0], [Math.PI / 2, 0, 0]);
      // AI optical vision scanner arch & lens
      addMesh(group, new THREE.TorusGeometry(0.56, 0.045, 14, 48, Math.PI), mats.obsidian, [0.05, -0.05, 0], [0, Math.PI / 2, 0]);
      addMesh(group, new THREE.CylinderGeometry(0.14, 0.18, 0.2, 24), mats.glass, [0.05, 0.36, 0]);
      addMesh(group, new THREE.TorusGeometry(0.24, 0.02, 12, 36), mats.cyan, [0.05, 0.22, 0], [Math.PI / 2, 0, 0]);
      // Dual sorting output chutes + classified seed nodes
      addMesh(group, new THREE.BoxGeometry(0.62, 0.18, 0.42), mats.obsidian, [0.78, -0.24, -0.28], [0, -0.22, -0.18]);
      addMesh(group, new THREE.BoxGeometry(0.62, 0.18, 0.42), mats.obsidian, [0.78, -0.24, 0.28], [0, 0.22, -0.18]);
      for (const sx of [-0.42, -0.15, 0.12, 0.42]) {
        addMesh(group, new THREE.SphereGeometry(0.068, 16, 16), sx > 0 ? mats.gold : mats.cyan, [sx, 0.02, 0]);
      }
      addMesh(group, new THREE.SphereGeometry(0.08, 16, 16), mats.gold, [0.9, -0.1, -0.3]);
      addMesh(group, new THREE.SphereGeometry(0.075, 16, 16), mats.vermilion, [0.9, -0.1, 0.3]);
      break;
    }

    case 'st-02': {
      // Autonomous Delivery Robot (Startup): Dual-arch charging gate + delivery rover pod entering
      addMesh(group, new THREE.TorusGeometry(0.96, 0.1, 16, 48, Math.PI), mats.titanium, [0, -0.66, -0.35]);
      addMesh(group, new THREE.TorusGeometry(0.96, 0.032, 14, 48, Math.PI), mats.cyan, [0, -0.66, -0.24]);
      addMesh(group, new THREE.BoxGeometry(0.94, 0.44, 0.74), mats.obsidian, [0, -0.18, 0.2]);
      addMesh(group, new THREE.BoxGeometry(0.98, 0.065, 0.78), mats.gold, [0, -0.01, 0.2]);
      addMesh(group, new THREE.CylinderGeometry(0.16, 0.2, 0.22, 24), mats.glass, [0, 0.18, 0.2]);
      for (const wx of [-0.34, 0.34]) {
        for (const wz of [-0.14, 0.54]) {
          addMesh(group, new THREE.CylinderGeometry(0.14, 0.14, 0.12, 20), mats.titanium, [wx, -0.44, wz], [Math.PI / 2, 0, 0]);
        }
      }
      break;
    }

    case 'st-03':
    default: {
      // Photorealistic real-world quantum processor module with titanium heat fins & gold microdie
      addMesh(group, new THREE.BoxGeometry(1.6, 0.18, 1.2), mats.obsidian, [0, -0.32, 0]);
      addMesh(group, new THREE.BoxGeometry(1.64, 0.04, 1.24), mats.titanium, [0, -0.21, 0]);
      for (let i = -3; i <= 3; i++) {
        addMesh(group, new THREE.BoxGeometry(0.04, 0.32, 1.18), mats.titanium, [i * 0.22, -0.04, 0]);
      }
      addMesh(group, new THREE.BoxGeometry(0.75, 0.12, 0.75), mats.gold, [0, 0.14, 0]);
      addMesh(group, new THREE.BoxGeometry(0.42, 0.2, 0.42), mats.glass, [0, 0.34, 0]);
      addMesh(group, new THREE.TorusGeometry(0.72, 0.035, 16, 64), mats.cyan, [0, 0.14, 0], [Math.PI / 2, 0, 0]);
      addMesh(group, new THREE.SphereGeometry(0.12, 24, 24), mats.violet, [0, 0.62, 0]);
      break;
    }
  }

  return group;
}

function disposeGroupMeshes(group: THREE.Group) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      (obj as THREE.Mesh).geometry.dispose();
    }
  });
}

function renderOne3DSync(projectId: string): Showcase3DRender | null {
  const studio = ensureOffscreenStudio();
  if (!studio) return null;

  const { renderer, scene, camera } = studio;
  const mats = createStudioMaterials();
  const sculpture = build3DSculpture(projectId, mats);
  scene.add(sculpture);

  renderer.render(scene, camera);

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = RENDER_WIDTH;
  outputCanvas.height = RENDER_HEIGHT;
  const ctx = outputCanvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(renderer.domElement, 0, 0, RENDER_WIDTH, RENDER_HEIGHT);
  }
  let dataUrl = '';
  try {
    dataUrl = outputCanvas.toDataURL('image/webp', 0.92);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = outputCanvas.toDataURL('image/png');
    }
  } catch {
    dataUrl = outputCanvas.toDataURL('image/png');
  }

  scene.remove(sculpture);
  disposeGroupMeshes(sculpture);
  mats.disposeAll();

  const result: Showcase3DRender = { canvas: outputCanvas, dataUrl };
  renderCache.set(projectId, result);
  return result;
}

function processQueue() {
  workerTimer = 0;
  const nextId = queue.shift();
  if (!nextId) {
    idleDisposeTimer = window.setTimeout(() => {
      if (queue.length === 0) {
        disposeOffscreenStudio();
      }
    }, 2600);
    return;
  }

  pendingIds.delete(nextId);
  if (!renderCache.has(nextId)) {
    const rendered = renderOne3DSync(nextId);
    if (rendered) {
      const subs = listeners.get(nextId);
      subs?.forEach((cb) => cb(rendered));
    }
  }

  if (queue.length > 0) {
    workerTimer = window.setTimeout(processQueue, 42);
  } else {
    idleDisposeTimer = window.setTimeout(() => {
      if (queue.length === 0) {
        disposeOffscreenStudio();
      }
    }, 2600);
  }
}

export function getCached3DProjectImage(projectId: string): Showcase3DRender | null {
  return renderCache.get(projectId) ?? null;
}

export function request3DProjectImage(projectId: string, priority = false): Showcase3DRender | null {
  const cached = renderCache.get(projectId);
  if (cached) return cached;

  if (idleDisposeTimer) {
    window.clearTimeout(idleDisposeTimer);
    idleDisposeTimer = 0;
  }

  if (priority) {
    pendingIds.delete(projectId);
    const rendered = renderOne3DSync(projectId);
    if (rendered) {
      const subs = listeners.get(projectId);
      subs?.forEach((cb) => cb(rendered));
      if (!idleDisposeTimer && queue.length === 0) {
        idleDisposeTimer = window.setTimeout(() => {
          if (queue.length === 0) {
            disposeOffscreenStudio();
          }
        }, 1200);
      }
      return rendered;
    }
  }

  if (!pendingIds.has(projectId)) {
    pendingIds.add(projectId);
    queue.push(projectId);
    if (!workerTimer) {
      workerTimer = window.setTimeout(processQueue, 16);
    }
  }

  return null;
}

export function subscribe3DProjectImage(
  projectId: string,
  cb: (render: Showcase3DRender) => void
): () => void {
  const cached = renderCache.get(projectId);
  if (cached) {
    cb(cached);
    return () => {};
  }

  let set = listeners.get(projectId);
  if (!set) {
    set = new Set();
    listeners.set(projectId, set);
  }
  set.add(cb);

  request3DProjectImage(projectId, false);

  return () => {
    set?.delete(cb);
    if (set && set.size === 0) {
      listeners.delete(projectId);
    }
  };
}
