import { CIRCUITS } from "@/engine/circuits";
import { COMPOUND_SPECS } from "@/engine/physics";
import type { RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";

interface GapChartProps {
  race: RaceState;
  focusedCarId: string | null;
  copy: Copy;
}

export function GapChart({ race, focusedCarId, copy }: GapChartProps) {
  const history = race.gapHistory;
  const width = 480;
  const height = 118;
  const padL = 32;
  const padR = 12;
  const padT = 12;
  const padB = 18;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const trackedIds = Array.from(
    new Set([
      ...race.cars.slice(0, 3).map((c) => c.id),
      "player-1",
      "player-2",
      ...(focusedCarId ? [focusedCarId] : []),
    ]),
  );

  const trackedCars = trackedIds
    .map((id) => race.cars.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  let maxGap = 15;
  for (const sample of history) {
    for (const car of trackedCars) {
      const g = sample.gapsByCarId[car.id] ?? 0;
      if (g > maxGap) maxGap = g;
    }
  }
  maxGap = Math.ceil(maxGap / 5) * 5;

  const maxLap = Math.max(2, history[history.length - 1]?.lap ?? 2);
  const totalLaps = CIRCUITS[race.circuitId].totalLaps;
  const displayMaxLap = Math.min(totalLaps, maxLap);
  const xForLap = (lap: number) =>
    padL + ((lap - 1) / Math.max(1, maxLap - 1)) * plotW;
  const yForGap = (gap: number) =>
    padT + (Math.min(maxGap, Math.max(0, gap)) / maxGap) * plotH;

  return (
    <div className="flex shrink-0 flex-col border border-(--border) bg-(--bg)">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--border) bg-(--surface) px-3 py-1.5 font-mono">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-(--text)">
          {copy.gapChartTitle}
        </span>
        <span className="text-[9px] text-(--dim)">{copy.gapChartHint}</span>
      </div>

      <div className="p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[112px] w-full">
          {[0, 0.5, 1].map((frac) => {
            const val = Math.round(maxGap * frac);
            const y = padT + frac * plotH;
            return (
              <g key={frac}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray={frac === 0 ? undefined : "3 3"}
                />
                <text
                  x={padL - 5}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--dim)"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {val === 0 ? "0s" : `+${val}`}
                </text>
              </g>
            );
          })}

          {trackedCars.map((car) => {
            const pts = history
              .map(
                (s) =>
                  `${xForLap(s.lap).toFixed(1)},${yForGap(s.gapsByCarId[car.id] ?? 0).toFixed(1)}`,
              )
              .join(" ");
            const isHighlighted = car.isPlayer || car.id === focusedCarId;
            const isPlayerTwo = car.id === "player-2";
            return (
              <g key={car.id}>
                <polyline
                  fill="none"
                  stroke={car.color}
                  strokeWidth={isHighlighted ? 2.2 : 1.2}
                  strokeOpacity={isHighlighted ? 0.95 : 0.45}
                  strokeDasharray={isPlayerTwo ? "5 3" : undefined}
                  points={pts}
                />
                {history.map((s) => {
                  const pitCompound = s.pitsByCarId[car.id];
                  if (!pitCompound) return null;
                  return (
                    <circle
                      key={`${car.id}-${s.lap}`}
                      cx={xForLap(s.lap)}
                      cy={yForGap(s.gapsByCarId[car.id] ?? 0)}
                      r={3.2}
                      fill={COMPOUND_SPECS[pitCompound].color}
                      stroke="var(--bg)"
                      strokeWidth={1.2}
                    />
                  );
                })}
              </g>
            );
          })}

          <text
            x={padL}
            y={height - 5}
            fill="var(--dim)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            L1
          </text>
          <text
            x={width - padR}
            y={height - 5}
            textAnchor="end"
            fill="var(--dim)"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            L{displayMaxLap}
          </text>
        </svg>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-dashed border-(--border) px-1 pt-1.5 font-mono text-[10px]">
          {trackedCars.map((car) => (
            <span key={car.id} className="flex items-center gap-1.5 text-(--dim)">
              {car.id === "player-2" ? (
                <span
                  className="inline-block h-0 w-3 border-t-2 border-dashed"
                  style={{ borderColor: car.color }}
                />
              ) : (
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: car.color }}
                />
              )}
              <span className={car.isPlayer ? "font-bold text-(--text)" : "text-(--dim)"}>
                {car.code}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
