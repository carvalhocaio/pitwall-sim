import { COMPOUND_SPECS, formatLapTime } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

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
    <aside className="flex h-full flex-col overflow-hidden border border-(--border) bg-(--surface-elevated) backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-(--border) px-3 py-2 font-mono">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text)">
          {copy.liveTiming}
        </span>
        <span className="text-[10px] text-(--dim)">{copy.focusCarHint}</span>
      </div>

      <div className="grid grid-cols-[24px_22px_minmax(64px,1fr)_52px_38px_48px_60px] items-center gap-1 border-b border-(--border) bg-(--surface) px-2.5 py-1.5 font-mono text-[9px] font-semibold uppercase text-(--dim)">
        <span>{copy.pos}</span>
        <span className="text-center">Δ</span>
        <span>{copy.driver}</span>
        <span className="text-center">{copy.stintsCol}</span>
        <span className="text-center">{copy.tire}</span>
        <span className="text-right">{copy.gap}</span>
        <span className="text-right">{copy.lastLap}</span>
      </div>

      <div className="flex-1 divide-y divide-(--border) overflow-y-auto">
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
              className={`grid w-full grid-cols-[24px_22px_minmax(64px,1fr)_52px_38px_48px_60px] items-center gap-1 px-2.5 py-[3px] text-left font-mono text-[10px] transition-colors ${
                car.isPlayer
                  ? "bg-(--accent-soft) hover:bg-(--accent-soft)"
                  : isFocused
                    ? "bg-(--surface-interactive)"
                    : "hover:bg-(--surface)"
              }`}
            >
              <span
                className={`tabular font-bold ${
                  car.position === 1
                    ? "text-(--accent)"
                    : car.position <= 3
                      ? "text-(--text)"
                      : "text-(--dim)"
                }`}
              >
                {String(car.position).padStart(2, "0")}
              </span>

              <span className="tabular text-center text-[9px]">
                {delta > 0 ? (
                  <span className="text-(--emerald)">▲{delta}</span>
                ) : delta < 0 ? (
                  <span className="text-(--rose)">▼{Math.abs(delta)}</span>
                ) : (
                  <span className="text-(--dim)">—</span>
                )}
              </span>

              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="inline-block h-3 w-1 shrink-0"
                  style={{ backgroundColor: car.color }}
                />
                <span
                  className={`font-bold tracking-wide ${
                    car.isPlayer ? "text-(--accent)" : "text-(--text)"
                  }`}
                >
                  {car.code}
                </span>
                {car.inPit && (
                  <span className="border border-(--accent-border) bg-(--accent-soft) px-1 text-[8px] font-bold text-(--accent)">
                    {copy.inPit}
                  </span>
                )}
                {!car.inPit && car.drsActive && (
                  <span className="border border-(--emerald)/40 bg-(--emerald)/15 px-1 text-[8px] font-bold text-(--emerald)">
                    DRS
                  </span>
                )}
              </div>

              <div className="flex items-center justify-center gap-0.5 overflow-hidden">
                {usedStints.length === 0 ? (
                  <span className="text-[9px] text-(--dim)">—</span>
                ) : (
                  usedStints.slice(-3).map((stint, idx) => {
                    const sSpec = COMPOUND_SPECS[stint.compound];
                    return (
                      <span
                        key={idx}
                        title={`${sSpec.label}: L${stint.startLap}–L${stint.endLap ?? race.currentLap}`}
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border text-[8px] font-bold opacity-85"
                        style={{
                          borderColor: sSpec.color,
                          color: sSpec.color,
                        }}
                      >
                        {sSpec.shortLabel}
                      </span>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-center gap-1">
                <span
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full border text-[8px] font-bold"
                  style={{
                    borderColor: comp.color,
                    color: comp.color,
                  }}
                >
                  {comp.shortLabel}
                </span>
                <span className="tabular text-[9px] text-(--dim)">
                  {car.tireAgeLaps}
                </span>
              </div>

              <span className="tabular text-right text-(--text)">
                {car.position === 1
                  ? copy.leader
                  : `+${car.gapToLeaderSec.toFixed(1)}`}
              </span>

              <span
                className={`tabular text-right text-[9px] ${
                  isFastest
                    ? "font-semibold text-(--violet)"
                    : isPersonalBest
                      ? "text-(--emerald)"
                      : "text-(--dim)"
                }`}
              >
                {formatLapTime(car.lastLapSec)}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
