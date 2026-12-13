# REA (`morluto/rea`) & PomoFox Reverse Engineering Notes

## 1. `morluto/rea` (`rea-agents`) Execution Log
- **Tool Version Executed**: `rea-agents@6.7.0` (Node `v24.22.0` compatible; `7.1.0` required `>=24.22.1`).
- **CDP Browser Runtime**: Local Playwright Chromium (`chromium-1234/chrome-linux64/chrome`) launched headless on loopback CDP `http://127.0.0.1:9222` targeting `https://www.pomofox.com/`.
- **Commands Executed**:
  1. `rea list-browser-targets http://127.0.0.1:9222 --format json` -> Target discovered (`Cute Pomodoro Timer Online, Free with Pixel Art | pomofox`).
  2. `rea inspect-web-page http://127.0.0.1:9222 <TARGET_ID> --include-accessibility-text --include-storage-keys --include-script-sources --observation-ms 1000 --format json` -> 1.5 MB canonical Evidence JSON captured.
  3. `rea export-web-scripts` -> Exported all 17 Turbopack chunks and manifest for static feature inspection.
  4. `rea capture-web-screenshot` -> Captured baseline 1440x757 viewport artifact.
- **Note on `analyze-web-bundle`**: Confirmed documented caveat on monolithic Next.js/Turbopack bundles (synchronous in-process parser stalls); `inspect-web-page` + `export-web-scripts` completed in under 2 seconds cleanly.

## 2. Verified PomoFox Technical & Behavioral Specification

### A. Observed Runtime Stack on `pomofox.com`
- **Framework**: Next.js (App Router + Turbopack chunks) + Tailwind CSS.
- **Typography**: Custom pixel font (`balatro.ttf`) plus system fallback; crisp pixel numerals for the countdown.
- **Background Engine**: 6 stacked CSS parallax layers (`layer_1.png` to `layer_6.png`) or animated scene presets.
- **Timer Ring & Mascot**: SVG circular track (`stroke-dasharray` / `stroke-dashoffset` with inner shadow filter and linear gradient) + nested `<g transform>` rotation placing a pixel mascot sprite (`fox.png` / `fox-idle.gif`) along the perimeter + `<foreignObject>` centered `25:00` text.
- **Tactile 3D Push-Buttons**: Every action button uses a 2-`<span>` layered structure (extruded shadow base + top face that translates downward on `:active`), producing a physical retro arcade keycap feel.
- **Floating Timer (PiP)**: Checks `"documentPictureInPicture" in window` (Document PiP API) with fallback window/video stream handling.

### B. Verified Feature Inventory (Clean-Room Target for Pomodoro Yuma)
1. **Top Floating Header Bar**:
   - Left: Brand mark (`pomo yuma` / Tamakoma-2 insignia).
   - Right icon buttons (2-layer 3D push style):
     - `music` (Lo-Fi & Ambient Soundscape Mixer)
     - `tasks` (Mission To-Do list linked to cycles)
     - `statistics` (Focus metrics, streak, 7-day chart)
     - `fullscreen` (Toggle fullscreen viewport)
   - Right status pill: Replaces commercial `get pro` / `log in` with a World Trigger **Trigger Mode / Scene Indicator** badge (`B-Rank #2` / quick toggle).
2. **Center Timer Card** (supports both `classic` frosted glass and `pixel` bordered skins):
   - **Control Row (5 buttons)**: `start timer` (play/pause), `reset timer`, `mute`, `settings`, `float the timer above other windows` (PiP).
   - **Dual Timer Styles**:
     - `ring`: HTML5 2D Canvas circular Trion progress ring with animated pixel Yuma running on focus / resting on break / thumbs-up on completion + orbiting Replica.
     - `digits`: Oversized pixel countdown digits with crisp progress bar & inline animated Yuma + Replica sprite.
   - **Cycle Tally Strip**: `cycle: N` + 4 selectable World Trigger tally icons (`trion-cube`, `replica`, `trigger-ring`, `border-star`) with hover tooltips.
   - **Mode Switcher Row**: `pomodoro`, `short break`, `long break` tactile 3D tabs.
3. **Left-Edge Scene Drawer**:
   - Slide-out handle on left viewport edge allowing one-click switching between **Border HQ** and **Tamakoma Branch** across **Day / Sunset / Night** plus **Auto Mode-Sync**.
4. **Settings Modal** (4 sections):
   - **Timer**: Pomodoro / Short Break / Long Break minutes, Long Break interval, Auto-Start Pomodoro, Auto-Start Break, Desktop Notifications.
   - **Appearance**: UI Skin (`classic` glass / `pixel` frame), Timer Style (`ring` / `digits`), Palette (`tamakoma`, `black-trigger`, `replica`, `trion`, `sunset`), Mascot Variant (`yuma-tamakoma`, `yuma-black-trigger`, `replica-solo`), Tally Icon Style, Low-Power / Static Scene Mode.
   - **Scenes**: 6 video loops from `storage/` + Auto Sync with Timer Phase toggle.
   - **Audio**: 6 procedural Web Audio alarm chimes (`trion-alert`, `clean-alert`, `clock-alarm`, `mellow-alert`, `casio-alarm`, `hazard-warning`) with instant preview + ticking focus sound (`none`, `clock`, `pocket-watch`, `trion-pulse`).
5. **Ambient & Lo-Fi Audio Panel**:
   - Procedural Web Audio synthesizer for Lo-Fi ambient chords + mixable ambient noise channels (`rain`, `storm`, `cafe`, `campfire`, `wind`, `white-noise`) with per-channel volume sliders and master mute.
6. **Tasks & Statistics Panels**:
   - Local persisted mission checklist (title, estimated cycles, completed cycles, active mission binding) and focus analytics (today minutes, total sessions, streak, 7-day visual bar breakdown).
