import { COMPOUND_SPECS, formatLapTime } from "../engine/physics";
import type { RaceState } from "../engine/types";
import type { Copy } from "../i18n/translations";

interface TimingTowerProps {
  race: RaceState;
  focusedCarId: string | null;
  onFocusCar: (carId: string) => void;
  copy: Copy;
}

export function TimingTower({
  race,
  focusedCarId,
  onFocusCar,
  copy,
}: TimingTowerProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[#232B36] bg-[#0E1218]/90">
      <div className="flex items-center justify-between border-b border-[#1E2530] px-3.5 py-2">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-200">
          {copy.liveTiming}
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {copy.focusCarHint}
        </span>
      </div>

      <div className="grid grid-cols-[26px_26px_minmax(74px,1fr)_76px_44px_54px_60px] items-center gap-1 border-b border-[#1A212B] bg-[#0B0E13] px-3 py-1.5 font-mono text-[10px] font-semibold text-slate-500">
        <span>{copy.pos}</span>
        <span className="text-center">Δ</span>
        <span>{copy.driver}</span>
        <span className="text-center">{copy.stintsCol}</span>
        <span className="text-center">{copy.tire}</span>
        <span className="text-right">{copy.gap}</span>
        <span className="text-right">{copy.lastLap}</span>
      </div>

      <div className="flex-1 divide-y divide-[#171D26] overflow-y-auto">
        {race.cars.map((car) => {
          const comp = COMPOUND_SPECS[car.compound];
          const usedStints = car.stints.slice(0, -1);
          const delta = car.gridPosition - car.position;
          const isFocused = car.id === focusedCarId;
          const isFastest = race.fastestLapCarId === car.id;
          const isPersonalBest =
            !isFastest &&
            car.lastLapSec !== null &&
            car.bestLapSec !== null &&
            Math.abs(car.lastLapSec - car.bestLapSec) < 0.001;

          return (
            <button
              key={car.id}
              type="button"
              onClick={() => onFocusCar(car.id)}
              className={`grid w-full grid-cols-[26px_26px_minmax(74px,1fr)_76px_44px_54px_60px] items-center gap-1 px-3 py-[2.5px] text-left font-mono text-[11px] transition ${
                car.isPlayer
                  ? "bg-amber-500/10 hover:bg-amber-500/15"
                  : isFocused
                    ? "bg-slate-700/35"
                    : "hover:bg-[#141A23]"
              }`}
            >
              {/* Pos */}
              <span
                className={`tabular-nums font-bold ${
                  car.position === 1
                    ? "text-amber-300"
                    : car.position <= 3
                      ? "text-slate-100"
                      : "text-slate-400"
                }`}
              >
                {String(car.position).padStart(2, "0")}
              </span>

              {/* Grid Delta */}
              <span className="text-center text-[10px] tabular-nums">
                {delta > 0 ? (
                  <span className="text-emerald-400">▲{delta}</span>
                ) : delta < 0 ? (
                  <span className="text-rose-400">▼{Math.abs(delta)}</span>
                ) : (
                  <span className="text-slate-600">—</span>
                )}
              </span>

              {/* Driver + Color Bar */}
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="inline-block h-3.5 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: car.color }}
                />
                <span
                  className={`font-bold tracking-wide ${
                    car.isPlayer ? "text-amber-200" : "text-slate-200"
                  }`}
                >
                  {car.code}
                </span>
                {car.inPit && (
                  <span className="rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-300">
                    {copy.inPit}
                  </span>
                )}
                {!car.inPit && car.drsActive && (
                  <span className="rounded bg-emerald-500/20 px-1 py-0.2 text-[9px] font-bold text-emerald-300">
                    DRS
                  </span>
                )}
              </div>

              {/* Prior Used Stints */}
              <div className="flex items-center justify-center gap-0.5 overflow-hidden">
                {usedStints.length === 0 ? (
                  <span className="text-[10px] text-slate-600">—</span>
                ) : (
                  usedStints.slice(-4).map((stint, idx) => {
                    const sSpec = COMPOUND_SPECS[stint.compound];
                    return (
                      <span
                        key={idx}
                        title={`${sSpec.label}: L${stint.startLap}–L${stint.endLap ?? race.currentLap}`}
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border text-[8px] font-bold opacity-80"
                        style={{
                          borderColor: sSpec.color,
                          color: sSpec.color,
                          backgroundColor: `${sSpec.color}14`,
                        }}
                      >
                        {sSpec.shortLabel}
                      </span>
                    );
                  })
                )}
              </div>

              {/* Active Tire Badge + Age */}
              <div className="flex items-center justify-center gap-1">
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full border text-[9px] font-bold"
                  style={{
                    borderColor: comp.color,
                    color: comp.color,
                    backgroundColor: `${comp.color}18`,
                  }}
                >
                  {comp.shortLabel}
                </span>
                <span className="text-[10px] tabular-nums text-slate-400">
                  {car.tireAgeLaps}
                </span>
              </div>

              {/* Gap */}
              <span className="text-right text-[11px] tabular-nums text-slate-300">
                {car.position === 1
                  ? copy.leader
                  : `+${car.gapToLeaderSec.toFixed(1)}`}
              </span>

              {/* Last Lap */}
              <span
                className={`text-right text-[10px] tabular-nums ${
                  isFastest
                    ? "font-semibold text-purple-400"
                    : isPersonalBest
                      ? "text-emerald-400"
                      : "text-slate-400"
                }`}
              >
                {formatLapTime(car.lastLapSec)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
