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

import { CIRCUITS } from "../engine/circuits";
import type { CircuitId, FlagStatus, WeatherState } from "../engine/types";
import type { Copy, Lang } from "../i18n/translations";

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
          cls: "bg-amber-500/20 text-amber-300 border-amber-400/60 animate-pulse",
        };
      case "VSC":
        return {
          label: copy.flagVsc,
          cls: "bg-amber-500/15 text-amber-300 border-amber-500/50 animate-pulse",
        };
      case "FINISHED":
        return {
          label: copy.flagFinished,
          cls: "bg-slate-200/15 text-slate-100 border-slate-300/50",
        };
      default:
        return {
          label: copy.flagGreen,
          cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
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
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232B36] bg-[#0E1218]/95 px-4 py-2.5 backdrop-blur">
      {/* Brand + Circuit Selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5 pr-2">
          <span
            className="inline-block h-6 w-1.5 rounded-full"
            style={{ backgroundColor: teamColor }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wider text-slate-100 uppercase">
                {teamName}
              </span>
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-amber-300">
                PITWALL
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-widest text-slate-400">
              {copy.appSubtitle}
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-0.5 rounded-lg border border-[#232B36] bg-[#090B0E] p-0.5">
          {(Object.keys(CIRCUITS) as CircuitId[]).map((id) => {
            const active = id === circuitId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectCircuit(id)}
                className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-[#1D2530] text-slate-100 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {CIRCUITS[id].name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Center Live Status: Lap, Flag, Weather */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 rounded-lg border border-[#232B36] bg-[#090B0E] px-3 py-1 font-mono text-xs">
          <span className="text-slate-400">{copy.lap}</span>
          <span className="tabular-nums text-sm font-bold text-slate-100">
            {String(currentLap).padStart(2, "0")}
            <span className="text-slate-500">/{totalLaps}</span>
          </span>
        </div>

        <div
          className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider ${flagBadge.cls}`}
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{flagBadge.label}</span>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#232B36] bg-[#090B0E] px-2.5 py-1 text-xs">
          <WeatherIcon
            className={`h-3.5 w-3.5 ${
              weather.trackWetness >= 0.3
                ? "text-sky-400"
                : weather.trackWetness >= 0.12
                  ? "text-emerald-400"
                  : "text-amber-300"
            }`}
          />
          <span className="font-mono text-[11px] font-semibold text-slate-200">
            {copy.weatherLabel[weather.condition]}
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-mono text-[11px] tabular-nums text-slate-400">
            {copy.trackWetness} {Math.round(weather.trackWetness * 100)}%
          </span>
          <span className="text-slate-600">·</span>
          <span className="font-mono text-[11px] tabular-nums text-sky-300/90">
            {copy.rainChance} {Math.round(weather.rainForecastPct)}%
            {weather.forecastWindowLaps !== null
              ? ` (${copy.rainInLaps.replace("{laps}", String(weather.forecastWindowLaps))})`
              : ` (${copy.steadyDry})`}
          </span>
        </div>
      </div>

      {/* Right Sim & Utility Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {!raceStarted && !lightsActive ? (
          <button
            type="button"
            onClick={onStartRace}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{copy.startRace}</span>
          </button>
        ) : (
          <div className="flex items-center rounded-lg border border-[#232B36] bg-[#090B0E] p-0.5 font-mono text-xs">
            {SPEEDS.map((s) => {
              const active = speed === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSetSpeed(s)}
                  aria-label={s === 0 ? copy.pause : `${s}x`}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 tabular-nums transition ${
                    active
                      ? s === 0
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-amber-500/20 text-amber-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {s === 0 ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <>
                      {s === 1 && <Play className="h-3 w-3" />}
                      <span>{s}x</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleLang}
          className="rounded-lg border border-[#232B36] bg-[#090B0E] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
        >
          {lang === "pt" ? "PT / en" : "EN / pt"}
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? copy.soundOn : copy.soundOff}
          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
            soundEnabled
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-[#232B36] bg-[#090B0E] text-slate-400 hover:text-slate-200"
          }`}
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenTeamModal}
          className="flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#090B0E] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
        >
          <Settings2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{copy.teamSetup}</span>
        </button>

        <button
          type="button"
          onClick={onResetRace}
          className="flex items-center gap-1.5 rounded-lg border border-[#232B36] bg-[#161C24] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{copy.newRace}</span>
        </button>
      </div>
    </header>
  );
}
