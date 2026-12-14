import { CloudDrizzle, CloudRain, Flag, Sun, Zap } from "lucide-react";

import { NumberTicker } from "@/components/reactbits/NumberTicker";
import { SpotlightCard } from "@/components/reactbits/SpotlightCard";
import { CIRCUITS } from "@/engine/circuits";
import { formatLapTime } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy, Lang } from "@/i18n/translations";

interface PitTelemetryStripProps {
  race: RaceState;
  lang: Lang;
  copy: Copy;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function PitTelemetryStrip({ race, lang, copy }: PitTelemetryStripProps) {
  const circuit = CIRCUITS[race.circuitId];
  const progressPct = Math.min(100, (race.currentLap / circuit.totalLaps) * 100);

  const flagText =
    race.flag === "SC"
      ? race.scInThisLap
        ? copy.scInThisLap
        : copy.flagSc
      : race.flag === "VSC"
        ? copy.flagVsc
        : race.flag === "FINISHED"
          ? copy.flagFinished
          : copy.flagGreen;

  const flagTone =
    race.flag === "SC" || race.flag === "VSC"
      ? "text-(--accent)"
      : race.flag === "FINISHED"
        ? "text-(--text)"
        : "text-(--emerald)";

  const WeatherIcon =
    race.weather.condition === "HEAVY_RAIN"
      ? CloudRain
      : race.weather.condition === "LIGHT_RAIN" || race.weather.condition === "DAMP"
        ? CloudDrizzle
        : Sun;

  const fastestCar = race.fastestLapCarId
    ? race.cars.find((c) => c.id === race.fastestLapCarId) ?? null
    : null;
  const leader = race.cars[0];

  return (
    <div className="grid shrink-0 grid-cols-2 gap-2 lg:grid-cols-4">
      {/* 1. Lap & Race Progress */}
      <SpotlightCard className="px-3 py-1.5">
        <div className="font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          {copy.lap} · {circuit.name}
        </div>
        <div className="mt-0.5 flex items-baseline gap-2.5 font-display text-lg font-bold text-(--text)">
          <span className="tabular">
            {String(race.currentLap).padStart(2, "0")}/{circuit.totalLaps}
          </span>
          <span className="font-mono text-xs font-normal text-(--dim)">
            <NumberTicker value={progressPct} decimals={0} suffix="%" /> · {formatClock(race.elapsedSec)}
          </span>
        </div>
      </SpotlightCard>

      {/* 2. Race Control / Flag Status */}
      <SpotlightCard className="px-3 py-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          <Flag className="h-3 w-3" />
          <span>{lang === "pt" ? "CONTROLE DE PROVA" : "RACE CONTROL"}</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-2.5 font-display text-lg font-bold">
          <span className={flagTone}>{flagText}</span>
          <span className="font-mono text-xs font-normal text-(--dim)">
            SC {race.scUsedCount}×
          </span>
        </div>
      </SpotlightCard>

      {/* 3. Weather & Track Wetness */}
      <SpotlightCard className="px-3 py-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          <WeatherIcon className="h-3 w-3 text-(--cyan)" />
          <span>{copy.trackWetness}</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-2 font-display text-lg font-bold text-(--cyan)">
          <span>{copy.weatherLabel[race.weather.condition]}</span>
          <span className="font-mono text-xs font-normal text-(--dim)">
            <NumberTicker value={race.weather.trackWetness * 100} decimals={0} suffix="%" /> ·{" "}
            {copy.rainChance} {Math.round(race.weather.rainForecastPct)}%
            {race.weather.forecastWindowLaps !== null
              ? ` (${race.weather.forecastWindowLaps}v)`
              : ""}
          </span>
        </div>
      </SpotlightCard>

      {/* 4. Fastest Lap Live Telemetry */}
      <SpotlightCard className="px-3 py-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-(--dim)">
          <Zap className="h-3 w-3 text-(--violet)" />
          <span>{copy.fastestLapBadge}</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-2.5 font-display text-lg font-bold text-(--violet)">
          <span className="tabular">
            {fastestCar && race.fastestLapSec !== null
              ? formatLapTime(race.fastestLapSec)
              : "--:--.---"}
          </span>
          <span className="font-mono text-xs font-normal text-(--dim)">
            {fastestCar
              ? `${fastestCar.code} (P${fastestCar.position})`
              : `${leader.code} P1`}
          </span>
        </div>
      </SpotlightCard>
    </div>
  );
}
