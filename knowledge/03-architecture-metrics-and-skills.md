# Architecture, Performance Metrics, Skills Map & Critical Issues

## 1. Mapped Relevant Skills
- `threejs-fundamentals`, `threejs-animation`, `threejs-shaders`: WebGL scene setup, DPR capping, `Clock` delta loops, disposal discipline, custom GLSL shaders.
- `framer-motion`: `LazyMotion` + `domAnimation`, `useMotionValue` / `useTransform` to prevent React re-renders, GPU-only `transform`/`opacity` animations, `AnimatePresence`.
- `frontend-react-best-practices`: Direct imports, derived state without redundant `useEffect`, refs for transient values, versioned `localStorage` schema, error boundaries.
- `emil-design-eng`: Snappy `<300ms` transitions, custom `cubic-bezier(0.23, 1, 0.32, 1)`, tactile `scale(0.97)` active press feedback, never animating from `scale(0)`, `prefers-reduced-motion` compliance.
- `tailwind-design-system`: Tailwind v4 `@theme` design tokens, dark/light/sunset adaptive tokens, clean responsive utilities.

## 2. Critical Issues Identified (Pre-Build Audit)

### Issue 1: Stack Overload & Battery Drain (Three.js + 2D Canvas + 1080p MP4 + Framer Motion)
- **Problem**: Running continuous 60fps Three.js WebGL + a separate 2D Canvas loop + 1080p MP4 video decoding simultaneously drains laptop battery and elevates GPU thermals during multi-hour study sessions.
- **Solution**: Enforce strict single-responsibility layers:
  1. **Background Layer**: Optimized `<video>` (with crossfade & static poster fallback) OR WebGL shader video plane, paused automatically on `document.hidden`.
  2. **Three.js Layer**: Lightweight transparent WebGL overlay capped at `dpr <= 1.5` (3D floating Trion cubes, subtle mouse-parallax depth, Replica 3D geometric orb / Border radar ring), throttled or paused when tab is hidden or low-power mode is toggled.
  3. **HTML5 2D Canvas Layer**: Crisp pixel-perfect circular timer progress track + procedural/sprite-sheet pixel Yuma & Replica runner + Canvas stream export for Picture-in-Picture.
  4. **Framer Motion UI Layer**: `LazyMotion` (`domAnimation`) solely for floating HUD bar, glass card mode switches, modal/drawer spring transitions, and tactile button micro-interactions.

### Issue 2: Live Reverse Engineering Blocked Without Chrome CDP
- **Problem**: Both `morluto/rea` (`rea analyze-web-bundle`) and the browser inspection tool require Chrome running with remote debugging enabled (`--remote-debugging-port=9222` / `DevToolsActivePort`).
- **Solution**: Either activate Chrome remote debugging first to extract live `pomofox.com` bundle evidence with `morluto/rea`, or proceed directly with clean-room engineering from the verified screenshot and feature specification.

### Issue 3: Static JPEG Character Asset Cannot Animate Directly on Ring
- **Problem**: `storage/Pixel_art_thumbs_up_pose_1eda7cc7.jpg` is a single static frame with an opaque `#a865f4` background and baked speech bubble.
- **Solution**: Use clean transparent pixel sprites - either programmatic pixel-matrix sprites rendered onto the 2D Canvas (idle, run-cycle frames, break-nap, celebration thumbs-up + Replica frames matched to the reference art style) and/or chroma-keyed transparent extraction of the existing artwork for celebration modals/cards.

### Issue 4: Background Tab Timer Drift
- **Problem**: `setInterval` inside React components throttles to 1-60s intervals when tabs are inactive.
- **Solution**: Run countdown via timestamp math (`endTimeMs - Date.now()`) inside a dedicated Web Worker with Page Visibility resynchronization and Web Audio API synthesized/custom notification chimes.

### Issue 5: Video Loop Seam & Asset Size
- **Problem**: Six raw 1080p MP4 files total ~8.8 MB and are 4.011s clips; hard loops can visibly jump at the 4s seam if first/last frames differ.
- **Solution**: Inspect start/end frame continuity, lazy-load only the active scene video, and apply ping-pong/crossfade or lightweight WebM/MP4 compression if needed.

## 3. Target Engineering Metrics
- **Timer Precision**: `< 50ms` drift across 25-minute backgrounded sessions (Web Worker + timestamp delta).
- **Frame Stability**: Solid 60fps on active UI interactions, zero React re-renders from Three.js/Canvas animation loops.
- **Power Efficiency**: 0 GPU frames rendered when `document.hidden === true`; user-accessible Low-Power / Static Background toggle.
- **Visual Contrast**: WCAG AA legible timer digits (`tabular-nums`) across all 6 scenes (Day, Sunset, Night for Border HQ and Tamakoma Branch).

## 4. Three Architectural Options

| Dimension | Option A: Balanced Hybrid (Recommended) | Option B: WebGL-First Interactive 3D World | Option C: Lightweight Pixel-Canvas Purist |
| :--- | :--- | :--- | :--- |
| **Background** | `storage/` MP4 video loops with smooth crossfade + Three.js transparent ambient overlay (floating 3D Trion cubes, parallax camera drift, subtle Trigger particles) | `storage/` MP4 mapped as WebGL `VideoTexture` inside Three.js with 3D depth parallax, 3D Replica model orbiting the timer, and GLSL bloom/CRT shaders | `storage/` MP4 video loops with minimal Three.js particle backdrop (disabled by default on battery saver) |
| **Timer & Mascot** | HTML5 2D Canvas pixel-art circular progress ring + animated pixel Yuma & Replica sprites + Canvas PiP | Three.js 3D ring + 2D Canvas sprite billboard + Canvas PiP | HTML5 2D Canvas pixel-art ring + full multi-state pixel sprite engine + Canvas PiP |
| **UI & Motion** | React + TypeScript + Tailwind v4 + Framer Motion (`LazyMotion`) frosted glass HUD matching PomoFox layout | React + TypeScript + Tailwind v4 + Framer Motion tactical Border HUD | React + TypeScript + Tailwind v4 + Framer Motion minimal PomoFox mirror |
| **Pros** | Sharp pixel art, genuine Three.js depth, low battery cost, fast build, modular code | Maximum 3D spectacle and World Trigger sci-fi immersion | Lowest GPU/RAM footprint, fastest load time |
| **Trade-offs** | Moderate complexity coordinating 2D Canvas + 3D WebGL overlay | High GPU/battery draw; harder to keep pixel art crisp against 3D post-processing | Minimal use of Three.js compared to requested stack |
