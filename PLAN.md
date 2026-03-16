# Implementation Plan — Pomodoro Pixel Room

## Phase 0: Project Scaffolding
- [x] Initialize Vite project with vanilla-ts template (`npm create vite@latest`)
- [x] Configure `tsconfig.json` (strict mode, path aliases)
- [x] Set up project directory structure (`src/engine/`, `src/canvas/`, `src/canvas/data/`, `src/audio/`, `src/ui/`, `src/utils/`)
- [x] Copy assets from `assets_raw/` into `public/assets/` (character sheet + room tileset layers)
- [x] Set up `index.html` with canvas container, UI overlay divs, Google Fonts import ("Press Start 2P")
- [x] Add base CSS (pixelated rendering, responsive canvas scaling, layout)

## Phase 1: Core Types & Config
- [x] Create `src/types.ts` — `Phase` enum, `CharacterAnimation` enum, `PomodoroConfig`, `GameState`, `AnimationDef`, `TileRef` interfaces
- [x] Create `src/config.ts` — default durations, tile size (16), canvas size (512), grid (32×32), frame size (32×32), walk speed, FPS target, phase lighting colors

## Phase 2: Canvas Rendering — Static Room
- [ ] Create `src/canvas/AssetLoader.ts` — load PNGs via `Image()`, progress callback, ready promise
- [ ] Analyze tileset PNGs to understand tile layout (the Japanese room uses pre-rendered layers, not a traditional tileset — adapt approach)
- [ ] Create `src/canvas/data/tilemap.ts` — define room layout data (may use pre-rendered layer images if the pack provides full-room layers rather than individual tiles)
- [ ] Create `src/canvas/PixelRoom.ts` — render room layers back-to-front (floor → walls → furniture-below → furniture-above)
- [ ] Create `src/utils/color.ts` — `lerpColor`, `parseRGBA`, palette helpers
- [ ] Create `src/utils/math.ts` — `clamp`, `randomRange`, `lerp`, easing functions
- [ ] Wire up in `src/main.ts` — load assets, draw static room on canvas, show loading progress bar
- [ ] Verify: room renders correctly at 512×512 with pixelated scaling

## Phase 3: Character Sprite — Idle Animation
- [ ] Create `src/canvas/data/spriteFrames.ts` — full `ANIMATIONS` record with all animation defs (idle, walk, sit, typing, reading, emote, sleep)
- [ ] Create `src/canvas/SpriteEngine.ts` — `drawFrame()`, animation controller (current anim, elapsed time, frame index calculation), `twoRowComposite` support for 32×64 sleep sprite
- [ ] Render character `idle_front` at desk position on top of room
- [ ] Implement breathing loop (row 0 ↔ row 1 alternation for idle anims)
- [ ] Verify: character renders and animates idle at correct position with depth sorting (below furniture-above layer)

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
- [ ] Verify: phase changes trigger correct character animations

## Phase 7: Character Walking Transitions
- [ ] Define position constants (desk position, window position, bed position) in config
- [ ] Implement 2-segment walk pathfinding in SpriteEngine (horizontal first, then vertical)
- [ ] Walk animation selection based on direction (walk_left/right/up/down)
- [ ] Implement transition sequence: idle → walk to destination → destination animation
- [ ] Set `transitioning: true` on engine during walks, block timer controls
- [ ] Verify: character walks smoothly between positions during phase changes

## Phase 8: Lighting & Sky Overlays
- [ ] Implement phase lighting overlays in `PixelRoom` or `AmbientSystem` — semi-transparent colored rect per phase
- [ ] Implement smooth lighting transitions (3–5 second color lerp between phase palettes)
- [ ] Implement window sky gradient rendering (clipped to window tile region) — bright/sunset/night
- [ ] Implement pause dimming effect
- [ ] Verify: room atmosphere changes smoothly per phase

## Phase 9: Ambient Particle System
- [ ] Create `src/canvas/data/particles.ts` — particle configs (spawn rate, speed, lifetime, colors) for each type
- [ ] Create `src/canvas/AmbientSystem.ts` — generic particle system (spawn, update, draw, fade)
- [ ] Implement particle types:
  - [ ] Dust motes / light rays (Work phase, from window)
  - [ ] Code particles ("0", "1", "{", "}") floating up from monitor (sit_typing)
  - [ ] Page-turn particles (small white rects near hands, reading)
  - [ ] Mug steam (2-frame rising pixels, work/short break)
  - [ ] Leaves/petals drifting past window (Short Break)
  - [ ] Zzz particles floating up from sleeping character (Long Break)
  - [ ] Stars twinkling in window (Long Break night)
- [ ] Implement monitor glow (2-frame flicker during sit_typing, off during breaks)
- [ ] Implement lamp glow/flicker
- [ ] Phase transitions: fade out old particles, start new ones
- [ ] Verify: particles render correctly per phase, transitions smooth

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
- [ ] Implement correct render loop order (floor → walls → furniture-below → character → furniture-above → particles → lighting → window sky)
- [ ] Frame-skip to 10–15 FPS via requestAnimationFrame
- [ ] Full transition sequences (Work→Short Break, Work→Long Break, Rest→Work) with all orchestrated steps
- [ ] Auto-start OFF behavior: character idles at destination, "Ready" state in UI
- [ ] Loading screen with progress bar during asset load
- [ ] Responsive canvas scaling (1×, 1.5×, 2×) based on viewport
- [ ] Edge cases: skip during transition, pause/resume, rapid clicking
- [ ] Final visual polish pass — timing, easing, colors
- [ ] Test `npm run build` + `npm run preview` for production
