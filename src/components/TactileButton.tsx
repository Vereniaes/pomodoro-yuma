// Todo:
// -> render signature 2-layer 3D push-button inspired by PomoFox REA audit
//     -> support primary accent, dark neutral, light neutral, and trigger-violet tones
//     -> adapt corner radius cleanly between classic glass and pixel skins

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { PaletteTokens } from "../config/palettes";
import type { UiSkin } from "../types/pomodoro";

export type TactileTone = "accent" | "dark" | "muted" | "replica";

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: TactileTone;
  palette: PaletteTokens;
  skin: UiSkin;
  active?: boolean;
  sizeClass?: string;
  children: ReactNode;
}

// --- Tactile 3D Button Component ---

export function TactileButton({
  tone = "dark",
  palette,
  skin,
  active = false,
  sizeClass = "h-10 w-10",
  className = "",
  children,
  ...props
}: TactileButtonProps) {
  const radiusClass = skin === "pixel" ? "rounded-[4px]" : "rounded-xl";

  let faceBg = "#333a47";
  let edgeBg = "#1d222c";
  let textColor = "#f8fafc";

  if (tone === "accent") {
    faceBg = palette.accent;
    edgeBg = palette.accentDark;
    textColor = "#ffffff";
  } else if (tone === "replica") {
    faceBg = "#6d28d9";
    edgeBg = "#43158f";
    textColor = "#ffffff";
  } else if (tone === "muted") {
    faceBg = "#d5dde8";
    edgeBg = "#9aa7b8";
    textColor = "#1f2937";
  }

  return (
    <button
      type="button"
      data-pressed={active ? "true" : "false"}
      className={`tactile-btn ${radiusClass} ${sizeClass} ${className}`}
      {...props}
    >
      <span
        className="tactile-btn-edge"
        style={{ backgroundColor: edgeBg }}
        aria-hidden="true"
      />
      <span
        className={`tactile-btn-face px-1.5 text-xs font-bold ${
          skin === "pixel" ? "border-2 border-slate-950/75" : ""
        }`}
        style={{ backgroundColor: faceBg, color: textColor }}
      >
        {children}
      </span>
    </button>
  );
}

// --- end of Tactile 3D Button Component ---
