# Implementation Plan — Pomodoro Pixel Room

## Phase 0: Project Scaffolding
- [x] Initialize Vite project with vanilla-ts template (`npm create vite@latest`)
- [x] Configure `tsconfig.json` (strict mode, path aliases)
- [x] Set up project directory structure (`src/engine/`, `src/canvas/`, `src/canvas/data/`, `src/audio/`, `src/ui/`, `src/utils/`)
- [x] Copy assets into `public/assets/`:
  - [x] `Room_Builder_Floors_16x16.png` and `Room_Builder_Walls_16x16.png` from `assets_raw/tileset/Room_Builder_subfiles/`
  - [x] All furniture PNGs from `assets_raw/interiors_singles/` → `public/assets/furniture/`
  - [x] `Premade_Character_32x32_01.png` from `assets_raw/character/`
- [x] Set up `index.html` with canvas container, UI overlay divs, Google Fonts import ("Press Start 2P")
- [x] Add base CSS (pixelated rendering, responsive canvas scaling, layout)

## Phase 1: Core Types & Config
- [ ] Create `src/types.ts`:
  - [ ] `Phase` enum, `CharacterAnimation` enum
  - [ ] `PomodoroConfig`, `GameState` interfaces
  - [ ] `AnimationDef` interface (row, startCol, frameCount, fps, loopStart, twoRowComposite)
  - [ ] `TileIndex` type (encoded row*cols+col for tile sheet references)
  - [ ] `FurniturePiece` interface (id, imageKey, x, y, layer, states, currentState)
  - [ ] `CharacterPosition` interface (x, y, animation)
  - [ ] `AssetEntry` interface (key, path)
- [ ] Create `src/config.ts`:
  - [ ] Timer defaults (work 25min, short 5min, long 15min, 4 cycles)
  - [ ] Canvas constants (TILE_SIZE=16, CANVAS_SIZE=512, GRID=32, FRAME_SIZE=32)
  - [ ] Walk speed (64 px/sec), target FPS (10–15)
  - [ ] Phase lighting RGBA values
  - [ ] Asset manifest — all image keys and paths (tile sheets, furniture, character)
  - [ ] Character positions for each phase (desk, window, bed coordinates)

## Phase 2: Canvas Rendering — Static Room
- [ ] Create `src/canvas/AssetLoader.ts`:
  - [ ] Load all images from asset manifest via `Image()` constructor
  - [ ] Store in `Map<string, HTMLImageElement>` keyed by manifest key
  - [ ] Progress callback (loaded/total count)
  - [ ] Ready promise that resolves when all images loaded
- [ ] Analyze Room Builder tile sheets — identify exact (row, col) for wooden floor tiles and wall tiles
- [ ] Create `src/canvas/data/tilemap.ts`:
  - [ ] `FLOOR_LAYER: TileIndex[][]` — 32×32 grid, wooden plank floor tiles filling the floor region
  - [ ] `WALL_LAYER: TileIndex[][]` — 32×32 grid, wall tiles along top/edges of room
  - [ ] Reference to which tile sheet PNG each layer uses
- [ ] Create `src/canvas/data/roomLayout.ts`:
  - [ ] `ROOM_FURNITURE: FurniturePiece[]` — all furniture with pixel positions and layers
  - [ ] Position furniture for cozy study/bedroom layout: desk+chair left side, bed right side, window top-center, bookshelf, lamp, carpet, plant, painting
  - [ ] Mark depth layers: carpet/desk/bed/chair = 'below', monitor/lamp-top = 'above'
  - [ ] Define monitor states: `{ off: 'pc_off', on1: 'pc_on_1', on2: 'pc_on_2' }`
  - [ ] Export `CHARACTER_POSITIONS`: desk, window, bed coordinates for walk targets
- [ ] Create `src/canvas/PixelRoom.ts`:
  - [ ] `drawTileLayer()` — reads `number[][]`, draws 16×16 tiles from Room Builder sheet
  - [ ] `drawFurniture()` — draws `FurniturePiece[]` filtered by layer, sorted by y, using individual PNG images from AssetLoader
  - [ ] `drawWindowSky()` — draws sky gradient at window position before window frame
  - [ ] `drawLighting()` — semi-transparent colored rect overlay
  - [ ] Full `render()` method executing the 9-step render order
- [ ] Create `src/utils/color.ts` — `lerpColor`, `parseRGBA`, palette helpers
- [ ] Create `src/utils/math.ts` — `clamp`, `randomRange`, `lerp`, easing functions
- [ ] Wire up in `src/main.ts`:
  - [ ] AssetLoader loads all images, shows progress bar
  - [ ] On load complete, PixelRoom renders static room
  - [ ] requestAnimationFrame loop with frame-skip (10–15 FPS)
- [ ] Verify: room renders correctly at 512×512 — floor tiles, wall tiles, all furniture at correct positions with pixelated scaling

## Phase 3: Character Sprite — Idle Animation
- [ ] Create `src/canvas/data/spriteFrames.ts` — full `ANIMATIONS` record with all animation defs (idle, walk, sit, typing, reading, emote, sleep)
- [ ] Create `src/canvas/SpriteEngine.ts` — `drawFrame()`, animation controller (current anim, elapsed time, frame index calculation), `twoRowComposite` support for 32×64 sleep sprite
- [ ] Render character `idle_front` at desk position on top of room
- [ ] Implement breathing loop (row 0 ↔ row 1 alternation for idle anims)
- [ ] Verify: character renders and animates idle at correct position, drawn between furniture-below and furniture-above layers

## Phase 4: Timer Engine + Web Worker
- [ ] Create `src/engine/timer.worker.ts` — Web Worker with `start`, `pause`, `reset` message handlers, posts `tick` (every 1s) and `complete` events
- [ ] Create `src/engine/PomodoroEngine.ts` — state machine managing `Phase`, cycle count, timer integration, transition flags, auto-start logic
- [ ] Import worker via Vite `?worker` syntax in engine
- [ ] Verify: timer counts down correctly, survives tab backgrounding

## Phase 5: UI Controls
- [ ] Create `src/ui/UIControls.ts` — DOM elements for timer display (MM:SS), phase label, session counter ("Session X of Y"), Start/Pause/Reset/Skip buttons, gear icon, mute toggle
- [ ] Style with pixel font, pixel-art button aesthetics
- [ ] Wire buttons to `PomodoroEngine` (start, pause, reset, skip with confirmation)
- [ ] Start button toggles to Pause when running
- [ ] Verify: full timer flow works — start, countdown updates display, pause, reset, skip

## Phase 6: Phase State Machine + Animation Switching
- [ ] Implement phase advancement logic in `PomodoroEngine` (Work → Short Break → Work → … → Long Break → reset cycle)
- [ ] Map phases to character animations (Work → random sit_typing/reading, Short Break → standing_emote, Long Break → sleep_in_bed, Paused → idle_front)
- [ ] Implement `standing_emote` intro/loop/outro logic (`loopStart` support in animation controller)
- [ ] Implement work animation random selection per session
- [ ] Connect engine phase changes to SpriteEngine animation updates
- [ ] Connect engine phase changes to furniture state updates (monitor on/off via `roomLayout` state swap)
- [ ] Verify: phase changes trigger correct character animations AND monitor state changes

## Phase 7: Character Walking Transitions
- [ ] Use `CHARACTER_POSITIONS` from `roomLayout.ts` for walk destinations (desk, window, bed)
- [ ] Implement 2-segment walk pathfinding in SpriteEngine (horizontal first, then vertical)
- [ ] Walk animation selection based on direction (walk_left/right/up/down)
- [ ] Implement transition sequence: idle → walk to destination → destination animation
- [ ] Set `transitioning: true` on engine during walks, block timer controls
- [ ] Verify: character walks smoothly between positions during phase changes

## Phase 8: Lighting & Sky Overlays
- [ ] Implement phase lighting overlays in PixelRoom — semi-transparent colored rect per phase
- [ ] Implement smooth lighting transitions (3–5 second color lerp between phase palettes)
- [ ] Implement window sky gradient rendering (drawn at window furniture piece position, behind window.png frame)
- [ ] Sky gradient per phase: bright blue (work), orange-pink sunset (short break), dark starry night (long break)
- [ ] Implement pause dimming effect
- [ ] Verify: room atmosphere changes smoothly per phase, sky visible through window frame

## Phase 9: Ambient Particle System
- [ ] Create `src/canvas/data/particles.ts` — particle configs (spawn rate, speed, lifetime, colors) for each type
- [ ] Create `src/canvas/AmbientSystem.ts` — generic particle system (spawn, update, draw, fade)
- [ ] Implement particle types:
  - [ ] Dust motes / light rays (Work phase, from window position)
  - [ ] Code particles ("0", "1", "{", "}") floating up from monitor furniture position (sit_typing)
  - [ ] Page-turn particles (small white rects near character hands, reading)
  - [ ] Leaves/petals drifting past window furniture position (Short Break)
  - [ ] Zzz particles floating up from bed furniture position (Long Break)
  - [ ] Stars twinkling in window area (Long Break night)
- [ ] Implement monitor glow — swap `pc_on_1`/`pc_on_2` states on monitor FurniturePiece during sit_typing, swap to `pc_off` during breaks
- [ ] Implement lamp glow/flicker (tinted overlay near lamp furniture position)
- [ ] Phase transitions: fade out old particles, start new ones
- [ ] Verify: particles render correctly per phase, spawn at correct furniture positions

## Phase 10: Audio Engine
- [ ] Create `src/audio/AudioEngine.ts` — Web Audio API context, oscillator-based SFX synthesis
- [ ] Implement SFX:
  - [ ] Timer start click
  - [ ] Phase complete chime (warm music box tone)
  - [ ] Button hover blip
  - [ ] Button click snap
  - [ ] Keyboard clatter loop (for sit_typing)
  - [ ] Page-turn sound (for reading, every ~3s)
  - [ ] Stretch pop/crack (standing_emote intro)
  - [ ] Last 10 seconds tick (optional, togglable)
- [ ] Master volume control, mute toggle
- [ ] Start/stop SFX loops in sync with phase and animation changes
- [ ] Verify: all SFX play at correct moments, mute works

## Phase 11: Settings Modal
- [ ] Create `src/ui/SettingsModal.ts` — DOM modal overlay with pixel-art styling
- [ ] Implement settings fields: work/short/long durations, cycles, auto-start toggle, sound toggle, tick sound toggle, notifications toggle
- [ ] Modal only opens when timer is paused/stopped
- [ ] Settings changes update `PomodoroConfig` and propagate to engine
- [ ] No persistence (resets on refresh per spec)
- [ ] Verify: settings changes take effect on next session

## Phase 12: Notifications
- [ ] Create `src/ui/NotificationManager.ts` — request permission on first timer start
- [ ] Browser notification on phase complete (title + next phase info)
- [ ] Notification click focuses app tab
- [ ] In-app alert: canvas white flash (200ms fade), timer text pulse
- [ ] Respect notification toggle from settings
- [ ] Verify: notifications fire correctly, respect permissions and settings

## Phase 13: Full Integration & Polish
- [ ] Wire all modules together in `src/main.ts` — render loop, event flow, state propagation
- [ ] Verify correct render loop order: floor tiles → wall tiles → window sky → window frame → furniture-below → character → furniture-above → particles → lighting
- [ ] Frame-skip to 10–15 FPS via requestAnimationFrame
- [ ] Full transition sequences (Work→Short Break, Work→Long Break, Rest→Work) with all orchestrated steps including furniture state changes (monitor on/off)
- [ ] Auto-start OFF behavior: character idles at destination, "Ready" state in UI
- [ ] Loading screen with progress bar during asset load
- [ ] Responsive canvas scaling (1×, 1.5×, 2×) based on viewport
- [ ] Edge cases: skip during transition, pause/resume, rapid clicking
- [ ] Final visual polish pass — timing, easing, colors, furniture positions
- [ ] Test `npm run build` + `npm run preview` for production
