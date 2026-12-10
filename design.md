# Design System & Architecture — Class of 2026 Convocation Showcase (`Apex ’26`)

## 1. Design Philosophy & Visual Identity

Apex ’26 is a scroll-driven, spatial 3D engineering exhibition built for the Department of Computer Science & Engineering Class of 2026 Convocation Showcase.

- **Intentional Asymmetry**: Editorial sections break symmetric centering with weighted 12-column asymmetrical splits (7:5, 5:7, 3:5:4) so typography, 3D artifacts, and action controls breathe cleanly.
- **Physical Materiality + Unified Obsidian Space Stage**: Global sections ground content over the shared `#0e100f` obsidian atmosphere and procedural mineral slate tokens (`surface-concrete`), archival cotton paper typography (`#F1EDE4`), and a single sparing vermilion accent (`#E05336`), while the dedicated **3D Project Showcase (`#projects`)** retains that exact `#0e100f` backdrop illuminated by electric blue (`#38bdf8`), golden yellow (`#e5c158`), and subtle violet (`#8b5cf6`) crystalline lighting.
- **Editorial Restraint**: Zero gratuitous pill badges for static metadata, zero `animate-pulse` status dots, zero `backdrop-filter` stalls over active WebGL canvases, and clean fail-safe empty states.

---

## 2. Color System

### Global Architectural Material Palette (`src/index.css`)
| Token | Hex | Role |
|---|---|---|
| `--color-concrete-bg` | `#121E24` | Primary dark slate background with fractal mineral grain |
| `--color-concrete-elevated` | `#18272F` | Elevated monogram & surface cards |
| `--color-concrete-unlit` | `#59666D` | Base unlit ink layer prior to linear sweep reveal |
| `--color-paper-ink` | `#F1EDE4` | Primary warm cotton-paper foreground & headings |
| `--color-paper-muted` | `#C4C0B6` | Secondary body copy and metadata |
| `--color-accent` | `#E05336` | Terracotta vermilion accent reserved for primary CTAs and single-word highlights |

### 3D Project Showcase Space Palette (`#projects`)
| Token | Hex | Role |
|---|---|---|
| Space Void / Backdrop | `#0e100f` | Unified obsidian background matching the rest of the site with `0x0e100f` WebGL fog |
| Primary Gold Accent | `#e5c158` / `#d4af37` | Orbital gimbal rings, active category highlight, `View Project` CTA, crystal edges |
| Secondary Electric Blue | `#38bdf8` | Crystalline wireframe ribs, holographic disc grid, category telemetry, panel outlines |
| Tertiary Subtle Violet | `#8b5cf6` / `#a78bfa` | Inner orbital stabilizer ring, holographic shader pulse, Startup category accent |
| Translucent Panel Surface | `rgba(14, 16, 15, 0.82–0.86)` | Crisp floating HUD & info panels without GPU-stalling CSS `backdrop-filter` |

### High-Contrast Mode (`html.high-contrast`)
Tightens background luminance (`#0c1418`), raises foreground paper contrast (`#faf8f2`), and removes surface translucency ambiguities for WCAG AAA legibility.

---

## 3. Typography & Hierarchy

Loaded via Google Fonts in `index.html`:

- **Display Face**: `'Bricolage Grotesque'` (weights 500–800) — `text-wrap: balance`, tight negative tracking (`-0.025em` to `-0.03em`), high-impact `clamp()` scales (`2.85rem`–`5.4rem` hero display).
- **Body Face**: `'Plus Jakarta Sans'` (weights 400–700) — clean geometric readability (`1.6–1.65` line height).
- **Telemetry & Metrics**: `'JetBrains Mono'` (`font-variant-numeric: tabular-nums`) — step counters (`01 / 27`), frame indicators, category totals, and KPI numerals.

### Linear Ink Light-Up Reveal (`ScrollMotionPrimitives.tsx`)
Headings (`LineByLineReveal`, `LinearLightText`) use a two-tier GSAP + `ScrollTrigger` reveal:
1. **Structural Lift**: Vertical `clipPath` unmask (`power4.out`, `yPercent: 105 -> 0`).
2. **Linear Solid-Ink Sweep**: Left-to-right `clipPath` sweep transitioning unlit slate (`#59666D`) into luminous paper ink (`#F1EDE4`) with optional single-word accent (`accentWord`).

---

## 4. Layout & Section Architecture (`src/App.tsx`)

```
Preloader            ── 900ms editorial apex mark + linear reveal wipe
ThreeBackground      ── Fixed full-viewport WebGL CS wafer dissolve + celestial astrolabe
Navbar               ── Fixed 3-zone bar: Prism mark ("Apex '26"), 4 links, Glisse "RSVP Pass" CTA
main (z-10)
  ├── Depth 1: Hero                  ── Editorial split (H1 + CTAs left, NeuroMesh Visual/Blueprint switch right)
  ├── Depth 2: LayeredParallax       ── Scroll-scrubbed progress line + manifesto split
  ├── Depth 3: ThreeDCardZoom        ── Featured systems ("Hardware & Post-Quantum Breakthroughs") + Glisse switch
  ├── Depth 4: ScrollTriggeredDemo   ── 3-stage interactive workflow & live code spec inspector
  ├── Depth 5: ProjectsGallery       ── Sticky full-viewport Scroll-Driven 3D Project Showcase (#projects)
  └── Depth 6: AchievementsSection   ── Valedictorian spotlight + 2x2 Class Distinctions grid
Overlays             ── ProjectDetailModal (Gemini AI summary & 1K/2K/4K visual render), ConvocationRsvpModal,
                        FeatureModals, McpInspectorModal, CookieBanner
```

---

## 5. 3D WebGL Architecture

### A. Global Background Stage (`src/components/ThreeBackground.tsx`)
- Renders the full-viewport CS motherboard texture (`cs_main_backdrop_1796751381821.jpg`) with a GLSL noise-driven particle disintegration shader (`9,216` additive `THREE.Points`) sweeping across scroll `0% → 56%`.
- Reveals a 10-part brushed-gold & optical-crystal celestial astrolabe monument and `320` instanced starlight octahedra.
- **Single Active Renderer Coordination**: Listens to `apex:showcase-visibility` custom events and automatically pauses rendering while the `#projects` 3D showcase fills the viewport, avoiding dual-WebGL contention on software GPUs.

### B. Dedicated 3D Project Showcase (`src/components/ProjectsShowcase3D.tsx`)
- **Intersection-Gated Loop**: Runs via `requestAnimationFrame` on hardware GPUs (or fenced `afterDraw` polling on SwiftShader/software WebGL) **only** while `#projects` is intersecting the viewport, and cleanly disposes all geometries, materials, textures, and `RoomEnvironment` IBL on unmount.
- **Scene Hierarchy**:
  1. **Dark Space Starfield**: `260` `InstancedMesh` octahedra tinted in gold, electric blue, violet, and starlight.
  2. **Futuristic Circular Platform**: Stepped `LatheGeometry` obsidian-titanium pedestal (`y = -2.05`), concentric blue/gold torus trim, radial GLSL holographic grid disc, and vertical projection light cone.
  3. **Animated Orbital Rings**: Three counter-tilted gimbal rings (brushed gold, emissive electric cyan, subtle violet) carrying 6 orbiting nodes.
  4. **Articulated 3D Crystalline Holder**:
     - **Inner Abstract Core**: Pulsing Fresnel plasma icosahedron + golden octahedral wireframe cage.
     - **8 Hinged Glass Facets**: 4 upper + 4 lower `MeshPhysicalMaterial` crystal petals framed with electric-blue and golden `EdgesGeometry` lines. Petals expand radially and tilt open continuously via `openAmount` (`0 → 1`).
  5. **Holographic Project Projection Plane**: `16:10` shader-framed display (`2.48 × 1.55`) connected to the inner core by 4 volumetric projection beam rays, emerging along `+Z` (`0 → 2.25`) and scaling (`0.12 → 1.0`).
  6. **Project-Specific Canvas Texture Cache**: Generates crisp `768 × 480` category-coded holographic plates for entries without image files (`Software` electric blue, `Hardware` gold, `Startup` violet), and upgrades dynamically when images or Gemini-generated AI visuals are supplied.

---

## 6. Scroll-Driven 5-Frame Choreography (`src/components/ProjectsGallery.tsx`)

Scroll progress across `#projects` maps continuously (`smoothstep` + exponential `THREE.MathUtils.damp`) across 5 logical frames:

1. **Frame 1 – Initial Space Holder**: Centered closed crystalline prism with pulsing glowing core + golden orbital rings; header (`PROJECT SHOWCASE` / `Innovating Beyond Boundaries`), live category stats, left category nav, and standby prompt.
2. **Frame 2 – First Project Reveal**: Holder rotates smoothly; facets articulate open (`0.35 → 1.0`); first project emerges from the core while the right floating glassmorphic info panel slides into view.
3. **Frame 3 – Project Image Expansion**: Holder rotates continuously across `~45°–90°`; projected artwork expands prominently alongside the info panel (`Category`, `Status`, `Project Name`, `Image/Placeholder`, `Description`, `Team Members`, `View Project` CTA).
4. **Frame 4 – Transition to Next Project**: Outgoing image retracts back into the crystalline core (`1.0 → 0`), facets momentarily contract, holder turns to present the next crystal face, texture swaps seamlessly, and the next project emerges.
5. **Frame 5 – Continuous Rotation**: Sequence repeats cleanly across every project in the active filter (`All Projects`, `Software`, `Hardware`, `Startup`). Selecting any category or clicking an entry in the left sequence index updates the 3D holder smoothly without locking page scroll.

---

## 7. Project Catalog Coverage (`src/data/showcaseProjects.ts`)

| Category | Count | Source & Status |
|---|---|---|
| **Software** | 16 | 14 from `Software_Project_Descriptions.pdf` + 2 user-provided (`Saloon Spa Management Automation`, `Sign Bridge AI`) |
| **Hardware** | 7 | 4 completed/tentative + 3 in-progress from `Hardware_and_Startup_Project_Descriptions.pdf` |
| **Startup** | 4 | 4 startup concepts from `Hardware_and_Startup_Project_Descriptions.pdf` |
| **Total** | **27** | Verbatim project titles, descriptions, statuses, and verified team member credits preserved |

---

## 8. Responsive, Performance & Accessibility Rules

- **Desktop (`>= 1024px`)**: 3-column spatial layout inside sticky `h-screen` (`lg:col-span-3` left nav + scrollable sequence index, `lg:col-span-5` unobstructed 3D holder window, `lg:col-span-4` floating info panel with thumbnail).
- **Tablet & Mobile (`< 1024px`)**: Compact top header, horizontal scrollable category tabs, full center breathing room for the 3D crystalline holder, and compact bottom info panel (redundant card thumbnail hidden on `< lg` so the 3D center projection remains unobstructed and no CTA clips inside `100vh`).
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Disables GSAP scroll masks/parallax, freezes particle disintegration and orbital spin, and switches `#projects` to a static accessible showcase with instant `Prev` / `Next` & category switching.
- **WebGL Safety**: Listens for `webglcontextlost` / `webglcontextrestored`, degrades `MeshPhysicalMaterial` transmission cleanly on SwiftShader software GL, and provides a styled CSS geometric fallback if WebGL is unavailable.
