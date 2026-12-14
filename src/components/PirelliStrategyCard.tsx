import { CloudRain } from "lucide-react";

import { CIRCUITS } from "@/engine/circuits";
import { COMPOUND_SPECS, getPirelliSuggestions } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

interface PirelliStrategyCardProps {
  race: RaceState;
  copy: Copy;
}

export function PirelliStrategyCard({ race, copy }: PirelliStrategyCardProps) {
  const circuit = CIRCUITS[race.circuitId];
  const rec = getPirelliSuggestions(circuit, race);

  return (
    <div className="shrink-0 overflow-hidden border border-(--border) bg-(--bg)">
      <div className="flex items-center justify-between gap-2 border-b border-(--border) bg-(--surface) px-3 py-1.5 font-mono">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 bg-(--accent)" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text)">
            {copy.pirelliTitle}
          </span>
        </div>
        {rec.crossoverCompound ? (
          <span className="flex items-center gap-1 border border-(--cyan)/40 bg-(--cyan)/15 px-1.5 py-0.5 text-[9px] font-bold text-(--cyan) animate-pulse">
            <CloudRain className="h-3 w-3" />
            {copy.crossoverAlert} {rec.crossoverCompound}
          </span>
        ) : rec.options.some((o) => o.isWindowOpen) ? (
          <span className="border border-(--emerald)/40 bg-(--emerald)/15 px-1.5 py-0.5 text-[9px] font-bold text-(--emerald) animate-pulse">
            {copy.pitWindowOpen}
          </span>
        ) : null}
      </div>

      <div className="space-y-2 p-2.5">
        {rec.options.map((opt) => {
          const label = opt.stops === 1 ? copy.oneStopLabel : copy.twoStopLabel;
          const windowText = opt.pitWindows
            .map((w) => `L${w.startLap}–L${w.endLap}`)
            .join(" · ");

          return (
            <div key={opt.id} className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-(--text)">{label}</span>
                  <span className="text-(--dim)">
                    {opt.stints
                      .map((s) => COMPOUND_SPECS[s.compound].shortLabel)
                      .join(" → ")}
                  </span>
                </div>
                <span
                  className={`tabular ${
                    opt.isWindowOpen ? "font-bold text-(--emerald)" : "text-(--dim)"
                  }`}
                >
                  {copy.pitWindowLabel}: {windowText}
                </span>
              </div>

              <div className="flex h-3 w-full overflow-hidden bg-(--surface)">
                {opt.stints.map((stint, idx) => {
                  const spec = COMPOUND_SPECS[stint.compound];
                  const len = Math.max(1, stint.endLap - stint.startLap + 1);
                  const pct = (len / circuit.totalLaps) * 100;
                  return (
                    <div
                      key={idx}
                      title={`${spec.label}: L${stint.startLap}–L${stint.endLap}`}
                      className="flex items-center justify-center border-r border-(--bg) font-mono text-[8px] font-black text-slate-950 last:border-r-0"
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
