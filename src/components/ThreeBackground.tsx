import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import csBackdropUrl from '../assets/images/cs_main_backdrop_1796751381821.jpg';

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

const IMAGE_ASPECT = 1280 / 714;
const BACKDROP_Z = -5.5;

const SHARED_DISSOLVE_GLSL = `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float dissolveField(vec2 uv) {
    float n = noise2D(uv * 10.0) * 0.58 + noise2D(uv * 23.0) * 0.42;
    float sweep = (1.0 - uv.y) * 0.58 + uv.x * 0.14;
    return clamp(sweep * 0.72 + n * 0.34, 0.03, 0.97);
  }
`;

export const ThreeBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const glCanvas = document.createElement('canvas');
      const gl = glCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e100f, 0.028);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 1.4, 13.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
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

    // Studio PBR Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Warm/Cool Studio 3-Point Rig (ramps luminance as CS backdrop disintegrates)
    const hemiLight = new THREE.HemisphereLight(0x9ad8ff, 0x161411, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe1a8, 1.45);
    keyLight.position.set(9, 14, 10);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.shadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfffce1, 0.65);
    rimLight.position.set(-10, -4, -8);
    scene.add(rimLight);

    // Load Computer Science Backdrop Texture
    const textureLoader = new THREE.TextureLoader();
    const csBackdropTex = textureLoader.load(csBackdropUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    });
    csBackdropTex.colorSpace = THREE.SRGBColorSpace;

    // Compute visible frustum size at BACKDROP_Z
    const computeFrustumMetrics = () => {
      const dist = camera.position.z - BACKDROP_Z;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const visH = 2 * Math.tan(vFovRad / 2) * dist;
      const visW = visH * (window.innerWidth / window.innerHeight);
      const screenAspect = window.innerWidth / window.innerHeight;
      const uvScaleX = screenAspect < IMAGE_ASPECT ? screenAspect / IMAGE_ASPECT : 1.0;
      const uvScaleY = screenAspect > IMAGE_ASPECT ? IMAGE_ASPECT / screenAspect : 1.0;
      return { visW, visH, uvScaleX, uvScaleY };
    };

    const initialMetrics = computeFrustumMetrics();
    const uvScaleVec = new THREE.Vector2(initialMetrics.uvScaleX, initialMetrics.uvScaleY);

    const backdropGroup = new THREE.Group();
    backdropGroup.position.set(0, camera.position.y, BACKDROP_Z);
    scene.add(backdropGroup);

    // 1. CS Backdrop Image Plane with Shader-Driven Dissolve & Luminous Spectral Front
    const backdropGeo = new THREE.PlaneGeometry(1, 1);
    const backdropMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: csBackdropTex },
        uDissolve: { value: 0.0 },
        uUvScale: { value: uvScaleVec },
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
        uniform float uDissolve;
        uniform vec2 uUvScale;
        uniform float uTime;
        varying vec2 vUv;

        ${SHARED_DISSOLVE_GLSL}

        void main() {
          float field = dissolveField(vUv);
          if (field < uDissolve) {
            discard;
          }

          vec2 coverUv = (vUv - 0.5) * uUvScale + 0.5;
          vec3 texColor = texture2D(uMap, coverUv).rgb;

          // Subtle editorial grading + radial vignette for crisp foreground legibility
          float distFromCenter = length((vUv - 0.5) * vec2(1.15, 1.0));
          float vignette = smoothstep(0.95, 0.18, distFromCenter);
          vec3 graded = texColor * mix(0.22, 0.52, vignette);

          // Luminous spectral edge wave right at the disintegration boundary
          float edgeBand = 1.0 - smoothstep(uDissolve, uDissolve + 0.075, field);
          float pulse = 0.85 + 0.15 * sin(vUv.x * 16.0 + uTime * 2.5);
          vec3 spectralEdge = mix(vec3(0.22, 0.74, 0.97), vec3(0.90, 0.76, 0.34), fract(vUv.x * 2.2 + vUv.y));
          vec3 finalColor = graded + spectralEdge * edgeBand * 1.1 * pulse;

          float alpha = smoothstep(0.0, 0.03, field - uDissolve);
          gl_FragColor = vec4(finalColor, alpha * 0.96);
        }
      `,
    });

    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.scale.set(initialMetrics.visW * 1.22, initialMetrics.visH * 1.22, 1);
    backdropMesh.renderOrder = 0;
    backdropGroup.add(backdropMesh);

    // 2. GPU Particle Disintegration Cloud (9,216 particles erupting from exact dissolving pixels)
    const cols = 128;
    const rows = 72;
    const particleCount = cols * rows;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const uvCoords = new Float32Array(particleCount * 2);
    const randomSeeds = new Float32Array(particleCount * 3);

    let pIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols;
        const v = (r + 0.5) / rows;
        const i3 = pIdx * 3;
        const i2 = pIdx * 2;

        positions[i3] = u - 0.5;
        positions[i3 + 1] = v - 0.5;
        positions[i3 + 2] = 0.02;

        uvCoords[i2] = u;
        uvCoords[i2 + 1] = v;

        randomSeeds[i3] = (Math.random() - 0.5) * 2.0;
        randomSeeds[i3 + 1] = Math.random();
        randomSeeds[i3 + 2] = Math.random();
        pIdx++;
      }
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('aUv', new THREE.BufferAttribute(uvCoords, 2));
    particleGeo.setAttribute('aRandom', new THREE.BufferAttribute(randomSeeds, 3));

    const planeScaleVec = new THREE.Vector2(initialMetrics.visW * 1.22, initialMetrics.visH * 1.22);

    const particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMap: { value: csBackdropTex },
        uDissolve: { value: 0.0 },
        uUvScale: { value: uvScaleVec },
        uPlaneScale: { value: planeScaleVec },
        uPixelRatio: { value: pixelRatio },
        uTime: { value: 0.0 },
      },
      vertexShader: `
        attribute vec2 aUv;
        attribute vec3 aRandom;

        uniform float uDissolve;
        uniform vec2 uUvScale;
        uniform vec2 uPlaneScale;
        uniform float uPixelRatio;
        uniform float uTime;

        varying vec2 vCoverUv;
        varying float vAlpha;
        varying float vHeat;

        ${SHARED_DISSOLVE_GLSL}

        void main() {
          float field = dissolveField(aUv);
          float age = clamp((uDissolve - field) / 0.36, 0.0, 1.0);

          vec3 localPos = vec3(position.x * uPlaneScale.x, position.y * uPlaneScale.y, position.z);

          if (uDissolve <= field || age >= 1.0) {
            vAlpha = 0.0;
            vHeat = 0.0;
            vCoverUv = (aUv - 0.5) * uUvScale + 0.5;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(localPos, 1.0);
            gl_PointSize = 0.0;
            return;
          }

          float easeOut = 1.0 - pow(1.0 - age, 3.0);

          // Organic dispersion forward into 3D space as scroll sweeps downward
          localPos.x += aRandom.x * easeOut * 2.4 + sin(easeOut * 4.2 + aRandom.x * 6.2831) * 0.7;
          localPos.y += (0.8 + aRandom.y * 2.6) * easeOut;
          localPos.z += (2.8 + aRandom.z * 5.8) * easeOut;

          vec4 mvPosition = modelViewMatrix * vec4(localPos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          vCoverUv = (aUv - 0.5) * uUvScale + 0.5;
          vAlpha = sin(age * 3.14159) * (1.0 - smoothstep(0.55, 1.0, age));
          vHeat = 1.0 - smoothstep(0.0, 0.45, age);

          float sizeBase = 5.5 + aRandom.z * 7.5;
          gl_PointSize = sizeBase * (1.0 - age * 0.55) * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying vec2 vCoverUv;
        varying float vAlpha;
        varying float vHeat;

        void main() {
          if (vAlpha <= 0.01) discard;

          float dist = length(gl_PointCoord - vec2(0.5));
          float circle = smoothstep(0.5, 0.1, dist);
          if (circle <= 0.01) discard;

          vec3 sampleCol = texture2D(uMap, vCoverUv).rgb;
          vec3 burstTint = mix(vec3(0.22, 0.74, 0.97), vec3(0.90, 0.76, 0.34), vCoverUv.x);
          vec3 col = mix(sampleCol * 1.45, burstTint, vHeat * 0.65);

          gl_FragColor = vec4(col, vAlpha * circle * 0.88);
        }
      `,
    });

    const particlePoints = new THREE.Points(particleGeo, particleMat);
    particlePoints.frustumCulled = false;
    particlePoints.renderOrder = 1;
    backdropGroup.add(particlePoints);

    // Procedural brushed-metal CanvasTexture roughness map & radial contact shadow
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const brushCanvas = document.createElement('canvas');
    brushCanvas.width = 256;
    brushCanvas.height = 256;
    const bCtx = brushCanvas.getContext('2d');
    if (bCtx) {
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const shade = 95 + Math.floor(Math.random() * 65);
        bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
        bCtx.fillRect(0, y, 256, 1);
      }
    }
    const brushedRoughnessTex = new THREE.CanvasTexture(brushCanvas);
    brushedRoughnessTex.wrapS = THREE.RepeatWrapping;
    brushedRoughnessTex.wrapT = THREE.RepeatWrapping;
    brushedRoughnessTex.repeat.set(3, 3);
    brushedRoughnessTex.anisotropy = maxAnisotropy;

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);

    // 10-Part Composite Static Background Monument: Convocation Celestial Astrolabe (emerges as CS wafer dissolves)
    const monumentGroup = new THREE.Group();
    monumentGroup.position.set(2.8, 0.2, -3.5);

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x161817,
      metalness: 0.25,
      roughness: 0.72,
      bumpMap: brushedRoughnessTex,
      bumpScale: 0.015,
    });
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: brushedRoughnessTex,
      anisotropy: 0.75,
      clearcoat: 0.3,
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x626664,
      metalness: 0.85,
      roughness: 0.38,
      roughnessMap: brushedRoughnessTex,
    });
    const roseAccentMat = new THREE.MeshStandardMaterial({
      color: 0xc9b37c,
      metalness: 0.65,
      roughness: 0.3,
    });
    const opticalCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xfffce1,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.42 : 1,
      ior: 1.62,
      thickness: 1.5,
      clearcoat: 1.0,
    });

    const contactShadowGeo = new THREE.PlaneGeometry(4.2, 4.2);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });
    const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadowMesh.rotation.x = -Math.PI / 2;
    contactShadowMesh.position.y = -3.42;
    monumentGroup.add(contactShadowMesh);

    const lathePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.45, 0.0),
      new THREE.Vector2(1.35, 0.22),
      new THREE.Vector2(1.05, 0.26),
      new THREE.Vector2(0.95, 0.48),
      new THREE.Vector2(0.35, 0.52),
      new THREE.Vector2(0.0, 0.52),
    ];
    const baseGeo = new THREE.LatheGeometry(lathePoints, 8);
    const baseMesh = new THREE.Mesh(baseGeo, obsidianMat);
    baseMesh.position.y = -3.4;
    baseMesh.castShadow = !isSoftwareGl;
    baseMesh.receiveShadow = !isSoftwareGl;
    monumentGroup.add(baseMesh);

    const collarGeo = new THREE.TorusGeometry(1.02, 0.055, 16, 48);
    const collarMesh = new THREE.Mesh(collarGeo, brushedGoldMat);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = -2.92;
    monumentGroup.add(collarMesh);

    const spireGeo = new THREE.CylinderGeometry(0.035, 0.08, 6.2, 16);
    const spireMesh = new THREE.Mesh(spireGeo, titaniumMat);
    spireMesh.position.y = -0.2;
    monumentGroup.add(spireMesh);

    const outerRingGeo = new THREE.TorusGeometry(3.15, 0.075, 24, 96);
    const outerRing = new THREE.Mesh(outerRingGeo, brushedGoldMat);
    outerRing.rotation.set(Math.PI / 5, Math.PI / 7, 0);
    monumentGroup.add(outerRing);

    const midRingGeo = new THREE.TorusGeometry(2.45, 0.055, 20, 84);
    const midRing = new THREE.Mesh(midRingGeo, titaniumMat);
    midRing.rotation.set(-Math.PI / 3, Math.PI / 4, 0);
    monumentGroup.add(midRing);

    const innerRingGeo = new THREE.TorusGeometry(1.78, 0.035, 16, 72);
    const innerRing = new THREE.Mesh(innerRingGeo, roseAccentMat);
    innerRing.rotation.set(Math.PI / 2.2, 0, Math.PI / 6);
    monumentGroup.add(innerRing);

    const coreGeo = new THREE.OctahedronGeometry(1.05, 0);
    const coreMesh = new THREE.Mesh(coreGeo, opticalCrystalMat);
    coreMesh.renderOrder = 2;
    monumentGroup.add(coreMesh);

    const satGeo = new THREE.OctahedronGeometry(0.22, 0);
    const satellites: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? brushedGoldMat : roseAccentMat);
      const angle = (i / 4) * Math.PI * 2;
      sat.position.set(Math.cos(angle) * 3.15, Math.sin(angle) * 1.1, Math.sin(angle) * 3.15);
      monumentGroup.add(sat);
      satellites.push(sat);
    }

    scene.add(monumentGroup);

    // InstancedMesh Starlight Field (320 micro-particles)
    const starCount = 320;
    const starGeo = new THREE.OctahedronGeometry(0.045, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfffce1,
      metalness: 0.4,
      roughness: 0.3,
    });
    const starInstanced = new THREE.InstancedMesh(starGeo, starMat, starCount);

    for (let i = 0; i < starCount; i++) {
      const x = (Math.random() - 0.5) * 32;
      const y = (Math.random() - 0.5) * 26;
      const z = (Math.random() - 0.5) * 20 - 3;
      const s = 0.65 + Math.random() * 0.7;

      _quat.setFromAxisAngle(_vec3.set(0, 1, 0), Math.random() * Math.PI);
      _vec3.set(x, y, z);
      _scale.setScalar(s);
      _mat4.compose(_vec3, _quat, _scale);
      starInstanced.setMatrixAt(i, _mat4);

      if (i % 5 === 0) _color.setHex(0xc9b37c);
      else if (i % 7 === 0) _color.setHex(0x38bdf8);
      else _color.setHex(0xe8e4d0);
      starInstanced.setColorAt(i, _color);
    }
    starInstanced.instanceMatrix.needsUpdate = true;
    if (starInstanced.instanceColor) starInstanced.instanceColor.needsUpdate = true;
    starInstanced.computeBoundingSphere();
    scene.add(starInstanced);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Scroll & Pointer state
    let scrollProgress = 0;
    let smoothedDissolve = 0;
    let pointerX = 0;
    let pointerY = 0;

    const updateScrollProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScrollProgress();

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      const nextRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(nextRatio);
      renderer.setSize(window.innerWidth, window.innerHeight);

      const m = computeFrustumMetrics();
      backdropMesh.scale.set(m.visW * 1.22, m.visH * 1.22, 1);
      planeScaleVec.set(m.visW * 1.22, m.visH * 1.22);
      uvScaleVec.set(m.uvScaleX, m.uvScaleY);
      particleMat.uniforms.uPixelRatio.value = nextRatio;
    };
    window.addEventListener('resize', handleResize);

    // Damped animation loop (pauses cleanly when dedicated #projects 3D showcase is active)
    let frameId = 0;
    let pausedByShowcase = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          if (pausedByShowcase) {
            if (sync) gl.deleteSync(sync);
            frameId = 0;
            return;
          }
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          if (!pausedByShowcase) {
            frameId = window.setTimeout(cb, 80);
          } else {
            frameId = 0;
          }
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      frameId = 0;
      if (contextLost || pausedByShowcase) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const dampFactor = 1 - Math.exp(-5.5 * delta);

      // Map top 0% -> 58% of page scroll to full particle disintegration (0.0 -> 1.15)
      const targetDissolve = prefersReducedMotion
        ? 0.0
        : THREE.MathUtils.clamp(scrollProgress / 0.56, 0, 1) * 1.15;

      smoothedDissolve = THREE.MathUtils.lerp(smoothedDissolve, targetDissolve, dampFactor);

      backdropMat.uniforms.uDissolve.value = smoothedDissolve;
      backdropMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uDissolve.value = smoothedDissolve;
      particleMat.uniforms.uTime.value = elapsed;

      // Light up remaining 3D celestial monument as CS wafer dissolves away
      const revealRatio = THREE.MathUtils.clamp(smoothedDissolve / 0.7, 0, 1);
      hemiLight.intensity = THREE.MathUtils.lerp(0.72, 1.28, revealRatio);
      keyLight.intensity = THREE.MathUtils.lerp(1.45, 2.75, revealRatio);
      rimLight.intensity = THREE.MathUtils.lerp(0.65, 1.18, revealRatio);

      const targetPosX = prefersReducedMotion
        ? 2.6
        : Math.sin(scrollProgress * Math.PI * 2.2) * 3.1 + (1 - scrollProgress) * 1.6;
      const targetPosY = prefersReducedMotion ? 0 : 0.4 - Math.sin(scrollProgress * Math.PI) * 1.1;
      const targetPosZ = prefersReducedMotion ? 0 : THREE.MathUtils.lerp(-4.2, 0.2, revealRatio);

      monumentGroup.position.x = THREE.MathUtils.lerp(monumentGroup.position.x, targetPosX, dampFactor);
      monumentGroup.position.y = THREE.MathUtils.lerp(monumentGroup.position.y, targetPosY, dampFactor);
      monumentGroup.position.z = THREE.MathUtils.lerp(monumentGroup.position.z, targetPosZ, dampFactor);

      const targetRotY = scrollProgress * Math.PI * 3.0 + pointerX * 0.25 + (prefersReducedMotion ? 0 : elapsed * 0.14);
      const targetRotX = scrollProgress * 0.65 - pointerY * 0.18;

      monumentGroup.rotation.y = THREE.MathUtils.lerp(monumentGroup.rotation.y, targetRotY, dampFactor);
      monumentGroup.rotation.x = THREE.MathUtils.lerp(monumentGroup.rotation.x, targetRotX, dampFactor);

      if (!prefersReducedMotion) {
        outerRing.rotation.z = elapsed * 0.18 + scrollProgress * 2.0;
        midRing.rotation.x = -Math.PI / 3 + elapsed * 0.24;
        innerRing.rotation.y = elapsed * 0.32 - scrollProgress * 3.0;
        coreMesh.rotation.y = -elapsed * 0.35;
        coreMesh.rotation.x = Math.sin(elapsed * 0.5) * 0.2;

        satellites.forEach((sat, idx) => {
          const a = elapsed * 0.65 + (idx / 4) * Math.PI * 2 + scrollProgress * 4.0;
          sat.position.set(Math.cos(a) * 3.15, Math.sin(a * 1.5) * 0.9, Math.sin(a) * 3.15);
          sat.rotation.y += delta * 1.2;
        });

        starInstanced.rotation.y = scrollProgress * 0.4 + elapsed * 0.015;
      }

      const targetCamY = 1.4 - scrollProgress * 1.6;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, dampFactor);
      backdropGroup.position.y = camera.position.y;
      camera.lookAt(monumentGroup.position.x * 0.2, camera.position.y * 0.3, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const handleShowcaseVisibility = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      const nextPaused = Boolean(detail?.active);
      if (nextPaused === pausedByShowcase) return;
      pausedByShowcase = nextPaused;
      if (!pausedByShowcase && !frameId && !contextLost) {
        clock.getDelta();
        tick();
      }
    };
    window.addEventListener('apex:showcase-visibility', handleShowcaseVisibility);

    tick();

    return () => {
      window.removeEventListener('apex:showcase-visibility', handleShowcaseVisibility);
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      backdropGeo.dispose();
      backdropMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      csBackdropTex.dispose();
      baseGeo.dispose();
      collarGeo.dispose();
      spireGeo.dispose();
      outerRingGeo.dispose();
      midRingGeo.dispose();
      innerRingGeo.dispose();
      coreGeo.dispose();
      satGeo.dispose();
      starGeo.dispose();
      contactShadowGeo.dispose();
      obsidianMat.dispose();
      brushedGoldMat.dispose();
      titaniumMat.dispose();
      roseAccentMat.dispose();
      opticalCrystalMat.dispose();
      starMat.dispose();
      contactShadowMat.dispose();
      brushedRoughnessTex.dispose();
      contactShadowTex.dispose();
      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        background: '#0e100f',
      }}
    />
  );
};
