# Pomodoro Yuma

World Trigger (Yuma Kuga & Replica) Pomodoro focus timer built with React, TypeScript, Tailwind CSS v4, Three.js, Framer Motion, HTML5 2D Canvas, Web Workers, and the Web Audio API.

## Features
- **Drift-Free Pomodoro Timer**: Monotonic timestamp countdown inside a dedicated Web Worker (`pomodoro`, `short break`, `long break`, cycles, auto-start, desktop notifications, and tab title sync).
- **World Trigger Visual Stack**:
  - 6 full-bleed animated scenes across **Border HQ** and **Tamakoma Branch** (`Day`, `Sunset`, `Night`) with optional automatic phase sync and Low-Power Static Mode.
  - Lazy-loaded transparent **Three.js** ambient Trion cube field and Border Trigger halo (DPR capped, paused automatically when tab is hidden).
  - Crisp **HTML5 2D Canvas** circular progress ring and digits mode with programmatic pixel-art **Yuma Kuga** (Tamakoma-2 uniform / Black Trigger armor) and **Replica** sprites (`idle`, `run`, `rest`, `celebrate`).
  - **Framer Motion** (`LazyMotion`) HUD with `classic` glass and `pixel` skins, 5 Trigger palettes, and tactile 2-layer 3D push-buttons.
- **Nested Mission Tasks (`Project -> Multiple Tasks -> Notes`)**:
  - Detached active task card directly beneath the 3 mode buttons with inline previous/next project task switcher (`< 1/N >`).
  - Plain-text multiline notes, estimated Pomodoros steppers, inline project creation, and local persistence.
- **Procedural Audio, Stats & Picture-in-Picture**:
  - Web Audio API alarm chimes (6 presets), focus tick rhythms, and 7-channel ambient / Lo-Fi mixer.
  - Local 7-day focus statistics, daily streaks, Fullscreen mode, and Document / Canvas Picture-in-Picture floating window.

## Local Development
```bash
npm install
npm run dev
```

## Testing & Production Build
```bash
npm test
npm run build
```

## Firebase Hosting Deployment (Multi-Site Safe)
Configured for Firebase project `hackathon-511608` using dedicated Hosting target `pomodoro-yuma` so existing sites inside the `Hackathon` project remain untouched.

1. Sign in to Firebase CLI:
   ```bash
   npx firebase-tools login
   ```
2. Create and bind a dedicated Hosting site (if `pomodoro-yuma` is already taken globally, substitute a unique ID such as `pomodoro-yuma-511608`):
   ```bash
   npx firebase-tools hosting:sites:create pomodoro-yuma --project hackathon-511608
   npx firebase-tools target:apply hosting pomodoro-yuma pomodoro-yuma --project hackathon-511608
   ```
3. Build and deploy:
   ```bash
   npm run deploy:hosting
   ```
