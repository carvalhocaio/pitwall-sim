import { Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CIRCUITS, getSampledTrack, pointAtProgress } from "../engine/circuits";
import { COMPOUND_SPECS, computePitSpanLaps } from "../engine/physics";
import type { CarState, CircuitId, Point2D, RaceState } from "../engine/types";
import type { Copy } from "../i18n/translations";
import {
  type BroadcastBanner,
  type LightsPhase,
  RaceBroadcastOverlay,
} from "./RaceBroadcastOverlay";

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
  const padTop = 36;
  const padBottom = 30;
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
  copy,
}: TrackCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 640,
    height: 360,
  });
  const [hoveringCar, setHoveringCar] = useState(false);

  // Keep canvas pixel dimensions synced with container resizes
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

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const { toPx } = createAspectFitTransform(race.circuitId, width, height);
    const circuit = CIRCUITS[race.circuitId];
    const sampled = getSampledTrack(race.circuitId);
    const wet = race.weather.trackWetness;

    // 1. Subtle sector radar glow backdrop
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
      wet > 0.25 ? "rgba(14, 165, 233, 0.08)" : "rgba(245, 158, 11, 0.05)",
    );
    bgGrad.addColorStop(1, "rgba(9, 11, 14, 0)");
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
      ctx.strokeStyle = "#475569";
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
        ? "rgba(245, 158, 11, 0.4)"
        : "#26303D";
    ctx.lineWidth = 13.5;
    ctx.stroke();

    // 4. Asphalt surface
    ctx.strokeStyle = wet > 0.35 ? "#132234" : "#151A22";
    ctx.lineWidth = 9.5;
    ctx.stroke();

    // 5. Center racing line
    ctx.strokeStyle =
      wet > 0.35 ? "rgba(56, 189, 248, 0.28)" : "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 6. DRS Zones highlight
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
      ctx.strokeStyle = "rgba(52, 211, 153, 0.72)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    // 7. Start/Finish line perpendicular tick
    const sf0 = pointAtProgress(race.circuitId, 0);
    const sf1 = pointAtProgress(race.circuitId, 0.012);
    const sfPx0 = toPx(sf0);
    const sfPx1 = toPx(sf1);
    const angle = Math.atan2(sfPx1.y - sfPx0.y, sfPx1.x - sfPx0.x) + Math.PI / 2;
    ctx.save();
    ctx.translate(sfPx0.x, sfPx0.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#F8FAFC";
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
      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = "#FCD34D";
      ctx.textAlign = "center";
      ctx.fillText(`${car.code} EXIT`, ghostPt.x, ghostPt.y - 14);
      ctx.restore();
    }

    // 9. Rain streak particles when wet
    if (wet > 0.14) {
      const drops = Math.floor(wet * 55);
      const tPhase = race.elapsedSec * 22;
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.12 + wet * 0.22})`;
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

    // 10. Cars (rivals first, focused/player cars on top)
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
      const radius = car.isPlayer ? 6.5 : isSelected ? 6 : 4.5;

      if (car.isPlayer || isSelected) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = car.isPlayer
          ? `${car.color}33`
          : "rgba(248, 250, 252, 0.16)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 1.5, 0, Math.PI * 2);
      ctx.fillStyle = compoundColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius - 0.5, 0, Math.PI * 2);
      ctx.fillStyle = car.color;
      ctx.fill();

      // Yellow T-cam marker on second team car to distinguish player cars
      if (car.id === "player-2") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FEF08A";
        ctx.fill();
      }

      if (car.isPlayer || isSelected || car.position === 1) {
        const label = `${car.code} P${car.position}`;
        ctx.font = "700 10px 'JetBrains Mono', monospace";
        const tw = ctx.measureText(label).width;
        const bx = Math.max(4, Math.min(width - tw - 12, p.x - tw / 2 - 4));
        const by = Math.max(4, p.y - radius - 18);
        ctx.fillStyle = car.isPlayer
          ? "rgba(15, 20, 28, 0.94)"
          : "rgba(15, 20, 28, 0.84)";
        ctx.strokeStyle = car.isPlayer
          ? car.color
          : "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, tw + 8, 14, 3);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = car.isPlayer ? "#F8FAFC" : "#CBD5E1";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, bx + (tw + 8) / 2, by + 7.5);
      }
    }

    ctx.restore();
  }, [race, focusedCarId, selectedPlayerId, size]);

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

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-[#232B36] bg-[#0E1218]/90">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2530] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase">
            {circuit.name}
          </span>
          <span className="text-xs text-slate-500">· {circuit.country}</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block h-1.5 w-3 rounded-full bg-emerald-400" />
            {copy.trackLegendDrs}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 border-t border-dashed border-slate-400" />
            {copy.trackLegendPit}
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-amber-400" />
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/30 bg-[#0B0E14] px-3.5 py-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="inline-block h-2 w-2 rounded-full bg-rose-500"
                  />
                ))}
              </span>
              <span className="font-mono text-[11px] font-bold tracking-wider text-slate-100">
                {copy.preRaceGrid}
              </span>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
              {copy.selectStartingTireHint}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartRace}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{copy.startRace}</span>
          </button>
        </div>
      )}
    </div>
  );
}
