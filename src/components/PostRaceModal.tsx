import { Trophy } from "lucide-react";

import { CIRCUITS } from "../engine/circuits";
import { COMPOUND_SPECS, formatLapTime } from "../engine/physics";
import type { RaceState } from "../engine/types";
import type { Copy } from "../i18n/translations";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-[#2B3544] bg-[#10151D] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E2633] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100">
                {copy.postRaceTitle} · {circuit.name.toUpperCase()}
              </h2>
              <p className="font-mono text-xs text-slate-400">
                {circuit.totalLaps} {copy.lapsPlural}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="block font-mono text-[10px] text-slate-400">
              {copy.strategyGrade}
            </span>
            <span className="font-mono text-2xl font-black text-amber-300">
              {grade}
            </span>
          </div>
        </div>

        {/* Podium */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {podium.map((car) => (
            <div
              key={car.id}
              className={`rounded-xl border p-3 ${
                car.isPlayer
                  ? "border-amber-500/50 bg-amber-500/10"
                  : "border-[#222B37] bg-[#0A0D12]"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-bold text-amber-300">P{car.position}</span>
                <span className="text-slate-400">
                  {car.position === 1 ? copy.leader : `+${car.gapToLeaderSec.toFixed(1)}s`}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="inline-block h-3.5 w-1 rounded-full"
                  style={{ backgroundColor: car.color }}
                />
                <span className="font-bold text-slate-100">{car.code}</span>
                <span className="truncate text-xs text-slate-400">{car.team}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Player Drivers Stint Breakdown */}
        <div className="mt-5 space-y-3">
          <h3 className="font-mono text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            {copy.stintTimeline}
          </h3>
          {players.map((car) => {
            const delta = car.gridPosition - car.position;
            return (
              <div
                key={car.id}
                className="rounded-xl border border-[#222B37] bg-[#0A0D12] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-300">P{car.position}</span>
                    <span className="font-bold text-slate-100">{car.name}</span>
                    {race.fastestLapCarId === car.id && (
                      <span className="rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-300">
                        ⚡ {copy.fastestLapBadge}
                      </span>
                    )}
                    <span
                      className={
                        delta >= 0 ? "text-emerald-400" : "text-rose-400"
                      }
                    >
                      ({delta >= 0 ? `+${delta}` : delta})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400">
                    <span>
                      {copy.pitStops}: <strong className="text-slate-200">{car.pitCount}</strong>
                    </span>
                    <span>
                      {copy.bestLap}:{" "}
                      <strong className="text-slate-200">{formatLapTime(car.bestLapSec)}</strong>
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[#19202B]">
                  {car.stints.map((stint, idx) => {
                    const end = stint.endLap ?? circuit.totalLaps;
                    const len = Math.max(1, end - stint.startLap + 1);
                    const pct = (len / circuit.totalLaps) * 100;
                    const c = COMPOUND_SPECS[stint.compound];
                    return (
                      <div
                        key={idx}
                        title={`${c.label}: L${stint.startLap}-L${end}`}
                        className="flex items-center justify-center border-r border-[#0A0D12] font-mono text-[9px] font-bold text-slate-950"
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

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#283241] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white"
          >
            {copy.close}
          </button>
          <button
            type="button"
            onClick={onRaceAgain}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {copy.raceAgain}
          </button>
        </div>
      </div>
    </div>
  );
}
