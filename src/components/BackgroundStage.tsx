// Todo:
// -> render full-bleed World Trigger background video or static poster
//     -> crossfade smoothly when changing Border HQ / Tamakoma Branch scenes
//     -> pause video automatically on hidden tab or low-power mode

import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "framer-motion";
import type { SceneMeta } from "../config/scenes";

interface BackgroundStageProps {
  scene: SceneMeta;
  lowPowerMode: boolean;
}

// --- Background Stage Component ---

export function BackgroundStage({ scene, lowPowerMode }: BackgroundStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(
    function syncVideoPlayback() {
      const video = videoRef.current;
      if (!video) return;

      const updatePlayback = () => {
        if (document.hidden || lowPowerMode) {
          video.pause();
        } else {
          void video.play().catch(() => {});
        }
      };

      updatePlayback();
      document.addEventListener("visibilitychange", updatePlayback);
      return function cleanupVideoPlayback() {
        document.removeEventListener("visibilitychange", updatePlayback);
      };
    },
    [scene.id, lowPowerMode],
  );

  const vignetteClass =
    scene.tone === "dark"
      ? "bg-gradient-to-b from-slate-950/35 via-transparent to-slate-950/55"
      : scene.tone === "sunset"
        ? "bg-gradient-to-b from-amber-950/20 via-transparent to-slate-950/35"
        : "bg-gradient-to-b from-sky-950/15 via-transparent to-slate-950/25";

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-slate-950" aria-hidden="true">
      <AnimatePresence mode="sync">
        <m.div
          key={scene.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0"
        >
          <img
            src={scene.posterSrc}
            alt=""
            className="h-full w-full object-cover"
            loading="eager"
          />
          {!lowPowerMode ? (
            <video
              ref={videoRef}
              key={scene.videoSrc}
              src={scene.videoSrc}
              poster={scene.posterSrc}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
        </m.div>
      </AnimatePresence>
      <div className={`pointer-events-none absolute inset-0 transition-colors duration-500 ${vignetteClass}`} />
    </div>
  );
}

// --- end of Background Stage Component ---
