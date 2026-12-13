// Todo:
// -> provide shared Framer Motion modal container for all secondary HUD panels
//     -> enforce scale(0.95) -> 1 snappy ease-out entrance
//     -> adapt surface styling to classic glass or pixel skin and scene lighting tone

import type { ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";
import type { SceneTone, UiSkin } from "../types/pomodoro";
import { CloseIcon } from "./Icons";

interface ModalShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  skin: UiSkin;
  tone: SceneTone;
  maxWidthClass?: string;
  onClose: () => void;
  children: ReactNode;
}

// --- Shared Modal Container ---

export function getSurfaceClass(skin: UiSkin, tone: SceneTone): string {
  return `hud-surface-${skin}-${tone}`;
}

export function ModalShell({
  open,
  title,
  subtitle,
  skin,
  tone,
  maxWidthClass = "max-w-lg",
  onClose,
  children,
}: ModalShellProps) {
  const radiusClass = skin === "pixel" ? "rounded-md" : "rounded-3xl";

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <m.div
            key="modal-panel"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative flex max-h-[84dvh] w-full flex-col overflow-hidden ${maxWidthClass} ${radiusClass} ${getSurfaceClass(skin, tone)}`}
          >
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <div>
                <h2 className="font-pixel text-base tracking-wide">{title}</h2>
                {subtitle ? <p className="mt-0.5 text-xs opacity-65">{subtitle}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-current/8 transition-transform duration-150 hover:bg-current/15 active:scale-95"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">{children}</div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

// --- end of Shared Modal Container ---
