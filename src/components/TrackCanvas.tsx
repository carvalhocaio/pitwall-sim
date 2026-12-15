import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CIRCUITS, getSampledTrack, pointAtProgress } from "@/engine/circuits";
import { COMPOUND_SPECS, computePitSpanLaps } from "@/engine/physics";
import type { CarState, CircuitId, Point2D, RaceState } from "@/engine/types";
import type { Copy } from "@/i18n/translations";
import {
  type BroadcastBanner,
  type LightsPhase,
  RaceBroadcastOverlay,
} from "./RaceBroadcastOverlay";

export type ThemeMode = "dark" | "light";

interface TrackCanvasProps {
  race: RaceState;
  raceStarted: boolean;
  lightsPhase: LightsPhase;
  onStartRace: () => void;
  onSkipLights: () => void;
  banner: BroadcastBanner | null;
  focusedCarId: string | null;
  selectedPlayerId: string;
  onSelectCar: (carId: string) => void;
  theme: ThemeMode;
  copy: Copy;
}

function interpolatePolyline(pts: Point2D[], t: number): Point2D {
  if (pts.length === 0) return { x: 0.5, y: 0.5 };
  if (pts.length === 1) return pts[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  return {
    x: pts[idx].x + (pts[idx + 1].x - pts[idx].x) * frac,
    y: pts[idx].y + (pts[idx + 1].y - pts[idx].y) * frac,
  };
}

function getCarCanvasPos(car: CarState, race: RaceState): Point2D {
  const circuit = CIRCUITS[race.circuitId];
  if (car.inPit) {
    const span = computePitSpanLaps(circuit);
    const rel =
      car.lapProgress >= circuit.pitEntryProgress
        ? (car.lapProgress - circuit.pitEntryProgress) / span
        : (1 - circuit.pitEntryProgress + car.lapProgress) / span;
    return interpolatePolyline(circuit.pitLanePoints, rel);
  }
  return pointAtProgress(race.circuitId, car.lapProgress);
}

interface Transform {
  toPx: (p: Point2D) => Point2D;
}

function createAspectFitTransform(
  circuitId: CircuitId,
  width: number,
  height: number,
): Transform {
  const circuit = CIRCUITS[circuitId];
  const sampled = getSampledTrack(circuitId);
  const allPoints = [...sampled.points, ...circuit.pitLanePoints];

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const pt of allPoints) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const spanX = Math.max(0.05, maxX - minX);
  const spanY = Math.max(0.05, maxY - minY);

  const padX = 48;
  const padTop = 34;
  const padBottom = 28;
  const availW = Math.max(80, width - padX * 2);
  const availH = Math.max(80, height - padTop - padBottom);

  const scale = Math.min(availW / spanX, availH / spanY);
  const drawnW = spanX * scale;
  const drawnH = spanY * scale;
  const offsetX = padX + (availW - drawnW) / 2;
  const offsetY = padTop + (availH - drawnH) / 2;

  return {
    toPx: (p: Point2D) => ({
      x: offsetX + (p.x - minX) * scale,
      y: offsetY + (p.y - minY) * scale,
    }),
  };
}

export function TrackCanvas({
  race,
  raceStarted,
  lightsPhase,
  onStartRace,
  onSkipLights,
  banner,
  focusedCarId,
  selectedPlayerId,
  onSelectCar,
  theme,
  copy,
}: TrackCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 460,
  });
  const [hoveringCar, setHoveringCar] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };
    update();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = Math.max(320, size.width);
    const height = Math.max(240, size.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (
      canvas.width !== Math.round(width * dpr) ||
      canvas.height !== Math.round(height * dpr)
    ) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDark = theme === "dark";
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const { toPx } = createAspectFitTransform(race.circuitId, width, height);
    const circuit = CIRCUITS[race.circuitId];
    const sampled = getSampledTrack(race.circuitId);
    const wet = race.weather.trackWetness;

    // 1. Subtle architectural radial backdrop
    const center = toPx({ x: 0.5, y: 0.5 });
    const bgGrad = ctx.createRadialGradient(
      center.x,
      center.y,
      20,
      center.x,
      center.y,
      Math.max(width, height) * 0.55,
    );
    bgGrad.addColorStop(
      0,
      wet > 0.25
        ? isDark
          ? "rgba(34, 211, 238, 0.08)"
          : "rgba(3, 105, 161, 0.08)"
        : isDark
          ? "rgba(249, 115, 22, 0.05)"
          : "rgba(194, 65, 12, 0.05)",
    );
    bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Pit Lane spline
    if (circuit.pitLanePoints.length >= 2) {
      ctx.beginPath();
      circuit.pitLanePoints.forEach((pt, idx) => {
        const px = toPx(pt);
        if (idx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.strokeStyle = isDark ? "#52525b" : "#71717a";
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. Track outer border / curb
    ctx.beginPath();
    sampled.points.forEach((pt, idx) => {
      const px = toPx(pt);
      if (idx === 0) ctx.moveTo(px.x, px.y);
      else ctx.lineTo(px.x, px.y);
    });
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle =
      race.flag === "SC" || race.flag === "VSC"
        ? isDark
          ? "rgba(249, 115, 22, 0.45)"
          : "rgba(194, 65, 12, 0.45)"
        : isDark
          ? "#27272f"
          : "#d4d0c5";
    ctx.lineWidth = 14;
    ctx.stroke();

    // 4. Asphalt surface
    ctx.strokeStyle =
      wet > 0.35
        ? isDark
          ? "#122132"
          : "#334155"
        : isDark
          ? "#151519"
          : "#3b3b42";
    ctx.lineWidth = 10;
    ctx.stroke();

    // 5. Center racing line
    ctx.strokeStyle =
      wet > 0.35 ? "rgba(56, 189, 248, 0.3)" : "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 6. DRS Zones highlight (dimmed when locked after SC restart)
    const drsLocked =
      race.flag === "SC" ||
      race.flag === "VSC" ||
      race.currentLap < race.drsEnabledFromLap;
    for (const drs of circuit.drsZones) {
      const totalPts = sampled.points.length;
      const startIdx = Math.floor(drs.startProgress * totalPts);
      const endIdx = Math.floor(drs.endProgress * totalPts);
      ctx.beginPath();
      let idx = startIdx;
      let first = true;
      let guard = 0;
      while (guard < totalPts) {
        const px = toPx(sampled.points[idx % totalPts]);
        if (first) {
          ctx.moveTo(px.x, px.y);
          first = false;
        } else {
          ctx.lineTo(px.x, px.y);
        }
        if (idx % totalPts === endIdx % totalPts) break;
        idx = (idx + 1) % totalPts;
        guard++;
      }
      ctx.strokeStyle = drsLocked
        ? "rgba(148, 163, 184, 0.4)"
        : isDark
          ? "rgba(52, 211, 153, 0.8)"
          : "rgba(21, 128, 61, 0.85)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    // 7. Start/Finish perpendicular line
    const sf0 = pointAtProgress(race.circuitId, 0);
    const sf1 = pointAtProgress(race.circuitId, 0.012);
    const sfPx0 = toPx(sf0);
    const sfPx1 = toPx(sf1);
    const angle = Math.atan2(sfPx1.y - sfPx0.y, sfPx1.x - sfPx0.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(sfPx0.x, sfPx0.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#f4f4f6";
    ctx.fillRect(-10, -2, 20, 4);
    ctx.restore();

    // 8. Pit Exit Ghost Marker for player cars queuing BOX
    for (const car of race.cars) {
      if (!car.isPlayer || !car.boxThisLap || car.finished) continue;
      const netLoss =
        race.flag === "SC" || race.flag === "VSC"
          ? circuit.pitLossScSec
          : circuit.pitLossGreenSec;
      const ghostProgress = car.lapProgress - netLoss / circuit.baseLapTimeSec;
      const ghostPt = toPx(pointAtProgress(race.circuitId, ghostProgress));

      ctx.save();
      ctx.beginPath();
      ctx.arc(ghostPt.x, ghostPt.y, 10, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? "#f97316" : "#c2410c";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = isDark ? "#fdba74" : "#9a3412";
      ctx.textAlign = "center";
      ctx.fillText(`${car.code} EXIT`, ghostPt.x, ghostPt.y - 14);
      ctx.restore();
    }

    // 9. Rain streak particles when wet
    if (wet > 0.14) {
      const drops = Math.floor(wet * 55);
      const tPhase = race.elapsedSec * 22;
      ctx.strokeStyle = isDark
        ? `rgba(125, 211, 252, ${0.12 + wet * 0.22})`
        : `rgba(3, 105, 161, ${0.18 + wet * 0.22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < drops; i++) {
        const rx = (i * 73 + tPhase * 7) % width;
        const ry = (i * 137 + tPhase * 15) % height;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 10);
      }
      ctx.stroke();
    }

    // 10. Official F1-broadcast car circles (rivals first, focused/player cars on top)
    const ordered = [...race.cars].sort((a, b) => {
      const aPri =
        (a.isPlayer ? 2 : 0) +
        (a.id === focusedCarId || a.id === selectedPlayerId ? 1 : 0);
      const bPri =
        (b.isPlayer ? 2 : 0) +
        (b.id === focusedCarId || b.id === selectedPlayerId ? 1 : 0);
      return aPri - bPri;
    });

    for (const car of ordered) {
      const p = toPx(getCarCanvasPos(car, race));
      const isSelected = car.id === selectedPlayerId || car.id === focusedCarId;
      const compoundColor = COMPOUND_SPECS[car.compound].color;
      const radius = car.isPlayer ? 6.5 : isSelected ? 6 : 4.6;

      if (car.isPlayer || isSelected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = car.isPlayer
          ? `${car.color}38`
          : isDark
            ? "rgba(244, 244, 246, 0.16)"
            : "rgba(17, 17, 20, 0.14)";
        ctx.fill();
      }

      // Compound outer ring
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = compoundColor;
      ctx.fill();

      // Team livery circle
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius - 0.5, 0, Math.PI * 2);
      ctx.fillStyle = car.color;
      ctx.fill();

      // Yellow T-cam dot for second player car
      if (car.id === "player-2") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FEF08A";
        ctx.fill();
      }

      if (car.isPlayer || isSelected || car.position === 1) {
        const showSpeed =
          raceStarted &&
          car.speedKmh > 0 &&
          (car.id === selectedPlayerId || car.id === focusedCarId);
        const label = showSpeed
          ? `${car.code} P${car.position} · ${Math.round(car.speedKmh)} ${copy.speedUnit}`
          : `${car.code} P${car.position}`;
        ctx.font = "700 10px 'JetBrains Mono', monospace";
        const tw = ctx.measureText(label).width;
        const bx = Math.max(4, Math.min(width - tw - 12, p.x - tw / 2 - 4));
        const by = Math.max(4, p.y - radius - 18);
        ctx.fillStyle = isDark ? "rgba(10, 10, 13, 0.92)" : "rgba(246, 245, 240, 0.94)";
        ctx.strokeStyle = car.isPlayer
          ? car.color
          : isDark
            ? "rgba(255, 255, 255, 0.28)"
            : "rgba(17, 17, 20, 0.25)";
        ctx.lineWidth = 1;
        ctx.fillRect(bx, by, tw + 8, 14);
        ctx.strokeRect(bx, by, tw + 8, 14);

        ctx.fillStyle = isDark ? "#f4f4f6" : "#111114";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx + (tw + 8) / 2, by + 7.5);
      }
    }

    // 11. Safety Car circle leading the pack when SC is deployed
    if (race.flag === "SC") {
      const leader = race.cars[0];
      const scProgress = (leader.lapProgress + 0.015) % 1;
      const scPt = toPx(pointAtProgress(race.circuitId, scProgress));
      const pulse = 0.75 + Math.abs(Math.sin(race.elapsedSec * 5)) * 0.25;

      ctx.save();
      // Amber beacon halo
      ctx.beginPath();
      ctx.arc(scPt.x, scPt.y, 11 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(249, 115, 22, 0.28)";
      ctx.fill();

      // Safety Car outer ring + core circle
      ctx.beginPath();
      ctx.arc(scPt.x, scPt.y, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f97316";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const scLabel = race.scInThisLap ? "SC IN" : "SC";
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(scLabel).width;
      const bx = Math.max(4, Math.min(width - tw - 12, scPt.x - tw / 2 - 4));
      const by = Math.max(4, scPt.y + 10);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(bx, by, tw + 8, 14);
      ctx.fillStyle = "#08080a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(scLabel, bx + (tw + 8) / 2, by + 7.5);
      ctx.restore();
    }

    ctx.restore();
  }, [race, raceStarted, focusedCarId, selectedPlayerId, size, theme, copy.speedUnit]);

  const findCarAtEvent = useCallback(
    (evt: React.MouseEvent<HTMLCanvasElement>): string | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const mx = evt.clientX - rect.left;
      const my = evt.clientY - rect.top;

      const { toPx } = createAspectFitTransform(
        race.circuitId,
        rect.width,
        rect.height,
      );

      let closestId: string | null = null;
      let bestDist = 20;
      for (const car of race.cars) {
        const px = toPx(getCarCanvasPos(car, race));
        const d = Math.hypot(px.x - mx, px.y - my);
        if (d < bestDist) {
          bestDist = d;
          closestId = car.id;
        }
      }
      return closestId;
    },
    [race],
  );

  const handleCanvasClick = (evt: React.MouseEvent<HTMLCanvasElement>) => {
    const id = findCarAtEvent(evt);
    if (id) onSelectCar(id);
  };

  const handleCanvasMove = (evt: React.MouseEvent<HTMLCanvasElement>) => {
    const hovering = findCarAtEvent(evt) !== null;
    if (hovering !== hoveringCar) setHoveringCar(hovering);
  };

  const circuit = CIRCUITS[race.circuitId];
  const drsLocked =
    race.flag === "SC" ||
    race.flag === "VSC" ||
    race.currentLap < race.drsEnabledFromLap;

  return (
    <div className="relative flex h-full min-h-[360px] flex-1 flex-col overflow-hidden border border-(--border) bg-(--bg) xl:min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--border) bg-(--surface-elevated) px-3 py-2 font-mono">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 bg-(--emerald)" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-(--text)">
            {circuit.name}
          </span>
          <span className="text-[10px] text-(--dim)">· {circuit.country}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[10px] text-(--dim)">
          <span className="flex items-center gap-1">
            <span
              className={`inline-block h-1.5 w-3 ${
                drsLocked ? "bg-(--dim)" : "bg-(--emerald)"
              }`}
            />
            {drsLocked ? copy.drsLocked : copy.trackLegendDrs}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 border-t border-dashed border-(--dim)" />
            {copy.trackLegendPit}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-(--accent)" />
            {copy.trackLegendGhost}
          </span>
        </div>
      </div>

      <div ref={containerRef} className="relative min-h-0 flex-1">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          onMouseLeave={() => setHoveringCar(false)}
          className={`block h-full w-full ${
            hoveringCar ? "cursor-pointer" : "cursor-default"
          }`}
        />
        <RaceBroadcastOverlay
          lightsPhase={lightsPhase}
          onSkipLights={onSkipLights}
          banner={banner}
          copy={copy}
        />
      </div>

      {!raceStarted && lightsPhase === null && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--border) bg-(--surface) px-3.5 py-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="inline-block h-2 w-2 rounded-full bg-(--rose)"
                  />
                ))}
              </span>
              <span className="font-mono text-[11px] font-bold tracking-wider text-(--text)">
                {copy.preRaceGrid}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-(--dim)">
              {copy.selectStartingTireHint}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartRace}
            className="flex items-center gap-1.5 border border-(--accent) bg-(--accent) px-3.5 py-1.5 font-mono text-xs font-bold text-(--accent-contrast) transition hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{copy.startRace}</span>
          </button>
        </div>
      )}
    </div>
  );
}
