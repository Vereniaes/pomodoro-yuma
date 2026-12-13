// Todo:
// -> display focus analytics modal (today minutes, total sessions, streak, 7-day bar chart)
//     -> frame user's pixel Yuma thumbs-up reference artwork as squad motivation badge

import type { PaletteTokens } from "../config/palettes";
import { computeFocusStreak, getLastSevenDays, toLocalDateKey } from "../lib/storage";
import type { FocusStats, SceneTone, UiSkin } from "../types/pomodoro";
import { ModalShell } from "./ModalShell";

interface StatsPanelProps {
  open: boolean;
  stats: FocusStats;
  skin: UiSkin;
  tone: SceneTone;
  palette: PaletteTokens;
  onResetStats: () => void;
  onClose: () => void;
}

// --- Focus Statistics Panel ---

export function StatsPanel({
  open,
  stats,
  skin,
  tone,
  palette,
  onResetStats,
  onClose,
}: StatsPanelProps) {
  const todayKey = toLocalDateKey();
  const todayRecord = stats.daily[todayKey];
  const streak = computeFocusStreak(stats);
  const weekSeries = getLastSevenDays(stats);
  const maxMinutes = Math.max(25, ...weekSeries.map((d) => d.minutes));

  const cards = [
    { label: "Today", value: `${todayRecord?.minutes ?? 0}m` },
    { label: "Sessions", value: String(stats.totalSessions) },
    { label: "Streak", value: `${streak}d` },
    { label: "Total", value: `${stats.totalMinutes}m` },
  ];

  return (
    <ModalShell
      open={open}
      title="Squad Focus Stats"
      subtitle="Stored locally on this device"
      skin={skin}
      tone={tone}
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Squad motivation card showcasing workspace pixel Yuma asset */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-current/12 bg-current/6 p-3">
          <img
            src="/media/Pixel_art_thumbs_up_pose_1eda7cc7.jpg"
            alt="Yuma Kuga thumbs up pixel art"
            className="pixel-crisp h-16 w-16 shrink-0 rounded-xl border border-white/25 object-cover"
          />
          <div>
            <div className="font-pixel text-xs" style={{ color: palette.accent }}>
              TAMAKOMA-2 LOG
            </div>
            <p className="mt-1 text-xs opacity-80">
              {stats.totalSessions > 0
                ? `${stats.totalSessions} Trion focus cycles logged. Keep up the momentum.`
                : "Complete a Pomodoro cycle to log Trion focus activity."}
            </p>
          </div>
        </div>

        {/* Summary metric cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-current/10 bg-current/6 px-3 py-2.5 text-center"
            >
              <div className="font-pixel text-lg tabular-nums">{card.value}</div>
              <div className="mt-0.5 text-[11px] opacity-65">{card.label}</div>
            </div>
          ))}
        </div>

        {/* 7-day bar chart */}
        <div className="rounded-2xl border border-current/10 bg-current/6 p-4">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-pixel text-[11px] uppercase opacity-75">Last 7 Days</span>
            <span className="font-mono opacity-65">Minutes</span>
          </div>
          <div className="grid h-32 grid-cols-7 items-end gap-2">
            {weekSeries.map((day) => {
              const heightPct = day.minutes > 0 ? Math.max(10, Math.round((day.minutes / maxMinutes) * 100)) : 4;
              const isToday = day.dateKey === todayKey;
              return (
                <div
                  key={day.dateKey}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                  title={`${day.dateKey}: ${day.minutes}m (${day.sessions} sessions)`}
                >
                  <span className="font-mono text-[10px] opacity-65">
                    {day.minutes > 0 ? day.minutes : ""}
                  </span>
                  <div
                    className="w-full rounded-t-md transition-all duration-300"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: day.minutes > 0 ? palette.accent : "rgba(148,163,184,0.22)",
                      opacity: isToday ? 1 : 0.78,
                    }}
                  />
                  <span
                    className={`font-pixel text-[9px] ${
                      isToday ? "font-bold opacity-100" : "opacity-60"
                    }`}
                  >
                    {day.weekday}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {stats.totalSessions > 0 ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onResetStats}
              className="cursor-pointer text-xs font-semibold text-rose-500/80 hover:text-rose-500 hover:underline"
            >
              Reset local stats
            </button>
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}

// --- end of Focus Statistics Panel ---
