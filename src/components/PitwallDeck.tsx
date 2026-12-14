import { AlertTriangle, BatteryCharging, Wrench } from "lucide-react";

import { COMPOUND_SPECS, predictPitExit } from "../engine/physics";
import type {
  CarState,
  Compound,
  ErsMode,
  PaceMode,
  RaceState,
} from "../engine/types";
import type { Copy } from "../i18n/translations";

interface PitwallDeckProps {
  race: RaceState;
  raceStarted: boolean;
  selectedPlayerId: string;
  onSelectPlayer: (carId: string) => void;
  onSetPaceMode: (carId: string, mode: PaceMode) => void;
  onSetErsMode: (carId: string, mode: ErsMode) => void;
  onSetStartingCompound: (carId: string, compound: Compound) => void;
  onSetNextCompound: (carId: string, compound: Compound) => void;
  onToggleBox: (carId: string) => void;
  copy: Copy;
}

const COMPOUNDS: Compound[] = ["SOFT", "MEDIUM", "HARD", "INTER", "WET"];
const PACES: PaceMode[] = ["CONSERVE", "BALANCED", "PUSH", "ATTACK"];
const ERS_LIST: ErsMode[] = ["HARVEST", "BALANCED", "OVERTAKE"];

function DriverStrategyCard({
  car,
  race,
  raceStarted,
  isSelected,
  onSelect,
  onSetPaceMode,
  onSetErsMode,
  onSetStartingCompound,
  onSetNextCompound,
  onToggleBox,
  copy,
}: {
  car: CarState;
  race: RaceState;
  raceStarted: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onSetPaceMode: (mode: PaceMode) => void;
  onSetErsMode: (mode: ErsMode) => void;
  onSetStartingCompound: (compound: Compound) => void;
  onSetNextCompound: (compound: Compound) => void;
  onToggleBox: () => void;
  copy: Copy;
}) {
  const spec = COMPOUND_SPECS[car.compound];
  const nearCliff = car.tireWearPct <= spec.cliffThresholdPct + 4;
  const prediction = raceStarted ? predictPitExit(race, car.id) : null;

  return (
    <div
      onClick={onSelect}
      className={`flex cursor-pointer flex-col gap-2.5 rounded-xl border p-3 transition ${
        isSelected
          ? "border-amber-500/60 bg-[#121720]"
          : "border-[#232B36] bg-[#0E1218]/90 hover:border-[#334155]"
      }`}
    >
      {/* Driver Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-flex h-6 w-7 items-center justify-center rounded font-mono text-xs font-bold text-slate-950"
            style={{ backgroundColor: car.color }}
          >
            #{car.number}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-bold text-slate-100">
                {car.name}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                ({car.code})
              </span>
            </div>
            <p className="font-mono text-[10px] text-slate-400">
              P{car.position} ·{" "}
              {car.position === 1
                ? copy.leader
                : `+${car.gapToLeaderSec.toFixed(1)}s`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border font-mono text-xs font-bold"
            style={{
              borderColor: spec.color,
              color: spec.color,
              backgroundColor: `${spec.color}18`,
            }}
          >
            {spec.shortLabel}
          </span>
          <span className="font-mono text-xs tabular-nums text-slate-300">
            {car.tireAgeLaps}
            {copy.lapsUnit}
          </span>
        </div>
      </div>

      {/* Tire Life + ERS Bars */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
            <span className="text-slate-400">{copy.tireHealth}</span>
            <span
              className={`tabular-nums font-semibold ${
                nearCliff ? "animate-pulse text-rose-400" : "text-slate-200"
              }`}
            >
              {Math.round(car.tireWearPct)}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#1C232D]">
            <div
              className={`h-full transition-all ${
                nearCliff
                  ? "bg-rose-500"
                  : car.tireWearPct > 55
                    ? "bg-emerald-400"
                    : "bg-amber-400"
              }`}
              style={{ width: `${Math.max(2, car.tireWearPct)}%` }}
            />
          </div>
          {nearCliff && (
            <p className="mt-0.5 font-mono text-[9px] font-semibold text-rose-400">
              {copy.cliffWarning}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between font-mono text-[10px]">
            <span className="flex items-center gap-1 text-slate-400">
              <BatteryCharging className="h-3 w-3 text-cyan-400" />
              {copy.ersDeploy}
            </span>
            <span className="tabular-nums font-semibold text-cyan-300">
              {Math.round(car.ersPct)}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#1C232D]">
            <div
              className="h-full bg-cyan-400 transition-all"
              style={{ width: `${Math.max(2, car.ersPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pace Mode Selector */}
      <div>
        <div className="mb-1 font-mono text-[10px] text-slate-400">
          {copy.paceMode}
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#1E2530] bg-[#090B0E] p-0.5 font-mono text-[10px]">
          {PACES.map((m) => {
            const active = car.paceMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetPaceMode(m);
                }}
                className={`rounded py-1 font-semibold transition ${
                  active
                    ? m === "ATTACK"
                      ? "bg-rose-500/25 text-rose-200"
                      : m === "PUSH"
                        ? "bg-amber-500/25 text-amber-200"
                        : m === "CONSERVE"
                          ? "bg-sky-500/20 text-sky-200"
                          : "bg-[#1E2633] text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {copy.paceLabels[m]}
              </button>
            );
          })}
        </div>
      </div>

      {/* ERS Mode Selector */}
      <div>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#1E2530] bg-[#090B0E] p-0.5 font-mono text-[10px]">
          {ERS_LIST.map((m) => {
            const active = car.ersMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSetErsMode(m);
                }}
                className={`rounded py-1 font-semibold transition ${
                  active
                    ? m === "OVERTAKE"
                      ? "bg-cyan-500/25 text-cyan-200"
                      : m === "HARVEST"
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "bg-[#1E2633] text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {copy.ersLabels[m]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pre-Race Starting Tire Picker OR In-Race Pit Stop Controls */}
      {!raceStarted ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-2.5 py-2">
          <span className="font-mono text-[10px] font-semibold text-emerald-300">
            {copy.startingTire}
          </span>
          <div className="flex items-center gap-1.5">
            {COMPOUNDS.map((c) => {
              const cSpec = COMPOUND_SPECS[c];
              const active = car.compound === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetStartingCompound(c);
                  }}
                  title={cSpec.label}
                  className={`h-7 w-7 rounded-full border font-mono text-[11px] font-bold transition ${
                    active ? "scale-105 shadow-sm" : "opacity-55 hover:opacity-90"
                  }`}
                  style={{
                    borderColor: active ? cSpec.color : "#2B3544",
                    color: cSpec.color,
                    backgroundColor: active ? `${cSpec.color}26` : "#0B0E13",
                  }}
                >
                  {cSpec.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1">
              {COMPOUNDS.map((c) => {
                const cSpec = COMPOUND_SPECS[c];
                const active = car.nextCompound === c;
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={car.inPit || car.finished}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSetNextCompound(c);
                    }}
                    title={cSpec.label}
                    className={`h-7 w-7 rounded-full border font-mono text-[11px] font-bold transition ${
                      active ? "scale-105 shadow-sm" : "opacity-55 hover:opacity-90"
                    }`}
                    style={{
                      borderColor: active ? cSpec.color : "#2B3544",
                      color: cSpec.color,
                      backgroundColor: active ? `${cSpec.color}26` : "#0B0E13",
                    }}
                  >
                    {cSpec.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={car.inPit || car.finished}
              onClick={(e) => {
                e.stopPropagation();
                onToggleBox();
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition ${
                car.inPit
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  : car.boxThisLap
                    ? "border-rose-500/60 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
                    : "border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>
                {car.inPit
                  ? copy.inPit
                  : car.boxThisLap
                    ? copy.cancelBox
                    : copy.boxThisLap}
              </span>
            </button>
          </div>

          {prediction && (
            <div className="rounded-lg border border-[#1E2631] bg-[#090B0E] px-2.5 py-1.5 font-mono text-[10px]">
              <div className="flex flex-wrap items-center justify-between gap-1 text-slate-300">
                <span>
                  {copy.pitExitEstimate}:{" "}
                  <strong className="text-amber-300">
                    P{prediction.predictedPosition}
                  </strong>
                  {prediction.aheadCarCode && prediction.gapToAheadSec !== null && (
                    <span className="text-slate-400">
                      {" "}
                      ({copy.aheadOf} {prediction.aheadCarCode} +
                      {prediction.gapToAheadSec.toFixed(1)}s)
                    </span>
                  )}
                </span>
                <span className="tabular-nums text-slate-500">
                  {copy.pitLossEst} ~{prediction.estimatedPitLossSec}s
                </span>
              </div>
              {prediction.doubleStackRisk && (
                <div className="mt-1 flex items-center gap-1 font-semibold text-amber-400">
                  <AlertTriangle className="h-3 w-3" />
                  <span>{copy.doubleStackAlert}</span>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function PitwallDeck({
  race,
  raceStarted,
  selectedPlayerId,
  onSelectPlayer,
  onSetPaceMode,
  onSetErsMode,
  onSetStartingCompound,
  onSetNextCompound,
  onToggleBox,
  copy,
}: PitwallDeckProps) {
  const playerCars = race.cars
    .filter((c) => c.isPlayer)
    .sort((a, b) => (a.id === "player-1" ? -1 : b.id === "player-1" ? 1 : 0));

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {playerCars.map((car) => (
        <DriverStrategyCard
          key={car.id}
          car={car}
          race={race}
          raceStarted={raceStarted}
          isSelected={car.id === selectedPlayerId}
          onSelect={() => onSelectPlayer(car.id)}
          onSetPaceMode={(m) => onSetPaceMode(car.id, m)}
          onSetErsMode={(m) => onSetErsMode(car.id, m)}
          onSetStartingCompound={(c) => onSetStartingCompound(car.id, c)}
          onSetNextCompound={(c) => onSetNextCompound(car.id, c)}
          onToggleBox={() => onToggleBox(car.id)}
          copy={copy}
        />
      ))}
    </div>
  );
}
