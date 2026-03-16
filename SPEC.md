# Pomodoro Pixel Room — Product Spec

## 1. Overview

A browser-based Pomodoro timer featuring a 512×512 pixel art room with an animated character. The character works during focus sessions and rests during breaks. The room is a living diorama — ambient lighting, weather, and atmosphere shift smoothly between phases. Visual style draws from Omori and Undertale: warm, cozy, lo-fi pixel aesthetic.

**Art source:** LimeZu's "Modern Interiors - RPG Tileset [16×16]" from itch.io. Room built from 16×16 tiles on a 32×32 grid. Character uses the pack's included sprites (idle, walk, sit). Complex custom animations (typing, reading, sleeping) are **not** hand-drawn — expressiveness comes from static poses enhanced with particle effects and ambient object animations.

No title screen. No logo. The app loads straight into the room.

---

## 2. Core Timer Engine

### 2.1 Timing Mechanism
- **Web Worker** runs the countdown independently of the main thread.
- Worker posts `tick` messages to the main thread every 1 second.
- Main thread never runs its own `setInterval` for the timer — all timing authority lives in the Worker.
- This guarantees accuracy when the browser tab is hidden or throttled.

### 2.2 Session Flow — Classic Pomodoro
| Phase | Default Duration | Configurable |
|---|---|---|
| Work | 25 min | Yes (1–60 min) |
| Short Break | 5 min | Yes (1–30 min) |
| Long Break | 15 min | Yes (1–60 min) |
| Cycles before long break | 4 | Yes (2–8) |

**Cycle logic:**
1. Work → Short Break → Work → Short Break → Work → Short Break → Work → **Long Break**
2. After Long Break, cycle resets to #1.
3. Current cycle position displayed in UI (e.g., "Session 3 of 4").

### 2.3 Phase Transitions
- **User-configurable** in settings: auto-start next phase OR pause and wait for user click.
- Default: **pause and wait**.
- On transition, trigger: notification, in-app alert, SFX chime, and room transformation animation.

### 2.4 Timer Controls
- **Start** — begins the current phase countdown.
- **Pause** — freezes countdown; character enters idle animation.
- **Reset** — resets current phase to full duration; character returns to idle.
- **Skip** — advances to the next phase immediately (with confirmation if mid-session).

---

## 3. Pixel Room — 512×512 Canvas

### 3.1 Rendering Architecture: Hybrid
- **HTML Canvas** renders the 512×512 pixel room (32×32 grid of 16×16 tiles), character sprites, and all ambient effects.
- Canvas is scaled up for display using `image-rendering: pixelated` / `crisp-edges` CSS.
- **DOM elements** overlay the canvas for: timer display, control buttons, settings modal, notifications.
- Canvas and DOM layers are stacked via CSS `position: absolute` inside a container.

### 3.2 Art Assets — LimeZu's Modern Interiors Pack
**Source:** "Modern Interiors - RPG Tileset [16×16]" from itch.io by LimeZu.
**License:** Check pack license — typically free for personal use, credit required.

**Assets are split into two categories:**

**1. Room structure (tile sheets — referenced by row,col):**
- `Room_Builder_Floors_16x16.png` — floor tile variants (wooden planks, stone, etc.)
- `Room_Builder_Walls_16x16.png` — wall tile variants (wooden, white, colored)

**2. Furniture (individual PNGs — drawn at pixel positions):**
- `desk_pc.png` — desk with monitor (static base)
- `pc_off.png`, `pc_on_1.png`, `pc_on_2.png` — monitor states (off, 2-frame flicker)
- `chair_sitting.png` — chair (side view, for desk)
- `bed.png`, `bed_blanket.png` — bed base + blanket overlay
- `bedside_table.png` — small table next to bed
- `window.png` — window frame (transparent center for sky gradient)
- `bookshelf_tall.png`, `bookshelf_short.png` — bookshelves
- `standing_lamp.png`, `table_lamp.png` — lamps
- `carpet.png` — floor rug
- `tall_plant.png`, `short_plant.png` — potted plants
- `painting.png` — wall art
- `table.png` — side table

**3. Character (32×32 sprite sheet):**
- `Premade_Character_32x32_01.png` — idle, walk, sit, emote, sleep animations

**Asset loading:**
- All assets placed in `public/assets/` (tile sheets at root, furniture in `furniture/` subfolder).
- Loaded via `Image()` constructor at app startup with an asset manifest.
- A loading screen (progress bar) displays until all images are ready.

### 3.3 Hybrid Rendering: Tiles + Furniture Objects

The room uses **two rendering systems** layered together:

**A. Tile layers (floor & walls only):**
- Room structure defined as `number[][]` arrays in `src/canvas/data/tilemap.ts`.
- Only 2 layers: floor (32×32 grid) and walls (32×32 grid).
- Each cell references a `(row, col)` tile in the Room Builder sheet PNGs.
- Tiles fill the static room shell — no furniture in tile layers.

```typescript
// Floor and wall layers only — each cell is { sheetRow, sheetCol } or 0 for empty
const FLOOR_LAYER: TileIndex[][] = [ /* 32 rows of 32 entries */ ];
const WALL_LAYER: TileIndex[][] = [ /* 32 rows of 32 entries */ ];
```

**B. Furniture objects (individual PNGs placed at pixel positions):**
- Furniture defined as an array of `FurniturePiece` objects in `src/canvas/data/roomLayout.ts`.
- Each piece has: `id`, `imageKey`, `x`, `y`, `layer` ('below' | 'above' character).
- Pieces are drawn as whole images at their pixel positions, NOT as tiles.
- Dynamic furniture (monitor) has multiple image states swapped at runtime.

```typescript
const ROOM_FURNITURE: FurniturePiece[] = [
  { id: 'carpet', imageKey: 'carpet', x: 160, y: 256, layer: 'below' },
  { id: 'desk', imageKey: 'desk_pc', x: 64, y: 192, layer: 'below' },
  { id: 'monitor', imageKey: 'pc_off', x: 80, y: 176, layer: 'above',
    states: { off: 'pc_off', on1: 'pc_on_1', on2: 'pc_on_2' } },
  { id: 'bed', imageKey: 'bed', x: 352, y: 288, layer: 'below' },
  // ...
];
```

### 3.4 Room Design
The room is a cozy study/bedroom seen from a ¾ top-down perspective (RPG Maker style).

**Room furniture & objects (placed as individual PNGs):**
- Desk with computer monitor (character sits here during work)
- Chair
- Bookshelf
- Window (key element — used for day/night + weather effects)
- Bed or couch (character lies here during long break)
- Small details: mug, plant, rug, lamp, wall poster, clock

### 3.5 Color Palette — Warm Cozy Lo-fi
The LimeZu tileset has its own palette. We enhance it with **overlay tinting** for phase-based lighting:

| Phase | Overlay Color | Opacity | Effect |
|---|---|---|---|
| Work | `rgba(255, 228, 181, 0.08)` | 8% | Warm golden daylight |
| Short Break | `rgba(255, 160, 80, 0.12)` | 12% | Sunset amber glow |
| Long Break | `rgba(45, 43, 85, 0.25)` | 25% | Night blue-purple tint |

A separate **window region** is drawn with a sky gradient that changes per phase (see Section 5.1).

---

## 4. Character System

### 4.1 Sprite Sheet
- **File:** `Premade_Character_32x32_01.png` (1792×1312 px)
- **Frame size:** 32×32 px per cell
- **Grid:** 56 columns × 41 rows
- **Background:** Transparent (RGBA with alpha channel).
- **Frame rate:** 4–6 FPS for animations (classic pixel art cadence).

### 4.2 Animation Map

All animations reference (row, col) positions in the sprite sheet grid.

#### IDLE — Standing (Rows 0–1)
| Direction | Row 0 Col | Row 1 Col |
|---|---|---|
| Left | 0 | 0 |
| Right | 1 | 1 |
| Back | 2 | 2 |
| Front | 3 | 3 |

- Row 0 = base pose, Row 1 = breathing variant.
- Alternate row 0 ↔ row 1 for the same direction to create a subtle breathing loop.
- **Used for:** Timer not started, paused, waiting between phases.

#### WALK — 4 Directions (Rows 2–3)
| Direction | Start Col | Frame Count |
|---|---|---|
| Left/Down | 0 | 6 |
| Side | 6 | 6 |
| Up/Back | 12 | 6 |
| Right | 18 | 6 |

- Rows 2–3 = walk cycle. Rows 4–5 = run cycle (available but likely unused).
- **Used for:** Character moving between desk ↔ bed ↔ window during phase transitions.
- **Loop:** Continuous 6-frame loop per direction.

#### SITTING IDLE — Side View (Rows 8–9, cols 0–11)
- 12 frames of seated character with subtle head/body sway.
- **Used for:** Work phase — character sits at desk, gentle idle.
- **Loop:** Full 12-frame loop at 5 FPS.

#### SITTING ACTIVE / TYPING — Side View (Rows 10–11, cols 0–11)
- 12 frames of seated character with active arm/hand movement.
- **Used for:** Work phase — character is actively typing/working.
- **Loop:** Full 12-frame loop at 5 FPS.

#### STANDING EMOTE / STRETCH (Rows 12–13, cols 0–11)
- 12 frames, front-facing. Annotated **"4–9 loop"** in sprite sheet.
- Frames 0–3: intro (character starts stretching).
- Frames 4–9: looping stretch/emote.
- Frames 10–11: outro/wind-down.
- **Used for:** Short break — character stands and stretches.
- **Loop:** Play 0–3 once → loop 4–9 → play 10–11 when break ends.

#### READING / DESK WORK (Rows 34–35, cols 0–23)
- 24 frames of seated character with reading/writing arm movement.
- Visible side view with active hand gestures (turning pages, writing).
- **Used for:** Work phase variant — reading or note-taking.
- **Loop:** 12-frame loop at 4 FPS (subset cols 0–11).

#### SLEEP — Head Only (Row 6, cols 0–5)
- 6 frames of just the character's head with closed eyes, slight breathing.
- Designed to overlay on the room's bed tile from the tilemap.
- **Used for:** Long break — head placed on bed pillow position.
- **Loop:** 6-frame loop at 3 FPS.

#### SLEEP — In-Bed Composite (Rows 6–7, cols 8–9)
- **32×64 px** sprites (spans 2 rows). 2 frames.
- Pre-composed character tucked into a blue bed with pillow and blanket.
- Rendering: draw row 6 frame at `(x, y)`, row 7 frame at `(x, y+32)`.
- **Used for:** Long break — standalone sleep graphic (alternative to head-only overlay).
- **Loop:** 2-frame breathing loop at 2 FPS.

#### SLEEP — In-Bed Composite, Variant (Rows 6–7, col 12)
- 32×64 px, golden/wooden bed variant. 1 frame (static).
- Alternative bed style if the room uses warmer-toned furniture.

### 4.3 Phase-to-Animation Mapping

| Phase | Primary Animation | Position | Ambient Enhancements |
|---|---|---|---|
| **Work** | Randomly pick: **Sitting Active** (rows 10–11) OR **Reading** (rows 34–35) | Desk/chair | Monitor glow, keyboard SFX, code particles, mug steam |
| **Short Break** | **Standing Emote/Stretch** (rows 12–13) | By window or center room | Sunset lighting, stretch done → idle facing window |
| **Long Break** | **Sleep In-Bed** (rows 6–7, cols 8–9) or **Sleep Head** on bed tile | Bed | Zzz particles, night overlay, lamp flicker, stars in window |
| **Paused** | **Idle Standing** (rows 0–1, front) | Last known position | Room dims slightly |
| **Not Started** | **Idle Standing** (rows 0–1, front) | Center or desk | Normal room lighting |

### 4.4 Animation Selection Per Work Session
- On each new work session, **randomly pick one** work animation:
  - **Sitting Active / Typing** (rows 10–11) — character works at the computer
  - **Reading** (rows 34–35) — character reads/writes at desk
- This gives variety across sessions without requiring user input.

### 4.5 Character Movement
- During phase transitions, the character **walks** between positions using the walk cycle (rows 2–3).
- Movement speed: ~2 tiles/second (64 px/sec on the 512×512 canvas).
- Walk direction chosen by relative position: if desk is left of bed, walk left → then up/down as needed.
- Simple 2-segment pathfinding: horizontal move first, then vertical (no diagonal, no obstacle avoidance).
- Walk animation plays during movement, then character snaps to destination pose.

### 4.6 Sprite Implementation
```typescript
// Frame extraction from sprite sheet
function drawFrame(
  ctx: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  row: number,
  col: number,
  destX: number,
  destY: number
) {
  ctx.drawImage(
    sheet,
    col * 32, row * 32,   // source position
    32, 32,                // source size
    destX, destY,          // destination position
    32, 32                 // destination size
  );
}

// For 32×64 sleep-in-bed composite
function drawSleepInBed(ctx, sheet, col, destX, destY) {
  drawFrame(ctx, sheet, 6, col, destX, destY);      // top half
  drawFrame(ctx, sheet, 7, col, destX, destY + 32);  // bottom half
}
```

### 4.7 Animation Controller Types
```typescript
interface AnimationDef {
  row: number;
  startCol: number;
  frameCount: number;
  fps: number;
  loopStart?: number;   // if set: play 0→loopStart once, then loop loopStart→end
  twoRowComposite?: boolean;  // for 32×64 sprites like sleep-in-bed
}

const ANIMATIONS: Record<string, AnimationDef> = {
  idle_front:      { row: 0, startCol: 3, frameCount: 2, fps: 2 },  // alternate with row 1
  idle_left:       { row: 0, startCol: 0, frameCount: 2, fps: 2 },
  idle_right:      { row: 0, startCol: 1, frameCount: 2, fps: 2 },
  idle_back:       { row: 0, startCol: 2, frameCount: 2, fps: 2 },

  walk_left:       { row: 2, startCol: 0, frameCount: 6, fps: 6 },
  walk_right:      { row: 2, startCol: 18, frameCount: 6, fps: 6 },
  walk_up:         { row: 2, startCol: 12, frameCount: 6, fps: 6 },
  walk_down:       { row: 2, startCol: 6, frameCount: 6, fps: 6 },

  sit_idle:        { row: 8, startCol: 0, frameCount: 12, fps: 5 },
  sit_typing:      { row: 10, startCol: 0, frameCount: 12, fps: 5 },
  reading:         { row: 34, startCol: 0, frameCount: 12, fps: 4 },

  standing_emote:  { row: 12, startCol: 0, frameCount: 12, fps: 5, loopStart: 4 },

  sleep_head:      { row: 6, startCol: 0, frameCount: 6, fps: 3 },
  sleep_in_bed:    { row: 6, startCol: 8, frameCount: 2, fps: 2, twoRowComposite: true },
};
```

---

## 5. Ambient Room System

### 5.1 Day/Night Cycle
The room lighting is **synced to the current Pomodoro phase**, not real-world time.

| Phase | Lighting | Window View |
|---|---|---|
| Work | Warm daylight — golden tones fill the room from the window | Bright sky, soft clouds |
| Short Break | Sunset/golden hour — amber overlay, long shadows | Orange-pink sky gradient |
| Long Break | Night — room lit by lamp only, blue-purple tones | Dark sky, stars, moon |

**Transitions:** Lighting shifts are **smooth** (interpolated over 3–5 seconds using color lerp on an overlay layer), not instant.

### 5.2 Weather Effects (Ambient Particles)
Subtle particle effects rendered on the canvas:

| Effect | When | Implementation |
|---|---|---|
| Dust motes / light rays | Work phase | Small bright pixels floating slowly through window light beam |
| Leaves / petals | Short break (sunset) | Occasional pixel leaves drifting past the window |
| Stars twinkling | Long break (night) | Pixels in window area flicker on/off |
| Rain (rare) | Random 20% chance on any phase | Diagonal pixel lines on window, subtle darkening |

Weather is decorative only — no gameplay impact. Keeps the room feeling alive.

### 5.3 Room Object Animations — Complementary Layer
Room objects enhance the character animations and sell the atmosphere:

- **Computer monitor:** Swap between `pc_on_1.png` ↔ `pc_on_2.png` (2-frame flicker) during work when character is in `sit_typing`. Swap to `pc_off.png` during breaks. These are separate images overlaid on the desk furniture piece.
- **Lamp:** Warm glow during work, slight flicker during night/long break. Drawn as a tinted semi-transparent overlay on surrounding pixels near the lamp furniture piece.
- **Clock on wall:** Optional — minute hand moves proportionally to session progress (visual progress indicator).
- **Steam from mug:** 2-frame rising pixel particles — active during work and short break, absent during sleep.
- **Floating code particles:** Tiny "0", "1", "{", "}" characters drift up from monitor during `sit_typing` work sessions — 1px each, slow rise, fade out after ~30px.
- **Zzz particles:** "Z" letters float up from character during long break (sleep) — start small, grow, fade. 3 concurrent particles staggered in timing. Works alongside the `sleep_in_bed` animation.
- **Book page particles:** Small white rectangles briefly flash near character's hands during `reading` animation — simulates page turning.

---

## 6. Phase Transition — The Payoff Moment

When a phase ends, the room transforms smoothly:

### 6.1 Work → Short Break Transition (3–5 seconds)
1. Timer chime SFX plays.
2. Code/page particles fade out, keyboard SFX stops.
3. Character stands up → plays `idle_front` at desk position.
4. Room lighting begins interpolating from work palette to sunset palette.
5. Window view cross-fades to sunset sky.
6. Character walks (`walk_*`) to window/center room area.
7. Character plays `standing_emote` animation (intro frames 0–3, then loop 4–9).
8. Weather particles transition (dust motes → leaves).

### 6.2 Work → Long Break Transition (3–5 seconds)
1. Timer chime SFX plays.
2. Code/page particles fade out, monitor turns off.
3. Character stands up → `idle_front`.
4. Room lighting interpolates from work to night palette.
5. Window view cross-fades to dark starry sky.
6. Character walks (`walk_*`) to bed position.
7. Character rendered as `sleep_in_bed` composite (32×64, rows 6–7, cols 8–9).
8. Zzz particles begin floating up from character.
9. Lamp begins gentle flicker.

### 6.3 Rest → Work Transition (3–5 seconds)
1. Timer chime SFX plays.
2. Zzz particles fade out, or `standing_emote` outro plays (frames 10–11).
3. Room lighting interpolates back to warm daylight.
4. Window brightens to sunny sky.
5. Character plays `idle_front` briefly, then walks (`walk_*`) to desk.
6. Randomly pick work animation: `sit_typing` OR `reading`.
7. If `sit_typing`: monitor brightens, code particles begin, keyboard SFX starts.
8. If `reading`: book page particles begin, soft page-turn SFX.

### 6.4 If Auto-Start is OFF
- Transition animation still plays: lighting shift + character stands up from current activity.
- Character enters `idle_front` at the **new phase's position** (window for short break, bed for long break, desk for work).
- Room settles into the **new phase's lighting** so the user sees what's coming.
- Timer shows "Ready" and waits for user click.
- On click: character begins the phase animation (emote/sleep/sit) without needing to walk again.

---

## 7. Audio — SFX Only

No background music. Sound effects only.

| Event | Sound | Notes |
|---|---|---|
| Timer start | Soft click | Short, tactile |
| Timer tick (last 10 sec) | Subtle tick | Optional, can be toggled off |
| Phase complete | Chime / bell | Warm, not jarring — music box tone |
| Button hover | Tiny blip | Very subtle |
| Button click | Soft snap | — |
| `sit_typing` active | Keyboard clatter loop | Plays during sit_typing work animation |
| `reading` page turn | Soft paper sound | Triggers every ~3 seconds during reading animation |
| `standing_emote` stretch | Soft pop/crack | Plays once during emote intro |
| Zzz (sleeping) | — | No sound, purely visual |

### 7.1 Audio Implementation
- SFX generated programmatically using **Web Audio API** (oscillators + envelopes) — no external audio files needed.
- This keeps the app self-contained and avoids asset loading.
- Master volume control in settings. Mute toggle accessible from main UI.

---

## 8. Notifications

### 8.1 Browser Notifications
- Request `Notification` permission on first timer start.
- On phase complete, fire a system notification with:
  - Title: phase name (e.g., "Work session complete!")
  - Body: next phase info (e.g., "Time for a 5-minute break")
- Notification click focuses the app tab.

### 8.2 In-App Alert
- Canvas flash: brief white overlay that fades out (200ms).
- Timer text pulses / changes color momentarily.
- Combined with the room transition animation for a cohesive moment.

---

## 9. Settings — Modal Overlay

Triggered by a gear icon button in the controls area.

### 9.1 Settings Fields
| Setting | Type | Default | Range |
|---|---|---|---|
| Work duration | Number input | 25 | 1–60 min |
| Short break duration | Number input | 5 | 1–30 min |
| Long break duration | Number input | 15 | 1–60 min |
| Cycles before long break | Number input | 4 | 2–8 |
| Auto-start next phase | Toggle | Off | On/Off |
| Sound effects | Toggle | On | On/Off |
| Last 10s tick sound | Toggle | Off | On/Off |
| Notifications | Toggle | On (if permitted) | On/Off |

### 9.2 Settings UI Style
- Standard modal overlay with semi-transparent dark backdrop.
- Inner panel styled with pixel-art aesthetic: pixel font, bordered panel.
- Settings only modifiable when timer is **paused or stopped** — modal button is disabled during active countdown.
- No persistence: settings reset to defaults on page refresh.

---

## 10. UI Layout

```
┌──────────────────────────────────┐
│                                  │
│     ┌──────────────────────┐     │
│     │                      │     │
│     │   512×512 Canvas     │     │
│     │   (scaled 1×–2×)     │     │
│     │                      │     │
│     └──────────────────────┘     │
│                                  │
│         Phase Label              │
│        ── 24:59 ──               │
│      Session 2 of 4              │
│                                  │
│    [Start]  [Reset]  [Skip]      │
│                          [⚙][🔇] │
│                                  │
└──────────────────────────────────┘
```

### 10.1 Timer Display
- **Pixel font** (e.g., "Press Start 2P" from Google Fonts, or drawn custom).
- Large `MM:SS` countdown, centered below canvas.
- Phase label above timer: "WORK", "SHORT BREAK", "LONG BREAK".
- Session counter: "Session X of Y".

### 10.2 Controls
- Pixel-styled buttons with hover/active states.
- Start button toggles to Pause when running.
- Gear icon (⚙) opens settings modal.
- Sound toggle (🔇/🔊) for quick mute.

### 10.3 Responsive Behavior
- Canvas (512×512) scales to fit viewport: `1×` on small screens, `1.5×` on medium, `2×` on large.
- Controls and timer maintain readable size below canvas.
- Minimum supported width: ~520px.

---

## 11. Technical Architecture

### 11.1 Stack
- **Language:** TypeScript (strict mode)
- **Bundler:** Vite
- **Framework:** None — vanilla TS, manual DOM manipulation
- **Rendering:** HTML Canvas 2D API (tilemap + sprites + ambient effects)
- **Timer:** Web Worker (loaded as a separate TS file via Vite's `?worker` import)
- **Audio:** Web Audio API (programmatic SFX synthesis — no audio files)
- **Pixel Art:** LimeZu's "Modern Interiors" tileset — PNG sprite sheets loaded at runtime
- **Font:** "Press Start 2P" from Google Fonts (loaded via CSS `@import`)
- **Deployment:** `vite build` → static `dist/` folder, deployable anywhere

### 11.2 Project Structure
```
pomodoro-pixel-room/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── assets/
│       ├── Room_Builder_Floors_16x16.png    # Floor tile variants (Room Builder sheet)
│       ├── Room_Builder_Walls_16x16.png     # Wall tile variants (Room Builder sheet)
│       ├── Premade_Character_32x32_01.png   # Character sprite sheet (32×32 frames)
│       └── furniture/                        # Individual furniture PNGs
│           ├── desk_pc.png
│           ├── pc_off.png
│           ├── pc_on_1.png
│           ├── pc_on_2.png
│           ├── chair_sitting.png
│           ├── bed.png
│           ├── bed_blanket.png
│           ├── bedside_table.png
│           ├── window.png
│           ├── bookshelf_tall.png
│           ├── bookshelf_short.png
│           ├── standing_lamp.png
│           ├── table_lamp.png
│           ├── carpet.png
│           ├── tall_plant.png
│           ├── short_plant.png
│           ├── painting.png
│           └── table.png
├── src/
│   ├── main.ts                      # Entry point — wires everything together
│   ├── types.ts                     # Shared types, enums, interfaces
│   ├── config.ts                    # Default settings, tile size, canvas size
│   │
│   ├── engine/
│   │   ├── PomodoroEngine.ts        # State machine — phase, cycle, transitions
│   │   └── timer.worker.ts          # Web Worker — countdown logic
│   │
│   ├── canvas/
│   │   ├── AssetLoader.ts           # Loads all PNGs (sheets + individual), reports progress
│   │   ├── PixelRoom.ts             # Room renderer — tile layers + furniture objects
│   │   ├── SpriteEngine.ts          # Character animation — reads from sprite sheet
│   │   ├── AmbientSystem.ts         # Particles, weather, lighting overlays
│   │   └── data/
│   │       ├── tilemap.ts           # Floor + wall layers only (32×32 tile indices)
│   │       ├── roomLayout.ts        # Furniture placements (id, image, x, y, layer)
│   │       ├── spriteFrames.ts      # ANIMATIONS record — row/col/fps per animation
│   │       └── particles.ts         # Particle configs (dust, leaves, Zzz, code)
│   │
│   ├── audio/
│   │   └── AudioEngine.ts           # Web Audio API — SFX synthesis & playback
│   │
│   ├── ui/
│   │   ├── UIControls.ts            # Timer display, buttons, phase labels
│   │   ├── SettingsModal.ts         # Modal overlay — reads/writes config
│   │   └── NotificationManager.ts   # Browser Notification API + in-app alerts
│   │
│   └── utils/
│       ├── color.ts                 # Color lerp, palette helpers
│       └── math.ts                  # Random, clamp, easing functions

assets_raw/                              # TEMPORARY — raw source art, not served
│   ├── tileset/Room_Builder_subfiles/   # Room Builder tile sheets (floors, walls)
│   ├── interiors_singles/               # Individual furniture PNGs
│   └── character/                       # Character sprite sheet
```

> **Note:** `assets_raw/` is a temporary working directory. During setup, tile sheets are copied to `public/assets/`, furniture PNGs to `public/assets/furniture/`, character sheet to `public/assets/`. Once placed, `assets_raw/` can be deleted or gitignored.

### 11.3 Module Breakdown
| Module | File | Responsibility |
|---|---|---|
| `PomodoroEngine` | `engine/PomodoroEngine.ts` | Session state machine — tracks phase, cycle position, transitions |
| `TimerWorker` | `engine/timer.worker.ts` | Web Worker — countdown logic, posts tick/complete events |
| `AssetLoader` | `canvas/AssetLoader.ts` | Loads all PNGs (tile sheets + individual furniture images), fires callback when all ready |
| `PixelRoom` | `canvas/PixelRoom.ts` | Room renderer — draws tile layers (floor/walls) + furniture objects at pixel positions |
| `SpriteEngine` | `canvas/SpriteEngine.ts` | Character animation — walks, idles, sits using sprite sheet frames |
| `AmbientSystem` | `canvas/AmbientSystem.ts` | Particles (Zzz, code, dust, leaves), weather, lighting overlay |
| `AudioEngine` | `audio/AudioEngine.ts` | Web Audio API — SFX synthesis and playback |
| `NotificationManager` | `ui/NotificationManager.ts` | Browser Notification API + in-app alerts |
| `SettingsModal` | `ui/SettingsModal.ts` | DOM-based modal — reads/writes config object |
| `UIControls` | `ui/UIControls.ts` | DOM buttons, timer display, phase labels |

### 11.4 Key TypeScript Types
```typescript
enum Phase { WORK, SHORT_BREAK, LONG_BREAK }

enum CharacterAnimation {
  IDLE_FRONT, IDLE_LEFT, IDLE_RIGHT, IDLE_BACK,
  WALK_LEFT, WALK_RIGHT, WALK_UP, WALK_DOWN,
  SIT_IDLE, SIT_TYPING, READING,
  STANDING_EMOTE,
  SLEEP_HEAD, SLEEP_IN_BED,
}

type WorkAnimation = CharacterAnimation.SIT_TYPING | CharacterAnimation.READING;

interface PomodoroConfig {
  workDuration: number;       // seconds
  shortBreakDuration: number;
  longBreakDuration: number;
  cyclesBeforeLong: number;
  autoStart: boolean;
  soundEnabled: boolean;
  tickSoundEnabled: boolean;
  notificationsEnabled: boolean;
}

interface GameState {
  phase: Phase;
  currentCycle: number;
  timeRemaining: number;
  isRunning: boolean;
  currentAnimation: CharacterAnimation;
  currentWorkAnimation: WorkAnimation;  // persists for current session
  transitioning: boolean;               // true during phase change animation
  characterPosition: { x: number; y: number };  // pixel position on canvas
}

interface AnimationDef {
  row: number;
  startCol: number;
  frameCount: number;
  fps: number;
  loopStart?: number;          // intro frames before loop
  twoRowComposite?: boolean;   // 32×64 sprites spanning 2 rows
}

// Tile index for floor/wall layers — references position in Room Builder sheet
type TileIndex = number;       // encoded as (row * SHEET_COLS + col), 0 = empty

// Furniture placed as individual PNG at pixel position
interface FurniturePiece {
  id: string;                    // unique identifier (e.g., 'desk', 'bed', 'monitor')
  imageKey: string;              // key in AssetLoader registry
  x: number;                    // pixel x on canvas
  y: number;                    // pixel y on canvas
  layer: 'below' | 'above';    // draw below or above character
  states?: Record<string, string>;  // dynamic image swaps (e.g., monitor on/off)
  currentState?: string;         // active state key
}

// Character position anchors — derived from furniture positions
interface CharacterPosition {
  x: number;
  y: number;
  animation: CharacterAnimation;
}

// Asset manifest entry
interface AssetEntry {
  key: string;                   // lookup key
  path: string;                  // path relative to public/
}
```

### 11.5 State Flow
```
App startup:
  → AssetLoader loads all PNGs from public/assets/ (tileset + character sheet)
  → On load complete: PixelRoom renders tilemap, SpriteEngine places character idle_front at desk
  → UI shows "Ready" state

User clicks Start
  → PomodoroEngine sets phase = WORK, randomly picks WorkAnimation (SIT_TYPING or READING)
  → TimerWorker.postMessage('start', duration)
  → SpriteEngine: character plays selected work animation at desk position
  → PixelRoom interpolates to work lighting
  → AmbientSystem starts phase-appropriate particles:
      - SIT_TYPING: code particles + monitor glow
      - READING: page-turn particles
  → AudioEngine starts phase-appropriate SFX:
      - SIT_TYPING: keyboard clatter loop
      - READING: periodic page-turn sounds

TimerWorker posts 'tick'
  → UIControls updates MM:SS display

TimerWorker posts 'complete'
  → PomodoroEngine advances phase (WORK→SHORT_BREAK or WORK→LONG_BREAK)
  → NotificationManager fires browser + in-app notification
  → AudioEngine plays chime, stops work SFX
  → SpriteEngine: character → idle_front → walk_* to new position → phase animation:
      - SHORT_BREAK: walk to window → standing_emote (intro + loop)
      - LONG_BREAK: walk to bed → sleep_in_bed (32×64 composite)
  → AmbientSystem fades old particles, starts new (Zzz for sleep, leaves for break)
  → PixelRoom begins lighting transition (3–5 second color lerp)
  → If auto-start ON: TimerWorker starts next phase
  → If auto-start OFF: character plays idle at destination, UI shows "Ready"
```

### 11.6 Canvas Rendering Loop
- Single `requestAnimationFrame` loop.
- Targets 10–15 FPS for the pixel art canvas (authentic retro feel; saves CPU).
- Each frame render order:
  1. Draw floor tile layer (Room Builder Floors sheet → fill floor region)
  2. Draw wall tile layer (Room Builder Walls sheet → fill wall region)
  3. Draw window sky gradient (at window furniture position, BEHIND window frame)
  4. Draw window frame (`window.png` — transparent center reveals sky)
  5. Draw furniture objects with `layer: 'below'` (carpet, desk, bed, chair — sorted by y)
  6. Draw character sprite at current pixel position (32×32, or 32×64 for `sleep_in_bed`)
  7. Draw furniture objects with `layer: 'above'` (monitor, lamp tops, items that overlap character)
  8. Draw ambient particles (dust, code, Zzz, leaves, page-turn)
  9. Draw lighting overlay (semi-transparent tinted rectangle, color interpolated per phase)
- **Note:** `sleep_in_bed` uses `twoRowComposite` — draw row N at `(x, y)` and row N+1 at `(x, y+32)`.
- **Note:** Monitor swaps between `pc_off.png`, `pc_on_1.png`, `pc_on_2.png` by changing the furniture piece's `currentState`. No tile index math needed — just image key swap.

### 11.7 Dev Commands
```bash
npm create vite@latest pomodoro-pixel-room -- --template vanilla-ts
cd pomodoro-pixel-room
npm install
npm run dev      # local dev server with HMR
npm run build    # production build → dist/
npm run preview  # preview production build locally
```

---

## 12. Scope Boundaries — What This App Does NOT Include

- ❌ No title screen or logo
- ❌ No data persistence (no localStorage, no stats tracking)
- ❌ No background music
- ❌ No user accounts or cloud sync
- ❌ No task/to-do list integration
- ❌ No mobile-native features (PWA, app install)
- ❌ No theme/palette picker (single warm cozy theme)

---

## 13. Open Questions & Future Considerations

These are **not in scope** but worth noting for potential future versions:
1. **Persistence layer** — localStorage for settings + session history.
2. **Theme picker** — Omori pastel theme, Undertale dark theme, etc.
3. **Multiple rooms** — unlock new rooms after N completed sessions.
4. **Character customization** — hair color, outfit, accessories.
5. **Lo-fi BGM toggle** — procedurally generated chiptune ambient music.
6. **PWA support** — installable, works offline, push notifications.
