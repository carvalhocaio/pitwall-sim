import { Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CIRCUITS } from "@/engine/circuits";
import { COMPOUND_SPECS, formatLapTime } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

interface PostRaceModalProps {
  race: RaceState;
  onRaceAgain: () => void;
  onClose: () => void;
  copy: Copy;
}

function computeStrategyGrade(race: RaceState): string {
  const players = race.cars.filter((c) => c.isPlayer);
  const gained = players.reduce((acc, c) => acc + (c.gridPosition - c.position), 0);
  const bestPos = Math.min(...players.map((c) => c.position));
  if (bestPos <= 2 || gained >= 8) return "S";
  if (bestPos <= 5 || gained >= 4) return "A";
  if (gained >= 0) return "B";
  return "C";
}

export function PostRaceModal({
  race,
  onRaceAgain,
  onClose,
  copy,
}: PostRaceModalProps) {
  const circuit = CIRCUITS[race.circuitId];
  const podium = race.cars.slice(0, 3);
  const players = race.cars
    .filter((c) => c.isPlayer)
    .sort((a, b) => a.position - b.position);
  const grade = computeStrategyGrade(race);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <div className="flex items-center justify-between border-b border-dashed border-(--border) pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-(--accent-border) bg-(--accent-soft) text-(--accent)">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>
                {copy.postRaceTitle} · {circuit.name.toUpperCase()}
              </DialogTitle>
              <p className="font-mono text-[11px] text-(--dim)">
                {circuit.totalLaps} {copy.lapsPlural}
              </p>
            </div>
          </div>

          <div className="pr-7 text-right">
            <span className="block font-mono text-[9px] uppercase text-(--dim)">
              {copy.strategyGrade}
            </span>
            <span className="font-display text-2xl font-black text-(--accent)">
              {grade}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {podium.map((car) => (
            <div
              key={car.id}
              className={`border p-3 ${
                car.isPlayer
                  ? "border-(--accent-border) bg-(--accent-soft)"
                  : "border-(--border) bg-(--surface)"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-(--accent)">P{car.position}</span>
                <span className="text-(--dim)">
                  {car.position === 1 ? copy.leader : `+${car.gapToLeaderSec.toFixed(1)}s`}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="inline-block h-3.5 w-1"
                  style={{ backgroundColor: car.color }}
                />
                <span className="font-bold text-(--text)">{car.code}</span>
                <span className="truncate text-xs text-(--dim)">{car.team}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2.5">
          <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-(--dim)">
            {copy.stintTimeline}
          </h3>
          {players.map((car) => {
            const delta = car.gridPosition - car.position;
            return (
              <div
                key={car.id}
                className="border border-(--border) bg-(--surface) p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-(--accent)">P{car.position}</span>
                    <span className="font-bold text-(--text)">{car.name}</span>
                    {race.fastestLapCarId === car.id && (
                      <span className="border border-(--violet)/40 bg-(--violet)/15 px-1.5 py-0.5 text-[10px] font-bold text-(--violet)">
                        ⚡ {copy.fastestLapBadge}
                      </span>
                    )}
                    <span className={delta >= 0 ? "text-(--emerald)" : "text-(--rose)"}>
                      ({delta >= 0 ? `+${delta}` : delta})
                    </span>
                    {car.compoundPenaltySec ? (
                      <span className="border border-(--rose)/40 bg-(--rose)/15 px-1.5 py-0.5 text-[10px] font-bold text-(--rose)">
                        {copy.compoundPenaltyNote}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3 text-(--dim)">
                    <span>
                      {copy.pitStops}: <strong className="text-(--text)">{car.pitCount}</strong>
                    </span>
                    <span>
                      {copy.bestLap}:{" "}
                      <strong className="text-(--text)">{formatLapTime(car.bestLapSec)}</strong>
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex h-3 w-full overflow-hidden bg-(--bg)">
                  {car.stints.map((stint, idx) => {
                    const end = stint.endLap ?? circuit.totalLaps;
                    const len = Math.max(1, end - stint.startLap + 1);
                    const pct = (len / circuit.totalLaps) * 100;
                    const c = COMPOUND_SPECS[stint.compound];
                    return (
                      <div
                        key={idx}
                        title={`${c.label}: L${stint.startLap}-L${end}`}
                        className="flex items-center justify-center border-r border-(--bg) font-mono text-[9px] font-bold text-slate-950"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: c.color,
                        }}
                      >
                        {pct > 12 ? c.shortLabel : ""}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-dashed border-(--border) pt-3">
          <Button type="button" variant="outline" onClick={onClose}>
            {copy.close}
          </Button>
          <Button type="button" variant="accent" onClick={onRaceAgain}>
            {copy.raceAgain}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
