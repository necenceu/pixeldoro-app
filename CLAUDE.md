# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Pomodoro Pixel Room — a browser-based Pomodoro timer with a 512×512 pixel art room, animated character, and ambient phase-synced lighting. Built with TypeScript + Vite, no framework.

Full spec → `SPEC.md`  
Sprite reference → `SPRITE_ANALYSIS.md`

---

## Stack

- **TypeScript** (strict mode) — vanilla, no React/Vue/Svelte
- **Vite** — bundler, dev server, `?worker` imports for Web Workers
- **HTML Canvas 2D** — all rendering (tile layers, furniture objects, sprites, particles, lighting)
- **Web Audio API** — synthesized SFX, no audio files
- **DOM** — UI overlays only (timer, buttons, settings modal)
- **Font** — "Press Start 2P" from Google Fonts via CSS `@import`

---

## Critical Constants

| Constant | Value | Notes |
|---|---|---|
| Canvas size | 512×512 px | Scaled up via CSS `image-rendering: pixelated` |
| Tile size | 16×16 px | LimeZu tileset uses 16×16 tiles |
| Grid | 32×32 tiles | 32 × 16 = 512 |
| Character frame | 32×32 px | 2×2 tiles per character cell |
| Character sheet | 56 cols × 41 rows | `Premade_Character_32x32_01.png` (1792×1312 px) |
| Target FPS | 10–15 | Frame-skip via `requestAnimationFrame`, not raw 60fps |
| Walk speed | 64 px/sec | ~2 tiles/second during transitions |
| Lighting lerp | 3–5 sec | Color overlay interpolation between phases |

---

## Project Structure

```
src/
  main.ts                 # Entry — wires all modules, owns render loop
  types.ts                # Enums, interfaces, shared types
  config.ts               # Constants, defaults, durations, tile size
  engine/
    PomodoroEngine.ts     # State machine — phase, cycle, transitions
    timer.worker.ts       # Web Worker — countdown, posts tick/complete
  canvas/
    AssetLoader.ts        # Loads all PNGs (tile sheets + furniture), progress callback
    PixelRoom.ts          # Room renderer — tile layers (floor/walls) + furniture objects
    SpriteEngine.ts       # Character animation — walks, idles, sits, sleeps
    AmbientSystem.ts      # Particles, weather, lighting overlays
    data/
      tilemap.ts          # Floor + wall layers only (32×32 tile indices into Room Builder sheets)
      roomLayout.ts       # Furniture placements (id, imageKey, x, y, layer) + character positions
      spriteFrames.ts     # ANIMATIONS record — row/col/fps per animation
      particles.ts        # Particle configs (dust, leaves, Zzz, code, steam)
  audio/
    AudioEngine.ts        # Web Audio API — SFX synthesis & playback
  ui/
    UIControls.ts         # Timer display, buttons, phase/session labels
    SettingsModal.ts      # Modal overlay — reads/writes config
    NotificationManager.ts # Browser Notification API + in-app alerts
  utils/
    color.ts              # Color lerp, palette helpers
    math.ts               # Random, clamp, easing functions
public/
  assets/
    Room_Builder_Floors_16x16.png   # Floor tile sheet (referenced by row,col)
    Room_Builder_Walls_16x16.png    # Wall tile sheet (referenced by row,col)
    Premade_Character_32x32_01.png  # Character sprite sheet (32×32 frames)
    furniture/                       # Individual furniture PNGs (drawn at pixel positions)
      desk_pc.png, chair_sitting.png, bed.png, bed_blanket.png,
      window.png, bookshelf_tall.png, standing_lamp.png, carpet.png,
      tall_plant.png, painting.png, pc_off.png, pc_on_1.png, pc_on_2.png, ...
```

---

## Architecture Rules

1. **Timer lives in a Web Worker** — main thread never runs `setInterval` for the countdown. Import via Vite `?worker` syntax.
2. **State flows one direction** — `PomodoroEngine` owns state → pushes updates to renderers. Renderers never mutate engine state.
3. **No DOM inside canvas modules. No canvas inside UI modules.** Clean separation.
4. **Canvas renders at 10–15 FPS** — use `requestAnimationFrame` with frame skipping.
5. **Sprite frames are data, not code** — defined in `spriteFrames.ts` as `AnimationDef` records. Rendering code reads defs, never hardcodes pixel offsets.
6. **Hybrid rendering: tiles + furniture objects.** Floor/walls use tile layers (`number[][]` from Room Builder sheets). Furniture uses individual PNGs placed at pixel positions — defined as `FurniturePiece[]` in `roomLayout.ts`. Furniture is NEVER in the tilemap.
7. **Depth sorting** — each `FurniturePiece` has `layer: 'below' | 'above'` (relative to character). Below-layer furniture sorted by y-position. Render order: floor tiles → wall tiles → window sky → window frame → furniture-below → character → furniture-above → particles → lighting.
8. **Dynamic furniture** — monitor has 3 image states (`pc_off`, `pc_on_1`, `pc_on_2`). State changes swap the image key, not tile indices. Managed via `FurniturePiece.states` and `currentState`.
9. **Loading screen** — show progress bar until all PNG assets are loaded. App starts straight into the room (no title screen).
10. **Responsive canvas** — `image-rendering: pixelated` CSS. Scale `1×` small, `1.5×` medium, `2×` large. Min width ~520px.

---

## Render Loop Order

Each frame, draw in this exact sequence:

1. Floor tile layer (Room Builder Floors sheet → repeated tiles filling floor area)
2. Wall tile layer (Room Builder Walls sheet → tiles along top/edges)
3. Window sky gradient (drawn at window position, BEHIND window frame PNG)
4. Window frame (`window.png` — transparent center reveals sky gradient)
5. Furniture objects with `layer: 'below'` (carpet, desk, bed, chair — sorted by y)
6. Character sprite (32×32, or 32×64 for `sleep_in_bed`)
7. Furniture objects with `layer: 'above'` (monitor state, lamp tops, depth overlaps)
8. Ambient particles (dust, code, Zzz, leaves, steam, page-turn)
9. Lighting overlay (semi-transparent tinted rect, color lerped per phase)

---

## Phase Lighting Overlays

| Phase | RGBA Overlay | Effect |
|---|---|---|
| Work | `rgba(255, 228, 181, 0.08)` | Warm golden daylight |
| Short Break | `rgba(255, 160, 80, 0.12)` | Sunset amber glow |
| Long Break | `rgba(45, 43, 85, 0.25)` | Night blue-purple tint |
| Paused | Slight dim over current | Room dims slightly |

Transitions interpolate between overlays over 3–5 seconds using `lerpColor`.

---

## Character Animation Reference

Animations are defined as an `ANIMATIONS` record in `spriteFrames.ts`. Key entries:

| Name | Rows | Cols | Frames | FPS | Notes |
|---|---|---|---|---|---|
| `idle_*` | 0–1 | 0–3 | 2 | 2 | Alternate row 0 ↔ 1 for breathing |
| `walk_*` | 2–3 | 0–23 | 6 | 6 | 4 directions, 6-frame loops |
| `sit_idle` | 8–9 | 0–11 | 12 | 5 | Seated subtle sway |
| `sit_typing` | 10–11 | 0–11 | 12 | 5 | Active arm/hand movement |
| `reading` | 34–35 | 0–11 | 12 | 4 | Reading/writing at desk |
| `standing_emote` | 12–13 | 0–11 | 12 | 5 | `loopStart: 4` — intro 0–3, loop 4–9, outro 10–11 |
| `sleep_head` | 6 | 0–5 | 6 | 3 | Head only, overlays on bed tile |
| `sleep_in_bed` | 6–7 | 8–9 | 2 | 2 | 32×64 composite — `twoRowComposite: true` |

Full animation map with exact positions → `SPEC.md` §4.2

---

## Phase → Animation Mapping

| Phase | Animation | Position | Particles |
|---|---|---|---|
| Work | Random: `sit_typing` OR `reading` | Desk | Code particles / page-turn + monitor glow + mug steam |
| Short Break | `standing_emote` (intro → loop → outro) | Window area | Leaves/petals |
| Long Break | `sleep_in_bed` (32×64) | Bed | Zzz particles + stars in window |
| Paused / Not Started | `idle_front` | Last position / desk | None (room dims slightly) |

Work animation is randomly chosen per session for variety.

---

## Phase Transitions

Transitions are async sequences (3–5 sec), not `setTimeout` chains. Use a state machine with `transitioning: boolean`.

**Sequence pattern:**
1. Chime SFX → stop current particles/SFX
2. Character → `idle_front` at current position
3. Lighting begins lerping to new phase palette
4. Character walks (`walk_*`) to new position (horizontal then vertical)
5. Character plays new phase animation
6. New particles + SFX start
7. If `autoStart: false` → character idles at destination, UI shows "Ready"

Full transition sequences → `SPEC.md` §6

---

## Key Patterns

### Animation Controller
```typescript
const anim = ANIMATIONS[currentAnimation];
const frameIndex = Math.floor(elapsed * anim.fps) % anim.frameCount;
const col = anim.startCol + frameIndex;
drawFrame(ctx, sheet, anim.row, col, x, y);
```

### 32×64 Sleep Composite
```typescript
drawFrame(ctx, sheet, 6, col, x, y);       // top half
drawFrame(ctx, sheet, 7, col, x, y + 32);  // bottom half
```

### Color Lerp
```typescript
function lerpColor(a: RGB, b: RGB, t: number): RGB {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}
```

### Furniture Rendering
```typescript
// Draw all furniture for a given layer
function drawFurniture(ctx: CanvasRenderingContext2D, pieces: FurniturePiece[], layer: 'below' | 'above', assets: Map<string, HTMLImageElement>) {
  const layerPieces = pieces.filter(p => p.layer === layer).sort((a, b) => a.y - b.y);
  for (const piece of layerPieces) {
    const imageKey = piece.currentState ? piece.states![piece.currentState] : piece.imageKey;
    const img = assets.get(imageKey)!;
    ctx.drawImage(img, piece.x, piece.y);
  }
}
```

### Monitor State Swap
```typescript
// Switch monitor between off/on states — no tile math, just image key swap
function setMonitorState(furniture: FurniturePiece[], state: 'off' | 'on1' | 'on2') {
  const monitor = furniture.find(p => p.id === 'monitor')!;
  monitor.currentState = state;
}
```

### Walk Pathfinding
Simple 2-segment: horizontal first, then vertical. No diagonal, no obstacle avoidance.

---

## Code Style

- `const` by default, `let` only when mutation is needed. Never `var`.
- Explicit types. No `any`. Enums for finite states.
- One class or module per file, named after its export.
- Pure functions where possible. Side effects at edges (`main.ts`, event handlers).
- No barrel exports (`index.ts`). Import directly from source.
- Early returns to reduce nesting.
- Comments explain **why**, not what. No commented-out code.

## Naming

| Context | Convention | Example |
|---|---|---|
| Files (classes) | `PascalCase.ts` | `SpriteEngine.ts` |
| Files (modules/utils) | `camelCase.ts` | `color.ts` |
| Types / Enums / Interfaces | `PascalCase` | `Phase`, `AnimationDef` |
| Functions / variables | `camelCase` | `drawFrame`, `currentPhase` |
| Constants | `UPPER_SNAKE_CASE` | `TILE_SIZE`, `CANVAS_SIZE` |
| Private members | `_` prefix | `_timer`, `_animationFrame` |

---

## Build Order

Build and test each module in isolation before wiring together:

1. Canvas rendering — tile layers (floor/walls) + furniture objects (static room)
2. Character sprite loading + idle animation
3. Timer engine (Web Worker) + UI controls
4. Phase state machine + character animation switching
5. Walk transitions between desk/window/bed positions
6. Ambient system (particles + lighting overlays)
7. Audio engine (SFX synthesis)
8. Settings modal
9. Notifications (browser + in-app)

---

## Scope Boundaries

**Not included — do not build:**
- ❌ Title screen or logo (loads straight into room)
- ❌ Data persistence (`localStorage`, stats tracking)
- ❌ Background music (SFX only)
- ❌ User accounts or cloud sync
- ❌ Task/to-do list integration
- ❌ Mobile-native features (PWA, app install)
- ❌ Theme/palette picker (single warm cozy theme)

---

## Don'ts

- Don't use `localStorage` — no persistence by design.
- Don't add npm dependencies for rendering, animation, or audio — vanilla only.
- Don't use `setInterval` or `setTimeout` for the timer — Web Worker only.
- Don't hardcode sprite positions — always reference `ANIMATIONS`, tilemap data, and `roomLayout.ts`.
- Don't put furniture in the tilemap — furniture is individual PNGs in `roomLayout.ts`, tilemap is floor/walls only.
- Don't put game logic in render functions.
- Don't render at 60fps — frame-skip to 10–15 FPS for authentic pixel art feel.
- Don't use `setTimeout` chains for transitions — use a state machine.

---

## Dev Commands

```bash
npm run dev      # local dev server with HMR
npm run build    # production build → dist/
npm run preview  # preview production build
```

**First-time setup** (if no `package.json` exists yet):
```bash
npm create vite@latest . -- --template vanilla-ts
npm install
```

---

## Asset Workflow

`assets_raw/` contains source art (not served by Vite). At setup:

1. Copy Room Builder tile sheets from `assets_raw/tileset/Room_Builder_subfiles/` → `public/assets/` (only `Floors` and `Walls` sheets needed)
2. Copy individual furniture PNGs from `assets_raw/interiors_singles/` → `public/assets/furniture/`
3. Copy character sheet from `assets_raw/character/` → `public/assets/`

Once placed, `assets_raw/` is no longer needed.

### Asset Manifest

`AssetLoader` uses a typed manifest — every image has a `key` and `path`. Furniture images are keyed by filename stem (e.g., `'desk_pc'` → `'assets/furniture/desk_pc.png'`). Tile sheets and character sheet are keyed by name (e.g., `'floors_sheet'`, `'walls_sheet'`, `'character_sheet'`).
