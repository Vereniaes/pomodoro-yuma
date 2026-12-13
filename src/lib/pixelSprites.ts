// Todo:
// -> draw transparent pixel-art Yuma Kuga and Replica sprites onto 2D canvas
//     -> match palette and :3 expression from storage/Pixel_art_thumbs_up_pose_1eda7cc7.jpg
//     -> support Tamakoma-2 uniform, Black Trigger armor, and Replica solo variants
//     -> animate run, idle, break-rest, and thumbs-up celebrate states

import type { MascotVariant } from "../types/pomodoro";

export type MascotState = "idle" | "run" | "rest" | "celebrate";

// --- Pixel Palette Maps ---

const TAMAKOMA_PALETTE: Record<string, string> = {
  ".": "",
  k: "#171c2b", // dark pixel outline
  w: "#f6f8fc", // snow-white hair highlight
  g: "#d2d9e6", // hair shadow
  s: "#fbdcc4", // skin base
  b: "#f3b5a4", // cheek tint
  r: "#d92b3a", // crimson iris
  d: "#7a1420", // eye upper lash
  j: "#1d7f91", // Tamakoma-2 teal jacket
  l: "#2ea8ba", // jacket highlight
  t: "#0f4956", // jacket shadow/zipper
  p: "#232a3b", // dark boots/pants
  y: "#fde047", // pixel sparkle gold
};

const BLACK_TRIGGER_PALETTE: Record<string, string> = {
  ...TAMAKOMA_PALETTE,
  j: "#1b1f2e", // pitch-black armor
  l: "#ff3b4e", // glowing crimson trigger seams
  t: "#0d1018", // deep armor shadow
  p: "#121520",
};

const REPLICA_PALETTE: Record<string, string> = {
  ".": "",
  k: "#11131f",
  b: "#23273a",
  h: "#3b425e",
  v: "#a855f7", // purple mouth beam
  l: "#d8b4fe", // bright violet center
  w: "#f8fafc", // white slit eyes
};

// --- end of Pixel Palette Maps ---

// --- Yuma 16x16 Pixel Frames ---

const YUMA_IDLE_A = [
  "....kkkkkkkk....",
  "..kkwwwwwwwwkk..",
  ".kwwwwwwwwgwwwk.",
  ".kwwggwwwwwwgwk.",
  ".kwgskkkkksgwwk.",
  ".kwksrdssdrskwk.",
  ".kgksrrssrrskgk.",
  "..ksssbkkbssk...",
  "...kssskksssk...",
  "..kkjjlkkjjlkk..",
  ".kjjjjtkkjjjjjk.",
  ".ksjjjtkkjjjjsk.",
  "..kkjjtkkjjjkk..",
  "...kppk..kppk...",
  "...kppk..kppk...",
  "...kkkk..kkkk...",
];

const YUMA_RUN_A = [
  "....kkkkkkkk....",
  "..kkwwwwwwwwkk..",
  ".kwwwwwwwwgwwwk.",
  ".kwwggwwwwwwgwk.",
  ".kwgskkkkksgwwk.",
  ".kwksrdssdrskwk.",
  ".kgksrrssrrskgk.",
  "..ksssbkkbssk...",
  "...kssskksssk...",
  "..kkjjlkkjjlkk..",
  ".ksjjjtkkjjjjk..",
  "..kjjjtkkjjjsk..",
  "..kkjjtkkjjkk...",
  "..kppk....kppk..",
  ".kppk......kppk.",
  ".kkkk......kkkk.",
];

const YUMA_RUN_B = [
  "....kkkkkkkk....",
  "..kkwwwwwwwwkk..",
  ".kwwwwwwwwgwwwk.",
  ".kwwggwwwwwwgwk.",
  ".kwgskkkkksgwwk.",
  ".kwksrdssdrskwk.",
  ".kgksrrssrrskgk.",
  "..ksssbkkbssk...",
  "...kssskksssk...",
  "..kkjjlkkjjlkk..",
  "..kjjjtkkjjjsk..",
  ".ksjjjtkkjjjjk..",
  "...kjjtkkjjkk...",
  "....kppkkppk....",
  "...kppk..kppk...",
  "...kkkk..kkkk...",
];

const YUMA_REST = [
  "................",
  "....kkkkkkkk....",
  "..kkwwwwwwwwkk..",
  ".kwwwwwwwwgwwwk.",
  ".kwwggwwwwwwgwk.",
  ".kwgskkkkksgwwk.",
  ".kwkskksskkskwk.",
  ".kgkssbkkbsskgk.",
  "..kssssssssssk..",
  "..kkjjlkkjjlkk..",
  ".kjjjjtkkjjjjjk.",
  ".kjjjjtkkjjjjjk.",
  ".kkppkkkkkkppkk.",
  "..kkkkkkkkkkkk..",
  "................",
  "................",
];

const YUMA_CELEBRATE = [
  "....kkkkkkkk..y.",
  "..kkwwwwwwwwkk..",
  ".kwwwwwwwwgwwwk.",
  ".kwwggwwwwwwgwk.",
  ".kwgskkkkksgwwk.",
  ".kwksrdssdrskwk.",
  ".kgksrrssrrskgk.",
  ".ks.ssbkkbssk...",
  ".kskssskksssk...",
  ".ksjjjlkkjjlkk..",
  "..kjjjtkkjjjjk..",
  "...kjjtkkjjjsk..",
  "...kjjtkkjjkk...",
  "...kppk..kppk...",
  "...kppk..kppk...",
  "...kkkk..kkkk...",
];

// Replica 11x10 pixel frame (black rabbit-like autonomous unit with violet beam)
const REPLICA_FRAME = [
  "..kk...kk..",
  ".kbk..kbbk.",
  ".kbk.kbhbk.",
  ".kbbkkbbbk.",
  "kbbbbhbbbbk",
  "kbwbbbbbwbk",
  "kvvvlllbbvk",
  "kbbbbbbbbbk",
  ".kbbbbbbbk.",
  "..kkkkkkk..",
];

// --- end of Yuma 16x16 Pixel Frames ---

// --- Canvas Pixel Renderer ---

function drawMatrix(
  ctx: CanvasRenderingContext2D,
  matrix: readonly string[],
  palette: Record<string, string>,
  originX: number,
  originY: number,
  pixelSize: number,
  flipX = false,
): void {
  const cols = matrix[0]?.length ?? 0;
  for (let row = 0; row < matrix.length; row += 1) {
    const line = matrix[row];
    for (let col = 0; col < cols; col += 1) {
      const color = palette[line[col]];
      if (!color) continue;
      const drawCol = flipX ? cols - 1 - col : col;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(originX + drawCol * pixelSize),
        Math.round(originY + row * pixelSize),
        Math.ceil(pixelSize),
        Math.ceil(pixelSize),
      );
    }
  }
}

// Purpose : Draw Yuma Kuga and/or Replica centered at (cx, cy) on a 2D canvas
// Input   : ctx, variant, state, cx, cy, pixelSize, elapsedSec, flipX
// Output  : void
export function drawWorldTriggerMascot(
  ctx: CanvasRenderingContext2D,
  variant: MascotVariant,
  state: MascotState,
  cx: number,
  cy: number,
  pixelSize: number,
  elapsedSec: number,
  flipX = false,
): void {
  const bob =
    state === "run"
      ? Math.abs(Math.sin(elapsedSec * 12)) * -3
      : state === "rest"
        ? Math.sin(elapsedSec * 2.2) * 1.2
        : Math.sin(elapsedSec * 4) * 2;

  if (variant === "replica-solo") {
    const rw = REPLICA_FRAME[0].length * pixelSize * 1.2;
    const rh = REPLICA_FRAME.length * pixelSize * 1.2;
    drawMatrix(ctx, REPLICA_FRAME, REPLICA_PALETTE, cx - rw / 2, cy - rh / 2 + bob, pixelSize * 1.2, flipX);
    return;
  }

  const palette = variant === "yuma-black-trigger" ? BLACK_TRIGGER_PALETTE : TAMAKOMA_PALETTE;
  const frame =
    state === "run"
      ? Math.floor(elapsedSec * 7) % 2 === 0
        ? YUMA_RUN_A
        : YUMA_RUN_B
      : state === "rest"
        ? YUMA_REST
        : state === "celebrate"
          ? YUMA_CELEBRATE
          : YUMA_IDLE_A;

  const yumaW = frame[0].length * pixelSize;
  const yumaH = frame.length * pixelSize;
  drawMatrix(ctx, frame, palette, cx - yumaW / 2, cy - yumaH / 2 + bob, pixelSize, flipX);

  // Companion Replica hovering beside Yuma
  const repScale = pixelSize * 0.72;
  const repOffsetX = (flipX ? -1 : 1) * (yumaW * 0.62);
  const repOffsetY = -yumaH * 0.16 + Math.sin(elapsedSec * 3.5 + 1) * 3.5;
  drawMatrix(
    ctx,
    REPLICA_FRAME,
    REPLICA_PALETTE,
    cx + repOffsetX - (REPLICA_FRAME[0].length * repScale) / 2,
    cy + repOffsetY - (REPLICA_FRAME.length * repScale) / 2,
    repScale,
    flipX,
  );

  // Floating pixel sleep Zzz indicator during break rest
  if (state === "rest") {
    ctx.save();
    ctx.font = `700 ${Math.round(pixelSize * 4.5)}px "Silkscreen", monospace`;
    ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
    const zFloat = (elapsedSec * 14) % 14;
    ctx.globalAlpha = 1 - zFloat / 14;
    ctx.fillText("z", cx + yumaW * 0.36, cy - yumaH * 0.45 - zFloat);
    ctx.restore();
  }
}

// --- end of Canvas Pixel Renderer ---
