import {
  CloudDrizzle,
  CloudRain,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";

import { DecryptedText } from "@/components/reactbits/DecryptedText";
import { Button } from "@/components/ui/button";
import { CIRCUITS } from "@/engine/circuits";
import type { CircuitId, FlagStatus, WeatherState } from "@/engine/types";
import type { Copy, Lang } from "@/i18n/translations";
import type { ThemeMode } from "./TrackStage3D";

interface BroadcastHeaderProps {
  circuitId: CircuitId;
  onSelectCircuit: (id: CircuitId) => void;
  currentLap: number;
  totalLaps: number;
  flag: FlagStatus;
  weather: WeatherState;
  raceStarted: boolean;
  lightsActive: boolean;
  onStartRace: () => void;
  speed: number;
  onSetSpeed: (speed: number) => void;
  lang: Lang;
  onToggleLang: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  teamName: string;
  teamColor: string;
  onOpenTeamModal: () => void;
  onResetRace: () => void;
  copy: Copy;
}

const SPEEDS = [0, 1, 2, 4, 8];

export function BroadcastHeader({
  circuitId,
  onSelectCircuit,
  currentLap,
  totalLaps,
  flag,
  weather,
  raceStarted,
  lightsActive,
  onStartRace,
  speed,
  onSetSpeed,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  teamName,
  teamColor,
  onOpenTeamModal,
  onResetRace,
  copy,
}: BroadcastHeaderProps) {
  const flagBadge = (() => {
    switch (flag) {
      case "SC":
        return {
          label: copy.flagSc,
          cls: "border-(--accent) bg-(--accent-soft) text-(--accent) animate-pulse",
        };
      case "VSC":
        return {
          label: copy.flagVsc,
          cls: "border-(--accent-border) bg-(--accent-soft) text-(--accent) animate-pulse",
        };
      case "FINISHED":
        return {
          label: copy.flagFinished,
          cls: "border-(--text)/40 bg-(--surface) text-(--text)",
        };
      default:
        return {
          label: copy.flagGreen,
          cls: "border-(--emerald)/45 bg-(--emerald)/12 text-(--emerald)",
        };
    }
  })();

  const WeatherIcon =
    weather.condition === "HEAVY_RAIN"
      ? CloudRain
      : weather.condition === "LIGHT_RAIN" || weather.condition === "DAMP"
        ? CloudDrizzle
        : Sun;

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-(--border) bg-(--header-bg) px-4 py-2 backdrop-blur-md">
      {/* Brand + Circuit Selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5 pr-1">
          <span
            className="inline-block h-5 w-1"
            style={{ backgroundColor: teamColor }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight text-(--text)">
                <DecryptedText text={teamName} speed={22} />
              </span>
              <span className="border border-(--accent-border) bg-(--accent-soft) px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-(--accent)">
                PITWALL 3D
              </span>
            </div>
            <p className="hidden font-mono text-[10px] text-(--dim) xl:block">
              // {copy.appSubtitle}
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center border border-(--border) bg-(--surface) p-0.5">
          {(Object.keys(CIRCUITS) as CircuitId[]).map((id) => {
            const active = id === circuitId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectCircuit(id)}
                className={`px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? "border border-(--accent-border) bg-(--bg) text-(--accent)"
                    : "border border-transparent text-(--dim) hover:text-(--text)"
                }`}
              >
                {CIRCUITS[id].name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center Live Status */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 border border-(--border) bg-(--surface) px-2.5 py-1 font-mono text-xs">
          <span className="text-[10px] text-(--dim)">{copy.lap}</span>
          <span className="tabular font-bold text-(--text)">
            {String(currentLap).padStart(2, "0")}
            <span className="text-(--dim)">/{totalLaps}</span>
          </span>
        </div>

        <div
          className={`flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider ${flagBadge.cls}`}
        >
          <Flag className="h-3 w-3" />
          <span>{flagBadge.label}</span>
        </div>

        <div className="hidden items-center gap-2 border border-(--border) bg-(--surface) px-2.5 py-1 font-mono text-[10px] 2xl:flex">
          <WeatherIcon className="h-3.5 w-3.5 text-(--cyan)" />
          <span className="font-semibold text-(--text)">
            {copy.weatherLabel[weather.condition]}
          </span>
          <span className="text-(--dim)">
            · {Math.round(weather.rainForecastPct)}%
          </span>
        </div>
      </div>

      {/* Right Sim & Utility Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        {!raceStarted && !lightsActive ? (
          <Button variant="accent" size="sm" onClick={onStartRace}>
            <Play className="h-3 w-3 fill-current" />
            <span>{copy.startRace}</span>
          </Button>
        ) : (
          <div className="flex items-center border border-(--border) bg-(--surface) p-0.5 font-mono text-[11px]">
            {SPEEDS.map((s) => {
              const active = speed === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSetSpeed(s)}
                  aria-label={s === 0 ? copy.pause : `${s}x`}
                  className={`flex items-center gap-1 px-2 py-0.5 tabular transition ${
                    active
                      ? s === 0
                        ? "bg-(--rose)/20 text-(--rose)"
                        : "bg-(--accent-soft) text-(--accent)"
                      : "text-(--dim) hover:text-(--text)"
                  }`}
                >
                  {s === 0 ? <Pause className="h-3 w-3" /> : <span>{s}x</span>}
                </button>
              );
            })}
          </div>
        )}

        <Button variant="outline" size="sm" onClick={onToggleTheme}>
          {theme === "dark" ? "Washi" : "Sumi"}
        </Button>

        <Button
          variant={soundEnabled ? "accent" : "outline"}
          size="sm"
          onClick={onToggleSound}
          title={soundEnabled ? copy.soundOn : copy.soundOff}
        >
          {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
        </Button>

        <Button variant="outline" size="sm" onClick={onOpenTeamModal}>
          <Settings2 className="h-3 w-3" />
          <span className="hidden sm:inline">{copy.teamSetup}</span>
        </Button>

        <Button variant="outline" size="sm" onClick={onResetRace}>
          <RotateCcw className="h-3 w-3" />
          <span className="hidden md:inline">{copy.newRace}</span>
        </Button>

        <Button variant="outline" size="sm" onClick={onToggleLang}>
          {lang === "pt" ? "PT" : "EN"}
        </Button>
      </div>
    </header>
  );
}
