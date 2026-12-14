import { CloudRain } from "lucide-react";

import { CIRCUITS } from "../engine/circuits";
import { COMPOUND_SPECS, getPirelliSuggestions } from "../engine/physics";
import type { RaceState } from "../engine/types";
import type { Copy } from "../i18n/translations";

interface PirelliStrategyCardProps {
  race: RaceState;
  copy: Copy;
}

export function PirelliStrategyCard({ race, copy }: PirelliStrategyCardProps) {
  const circuit = CIRCUITS[race.circuitId];
  const rec = getPirelliSuggestions(circuit, race);

  return (
    <div className="rounded-xl border border-[#232B36] bg-[#0E1218]/90 overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[#1E2530] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-200">
            {copy.pirelliTitle}
          </span>
        </div>
        {rec.crossoverCompound ? (
          <span className="flex items-center gap-1 rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300 animate-pulse">
            <CloudRain className="h-3 w-3" />
            {copy.crossoverAlert} {rec.crossoverCompound}
          </span>
        ) : rec.options.some((o) => o.isWindowOpen) ? (
          <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 animate-pulse">
            {copy.pitWindowOpen}
          </span>
        ) : null}
      </div>

      <div className="space-y-2.5 p-3">
        {rec.options.map((opt) => {
          const label = opt.stops === 1 ? copy.oneStopLabel : copy.twoStopLabel;
          const windowText = opt.pitWindows
            .map((w) => `L${w.startLap}–L${w.endLap}`)
            .join(" · ");

          return (
            <div key={opt.id} className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200">{label}</span>
                  <span className="text-slate-400">
                    {opt.stints
                      .map((s) => COMPOUND_SPECS[s.compound].shortLabel)
                      .join(" → ")}
                  </span>
                </div>
                <span
                  className={`tabular-nums ${
                    opt.isWindowOpen
                      ? "font-bold text-emerald-300"
                      : "text-slate-400"
                  }`}
                >
                  {copy.pitWindowLabel}: {windowText}
                </span>
              </div>

              <div className="flex h-3.5 w-full overflow-hidden rounded-md bg-[#161C25]">
                {opt.stints.map((stint, idx) => {
                  const spec = COMPOUND_SPECS[stint.compound];
                  const len = Math.max(1, stint.endLap - stint.startLap + 1);
                  const pct = (len / circuit.totalLaps) * 100;
                  return (
                    <div
                      key={idx}
                      title={`${spec.label}: L${stint.startLap}–L${stint.endLap}`}
                      className="flex items-center justify-center border-r border-[#0E1218] font-mono text-[9px] font-black text-slate-950 last:border-r-0"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: spec.color,
                      }}
                    >
                      {spec.shortLabel} ({len})
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
