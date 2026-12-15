import { AlertTriangle, BatteryCharging, Gauge, Wrench } from "lucide-react";

import { COMPOUND_SPECS, hasSatisfiedCompoundRule, predictPitExit } from "@/engine/physics";
import type {
  CarState,
  Compound,
  ErsMode,
  PaceMode,
  RaceState,
} from "@/engine/types";
import type { Copy } from "@/i18n/translations";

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
  const compOk = hasSatisfiedCompoundRule(car);

  return (
    <div
      onClick={onSelect}
      className={`flex cursor-pointer flex-col gap-1.5 border p-2 transition-colors ${
        isSelected
          ? "border-(--accent-border) bg-(--bg)"
          : "border-(--border) bg-(--surface) hover:border-(--accent-border)/60"
      }`}
    >
      {/* Driver Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-flex h-5 w-6 items-center justify-center font-mono text-[10px] font-bold text-slate-950"
            style={{ backgroundColor: car.color }}
          >
            #{car.number}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-display text-xs font-bold text-(--text)">
                {car.name}
              </span>
              <span className="font-mono text-[10px] text-(--dim)">
                ({car.code})
              </span>
            </div>
            <p className="font-mono text-[10px] text-(--dim)">
              P{car.position} ·{" "}
              {car.position === 1
                ? copy.leader
                : `+${car.gapToLeaderSec.toFixed(1)}s`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`border px-1 py-0.5 font-mono text-[8px] font-semibold ${
              compOk
                ? "border-(--emerald)/40 bg-(--emerald)/10 text-(--emerald)"
                : "border-(--accent-border) bg-(--accent-soft) text-(--accent)"
            }`}
          >
            {compOk ? copy.twoCompDone : copy.twoCompPending}
          </span>
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px] font-bold"
            style={{
              borderColor: spec.color,
              color: spec.color,
            }}
          >
            {spec.shortLabel}
          </span>
          <span className="tabular font-mono text-[11px] text-(--dim)">
            {car.tireAgeLaps}
            {copy.lapsUnit}
          </span>
        </div>
      </div>

      {/* Tire Life + ERS + Live Speed Bars */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="mb-1 flex items-center justify-between font-mono text-[9px]">
            <span className="text-(--dim)">{copy.tireHealth}</span>
            <span
              className={`tabular font-semibold ${
                nearCliff ? "animate-pulse text-(--rose)" : "text-(--text)"
              }`}
            >
              {car.tireWearPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden bg-(--surface-interactive)">
            <div
              className={`h-full transition-colors ${
                nearCliff
                  ? "bg-(--rose)"
                  : car.tireWearPct > 55
                    ? "bg-(--emerald)"
                    : "bg-(--accent)"
              }`}
              style={{
                width: `${Math.max(0, Math.min(100, car.tireWearPct)).toFixed(2)}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between font-mono text-[9px]">
            <span className="flex items-center gap-1 text-(--dim)">
              <BatteryCharging className="h-2.5 w-2.5 text-(--cyan)" />
              {copy.ersDeploy}
            </span>
            <span className="tabular font-semibold text-(--cyan)">
              {car.ersPct.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 overflow-hidden bg-(--surface-interactive)">
            <div
              className="h-full bg-(--cyan)"
              style={{
                width: `${Math.max(0, Math.min(100, car.ersPct)).toFixed(2)}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div>
        <div className="mb-0.5 flex items-center justify-between font-mono text-[9px]">
          <span className="flex items-center gap-1 text-(--dim)">
            <Gauge className="h-2.5 w-2.5 text-(--text)" />
            <span>{copy.speedLabel}</span>
            {car.inPit ? (
              <span className="border border-(--accent-border) bg-(--accent-soft) px-1 text-[8px] font-bold text-(--accent)">
                {copy.inPit}
              </span>
            ) : car.drsActive ? (
              <span className="border border-(--emerald)/40 bg-(--emerald)/15 px-1 text-[8px] font-bold text-(--emerald)">
                DRS
              </span>
            ) : null}
          </span>
          <span
            className={`tabular font-semibold ${
              car.drsActive ? "text-(--emerald)" : "text-(--text)"
            }`}
          >
            {Math.round(car.speedKmh)} {copy.speedUnit}
          </span>
        </div>
        <div className="h-1 overflow-hidden bg-(--surface-interactive)">
          <div
            className={`h-full transition-colors ${
              car.inPit
                ? "bg-(--accent)"
                : car.drsActive
                  ? "bg-(--emerald)"
                  : "bg-(--text)"
            }`}
            style={{
              width: `${Math.max(0, Math.min(100, (car.speedKmh / 350) * 100)).toFixed(2)}%`,
            }}
          />
        </div>
      </div>

      {/* Pace & ERS Selectors */}
      <div className="grid grid-cols-4 gap-0.5 border border-(--border) bg-(--surface) p-0.5 font-mono text-[9px]">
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
              className={`py-0.5 font-semibold transition-colors ${
                active
                  ? "bg-(--bg) text-(--accent) border border-(--accent-border)"
                  : "text-(--dim) hover:text-(--text) border border-transparent"
              }`}
            >
              {copy.paceLabels[m]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-0.5 border border-(--border) bg-(--surface) p-0.5 font-mono text-[9px]">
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
              className={`py-0.5 font-semibold transition-colors ${
                active
                  ? "bg-(--bg) text-(--cyan) border border-(--cyan)/45"
                  : "text-(--dim) hover:text-(--text) border border-transparent"
              }`}
            >
              {copy.ersLabels[m]}
            </button>
          );
        })}
      </div>

      {/* Pre-Race Starting Tire Picker OR In-Race Pit Stop Controls */}
      {!raceStarted ? (
        <div className="flex items-center justify-between gap-2 border border-(--emerald)/35 bg-(--emerald)/8 px-2 py-1">
          <span className="font-mono text-[9px] font-semibold text-(--emerald)">
            {copy.startingTire}
          </span>
          <div className="flex items-center gap-1">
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
                  className={`h-6 w-6 rounded-full border font-mono text-[10px] font-bold transition ${
                    active ? "scale-105" : "opacity-55 hover:opacity-90"
                  }`}
                  style={{
                    borderColor: active ? cSpec.color : "var(--border)",
                    color: cSpec.color,
                    backgroundColor: active ? `${cSpec.color}20` : "var(--bg)",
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
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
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
                    className={`h-6 w-6 rounded-full border font-mono text-[10px] font-bold transition ${
                      active ? "scale-105" : "opacity-50 hover:opacity-85"
                    } disabled:cursor-not-allowed disabled:opacity-30`}
                    style={{
                      borderColor: active ? cSpec.color : "var(--border)",
                      color: cSpec.color,
                      backgroundColor: active ? `${cSpec.color}20` : "var(--bg)",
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
              className={`flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                car.inPit
                  ? "border-(--accent-border) bg-(--accent-soft) text-(--accent)"
                  : car.boxThisLap
                    ? "border-(--rose) bg-(--rose)/15 text-(--rose)"
                    : "border-(--accent) bg-(--accent) text-(--accent-contrast)"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <Wrench className="h-3 w-3" />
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
            <div className="border border-dashed border-(--border) bg-(--surface) px-2 py-1 font-mono text-[9px]">
              <div className="flex items-center justify-between gap-1 text-(--dim)">
                <span>
                  {copy.pitExitEstimate}:{" "}
                  <strong className="text-(--accent)">
                    P{prediction.predictedPosition}
                  </strong>
                  {prediction.aheadCarCode && prediction.gapToAheadSec !== null && (
                    <span>
                      {" "}
                      ({copy.aheadOf} {prediction.aheadCarCode} +
                      {prediction.gapToAheadSec.toFixed(1)}s)
                    </span>
                  )}
                </span>
                <span className="tabular">~{prediction.estimatedPitLossSec}s</span>
              </div>
              {prediction.doubleStackRisk && (
                <div className="mt-0.5 flex items-center gap-1 font-semibold text-(--accent)">
                  <AlertTriangle className="h-2.5 w-2.5" />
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
    <div className="grid grid-cols-1 gap-2">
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
