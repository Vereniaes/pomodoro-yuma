// Todo:
// -> render World Trigger session tally icons for the cycle progress strip
//     -> support Trion Cube, Replica, Black Trigger Ring, and Border Emblem styles

import type { TallyStyle } from "../types/pomodoro";

interface TallyIconProps {
  style: TallyStyle;
  filled: boolean;
  accent: string;
}

// --- World Trigger Tally Icons ---

export function TallyIcon({ style, filled, accent }: TallyIconProps) {
  const color = filled ? accent : "currentColor";
  const opacityClass = filled ? "opacity-100 scale-105" : "opacity-30";

  return (
    <span
      className={`inline-flex h-5 w-5 items-center justify-center transition-transform duration-200 ${opacityClass}`}
      style={{ color }}
      aria-hidden="true"
    >
      {style === "trion-cube" ? (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
          <polygon
            points="10,2 17,6 17,14 10,18 3,14 3,6"
            fill={filled ? color : "none"}
            fillOpacity={filled ? "0.28" : "0"}
            stroke={color}
            strokeWidth="1.9"
          />
          <path d="M10 2V10M10 10L17 6M10 10L3 6M10 10V18" stroke={color} strokeWidth="1.4" />
        </svg>
      ) : style === "replica" ? (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
          <path
            d="M5 9V4.5L7.5 6.8H12.5L15 4.5V9C15.8 9.8 16 11.2 15.4 13C14.8 14.8 12.8 16 10 16C7.2 16 5.2 14.8 4.6 13C4 11.2 4.2 9.8 5 9Z"
            fill={filled ? "#181a28" : "currentColor"}
            fillOpacity={filled ? "1" : "0.45"}
            stroke={color}
            strokeWidth="1.4"
          />
          <line x1="6.4" y1="12.2" x2="13.6" y2="12.2" stroke={filled ? "#c084fc" : "currentColor"} strokeWidth="1.8" />
        </svg>
      ) : style === "trigger-ring" ? (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
          <circle cx="10" cy="10" r="6.5" stroke={color} strokeWidth="2.4" />
          <line x1="4" y1="10" x2="16" y2="10" stroke={filled ? "#ffffff" : color} strokeWidth="1.3" />
          <circle cx="8.2" cy="10" r="1.4" fill={filled ? "#ffffff" : color} />
          <circle cx="11.8" cy="10" r="1.4" fill={filled ? "#ffffff" : color} />
        </svg>
      ) : (
        <svg viewBox="0 0 20 20" width="17" height="17" fill="none">
          <polygon
            points="10,2.5 16.8,10 10,17.5 3.2,10"
            fill={filled ? color : "none"}
            fillOpacity={filled ? "0.26" : "0"}
            stroke={color}
            strokeWidth="1.9"
          />
          <circle cx="10" cy="10" r="2.2" fill={color} />
        </svg>
      )}
    </span>
  );
}

// --- end of World Trigger Tally Icons ---
