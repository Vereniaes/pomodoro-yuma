# Pomodoro Yuma - Step-by-Step Task Tracker

## Phase 1: Research, Reverse Engineering & Alignment
- [x] Audit workspace files and `Agents.md` engineering rules
- [x] Inspect prepared assets in `storage/` (6 x 1080p MP4 loops + 1 pixel-art Yuma/Replica JPG)
- [x] Map relevant skills (`threejs-*`, `framer-motion`, `frontend-react-best-practices`, `emil-design-eng`, `tailwind-design-system`)
- [x] Run live reverse engineering of `pomofox.com` using `morluto/rea` (`rea-agents@6.7.0`) over headless Chromium CDP
- [x] Record verified `morluto/rea` findings and clean-room specification into `knowledge/`
- [x] Lock architectural choices via structured Q&A (Option A Balanced Hybrid, programmatic 2D Canvas pixel sprites, Core PomoFox parity)

## Phase 2: Project Foundation & Core Engine
- [x] Scaffold modular Vite + React + TypeScript + Tailwind v4 project with Three.js & Framer Motion
- [x] Configure asset pipeline serving `storage/` videos (`public/media`) and extracted poster frames (`public/posters`)
- [x] Implement Web Worker timestamp-accurate Pomodoro timer engine (`pomodoro`, `short break`, `long break`, cycles, auto-start)
- [x] Implement versioned `localStorage` persistence for settings, tasks, ambient mixer, and focus statistics

## Phase 3: Visual Layers (Video + Three.js + 2D Canvas + Framer Motion)
- [x] Build Background Scene Manager for Border HQ & Tamakoma Branch (Day / Sunset / Night + phase sync)
- [x] Build lazy-loaded Three.js transparent ambient overlay (instanced 3D Trion cubes, Trigger halo, mouse parallax, visibility/low-power pause)
- [x] Build HTML5 2D Canvas circular timer ring + animated pixel Yuma & Replica sprite system + digits style + Canvas PiP stream
- [x] Build Framer Motion (`LazyMotion`) UI shell (top bar, 2-layer 3D tactile buttons, center glass/pixel card, left-edge scene drawer)

## Phase 4: Productivity Modules & Audio
- [x] Implement procedural Web Audio API sound engine (6 alarm chimes, 3 focus tick rhythms, 7 mixable ambient/Lo-Fi channels)
- [x] Implement Tasks panel (CRUD + active mission cycle tracking)
- [x] Implement Stats panel (today/total/streak metrics, 7-day chart, squad pixel Yuma card)
- [x] Implement Settings modal (Timer, Appearance, Scenes, Audio) + Picture-in-Picture + Fullscreen + keyboard shortcuts

## Phase 5: Verification & Visual Audit
- [x] Run Vitest unit tests (`8/8` passing) on timer engine, cycle transitions, scene sync, and stats persistence
- [x] Verify TypeScript typecheck and code-split production build (`npm run build`, zero warnings)
- [x] Perform headless Chromium visual audit across desktop scenes, skins, modals, and 390px mobile viewport (`0` console/page errors)
- [x] Fix canvas RAF dependency stability, mobile header fit, palette-synced pixel border, and GPU-consistent base ring stroke

## Phase 6: Nested Projects, Notes & Active Task Card Placement
- [x] Extend task schema with `MissionProject`, `projectId`, and plain-text `notes` plus legacy normalization
- [x] Move active task display out of `TimerCard` into detached `ActiveTaskCard` directly beneath the 3 mode buttons
- [x] Upgrade `TasksPanel` with Pomofocus-style editor (`Est Pomodoros` steppers, notes textarea, inline `+ Add Project`) and nested `Project -> Multiple Tasks -> Notes` grouping
- [x] Persist `projects`, normalized `tasks`, and `activeTaskId` across reload and verify with unit tests (`11/11`) and Chromium visual audit (`0` errors)
- [x] Add inline previous/next quick-switch arrows (`< 1/N >`) on `ActiveTaskCard` to cycle tasks within the active project without opening the Tasks modal (`12/12` tests passing)

## Phase 7: Repository & Firebase Hosting Deployment Prep
- [x] Move `storage/` media into `public/media/` to remove Unix symlink dependency across OS/CI environments
- [x] Add `.gitignore` (excluding `node_modules/`, `dist/`, `.firebase/`, logs, and `.env*`) and `README.md`
- [x] Configure Firebase Hosting multi-site target (`firebase.json`, `.firebaserc`, `npm run deploy:hosting`) with long-term media caching and SPA rewrites
- [x] Add SEO/Open Graph meta tags (`og:image` `1200x630` banner), multi-size Yuma pixel favicons, `robots.txt`, and PWA `manifest.webmanifest` with configurable `VITE_SITE_URL`
- [ ] Manual execution by user: `git commit` / `git push` to `Vereniaes/pomodoro-yuma` and `npx firebase-tools` deploy to `hackathon-511608`
