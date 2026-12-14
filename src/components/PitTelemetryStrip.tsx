import { NumberTicker } from "@/components/reactbits/NumberTicker";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { CIRCUITS } from "@/engine/circuits";
import { COMPOUND_SPECS, formatLapTime } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

interface PitTelemetryStripProps {
  race: RaceState;
  focusedCarId: string | null;
  selectedPlayerId: string;
  copy: Copy;
}

export function PitTelemetryStrip({
  race,
  focusedCarId,
  selectedPlayerId,
  copy,
}: PitTelemetryStripProps) {
  const car =
    race.cars.find((c) => c.id === (focusedCarId ?? selectedPlayerId)) ??
    race.cars[0];
  const circuit = CIRCUITS[race.circuitId];
  const spec = COMPOUND_SPECS[car.compound];

  return (
    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {car.code} · {copy.pos} / {copy.gap}
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--text)">
          <span>P{car.position}</span>
          <span className="font-mono text-xs font-normal text-(--accent)">
            {car.position === 1 ? copy.leader : `+${car.gapToLeaderSec.toFixed(1)}s`}
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {copy.lap} / {copy.bestLap}
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--text)">
          <span className="tabular">
            {String(race.currentLap).padStart(2, "0")}/{circuit.totalLaps}
          </span>
          <span className="font-mono text-xs font-normal text-(--violet)">
            {formatLapTime(car.bestLapSec)}
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {copy.tireHealth} ({spec.shortLabel})
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--emerald)">
          <NumberTicker value={car.tireWearPct} decimals={0} suffix="%" />
          <span className="font-mono text-xs font-normal text-(--dim)">
            {car.tireAgeLaps} {copy.lapsUnit}
          </span>
        </div>
      </SpotlightCard>

      <SpotlightCard className="p-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {copy.ersDeploy} · {copy.trackWetness}
        </div>
        <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-bold text-(--cyan)">
          <NumberTicker value={car.ersPct} decimals={0} suffix="%" />
          <span className="font-mono text-xs font-normal text-(--dim)">
            {Math.round(race.weather.trackWetness * 100)}% {copy.weatherLabel[race.weather.condition]}
          </span>
        </div>
      </SpotlightCard>
    </div>
  );
}
